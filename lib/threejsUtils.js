import * as THREE from 'three';

/**
 * Create a textured plane geometry for glasses
 * @param {number} width - Width in world units
 * @param {number} height - Height in world units
 * @returns {THREE.Mesh} Plane mesh with basic material
 */
export function createGlassesPlane(width = 0.13, height = 0.05) {
    const geometry = new THREE.PlaneGeometry(width, height);
    const material = new THREE.MeshBasicMaterial({
        transparent: true,
        side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geometry, material);
    return mesh;
}

/**
 * Load image texture from URL or Blob
 * @param {string|Blob} source - Image URL or Blob
 * @returns {Promise<THREE.Texture>} Loaded texture
 */
export async function loadImageTexture(source) {
    const textureLoader = new THREE.TextureLoader();

    if (source instanceof Blob) {
        const url = URL.createObjectURL(source);
        try {
            const texture = await new Promise((resolve, reject) => {
                textureLoader.load(url, resolve, undefined, reject);
            });
            return texture;
        } finally {
            URL.revokeObjectURL(url);
        }
    }

    return new Promise((resolve, reject) => {
        textureLoader.load(source, resolve, undefined, reject);
    });
}

/**
 * Update glasses mesh texture
 * @param {THREE.Mesh} mesh - Glasses mesh
 * @param {THREE.Texture} texture - New texture
 */
export function updateGlassesTexture(mesh, texture) {
    if (mesh.material instanceof THREE.MeshBasicMaterial) {
        mesh.material.map = texture;
        mesh.material.needsUpdate = true;
    }
}

/**
 * Apply adjustments to glasses mesh
 * @param {THREE.Mesh} mesh - Glasses mesh
 * @param {Object} adjustments - {size, offsetX, offsetY, rotation}
 */
export function applyGlassesAdjustments(mesh, adjustments) {
    const { size = 1, offsetX = 0, offsetY = 0, rotation = 0 } = adjustments;

    // Apply scale
    mesh.scale.set(size, size, size);

    // Apply position offset (convert from pixels to world units, rough estimate)
    const pixelToWorldScale = 0.0005;
    mesh.position.x = offsetX * pixelToWorldScale;
    mesh.position.y = -offsetY * pixelToWorldScale;

    // Apply Z-rotation (in addition to head rotation from Procrustes)
    mesh.rotationOrder = 'YXZ'; // Maintain proper rotation order
    mesh.rotation.z = (rotation * Math.PI) / 180; // Convert degrees to radians
}

/**
 * Position glasses based on eye landmarks
 * @param {THREE.Mesh} mesh - Glasses mesh
 * @param {Object} leftEye - {x, y, z} normalized coordinates
 * @param {Object} rightEye - {x, y, z} normalized coordinates
 * @param {number} canvasWidth - Canvas width in pixels
 * @param {number} canvasHeight - Canvas height in pixels
 */
export function positionGlassesOnFace(
    mesh,
    leftEye,
    rightEye,
    canvasWidth = 1280,
    canvasHeight = 720
) {
    // Calculate center between eyes
    const centerX = (leftEye.x + rightEye.x) / 2;
    const centerY = (leftEye.y + rightEye.y) / 2;
    const centerZ = (leftEye.z + rightEye.z) / 2;

    // Convert to screen-relative coordinates (-1 to 1)
    const screenX = (centerX - 0.5) * 2;
    const screenY = -(centerY - 0.5) * 2; // Invert Y axis

    // Scale by canvas aspect and apply Z depth
    const aspectRatio = canvasWidth / canvasHeight;
    mesh.position.x = screenX * aspectRatio;
    mesh.position.y = screenY;
    mesh.position.z = centerZ * 0.5; // Slight depth offset from face plane
}

/**
 * Create orthographic camera for face-centered 3D view
 * @param {number} canvasWidth - Canvas width
 * @param {number} canvasHeight - Canvas height
 * @returns {THREE.OrthographicCamera} Configured camera
 */
export function createOrthographicCamera(canvasWidth, canvasHeight) {
    const aspectRatio = canvasWidth / canvasHeight;
    const frustumSize = 1.5;

    const camera = new THREE.OrthographicCamera(
        (-frustumSize * aspectRatio) / 2,
        (frustumSize * aspectRatio) / 2,
        frustumSize / 2,
        -frustumSize / 2,
        0.1,
        1000
    );

    camera.position.z = 1;
    return camera;
}

/**
 * Create basic scene with lighting
 * @returns {THREE.Scene} Configured scene
 */
export function createScene() {
    const scene = new THREE.Scene();

    // Ambient light for general illumination
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    // Directional light for depth
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.6);
    directionalLight.position.set(1, 1, 1);
    scene.add(directionalLight);

    return scene;
}

/**
 * Create WebGL renderer with canvas element
 * @param {number} canvasWidth - Canvas width
 * @param {number} canvasHeight - Canvas height
 * @returns {THREE.WebGLRenderer} Configured renderer
 */
export function createRenderer(canvasWidth, canvasHeight) {
    const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
    });

    renderer.setSize(canvasWidth, canvasHeight);
    renderer.setClearColor(0x000000, 0); // Transparent background
    renderer.setPixelRatio(window.devicePixelRatio || 1);

    return renderer;
}

/**
 * Convert quaternion to Euler angles
 * @param {THREE.Quaternion} quat - Quaternion
 * @returns {Object} {x, y, z} in radians
 */
export function quaternionToEuler(quat) {
    const euler = new THREE.Euler();
    euler.setFromQuaternion(quat, 'YXZ');
    return { x: euler.x, y: euler.y, z: euler.z };
}

/**
 * Calculate head rotation quaternion from 6 key face landmarks
 * Simple approach: extract rotation from landmark positions
 * @param {Array<Object>} landmarks - Full 468 landmarks from MediaPipe
 * @returns {THREE.Quaternion} Head rotation
 */
export function calculateHeadRotationQuaternion(landmarks) {
    // Key landmarks for rotation calculation:
    // 33: Left eye outer corner
    // 263: Right eye outer corner
    // 234: Left ear tragus
    // 454: Right ear tragus (not in standard, use 234 mirror)
    // 1: Nose tip
    // 152: Chin

    if (!landmarks || landmarks.length < 264) {
        return new THREE.Quaternion();
    }

    const leftEye = new THREE.Vector3(landmarks[33].x, landmarks[33].y, landmarks[33].z);
    const rightEye = new THREE.Vector3(
        landmarks[263].x,
        landmarks[263].y,
        landmarks[263].z
    );
    const noseTip = new THREE.Vector3(landmarks[1].x, landmarks[1].y, landmarks[1].z);
    const chin = new THREE.Vector3(landmarks[152].x, landmarks[152].y, landmarks[152].z);

    // Normalize coordinates to 3D space
    const centerEyes = new THREE.Vector3().addVectors(leftEye, rightEye).multiplyScalar(0.5);

    // Calculate forward vector (looking direction)
    const forward = new THREE.Vector3().subVectors(noseTip, centerEyes).normalize();

    // Calculate right vector (left-right tilt)
    const rightVec = new THREE.Vector3().subVectors(rightEye, leftEye).normalize();

    // Calculate up vector via cross product
    const up = new THREE.Vector3().crossVectors(rightVec, forward).normalize();

    // Create rotation matrix from basis vectors
    const matrix = new THREE.Matrix4();
    matrix.makeBasis(rightVec, up, new THREE.Vector3().crossVectors(up, rightVec));

    // Convert matrix to quaternion
    const quat = new THREE.Quaternion();
    quat.setFromRotationMatrix(matrix);

    return quat;
}

/**
 * Smooth quaternion interpolation (SLERP) for stable rotation
 * @param {THREE.Quaternion} current - Current quaternion
 * @param {THREE.Quaternion} target - Target quaternion
 * @param {number} alpha - Interpolation factor (0-1)
 * @returns {THREE.Quaternion} Interpolated quaternion
 */
export function smoothQuaternion(current, target, alpha = 0.1) {
    const result = new THREE.Quaternion();
    result.slerpQuaternions(current, target, alpha);
    return result;
}
