'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useTryOnStore } from '@/stores/useTryOnStore';
import { TRY_ON_FRAMES } from '@/lib/tryOnCatalog';


/**
 * 2.5-D Virtual Try-On overlay built on Three.js.
 *
 * Architecture
 * ─────────────
 * • One-time useEffect initialises the Three.js scene + animation loop.
 * • All mutable data (landmarks, adjustments, frame) is accessed via refs so
 *   the loop never restarts on every React render.
 * • The Three.js canvas sits above the HTML <video> element (which is the live
 *   camera feed). Renderer background is fully transparent.
 *
 * Coordinate mapping (MediaPipe → Three.js)
 * ─────────────────────────────────────────
 * MediaPipe FaceMesh  : x right [0,1], y DOWN [0,1], z depth (smaller = closer)
 * Three.js ortho world: x right, y UP, z toward viewer (positive = closer)
 *
 * Conversion: wx = (mp.x − 0.5) · 2 · aspect
 *             wy = −(mp.y − 0.5) · 2
 *             wz = −mp.z   (negate: smaller mp.z → larger wz)
 *
 * Head-rotation calculation (2.5-D effect)
 * ─────────────────────────────────────────
 * We build a 3×3 basis in Three.js space using three face landmarks:
 *   right   = rightEye − leftEye            (horizontal axis of face)
 *   faceUp  = eyeCenter − chin              (vertical axis, all ≈ coplanar)
 *   forward = right × faceUp               (face-plane normal, toward camera)
 *   up      = forward × right              (re-orthogonalised)
 *
 * Using eyeCenter−chin (not noseTip−chin) is crucial: the nose protrudes ~6%
 * of face depth toward the camera, which would inject a permanent ~17° pitch
 * error into the "identity" (frontal) pose.
 */
export default function VirtualTryOn3D({ landmarksRef, width = 1280, height = 720, mirrored = false }) {
    const containerRef = useRef(null);

    // Refs updated by React effects — the animation loop reads these each frame.
    const adjustmentsRef = useRef({ size: 1, offsetX: 0, offsetY: 0, rotation: 0 });
    const frameDataRef = useRef(null);
    const smoothedQuatRef = useRef(new THREE.Quaternion());

    // Three.js objects that persist across renders.
    const rendererRef = useRef(null);
    const glassesMeshRef = useRef(null);
    const textureCache = useRef(new Map());
    const textureAspectRef = useRef(new Map()); // frameId → imageH/imageW
    const currentFrameIdRef = useRef(null);

    // ── Zustand subscriptions ──────────────────────────────────────────────
    const selectedFrameId = useTryOnStore((s) => s.selectedFrameId);
    const adjustments = useTryOnStore((s) => s.adjustments);
    const uploadedGlasses = useTryOnStore((s) => s.uploadedGlasses);

    useEffect(() => { adjustmentsRef.current = adjustments; }, [adjustments]);

    // Load / update texture when frame selection changes.
    useEffect(() => {
        const frame = uploadedGlasses?.url
            ? {
                id: 'uploaded',
                assetSrc: uploadedGlasses.url,
                isUpload: true,
                frameWidthMultiplier: 2.4,
                verticalOffsetMultiplier: 0.12,
                frameWidth: 0.135,
                frameHeight: 0.048,
            }
            : TRY_ON_FRAMES.find((f) => f.id === selectedFrameId) ?? TRY_ON_FRAMES[0];

        frameDataRef.current = frame;

        if (!frame || currentFrameIdRef.current === frame.id) return;
        currentFrameIdRef.current = frame.id;

        const mesh = glassesMeshRef.current;
        if (!mesh) return;

        loadFrameTexture(frame, mesh, textureCache.current, textureAspectRef.current);
    }, [selectedFrameId, uploadedGlasses]);

    // ── One-time Three.js setup + persistent animation loop ───────────────
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const aspect = width / height;
        const frustumH = 2; // Ortho camera: y ∈ [−1, +1]

        // Camera
        const camera = new THREE.OrthographicCamera(
            (-frustumH * aspect) / 2,
            (frustumH * aspect) / 2,
            frustumH / 2,
            -frustumH / 2,
            0.1,
            100
        );
        camera.position.z = 5;

        // Scene
        const scene = new THREE.Scene();

        // Renderer (transparent over the HTML video)
        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(width, height, false); // false = don't override CSS size
        renderer.setClearColor(0x000000, 0);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.domElement.style.width = '100%';
        renderer.domElement.style.height = '100%';
        renderer.domElement.style.display = 'block';
        container.appendChild(renderer.domElement);
        rendererRef.current = renderer;

        // Glasses plane — geometry is 1×1, scaled per-frame in the loop.
        const geo = new THREE.PlaneGeometry(1, 1);
        const mat = new THREE.MeshBasicMaterial({
            transparent: true,
            side: THREE.DoubleSide,
            depthWrite: false,
            alphaTest: 0.01,
        });
        const mesh = new THREE.Mesh(geo, mat);
        mesh.visible = false;
        scene.add(mesh);
        glassesMeshRef.current = mesh;

        // Load initial frame texture.
        const initialFrame = frameDataRef.current ?? TRY_ON_FRAMES[0];
        if (initialFrame) {
            frameDataRef.current = initialFrame;
            currentFrameIdRef.current = initialFrame.id;
            loadFrameTexture(initialFrame, mesh, textureCache.current, textureAspectRef.current);
        }

        // ── Animation loop ───────────────────────────────────────────────
        let animId;
        const animate = () => {
            animId = requestAnimationFrame(animate);

            const lm = landmarksRef?.current;
            const adj = adjustmentsRef.current ?? {};
            const fr = frameDataRef.current;

            if (!lm || lm.length < 264) {
                mesh.visible = false;
                renderer.render(scene, camera);
                return;
            }

            mesh.visible = true;

            // ── Eye landmarks ────────────────────────────────────────────
            const leftEye = lm[33];   // outer-left eye corner (MediaPipe index)
            const rightEye = lm[263]; // outer-right eye corner

            // IPD in MediaPipe [0,1] normalised image space.
            const ipd = Math.hypot(rightEye.x - leftEye.x, rightEye.y - leftEye.y);

            // Anchor point: eye-bridge centre, shifted below eyes to sit on nose.
            const vertShift = (fr?.verticalOffsetMultiplier ?? 0.12) * ipd;
            const cx = (leftEye.x + rightEye.x) / 2;
            const cy = (leftEye.y + rightEye.y) / 2 + vertShift;

            // Convert to Three.js world coordinates.
            const wx = (cx - 0.5) * frustumH * aspect;
            const wy = -(cy - 0.5) * frustumH;

            // ── Scale ────────────────────────────────────────────────────
            const ipdWorld = ipd * frustumH * aspect;
            const userScale = adj.size ?? 1;
            const glassesW = ipdWorld * (fr?.frameWidthMultiplier ?? 2.4) * 0.74 * userScale;
            // Use the actual loaded image H/W ratio; fall back to catalog values.
            const lensAR = textureAspectRef.current.get(fr?.id)
                ?? ((fr?.frameHeight ?? 0.048) / (fr?.frameWidth ?? 0.135));
            const glassesH = glassesW * lensAR;

            // ── User offsets (relative to face anchor) ───────────────────
            const offX = (adj.offsetX ?? 0) * 0.003 * aspect;
            const offY = -(adj.offsetY ?? 0) * 0.003;

            mesh.position.set(wx + offX, wy + offY, 0.1);
            mesh.scale.set(glassesW, glassesH, 1);

            // ── 2.5-D head rotation ──────────────────────────────────────
            const targetQuat = calcHeadRotation(lm);
            smoothedQuatRef.current.slerp(targetQuat, 0.18);

            // User roll adjustment (local-space, applied on top of head rotation).
            const rollQuat = new THREE.Quaternion().setFromAxisAngle(
                new THREE.Vector3(0, 0, 1),
                (adj.rotation ?? 0) * (Math.PI / 180)
            );
            mesh.quaternion.copy(smoothedQuatRef.current).multiply(rollQuat);

            renderer.render(scene, camera);
        };

        animate();

        return () => {
            cancelAnimationFrame(animId);
            for (const tex of textureCache.current.values()) tex.dispose();
            textureCache.current.clear();
            textureAspectRef.current.clear();
            mat.dispose();
            geo.dispose();
            renderer.dispose();
            if (renderer.domElement.parentNode === container) {
                container.removeChild(renderer.domElement);
            }
            glassesMeshRef.current = null;
            rendererRef.current = null;
        };
    }, [width, height, landmarksRef]);

    return (
        <div
            ref={containerRef}
            className="absolute inset-0 pointer-events-none"
            style={{
                zIndex: 10,
                transform: mirrored ? 'scaleX(-1)' : 'none',
            }}
        />
    );
}

// ── Texture loader ─────────────────────────────────────────────────────────

function loadFrameTexture(frame, mesh, cache, aspectCache) {
    const cached = cache.get(frame.id);
    if (cached) {
        applyTexture(mesh, cached);
        return;
    }

    const src = frame.isUpload ? frame.assetSrc : (frame.previewSrc ?? frame.assetSrc);
    new THREE.TextureLoader().load(
        src,
        (texture) => {
            texture.colorSpace = THREE.SRGBColorSpace;
            cache.set(frame.id, texture);
            const img = texture.image;
            if (img?.width && img?.height) {
                aspectCache.set(frame.id, img.height / img.width);
            }
            applyTexture(mesh, texture);
        },
        undefined,
        (err) => console.error('[VirtualTryOn3D] texture load failed:', err)
    );
}

function applyTexture(mesh, texture) {
    if (mesh?.material) {
        mesh.material.map = texture;
        mesh.material.needsUpdate = true;
    }
}

// ── Head rotation (2.5-D effect) ──────────────────────────────────────────

/**
 * Build a rotation quaternion from three approximately-coplanar face points.
 *
 * WHY eyeCenter−chin (not noseTip−chin):
 *   MediaPipe z for the nose tip is ~0.06–0.10 smaller than chin/eye z
 *   (nose protrudes toward camera). In Three.js space (wz = −mp.z) that
 *   becomes +0.06–0.10 larger. Using noseTip makes the face-up vector lean
 *   ~17° toward the camera even for a perfectly frontal face, injecting a
 *   permanent pitch offset into the "rest" quaternion. eyeCenter and chin
 *   are both in the face plane (similar z depth), so faceUp is nearly pure Y
 *   for a frontal face → identity quaternion → correct.
 *
 * @param {Array} landmarks  MediaPipe 468-point array
 * @returns {THREE.Quaternion}
 */
function calcHeadRotation(landmarks) {
    if (!landmarks || landmarks.length < 264) return new THREE.Quaternion();

    try {
        // Convert from MediaPipe image space to Three.js world space:
        //   flip y (image y-down → Three.js y-up)
        //   flip z (smaller mp.z = closer → larger wz = closer to viewer)
        const mp2v = (lm) => new THREE.Vector3(lm.x, -lm.y, -lm.z);

        const leftEye = mp2v(landmarks[33]);   // outer-left eye corner
        const rightEye = mp2v(landmarks[263]); // outer-right eye corner
        const chin = mp2v(landmarks[152]);     // chin tip

        // Eye-centre is the midpoint between the two outer eye corners.
        const eyeCenter = new THREE.Vector3()
            .addVectors(leftEye, rightEye)
            .multiplyScalar(0.5);

        // Face basis vectors.
        const right = new THREE.Vector3()
            .subVectors(rightEye, leftEye)
            .normalize();

        // eyeCenter → chin is nearly vertical and stays in the face plane.
        // (chin and eyes have similar z depth; the nose protrudes but is unused.)
        const faceUp = new THREE.Vector3()
            .subVectors(eyeCenter, chin)
            .normalize();

        const forward = new THREE.Vector3()
            .crossVectors(right, faceUp)
            .normalize();

        // Re-orthogonalise up so the basis is exactly orthonormal.
        const up = new THREE.Vector3()
            .crossVectors(forward, right)
            .normalize();

        const matrix = new THREE.Matrix4().makeBasis(right, up, forward);
        return new THREE.Quaternion().setFromRotationMatrix(matrix);
    } catch {
        return new THREE.Quaternion();
    }
}
