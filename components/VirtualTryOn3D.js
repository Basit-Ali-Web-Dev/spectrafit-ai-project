'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { useTryOnStore } from '@/stores/useTryOnStore';
import { TRY_ON_FRAMES } from '@/lib/tryOnCatalog';

export default function VirtualTryOn3D({ landmarksRef, width = 1280, height = 720, mirrored = false }) {
    const containerRef = useRef(null);

    // These refs are read every animation frame — no state needed.
    const adjustmentsRef    = useRef({ size: 1, offsetX: 0, offsetY: 0, rotation: 0 });
    const frameIdRef        = useRef(null);   // currently selected preset frame id
    const uploadedUrlRef    = useRef(null);   // uploaded glasses object-URL (null = use GLB)
    const uploadedTextureKeyRef = useRef(null);
    const uploadedAspectRef = useRef(null);
    const smoothedQuatRef   = useRef(new THREE.Quaternion());

    // Three.js scene objects
    const sceneRef          = useRef(null);
    const gltfCacheRef      = useRef(new Map());   // frameId → { group, nativeWidth }
    const gltfLoadingRef    = useRef(new Set());   // frameIds currently being fetched
    const planeMeshRef      = useRef(null);
    const textureCache      = useRef(new Map());
    const textureAspectRef  = useRef(new Map());

    const selectedFrameId  = useTryOnStore((s) => s.selectedFrameId);
    const adjustments      = useTryOnStore((s) => s.adjustments);
    const uploadedGlasses  = useTryOnStore((s) => s.uploadedGlasses);

    useEffect(() => { adjustmentsRef.current  = adjustments; },      [adjustments]);
    useEffect(() => { frameIdRef.current      = selectedFrameId; },  [selectedFrameId]);
    useEffect(() => {
        uploadedUrlRef.current = uploadedGlasses?.url ?? null;
        uploadedTextureKeyRef.current = uploadedGlasses?.textureKey ?? uploadedGlasses?.url ?? null;
        uploadedAspectRef.current =
            uploadedGlasses?.width && uploadedGlasses?.height
                ? uploadedGlasses.height / uploadedGlasses.width
                : null;
    }, [uploadedGlasses]);

    // Load uploaded image into the plane texture whenever it changes
    useEffect(() => {
        if (!uploadedGlasses?.url || !planeMeshRef.current) return;
        const textureKey = uploadedGlasses.textureKey ?? uploadedGlasses.url;
        const frame = {
            id: textureKey,
            assetSrc: uploadedGlasses.url,
            frameWidthMultiplier: 2.4,
            verticalOffsetMultiplier: 0.12,
            frameWidth: 0.135,
            frameHeight: 0.048,
        };
        loadPlaneTexture(frame, planeMeshRef.current, textureCache.current, textureAspectRef.current);
    }, [uploadedGlasses]);

    // ── One-time Three.js setup ────────────────────────────────────────────
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const aspect   = width / height;
        const frustumH = 2;

        const camera = new THREE.OrthographicCamera(
            (-frustumH * aspect) / 2,  (frustumH * aspect) / 2,
             frustumH / 2,            -frustumH / 2,
            0.1, 100
        );
        camera.position.z = 5;

        const scene = new THREE.Scene();
        sceneRef.current = scene;

        // Lights — required for MeshStandardMaterial (used by GLTF models).
        scene.add(new THREE.AmbientLight(0xffffff, 1.4));
        const dirLight = new THREE.DirectionalLight(0xffffff, 1.8);
        dirLight.position.set(0.5, 1, 2);
        scene.add(dirLight);
        const fillLight = new THREE.DirectionalLight(0xffffff, 0.6);
        fillLight.position.set(-1, -0.5, 1);
        scene.add(fillLight);

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(width, height, false);
        renderer.setClearColor(0x000000, 0);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.domElement.style.cssText = 'width:100%;height:100%;display:block;';
        container.appendChild(renderer.domElement);

        // Flat plane — used only for uploaded glasses images
        const planeGeo = new THREE.PlaneGeometry(1, 1);
        const planeMat = new THREE.MeshBasicMaterial({
            transparent: true,
            side: THREE.DoubleSide,
            depthWrite: false,
            alphaTest: 0.01,
        });
        const plane = new THREE.Mesh(planeGeo, planeMat);
        plane.visible = false;
        scene.add(plane);
        planeMeshRef.current = plane;

        const textureCacheMap = textureCache.current;
        const textureAspectMap = textureAspectRef.current;
        const gltfCacheMap = gltfCacheRef.current;
        const gltfLoadingSet = gltfLoadingRef.current;

        // ── Animation loop ─────────────────────────────────────────────────
        const loader = new GLTFLoader();

        let animId;
        const animate = () => {
            animId = requestAnimationFrame(animate);

            const lm        = landmarksRef?.current;
            const adj       = adjustmentsRef.current ?? {};
            const isUpload  = !!uploadedUrlRef.current;
            const frameId   = frameIdRef.current;
            const frame     = TRY_ON_FRAMES.find((f) => f.id === frameId) ?? TRY_ON_FRAMES[0];

            // ── Lazy-load the GLB for the active preset frame ────────────
            if (!isUpload && frame?.glbSrc && !gltfCacheRef.current.has(frame.id) && !gltfLoadingRef.current.has(frame.id)) {
                gltfLoadingRef.current.add(frame.id);
                loader.load(
                    frame.glbSrc,
                    (gltf) => {
                        const model = gltf.scene;
                        model.traverse((child) => {
                            if (!child.isMesh) return;
                            child.material = child.material.clone();
                            child.material.depthWrite = false;
                            child.material.side = THREE.DoubleSide;
                            // Metallic PBR materials appear black without an env map.
                            // Zero out metalness so directional/ambient lights show the color.
                            if (child.material.metalness !== undefined) {
                                child.material.metalness = 0;
                                child.material.roughness = Math.max(child.material.roughness ?? 0.5, 0.4);
                            }
                        });

                        // Apply per-frame orientation correction before measuring.
                        if (frame.glbRotationX) model.rotation.x = frame.glbRotationX;
                        if (frame.glbRotationY) model.rotation.y = frame.glbRotationY;
                        if (frame.glbRotationZ) model.rotation.z = frame.glbRotationZ;

                        // Use the Three.js-computed bounding box (accounts for all
                        // scene transforms) instead of the catalog's pre-measured value.
                        const box  = new THREE.Box3().setFromObject(model);
                        const size = box.getSize(new THREE.Vector3());
                        const centre = box.getCenter(new THREE.Vector3());

                        // Centre the model inside a pivot.
                        model.position.sub(centre);
                        const pivot = new THREE.Group();
                        pivot.add(model);
                        pivot.visible = false;
                        scene.add(pivot);

                        // Log actual Three.js bbox so glbScaleFactor can be tuned visually.
                        console.log(`[GLB] ${frame.id}: x=${size.x.toFixed(2)} y=${size.y.toFixed(2)} z=${size.z.toFixed(2)}`);

                        // Use the longer horizontal axis as reference width,
                        // then apply per-frame scale calibration from catalog.
                        const autoWidth = Math.max(size.x, size.z);
                        const scaleFactor = frame.glbScaleFactor ?? 1.0;

                        gltfCacheRef.current.set(frame.id, {
                            group: pivot,
                            nativeWidth: autoWidth / scaleFactor,
                        });
                        gltfLoadingRef.current.delete(frame.id);
                    },
                    undefined,
                    (err) => {
                        console.error(`[VirtualTryOn3D] GLB load failed (${frame.id}):`, err);
                        gltfLoadingRef.current.delete(frame.id);
                    }
                );
            }

            // ── Show / hide objects ───────────────────────────────────────
            plane.visible = isUpload && !!lm && lm.length >= 264;

            for (const [id, { group }] of gltfCacheRef.current) {
                group.visible = !isUpload && id === frameId && !!lm && lm.length >= 264;
            }

            if (!lm || lm.length < 264) {
                renderer.render(scene, camera);
                return;
            }

            // ── Face anchor ───────────────────────────────────────────────
            const leftEye  = lm[33];
            const rightEye = lm[263];
            const ipd      = Math.hypot(rightEye.x - leftEye.x, rightEye.y - leftEye.y);

            const vertShift = (frame?.verticalOffsetMultiplier ?? 0.12) * ipd;
            const cx = (leftEye.x + rightEye.x) / 2;
            const cy = (leftEye.y + rightEye.y) / 2 + vertShift;
            const wx = (cx - 0.5) * frustumH * aspect;
            const wy = -(cy - 0.5) * frustumH;

            const ipdWorld  = ipd * frustumH * aspect;
            const userScale = adj.size ?? 1;
            const offX      = (adj.offsetX ?? 0) * 0.003 * aspect;
            const offY      = -(adj.offsetY ?? 0) * 0.003;

            // ── Head rotation ─────────────────────────────────────────────
            const targetQuat = calcHeadRotation(lm);
            smoothedQuatRef.current.slerp(targetQuat, 0.18);
            const rollQuat = new THREE.Quaternion().setFromAxisAngle(
                new THREE.Vector3(0, 0, 1),
                (adj.rotation ?? 0) * (Math.PI / 180)
            );
            const finalQuat = smoothedQuatRef.current.clone().multiply(rollQuat);

            // ── Position & scale ──────────────────────────────────────────
            if (isUpload) {
                const glassesW = ipdWorld * 1.8 * userScale;
                const uploadedTextureKey = uploadedTextureKeyRef.current;
                const lensAR = textureAspectRef.current.get(uploadedTextureKey)
                    ?? uploadedAspectRef.current
                    ?? 0.356;
                plane.position.set(wx + offX, wy + offY, 0.1);
                plane.scale.set(glassesW, glassesW * lensAR, 1);
                plane.quaternion.copy(finalQuat);
            } else {
                const entry = gltfCacheRef.current.get(frameId);
                if (entry) {
                    const targetW = ipdWorld * 1.8 * userScale;
                    const s       = targetW / entry.nativeWidth;
                    entry.group.scale.setScalar(s);
                    entry.group.position.set(wx + offX, wy + offY, 0.1);
                    entry.group.quaternion.copy(finalQuat);
                }
            }

            renderer.render(scene, camera);
        };

        animate();

        return () => {
            cancelAnimationFrame(animId);
            for (const tex of textureCacheMap.values()) tex.dispose();
            textureCacheMap.clear();
            textureAspectMap.clear();
            for (const { group: pivot } of gltfCacheMap.values()) {
                pivot.traverse((c) => { if (c.isMesh) { c.material.dispose(); c.geometry?.dispose(); } });
            }
            gltfCacheMap.clear();
            gltfLoadingSet.clear();
            planeMat.dispose();
            planeGeo.dispose();
            renderer.dispose();
            if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
            sceneRef.current    = null;
            planeMeshRef.current = null;
        };
    }, [width, height, landmarksRef]);

    return (
        <div
            ref={containerRef}
            className="absolute inset-0 pointer-events-none"
            style={{ zIndex: 10, transform: mirrored ? 'scaleX(-1)' : 'none' }}
        />
    );
}

// ── Helpers ────────────────────────────────────────────────────────────────

function loadPlaneTexture(frame, mesh, cache, aspectCache) {
    const cached = cache.get(frame.id);
    if (cached) { applyTexture(mesh, cached); return; }

    new THREE.TextureLoader().load(
        frame.assetSrc,
        (texture) => {
            texture.colorSpace = THREE.SRGBColorSpace;
            cache.set(frame.id, texture);
            const img = texture.image;
            if (img?.width && img?.height) aspectCache.set(frame.id, img.height / img.width);
            applyTexture(mesh, texture);
        },
        undefined,
        (err) => console.error('[VirtualTryOn3D] plane texture failed:', err)
    );
}

function applyTexture(mesh, texture) {
    if (mesh?.material) {
        mesh.material.map = texture;
        mesh.material.needsUpdate = true;
    }
}

// ── Head rotation (2.5-D) ─────────────────────────────────────────────────

function calcHeadRotation(landmarks) {
    if (!landmarks || landmarks.length < 264) return new THREE.Quaternion();
    try {
        const mp2v = (lm) => new THREE.Vector3(lm.x, -lm.y, -lm.z);

        const leftEye   = mp2v(landmarks[33]);
        const rightEye  = mp2v(landmarks[263]);
        const chin      = mp2v(landmarks[152]);
        const eyeCenter = new THREE.Vector3().addVectors(leftEye, rightEye).multiplyScalar(0.5);

        const right   = new THREE.Vector3().subVectors(rightEye, leftEye).normalize();
        const faceUp  = new THREE.Vector3().subVectors(eyeCenter, chin).normalize();
        const forward = new THREE.Vector3().crossVectors(right, faceUp).normalize();
        const up      = new THREE.Vector3().crossVectors(forward, right).normalize();

        return new THREE.Quaternion().setFromRotationMatrix(
            new THREE.Matrix4().makeBasis(right, up, forward)
        );
    } catch {
        return new THREE.Quaternion();
    }
}
