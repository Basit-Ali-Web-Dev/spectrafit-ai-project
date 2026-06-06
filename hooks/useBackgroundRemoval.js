'use client';

import { useCallback, useState } from 'react';

const MAX_WORKING_DIMENSION = 1200;
const CROP_PADDING = 12;
const VISIBLE_ALPHA = 16;
const MIN_TRANSPARENCY_RATIO = 0.015;
const MAX_FAST_BORDER_STD = 52;

export function useBackgroundRemoval() {
    const [isProcessing, setIsProcessing] = useState(false);
    const [progress, setProgress] = useState(null);
    const [method, setMethod] = useState(null);
    const [error, setError] = useState(null);

    const removeBackground = useCallback(async (source) => {
        setIsProcessing(true);
        setProgress(null);
        setMethod(null);
        setError(null);

        try {
            const existing = await normalizeTransparentImage(source);

            if (hasUsefulTransparency(existing.stats)) {
                setMethod('transparent');
                return existing.blob;
            }

            try {
                const fallback = await removeProductBackground(source);
                setMethod('local');
                return fallback.blob;
            } catch (localError) {
                console.warn('[BackgroundRemoval] Fast local removal failed, using AI:', localError);
            }

            try {
                const aiBlob = await removeWithImgly(source, setProgress);
                const normalized = await normalizeTransparentImage(aiBlob);

                if (hasUsefulTransparency(normalized.stats)) {
                    setMethod('ai');
                    return normalized.blob;
                }

                throw new Error('AI background removal returned an opaque image.');
            } catch (aiError) {
                console.warn('[BackgroundRemoval] AI removal failed:', aiError);
                throw new Error('Could not remove the background from this image.');
            }
        } catch (err) {
            const msg = err?.message ?? 'Background removal failed';
            setError(msg);
            throw err;
        } finally {
            setIsProcessing(false);
            setProgress(null);
        }
    }, []);

    return { removeBackground, isProcessing, progress, method, error };
}

async function removeWithImgly(source, setProgress) {
    const mod = await import('@imgly/background-removal');
    const imglyRemoveBackground = mod.default ?? mod.removeBackground;

    if (typeof imglyRemoveBackground !== 'function') {
        throw new Error('Background removal model is unavailable.');
    }

    return imglyRemoveBackground(source, {
        model: 'isnet_quint8',
        output: {
            format: 'image/png',
        },
        progress: (_key, current, total) => {
            if (!total) return;
            setProgress(Math.min(100, Math.round((current / total) * 100)));
        },
    });
}

async function removeProductBackground(source) {
    const { canvas, context } = await drawSourceToCanvas(source);
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    const { width, height } = imageData;

    const borderSamples = getBorderSamples(data, width, height);

    if (!borderSamples.length) {
        throw new Error('Could not sample image background.');
    }

    const background = averageColor(borderSamples);
    const distances = borderSamples.map((sample) => colorDistance(sample, background));
    const meanDistance = average(distances);
    const stdDistance = Math.sqrt(
        average(distances.map((distance) => (distance - meanDistance) ** 2))
    );

    if (stdDistance > MAX_FAST_BORDER_STD) {
        throw new Error('Image background is too complex for fast cleanup.');
    }

    const tolerance = clamp(meanDistance + stdDistance * 2.5 + 34, 46, 128);
    const backgroundMask = floodFillBackground(data, width, height, background, tolerance);

    let removed = 0;
    for (let i = 0; i < backgroundMask.length; i += 1) {
        if (backgroundMask[i]) {
            data[i * 4 + 3] = 0;
            removed += 1;
        }
    }

    featherBackgroundEdges(data, width, height, backgroundMask, background, tolerance);
    normalizeAlpha(data);
    context.putImageData(imageData, 0, 0);

    const stats = getAlphaStats(data);

    if (removed / backgroundMask.length < MIN_TRANSPARENCY_RATIO && !hasUsefulTransparency(stats)) {
        throw new Error('Could not isolate the glasses from the image background.');
    }

    return cropTransparentCanvas(canvas);
}

async function normalizeTransparentImage(source) {
    const { canvas, context } = await drawSourceToCanvas(source);
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const stats = getAlphaStats(imageData.data);

    normalizeAlpha(imageData.data);
    context.putImageData(imageData, 0, 0);

    const cropped = await cropTransparentCanvas(canvas);
    return {
        ...cropped,
        stats,
    };
}

async function drawSourceToCanvas(source) {
    const image = await loadImage(source);
    const scale = Math.min(
        1,
        MAX_WORKING_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight)
    );
    const width = Math.max(1, Math.round(image.naturalWidth * scale));
    const height = Math.max(1, Math.round(image.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d', { willReadFrequently: true });

    if (!context) {
        throw new Error('Canvas is unavailable in this browser.');
    }

    canvas.width = width;
    canvas.height = height;
    context.clearRect(0, 0, width, height);
    context.drawImage(image, 0, 0, width, height);

    return { canvas, context };
}

function loadImage(source) {
    return new Promise((resolve, reject) => {
        const objectUrl = source instanceof Blob ? URL.createObjectURL(source) : null;
        const image = new Image();

        image.onload = () => {
            if (objectUrl) URL.revokeObjectURL(objectUrl);
            resolve(image);
        };
        image.onerror = () => {
            if (objectUrl) URL.revokeObjectURL(objectUrl);
            reject(new Error('Failed to load image for background removal.'));
        };
        image.src = objectUrl ?? source;
    });
}

function getBorderSamples(data, width, height) {
    const samples = [];
    const step = Math.max(1, Math.floor(Math.min(width, height) / 90));

    for (let x = 0; x < width; x += step) {
        addSample(samples, data, x, 0, width);
        addSample(samples, data, x, height - 1, width);
    }

    for (let y = 0; y < height; y += step) {
        addSample(samples, data, 0, y, width);
        addSample(samples, data, width - 1, y, width);
    }

    return samples;
}

function addSample(samples, data, x, y, width) {
    const offset = (y * width + x) * 4;
    const alpha = data[offset + 3];

    if (alpha < VISIBLE_ALPHA) return;

    samples.push({
        r: data[offset],
        g: data[offset + 1],
        b: data[offset + 2],
    });
}

function floodFillBackground(data, width, height, background, tolerance) {
    const total = width * height;
    const mask = new Uint8Array(total);
    const queue = new Int32Array(total);
    let head = 0;
    let tail = 0;

    const tryQueue = (index) => {
        if (mask[index]) return;
        const offset = index * 4;

        if (!isBackgroundLike(data, offset, background, tolerance)) return;

        mask[index] = 1;
        queue[tail] = index;
        tail += 1;
    };

    for (let x = 0; x < width; x += 1) {
        tryQueue(x);
        tryQueue((height - 1) * width + x);
    }

    for (let y = 0; y < height; y += 1) {
        tryQueue(y * width);
        tryQueue(y * width + width - 1);
    }

    while (head < tail) {
        const index = queue[head];
        head += 1;

        const x = index % width;
        const y = Math.floor(index / width);

        if (x > 0) tryQueue(index - 1);
        if (x < width - 1) tryQueue(index + 1);
        if (y > 0) tryQueue(index - width);
        if (y < height - 1) tryQueue(index + width);
    }

    return mask;
}

function isBackgroundLike(data, offset, background, tolerance) {
    const alpha = data[offset + 3];

    if (alpha < VISIBLE_ALPHA) return true;

    const pixel = {
        r: data[offset],
        g: data[offset + 1],
        b: data[offset + 2],
    };
    const distance = colorDistance(pixel, background);
    const brightness = (pixel.r + pixel.g + pixel.b) / 3;
    const saturation = Math.max(pixel.r, pixel.g, pixel.b) - Math.min(pixel.r, pixel.g, pixel.b);
    const backgroundBrightness = (background.r + background.g + background.b) / 3;

    if (distance <= tolerance) return true;
    if (backgroundBrightness > 185 && brightness > 168 && saturation < 72 && distance <= tolerance + 56) {
        return true;
    }

    return pixel.r > 246 && pixel.g > 246 && pixel.b > 246;
}

function featherBackgroundEdges(data, width, height, mask, background, tolerance) {
    const nextAlpha = new Uint8ClampedArray(width * height);

    for (let i = 0; i < nextAlpha.length; i += 1) {
        nextAlpha[i] = data[i * 4 + 3];
    }

    for (let y = 1; y < height - 1; y += 1) {
        for (let x = 1; x < width - 1; x += 1) {
            const index = y * width + x;

            if (mask[index]) continue;

            const touchesBackground =
                mask[index - 1] ||
                mask[index + 1] ||
                mask[index - width] ||
                mask[index + width] ||
                mask[index - width - 1] ||
                mask[index - width + 1] ||
                mask[index + width - 1] ||
                mask[index + width + 1];

            if (!touchesBackground) continue;

            const offset = index * 4;
            const pixel = {
                r: data[offset],
                g: data[offset + 1],
                b: data[offset + 2],
            };
            const distance = colorDistance(pixel, background);

            if (distance < tolerance + 42) {
                const strength = clamp((distance - tolerance) / 42, 0, 1);
                nextAlpha[index] = Math.round(nextAlpha[index] * (0.25 + strength * 0.75));
            }
        }
    }

    for (let i = 0; i < nextAlpha.length; i += 1) {
        data[i * 4 + 3] = nextAlpha[i];
    }
}

async function cropTransparentCanvas(canvas) {
    const context = canvas.getContext('2d', { willReadFrequently: true });
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    const bounds = findVisibleBounds(imageData.data, canvas.width, canvas.height);

    if (!bounds) {
        throw new Error('The processed image has no visible glasses pixels.');
    }

    const cropX = Math.max(0, bounds.minX - CROP_PADDING);
    const cropY = Math.max(0, bounds.minY - CROP_PADDING);
    const cropRight = Math.min(canvas.width, bounds.maxX + CROP_PADDING + 1);
    const cropBottom = Math.min(canvas.height, bounds.maxY + CROP_PADDING + 1);
    const cropWidth = cropRight - cropX;
    const cropHeight = cropBottom - cropY;
    const output = document.createElement('canvas');
    const outputContext = output.getContext('2d');

    if (!outputContext) {
        throw new Error('Canvas is unavailable in this browser.');
    }

    output.width = cropWidth;
    output.height = cropHeight;
    outputContext.drawImage(
        canvas,
        cropX,
        cropY,
        cropWidth,
        cropHeight,
        0,
        0,
        cropWidth,
        cropHeight
    );

    return {
        blob: await canvasToPngBlob(output),
        width: cropWidth,
        height: cropHeight,
    };
}

function findVisibleBounds(data, width, height) {
    let minX = width;
    let minY = height;
    let maxX = -1;
    let maxY = -1;

    for (let y = 0; y < height; y += 1) {
        for (let x = 0; x < width; x += 1) {
            const alpha = data[(y * width + x) * 4 + 3];

            if (alpha <= VISIBLE_ALPHA) continue;

            if (x < minX) minX = x;
            if (y < minY) minY = y;
            if (x > maxX) maxX = x;
            if (y > maxY) maxY = y;
        }
    }

    if (maxX < 0 || maxY < 0) return null;

    return { minX, minY, maxX, maxY };
}

function normalizeAlpha(data) {
    for (let i = 3; i < data.length; i += 4) {
        if (data[i] < 10) {
            data[i] = 0;
        } else if (data[i] > 248) {
            data[i] = 255;
        }
    }
}

function getAlphaStats(data) {
    const total = data.length / 4;
    let transparent = 0;
    let translucent = 0;

    for (let i = 3; i < data.length; i += 4) {
        const alpha = data[i];

        if (alpha < VISIBLE_ALPHA) {
            transparent += 1;
        } else if (alpha < 240) {
            translucent += 1;
        }
    }

    return {
        transparentRatio: transparent / total,
        translucentRatio: translucent / total,
    };
}

function hasUsefulTransparency(stats) {
    return stats.transparentRatio + stats.translucentRatio > MIN_TRANSPARENCY_RATIO;
}

function canvasToPngBlob(canvas) {
    return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
            if (blob) {
                resolve(blob);
            } else {
                reject(new Error('Canvas export failed.'));
            }
        }, 'image/png');
    });
}

function averageColor(samples) {
    const color = samples.reduce(
        (acc, sample) => ({
            r: acc.r + sample.r,
            g: acc.g + sample.g,
            b: acc.b + sample.b,
        }),
        { r: 0, g: 0, b: 0 }
    );

    return {
        r: color.r / samples.length,
        g: color.g / samples.length,
        b: color.b / samples.length,
    };
}

function colorDistance(a, b) {
    return Math.hypot(a.r - b.r, a.g - b.g, a.b - b.b);
}

function average(values) {
    if (!values.length) return 0;
    return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
}
