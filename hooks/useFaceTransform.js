'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { calculateHeadRotationQuaternion, smoothQuaternion } from '@/lib/threejsUtils';

/**
 * Custom hook for calculating head rotation from MediaPipe face landmarks
 * Converts 3D landmarks to rotation quaternion for 3D glasses positioning
 *
 * @param {Array<Object>} landmarks - MediaPipe 468 face landmarks
 * @param {boolean} enableSmoothing - Apply smoothing to rotations (default: true)
 * @returns {Object} Face transform data
 */
export function useFaceTransform(landmarks, enableSmoothing = true) {
    const [headRotation, setHeadRotation] = useState(new THREE.Quaternion());
    const [eyePosition, setEyePosition] = useState(new THREE.Vector3());
    const [faceTilt, setFaceTilt] = useState({ x: 0, y: 0, z: 0 }); // Euler angles in degrees
    const smoothedRotationRef = useRef(new THREE.Quaternion());
    const lastRotationRef = useRef(new THREE.Quaternion());

    useEffect(() => {
        if (!landmarks || landmarks.length < 264) {
            return;
        }

        try {
            // Calculate head rotation from landmarks
            const newRotation = calculateHeadRotationQuaternion(landmarks);

            // Apply smoothing for stable tracking
            let finalRotation = newRotation;
            if (enableSmoothing) {
                finalRotation = smoothQuaternion(lastRotationRef.current, newRotation, 0.15);
            }

            lastRotationRef.current.copy(finalRotation);
            setHeadRotation(finalRotation);

            // Extract eye position (average of left and right eye landmarks)
            const leftEye = landmarks[33]; // Left eye outer corner
            const rightEye = landmarks[263]; // Right eye outer corner

            const eyePos = new THREE.Vector3(
                (leftEye.x + rightEye.x) / 2,
                (leftEye.y + rightEye.y) / 2,
                (leftEye.z + rightEye.z) / 2
            );

            // Normalize to -1 to 1 range (account for MediaPipe's 0-1 normalized output)
            eyePos.x = (eyePos.x - 0.5) * 2;
            eyePos.y = -(eyePos.y - 0.5) * 2; // Invert Y
            eyePos.z = eyePos.z * 0.5; // Scale Z depth

            setEyePosition(eyePos);

            // Convert quaternion to Euler angles for debugging
            const euler = new THREE.Euler();
            euler.setFromQuaternion(finalRotation, 'YXZ');
            setFaceTilt({
                x: (euler.x * 180) / Math.PI,
                y: (euler.y * 180) / Math.PI,
                z: (euler.z * 180) / Math.PI,
            });
        } catch (err) {
            console.error('Error calculating face transform:', err);
        }
    }, [landmarks, enableSmoothing]);

    /**
     * Calculate interpolated position between two eye landmarks
     * @param {number} leftEyeIndex - MediaPipe landmark index for left eye
     * @param {number} rightEyeIndex - MediaPipe landmark index for right eye
     * @returns {THREE.Vector3} Interpolated position
     */
    const getEyePositionBetweenLandmarks = (leftEyeIndex = 33, rightEyeIndex = 263) => {
        if (!landmarks || landmarks.length <= Math.max(leftEyeIndex, rightEyeIndex)) {
            return new THREE.Vector3();
        }

        const left = landmarks[leftEyeIndex];
        const right = landmarks[rightEyeIndex];

        return new THREE.Vector3(
            (left.x + right.x) / 2,
            (left.y + right.y) / 2,
            (left.z + right.z) / 2
        );
    };

    /**
     * Calculate interpupillary distance (IPD) from eye landmarks
     * Useful for scaling glasses based on face size
     * @returns {number} Distance in normalized units
     */
    const getInterpupillaryDistance = () => {
        if (!landmarks || landmarks.length < 264) return 0.1;

        const leftEye = landmarks[33];
        const rightEye = landmarks[263];

        const dx = rightEye.x - leftEye.x;
        const dy = rightEye.y - leftEye.y;

        return Math.sqrt(dx * dx + dy * dy);
    };

    /**
     * Check if face is detected (confidence)
     * @returns {boolean}
     */
    const isFaceDetected = () => {
        return landmarks && landmarks.length >= 264;
    };

    return {
        headRotation, // THREE.Quaternion
        eyePosition, // THREE.Vector3
        faceTilt, // {x, y, z} in degrees
        getEyePositionBetweenLandmarks,
        getInterpupillaryDistance,
        isFaceDetected,
    };
}
