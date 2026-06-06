'use client';

/* eslint-disable @next/next/no-img-element -- Upload previews use data/blob URLs that next/image should not optimize. */

import { useCallback, useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle, LoaderCircle, Upload, X } from 'lucide-react';
import { useBackgroundRemoval } from '@/hooks/useBackgroundRemoval';
import { useTryOnStore } from '@/stores/useTryOnStore';

const METHOD_LABELS = {
    ai: 'AI cutout ready',
    local: 'Cleaned locally',
    transparent: 'Transparent PNG ready',
};

export default function ImageUploadPanel() {
    const [originalPreview, setOriginalPreview] = useState(null);
    const [processedPreview, setProcessedPreview] = useState(null);
    const [processedBlob, setProcessedBlob] = useState(null);
    const [fileName, setFileName] = useState('');
    const fileInputRef = useRef(null);

    const setUploadedGlasses = useTryOnStore((s) => s.setUploadedGlasses);
    const clearUploadedGlasses = useTryOnStore((s) => s.clearUploadedGlasses);

    const { removeBackground, isProcessing, progress, method, error } = useBackgroundRemoval();

    const processedLabel = useMemo(() => {
        if (isProcessing) {
            return progress ? `Removing background ${progress}%` : 'Removing background...';
        }

        return METHOD_LABELS[method] ?? 'Background removed';
    }, [isProcessing, method, progress]);

    const handleFile = useCallback(async (file) => {
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            alert('Please select an image file.');
            return;
        }

        setFileName(file.name);
        setProcessedPreview(null);
        setProcessedBlob(null);

        const reader = new FileReader();
        reader.onload = (event) => setOriginalPreview(event.target?.result ?? null);
        reader.readAsDataURL(file);

        try {
            const blob = await removeBackground(file);
            const url = URL.createObjectURL(blob);
            setProcessedBlob(blob);
            setProcessedPreview(url);
        } catch (err) {
            console.error('[ImageUploadPanel] background removal failed:', err);
            setProcessedBlob(null);
            setProcessedPreview(null);
        }
    }, [removeBackground]);

    const handleFileSelect = useCallback((event) => {
        handleFile(event.target.files?.[0]);
    }, [handleFile]);

    const handleDrop = useCallback((event) => {
        event.preventDefault();
        handleFile(event.dataTransfer.files?.[0]);
    }, [handleFile]);

    const handleApply = useCallback(() => {
        if (!processedBlob || !processedPreview) return;

        const image = new Image();
        const timestamp = new Date().toISOString();

        image.onload = () => {
            setUploadedGlasses({
                blob: processedBlob,
                url: processedPreview,
                width: image.naturalWidth,
                height: image.naturalHeight,
                fileName,
                method,
                timestamp,
                textureKey: `${timestamp}-${fileName || 'custom-glasses'}`,
            });
        };
        image.src = processedPreview;
    }, [fileName, method, processedBlob, processedPreview, setUploadedGlasses]);

    const handleClear = useCallback(() => {
        setOriginalPreview(null);
        setProcessedPreview(null);
        setProcessedBlob(null);
        setFileName('');
        clearUploadedGlasses();

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    }, [clearUploadedGlasses]);

    return (
        <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl">
            <h3 className="text-lg font-semibold mb-4">Upload Custom Glasses</h3>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded p-3 mb-4 text-sm text-red-800 flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    <div>
                        <p className="font-semibold">Background removal failed</p>
                        <p>{error}</p>
                    </div>
                </div>
            )}

            {!originalPreview ? (
                <div
                    onClick={() => fileInputRef.current?.click()}
                    onDrop={handleDrop}
                    onDragOver={(event) => event.preventDefault()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-10 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition"
                >
                    <Upload className="w-10 h-10 mx-auto mb-3 text-gray-400" />
                    <p className="font-semibold text-gray-700 mb-1">Click or drag to upload glasses photo</p>
                    <p className="text-sm text-gray-500">Front-facing product images work best</p>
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
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Original</p>
                            <img
                                src={originalPreview}
                                alt="Original glasses upload"
                                className="w-full rounded border border-gray-200 h-48 object-contain bg-gray-50"
                            />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-gray-500 uppercase mb-2">
                                {processedLabel}
                            </p>
                            {isProcessing ? (
                                <div className="w-full rounded border border-gray-200 bg-gray-50 flex items-center justify-center h-48">
                                    <div className="text-center text-gray-500">
                                        <LoaderCircle className="w-8 h-8 animate-spin mx-auto mb-2" />
                                        <p className="text-xs">{progress ? `${progress}%` : 'Preparing cutout'}</p>
                                    </div>
                                </div>
                            ) : processedPreview ? (
                                <img
                                    src={processedPreview}
                                    alt="Glasses with transparent background"
                                    className="w-full rounded border border-gray-200 h-48 object-contain"
                                    style={{
                                        background:
                                            'repeating-conic-gradient(#d0d0d0 0% 25%, #ffffff 0% 50%) 0 0 / 16px 16px',
                                    }}
                                />
                            ) : (
                                <div className="w-full rounded border border-red-200 bg-red-50 flex items-center justify-center h-48 px-6 text-center text-sm text-red-700">
                                    Upload another image or use a cleaner front-facing glasses photo.
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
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

            <div className="mt-5 bg-gray-50 rounded p-4 text-xs text-gray-600">
                <p className="font-semibold mb-1">Tips for best results:</p>
                <ul className="list-disc list-inside space-y-1">
                    <li>Use a straight-on glasses image with the full frame visible</li>
                    <li>Transparent PNG uploads apply instantly</li>
                    <li>Plain white, gray, or neutral backgrounds are easiest to clean</li>
                </ul>
            </div>
        </div>
    );
}
