'use client';

/* eslint-disable @next/next/no-img-element -- Upload previews use data/blob URLs that next/image should not optimize. */

import { useCallback, useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle, LoaderCircle, Sparkles, Upload, X } from 'lucide-react';
import { useBackgroundRemoval } from '@/hooks/useBackgroundRemoval';
import { useTryOnStore } from '@/stores/useTryOnStore';

const METHOD_LABELS = {
    ai: 'AI cutout ready',
    local: 'Fast cutout ready',
    transparent: 'Transparent image ready',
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
            return progress ? `Preparing cutout ${progress}%` : 'Preparing cutout';
        }

        return METHOD_LABELS[method] ?? 'Cutout preview';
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
        <div className="overflow-hidden rounded-lg border border-white/10 bg-slate-900 text-white shadow-xl shadow-slate-950/30">
            <div className="flex flex-col gap-3 border-b border-white/10 bg-gradient-to-r from-slate-950 via-orange-950/50 to-fuchsia-950/40 px-5 py-4 md:flex-row md:items-center md:justify-between">
                <div>
                    <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-violet-700">
                        <Sparkles size={14} />
                        Custom Glasses Upload
                    </p>
                    <h3 className="mt-1 text-xl font-semibold text-white">
                        Turn your own frame image into a live try-on cutout
                    </h3>
                </div>
                {fileName && (
                    <span className="max-w-full truncate rounded-full border border-white/10 bg-white/10 px-3 py-1 text-xs font-semibold text-slate-200 md:max-w-[260px]">
                        {fileName}
                    </span>
                )}
            </div>

            <div className="p-5">
                {error && (
                    <div className="mb-4 flex items-start gap-3 rounded-lg border border-rose-400/30 bg-rose-500/10 p-3 text-sm text-rose-200">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        <div>
                            <p className="font-semibold">Cutout failed</p>
                            <p>{error}</p>
                        </div>
                    </div>
                )}

                {!originalPreview ? (
                    <div
                        onClick={() => fileInputRef.current?.click()}
                        onDrop={handleDrop}
                        onDragOver={(event) => event.preventDefault()}
                        className="group flex min-h-56 cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-orange-400/40 bg-gradient-to-br from-slate-950 via-orange-950/35 to-cyan-950/40 p-8 text-center transition hover:border-orange-400"
                    >
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-orange-500/15 text-orange-200 shadow-sm transition group-hover:-translate-y-1">
                            <Upload className="h-7 w-7" />
                        </div>
                        <p className="mt-4 text-lg font-semibold text-white">
                            Drop a front-facing glasses image
                        </p>
                        <p className="mt-2 max-w-md text-sm leading-6 text-slate-400">
                            Transparent PNGs apply instantly. Product photos on clean
                            backgrounds are processed with the fast cutout path.
                        </p>
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleFileSelect}
                            className="hidden"
                        />
                    </div>
                ) : (
                    <div className="space-y-5">
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                            <PreviewFrame
                                label="Original"
                                src={originalPreview}
                                alt="Original glasses upload"
                                muted
                            />

                            <div>
                                <div className="mb-2 flex items-center justify-between gap-3">
                                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">
                                        {processedLabel}
                                    </p>
                                    {processedPreview && (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-1 text-xs font-semibold text-emerald-200">
                                            <CheckCircle size={13} />
                                            Ready
                                        </span>
                                    )}
                                </div>

                                {isProcessing ? (
                                    <div className="flex h-56 items-center justify-center rounded-lg border border-white/10 bg-slate-950">
                                        <div className="w-full max-w-xs text-center">
                                            <LoaderCircle className="mx-auto mb-3 h-8 w-8 animate-spin text-orange-600" />
                                            <p className="text-sm font-semibold text-white">
                                                Creating transparent cutout
                                            </p>
                                            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
                                                <div
                                                    className="h-full rounded-full bg-orange-500 transition-all"
                                                    style={{ width: `${progress ?? 24}%` }}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ) : processedPreview ? (
                                    <PreviewFrame
                                        src={processedPreview}
                                        alt="Glasses with transparent background"
                                        checker
                                    />
                                ) : (
                                    <div className="flex h-56 items-center justify-center rounded-lg border border-rose-400/30 bg-rose-500/10 px-6 text-center text-sm text-rose-200">
                                        Use a cleaner front-facing image for a sharper try-on cutout.
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <button
                                onClick={handleApply}
                                disabled={isProcessing || !processedPreview}
                                className="inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-orange-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-slate-500"
                            >
                                <CheckCircle className="h-4 w-4" />
                                Apply to Live Try-On
                            </button>
                            <button
                                onClick={handleClear}
                                className="inline-flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10 hover:text-rose-200 active:scale-[0.98]"
                            >
                                <X className="h-4 w-4" />
                                Clear Upload
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function PreviewFrame({ label, src, alt, checker = false, muted = false }) {
    return (
        <div>
            {label && (
                <p className="mb-2 text-xs font-bold uppercase tracking-[0.16em] text-slate-400">
                    {label}
                </p>
            )}
            <div
                className={`flex h-56 items-center justify-center overflow-hidden rounded-lg border border-white/10 ${
                    muted ? 'bg-slate-950' : 'bg-slate-900'
                }`}
                style={
                    checker
                        ? {
                              background:
                                  'repeating-conic-gradient(rgba(148,163,184,0.22) 0% 25%, rgba(15,23,42,0.96) 0% 50%) 0 0 / 18px 18px',
                          }
                        : undefined
                }
            >
                <img
                    src={src}
                    alt={alt}
                    className="h-full w-full object-contain p-4"
                />
            </div>
        </div>
    );
}
