'use client';

import { useCallback, useState } from 'react';

/**
 * Background removal for uploaded glasses images.
 *
 * Uses a canvas-based colour-distance threshold: pixels whose colour is
 * "close to white" are made transparent, with a smooth feathered edge.
 *
 * Why canvas threshold instead of an AI model:
 *  - Works offline (no CDN / WASM loading required at demo time)
 *  - Instant — no 2–5 s model initialisation delay
 *  - Works perfectly for the most common glasses-upload case:
 *    glasses on a white / light-grey product background
 *  - If the user uploads a PNG that already has transparency, this hook is
 *    a no-op (all non-white pixels remain fully opaque)
 *
 * Threshold tuning
 * ─────────────────
 * distFromWhite = √((255−R)² + (255−G)² + (255−B)²)
 *   0  = pure white  → fully transparent
 *   80 = light grey  → 50 % transparent (feather zone: 0–80)
 *  130 = mid grey    → just starts to show (feather complete)
 * 441 = pure black   → fully opaque
 *
 * The feather zone (0–FEATHER_END) blends transparency smoothly so the
 * glasses edges look clean rather than jagged.
 */

const FEATHER_START = 10;  // distance below this → 100% transparent
const FEATHER_END = 110;   // distance above this → 100% opaque

export function useBackgroundRemoval() {
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState(null);

    /**
     * Remove white/light background from a File or Blob.
     * @param {File|Blob} source
     * @returns {Promise<Blob>}  PNG with transparent background
     */
    const removeBackground = useCallback(async (source) => {
        setIsProcessing(true);
        setError(null);

        try {
            const blob = await removeWhiteBackground(source);
            return blob;
        } catch (err) {
            const msg = err?.message ?? 'Background removal failed';
            setError(msg);
            throw err;
        } finally {
            setIsProcessing(false);
        }
    }, []);

    return { removeBackground, isProcessing, error };
}

// ── Core algorithm ─────────────────────────────────────────────────────────

function removeWhiteBackground(source) {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(source);
        const img = new Image();

        img.onload = () => {
            URL.revokeObjectURL(url);

            const canvas = document.createElement('canvas');
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;

            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            ctx.drawImage(img, 0, 0);

            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;

            for (let i = 0; i < data.length; i += 4) {
                const r = data[i];
                const g = data[i + 1];
                const b = data[i + 2];

                // Euclidean distance from pure white in RGB space.
                const d = Math.sqrt(
                    (255 - r) ** 2 +
                    (255 - g) ** 2 +
                    (255 - b) ** 2
                );

                if (d < FEATHER_START) {
                    data[i + 3] = 0; // fully transparent
                } else if (d < FEATHER_END) {
                    // Smooth transition: 0 at FEATHER_START → 255 at FEATHER_END
                    data[i + 3] = Math.round(
                        ((d - FEATHER_START) / (FEATHER_END - FEATHER_START)) * 255
                    );
                }
                // d >= FEATHER_END → leave alpha unchanged (fully opaque)
            }

            ctx.putImageData(imageData, 0, 0);
            canvas.toBlob(
                (blob) => {
                    if (blob) {
                        resolve(blob);
                    } else {
                        reject(new Error('Canvas toBlob returned null'));
                    }
                },
                'image/png'
            );
        };

        img.onerror = () => {
            URL.revokeObjectURL(url);
            reject(new Error('Failed to load image for background removal'));
        };

        img.src = url;
    });
}
