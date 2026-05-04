'use client';

import { useCallback, useRef, useState } from 'react';
import { Upload, X, CheckCircle, AlertCircle, LoaderCircle } from 'lucide-react';
import { useBackgroundRemoval } from '@/hooks/useBackgroundRemoval';
import { useTryOnStore } from '@/stores/useTryOnStore';

/**
 * Let the user upload a glasses photo, run AI background removal, then store
 * the transparent-PNG blob in the try-on store so VirtualTryOn3D can use it.
 */
export default function ImageUploadPanel() {
    const [originalPreview, setOriginalPreview] = useState(null); // data-URL for <img>
    const [processedPreview, setProcessedPreview] = useState(null); // object-URL for <img>
    const [processedBlob, setProcessedBlob] = useState(null);
    const [fileName, setFileName] = useState('');
    const fileInputRef = useRef(null);

    const setUploadedGlasses = useTryOnStore((s) => s.setUploadedGlasses);
    const clearUploadedGlasses = useTryOnStore((s) => s.clearUploadedGlasses);

    const { removeBackground, isProcessing, error } = useBackgroundRemoval();

    // ── File selected ────────────────────────────────────────────────────
    const handleFileSelect = useCallback(async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!file.type.startsWith('image/')) {
            alert('Please select an image file (JPG, PNG, WebP).');
            return;
        }

        setFileName(file.name);
        setProcessedPreview(null);
        setProcessedBlob(null);

        // Show original immediately.
        const reader = new FileReader();
        reader.onload = (ev) => setOriginalPreview(ev.target?.result ?? null);
        reader.readAsDataURL(file);

        // Run background removal.
        try {
            const blob = await removeBackground(file);
            const url = URL.createObjectURL(blob);
            setProcessedBlob(blob);
            setProcessedPreview(url);
        } catch {
            // Error already stored in hook's `error` state; show fallback.
            // Let user still apply the original (no bg removal).
            setProcessedBlob(file);
            setProcessedPreview(URL.createObjectURL(file));
        }
    }, [removeBackground]);

    // ── Drag-and-drop ────────────────────────────────────────────────────
    const handleDrop = useCallback((e) => {
        e.preventDefault();
        const file = e.dataTransfer.files?.[0];
        if (file && fileInputRef.current) {
            const dt = new DataTransfer();
            dt.items.add(file);
            fileInputRef.current.files = dt.files;
            fileInputRef.current.dispatchEvent(new Event('change', { bubbles: true }));
        }
    }, []);

    // ── Apply to try-on ──────────────────────────────────────────────────
    const handleApply = useCallback(() => {
        if (!processedBlob) return;

        const img = new Image();
        const url = processedPreview;
        img.onload = () => {
            setUploadedGlasses({
                blob: processedBlob,
                url,
                width: img.naturalWidth,
                height: img.naturalHeight,
                fileName,
                timestamp: new Date().toISOString(),
            });
        };
        img.src = url;
    }, [processedBlob, processedPreview, fileName, setUploadedGlasses]);

    // ── Clear ────────────────────────────────────────────────────────────
    const handleClear = useCallback(() => {
        setOriginalPreview(null);
        setProcessedPreview(null);
        setProcessedBlob(null);
        setFileName('');
        clearUploadedGlasses();
        if (fileInputRef.current) fileInputRef.current.value = '';
    }, [clearUploadedGlasses]);

    return (
        <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl">
            <h3 className="text-lg font-semibold mb-4">Upload Custom Glasses</h3>

            {/* Error notice */}
            {error && (
                <div className="bg-yellow-50 border border-yellow-200 rounded p-3 mb-4 text-sm text-yellow-800 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <div>
                        <p className="font-semibold">Background removal unavailable</p>
                        <p>{error} — the original image will be used instead.</p>
                    </div>
                </div>
            )}

            {/* Drop zone */}
            {!originalPreview ? (
                <div
                    onClick={() => fileInputRef.current?.click()}
                    onDrop={handleDrop}
                    onDragOver={(e) => e.preventDefault()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-10 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition"
                >
                    <Upload className="w-10 h-10 mx-auto mb-3 text-gray-400" />
                    <p className="font-semibold text-gray-700 mb-1">Click or drag to upload glasses photo</p>
                    <p className="text-sm text-gray-500">PNG with transparent background works best</p>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        className="hidden"
                    />
                </div>
            ) : (
                <div className="space-y-4">
                    {/* Previews */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Original</p>
                            <img
                                src={originalPreview}
                                alt="Original"
                                className="w-full rounded border border-gray-200 max-h-48 object-contain bg-gray-50"
                            />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase mb-2">
                                {isProcessing ? 'Removing background…' : 'Background Removed'}
                            </p>
                            {isProcessing ? (
                                <div className="w-full rounded border border-gray-200 max-h-48 bg-gray-50 flex items-center justify-center h-48">
                                    <div className="text-center text-gray-500">
                                        <LoaderCircle className="w-8 h-8 animate-spin mx-auto mb-2" />
                                        <p className="text-xs">AI processing…</p>
                                    </div>
                                </div>
                            ) : processedPreview ? (
                                <img
                                    src={processedPreview}
                                    alt="Background removed"
                                    className="w-full rounded border border-gray-200 max-h-48 object-contain"
                                    style={{
                                        background:
                                            'repeating-conic-gradient(#d0d0d0 0% 25%, #ffffff 0% 50%) 0 0 / 16px 16px',
                                    }}
                                />
                            ) : null}
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-3">
                        <button
                            onClick={handleApply}
                            disabled={isProcessing || !processedPreview}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-semibold py-2 px-4 rounded transition flex items-center justify-center gap-2"
                        >
                            <CheckCircle className="w-4 h-4" />
                            Apply to Try-On
                        </button>
                        <button
                            onClick={handleClear}
                            className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded transition flex items-center justify-center gap-2"
                        >
                            <X className="w-4 h-4" />
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {/* Tips */}
            <div className="mt-5 bg-gray-50 rounded p-4 text-xs text-gray-600">
                <p className="font-semibold mb-1">Tips for best results:</p>
                <ul className="list-disc list-inside space-y-1">
                    <li>Upload a PNG with transparent background for instant results</li>
                    <li>Otherwise, use a plain white or neutral background</li>
                    <li>Shoot glasses face-on under good lighting</li>
                </ul>
            </div>
        </div>
    );
}
