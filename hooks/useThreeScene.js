'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
    createScene,
    createRenderer,
    createOrthographicCamera,
    createGlassesPlane,
    updateGlassesTexture,
    loadImageTexture,
} from '@/lib/threejsUtils';

/**
 * Custom hook for managing Three.js scene lifecycle
 * Handles scene setup, renderer management, and cleanup
 *
 * @param {HTMLCanvasElement|null} canvasRef - Reference to canvas element
 * @param {number} width - Canvas width
 * @param {number} height - Canvas height
 * @returns {Object} Scene management object
 */
export function useThreeScene(canvasRef, width = 1280, height = 720) {
    const sceneRef = useRef(null);
    const rendererRef = useRef(null);
    const cameraRef = useRef(null);
    const glassesRef = useRef(null);
    const backgroundRef = useRef(null);
    const animationIdRef = useRef(null);
    const [isInitialized, setIsInitialized] = useState(false);
    const [error, setError] = useState(null);

    // Initialize scene, renderer, camera
    useEffect(() => {
        if (!canvasRef?.current) return;

        try {
            // Create scene
            const scene = createScene();
            sceneRef.current = scene;

            // Create camera
            const camera = createOrthographicCamera(width, height);
            cameraRef.current = camera;

            // Create renderer
            const renderer = createRenderer(width, height);
            rendererRef.current = renderer;

            // Attach renderer to canvas
            canvasRef.current.appendChild(renderer.domElement);

            // Create initial glasses mesh
            const glasses = createGlassesPlane();
            glasses.position.z = 0.1;
            scene.add(glasses);
            glassesRef.current = glasses;

            setIsInitialized(true);
            setError(null);
        } catch (err) {
            setError(err.message);
            console.error('Three.js initialization failed:', err);
        }

        // Cleanup on unmount
        return () => {
            if (rendererRef.current?.domElement?.parentNode === canvasRef.current) {
                canvasRef.current.removeChild(rendererRef.current.domElement);
            }
            rendererRef.current?.dispose();
            sceneRef.current = null;
            cameraRef.current = null;
            glassesRef.current = null;
        };
    }, [canvasRef, width, height]);

    /**
     * Set or update glasses texture
     * @param {string|Blob|THREE.Texture} source - Image URL, Blob or texture
     */
    const setGlassesTexture = async (source) => {
        if (!glassesRef.current) return;

        try {
            const texture = source instanceof THREE.Texture ? source : await loadImageTexture(source);
            updateGlassesTexture(glassesRef.current, texture);
        } catch (err) {
            console.error('Failed to load glasses texture:', err);
            throw err;
        }
    };

    /**
     * Set or update background texture (video feed)
     * @param {THREE.Texture} texture - Video texture
     */
    const setBackgroundTexture = (texture) => {
        // Background textures are not used in this scene.
        // The camera preview is provided via the HTML video element behind the Three.js overlay.
        return;
    };

    /**
     * Render the scene
     * Should be called each frame
     */
    const render = () => {
        if (sceneRef.current && rendererRef.current && cameraRef.current) {
            rendererRef.current.render(sceneRef.current, cameraRef.current);
        }
    };

    /**
     * Update glasses mesh (position, rotation, scale)
     * @param {Object} updates - {position, quaternion, scale, adjustments}
     */
    const updateGlasses = (updates) => {
        if (!glassesRef.current) return;

        const { position, quaternion, scale, adjustments } = updates;

        if (position) {
            glassesRef.current.position.copy(position);
        }

        if (quaternion) {
            glassesRef.current.quaternion.copy(quaternion);
        }

        if (scale) {
            glassesRef.current.scale.copy(scale);
        }

        if (adjustments) {
            const { size = 1, offsetX = 0, offsetY = 0, rotation = 0 } = adjustments;
            glassesRef.current.scale.set(size, size, size);
            glassesRef.current.position.x += offsetX * 0.0005;
            glassesRef.current.position.y -= offsetY * 0.0005;
            glassesRef.current.rotation.z = (rotation * Math.PI) / 180;
        }
    };

    /**
     * Get current glasses mesh
     */
    const getGlasses = () => glassesRef.current;

    /**
     * Get scene reference
     */
    const getScene = () => sceneRef.current;

    /**
     * Get camera reference
     */
    const getCamera = () => cameraRef.current;

    return {
        isInitialized,
        error,
        render,
        setGlassesTexture,
        setBackgroundTexture,
        updateGlasses,
        getGlasses,
        getScene,
        getCamera,
    };
}
