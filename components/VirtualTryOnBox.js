'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    BadgeCheck,
    Camera,
    CameraOff,
    ChevronRight,
    FlipHorizontal2,
    LoaderCircle,
    ScanFace,
    SlidersHorizontal,
    Sparkles,
    Upload,
} from "lucide-react";
import dynamic from "next/dynamic";
import ImageUploadPanel from "@/components/ImageUploadPanel";
import { analyzeFaceLandmarks } from "@/lib/aiInsights";
import { useTryOnStore } from "@/stores/useTryOnStore";

const VirtualTryOn3D = dynamic(() => import("@/components/VirtualTryOn3D"), {
    ssr: false,
    loading: () => (
        <div className="flex h-full w-full items-center justify-center bg-slate-950 text-white">
            <div className="text-center">
                <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                <p className="text-sm text-white/70">Preparing try-on studio</p>
            </div>
        </div>
    ),
});

const moneyFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
});

function loadFaceMeshScript() {
    if (typeof window === "undefined") {
        return Promise.reject(new Error("FaceMesh can only load in the browser."));
    }

    if (window.FaceMesh) {
        return Promise.resolve(window.FaceMesh);
    }

    if (window.__spectraFaceMeshPromise) {
        return window.__spectraFaceMeshPromise;
    }

    window.__spectraFaceMeshPromise = new Promise((resolve, reject) => {
        const existingScript = document.querySelector(
            'script[data-mediapipe-face-mesh="true"]'
        );

        const handleLoad = () => {
            if (window.FaceMesh) {
                resolve(window.FaceMesh);
                return;
            }

            reject(new Error("FaceMesh script loaded but no global was found."));
        };

        const handleError = () => {
            reject(new Error("FaceMesh script failed to load."));
        };

        if (existingScript) {
            existingScript.addEventListener("load", handleLoad, { once: true });
            existingScript.addEventListener("error", handleError, { once: true });
            return;
        }

        const script = document.createElement("script");
        script.src = "/mediapipe/face_mesh/face_mesh.js";
        script.async = true;
        script.dataset.mediapipeFaceMesh = "true";
        script.addEventListener("load", handleLoad, { once: true });
        script.addEventListener("error", handleError, { once: true });
        document.body.appendChild(script);
    });

    return window.__spectraFaceMeshPromise;
}

function getCameraErrorMessage(error) {
    if (error?.name === "NotAllowedError") {
        return "Camera access was blocked. Allow camera permission and try again.";
    }

    if (error?.name === "NotFoundError") {
        return "No camera was found on this device.";
    }

    return "We could not start the live try-on camera.";
}

export default function VirtualTryOnBox() {
    const frames = useTryOnStore((state) => state.frames);
    const selectedFrameId = useTryOnStore((state) => state.selectedFrameId);
    const adjustments = useTryOnStore((state) => state.adjustments);
    const setAnalysis = useTryOnStore((state) => state.setAnalysis);
    const uploadedGlasses = useTryOnStore((state) => state.uploadedGlasses);

    const selectedFrame = useMemo(
        () => frames.find((frame) => frame.id === selectedFrameId) ?? frames[0],
        [frames, selectedFrameId]
    );

    const videoRef = useRef(null);
    const streamRef = useRef(null);
    const detectorRef = useRef(null);
    const loadingDetectorRef = useRef(null);
    const animationFrameRef = useRef(null);
    const isRunningRef = useRef(false);
    const isProcessingRef = useRef(false);
    const hasRequestedCameraRef = useRef(false);
    const latestFaceLandmarksRef = useRef(null);
    const trackingStateRef = useRef("idle");
    const selectedFrameRef = useRef(selectedFrame);
    const adjustmentsRef = useRef(adjustments);
    const lastAnalysisSyncRef = useRef(0);

    const [cameraState, setCameraState] = useState("idle");
    const [modelState, setModelState] = useState("idle");
    const [trackingState, setTrackingState] = useState("idle");
    const [cameraFacingMode, setCameraFacingMode] = useState("user");
    const [errorMessage, setErrorMessage] = useState("");
    const [showUploadPanel, setShowUploadPanel] = useState(false);

    const activeName = uploadedGlasses ? "Custom uploaded glasses" : selectedFrame?.name;
    const activeDescription = uploadedGlasses
        ? "Transparent cutout applied to the live try-on."
        : selectedFrame?.recommendationSummary ?? selectedFrame?.description;
    const activeCategory = uploadedGlasses
        ? "Custom upload"
        : selectedFrame?.category ?? "Frame";
    const activeFit = uploadedGlasses
        ? "Manual fit"
        : selectedFrame?.fit ?? "Adaptive fit";
    const activeShapes = uploadedGlasses
        ? "Tune with fit controls"
        : selectedFrame?.bestFaceShapes?.join(", ") ?? "Balanced";

    useEffect(() => {
        selectedFrameRef.current = selectedFrame;
    }, [selectedFrame]);

    useEffect(() => {
        adjustmentsRef.current = adjustments;
    }, [adjustments]);

    const syncTrackingState = useCallback((nextState) => {
        if (trackingStateRef.current !== nextState) {
            trackingStateRef.current = nextState;
            setTrackingState(nextState);
        }
    }, []);

    const teardownCamera = useCallback(() => {
        isRunningRef.current = false;
        isProcessingRef.current = false;

        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
            animationFrameRef.current = null;
        }

        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
        }

        const video = videoRef.current;

        if (video) {
            video.pause();
            video.srcObject = null;
        }

        latestFaceLandmarksRef.current = null;
    }, []);

    const ensureDetector = useCallback(async () => {
        if (detectorRef.current) {
            return detectorRef.current;
        }

        if (loadingDetectorRef.current) {
            return loadingDetectorRef.current;
        }

        loadingDetectorRef.current = (async () => {
            setModelState("loading");

            const FaceMesh = await loadFaceMeshScript();
            const detector = new FaceMesh({
                locateFile: (file) => `/mediapipe/face_mesh/${file}`,
            });

            detector.setOptions({
                maxNumFaces: 1,
                refineLandmarks: true,
                minDetectionConfidence: 0.5,
                minTrackingConfidence: 0.5,
            });
            detector.onResults((results) => {
                latestFaceLandmarksRef.current =
                    results?.multiFaceLandmarks?.[0] ?? null;
            });
            await detector.initialize();

            detectorRef.current = detector;
            setModelState("ready");
            return detector;
        })().catch((error) => {
            setModelState("error");
            loadingDetectorRef.current = null;
            throw error;
        });

        return loadingDetectorRef.current;
    }, []);

    const processFaceLandmarks = useCallback(async () => {
        if (!isRunningRef.current) {
            return;
        }

        const video = videoRef.current;
        const detector = detectorRef.current;

        if (!video || !detector || video.readyState < 2) {
            animationFrameRef.current = requestAnimationFrame(processFaceLandmarks);
            return;
        }

        if (isProcessingRef.current) {
            animationFrameRef.current = requestAnimationFrame(processFaceLandmarks);
            return;
        }

        isProcessingRef.current = true;

        try {
            await detector.send({ image: video });
            const face = latestFaceLandmarksRef.current;

            if (!face?.length) {
                syncTrackingState("searching");
            } else {
                syncTrackingState("tracking");

                const facialAnalysis = analyzeFaceLandmarks(
                    face,
                    video.videoWidth,
                    video.videoHeight
                );

                if (
                    facialAnalysis &&
                    Date.now() - lastAnalysisSyncRef.current > 800
                ) {
                    setAnalysis({
                        ...facialAnalysis,
                        frameId: selectedFrameRef.current?.id ?? null,
                    });
                    lastAnalysisSyncRef.current = Date.now();
                }
            }
        } catch {
            syncTrackingState("searching");
        } finally {
            isProcessingRef.current = false;

            if (isRunningRef.current) {
                animationFrameRef.current = requestAnimationFrame(processFaceLandmarks);
            }
        }
    }, [setAnalysis, syncTrackingState]);

    const startCamera = useCallback(
        async (facingMode = cameraFacingMode) => {
            if (!navigator.mediaDevices?.getUserMedia) {
                setErrorMessage("Camera access is not supported in this browser.");
                return;
            }

            if (hasRequestedCameraRef.current) {
                return;
            }

            hasRequestedCameraRef.current = true;
            setCameraState("requesting");

            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: {
                        facingMode,
                        width: { ideal: 1280 },
                        height: { ideal: 720 },
                    },
                    audio: false,
                });

                streamRef.current = stream;
                const video = videoRef.current;

                if (!video) {
                    throw new Error("Video element not found.");
                }

                video.srcObject = stream;
                video.play();

                await new Promise((resolve) => {
                    video.onloadedmetadata = resolve;
                });

                setCameraState("ready");
                setCameraFacingMode(facingMode);
                setErrorMessage("");

                isRunningRef.current = true;
                await ensureDetector();
                processFaceLandmarks();
            } catch (error) {
                setCameraState("error");
                setErrorMessage(getCameraErrorMessage(error));
                teardownCamera();
            } finally {
                hasRequestedCameraRef.current = false;
            }
        },
        [cameraFacingMode, ensureDetector, processFaceLandmarks, teardownCamera]
    );

    const stopCamera = useCallback(() => {
        setCameraState("idle");
        setTrackingState("idle");
        teardownCamera();
    }, [teardownCamera]);

    const flipCamera = useCallback(async () => {
        const nextFacingMode = cameraFacingMode === "user" ? "environment" : "user";
        await stopCamera();
        await startCamera(nextFacingMode);
    }, [cameraFacingMode, startCamera, stopCamera]);

    useEffect(() => {
        startCamera();
        return () => {
            teardownCamera();
        };
    }, [startCamera, teardownCamera]);

    return (
        <section
            id="virtual-try-on-stage"
            className="relative overflow-hidden bg-slate-950 pt-10 pb-12 text-white"
        >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_82%_12%,rgba(249,115,22,0.24),transparent_28%),radial-gradient(circle_at_16%_72%,rgba(217,70,239,0.14),transparent_30%),linear-gradient(135deg,#020617_0%,#111827_58%,#1e1b4b_100%)]" />
            <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.08)_1px,transparent_1px)] [background-size:48px_48px]" />
            <div className="relative mx-auto max-w-6xl px-5">
                <div className="spectra-rise grid gap-6 lg:grid-cols-[1fr_360px] lg:items-end">
                    <div>
                        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-orange-200 shadow-sm backdrop-blur">
                            <Sparkles size={14} />
                            SpectraFit Studio
                        </div>
                        <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-white md:text-5xl">
                            Try frames live, tune the fit, and preview your own glasses.
                        </h1>
                        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-300">
                            A focused try-on workspace for comparing curated frames,
                            applying custom uploads, and keeping every choice tied to
                            fit-aware recommendations.
                        </p>

                        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                            <button
                                onClick={() => setShowUploadPanel((value) => !value)}
                                className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-orange-700/20 transition hover:bg-orange-600 active:scale-[0.98]"
                            >
                                <Upload size={18} />
                                {showUploadPanel ? "Hide Custom Upload" : "Upload Custom Glasses"}
                            </button>
                            <button
                                onClick={() =>
                                    document
                                        .getElementById("frame-library")
                                        ?.scrollIntoView({ behavior: "smooth", block: "start" })
                                }
                                className="inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/10 px-5 py-3 text-sm font-semibold text-white shadow-sm backdrop-blur transition hover:bg-white/15 active:scale-[0.98]"
                            >
                                Browse Frames
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>

                    <div className="rounded-lg border border-white/10 bg-white/10 p-4 shadow-xl shadow-slate-950/30 backdrop-blur">
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                            Studio Snapshot
                        </p>
                        <div className="mt-3 h-1.5 rounded-full bg-gradient-to-r from-orange-400 via-fuchsia-500 to-sky-400" />
                        <div className="mt-4 space-y-3">
                            <SnapshotRow label="Active frame" value={activeName} />
                            <SnapshotRow label="Category" value={activeCategory} />
                            <SnapshotRow label="Fit profile" value={activeFit} />
                            <SnapshotRow label="Face match" value={activeShapes} />
                        </div>
                    </div>
                </div>

                {showUploadPanel && (
                    <div className="spectra-rise mt-8">
                        <ImageUploadPanel />
                    </div>
                )}

                <div className="spectra-rise-delay mt-8 overflow-hidden rounded-lg border border-white/10 bg-slate-900 shadow-2xl shadow-slate-950/40">
                    <div className="flex flex-col gap-4 border-b border-white/10 bg-slate-900 px-5 py-4 md:flex-row md:items-center md:justify-between">
                        <div className="flex items-start gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-orange-500/15 text-orange-300">
                                <ScanFace size={22} />
                            </div>
                            <div>
                                <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                                    Live Try-On
                                </p>
                                <h2 className="text-xl font-semibold text-white">{activeName}</h2>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2 text-xs font-semibold">
                            <StatusPill
                                label={
                                    cameraState === "ready"
                                        ? "Camera live"
                                        : cameraState === "requesting"
                                            ? "Starting camera"
                                            : "Camera paused"
                                }
                                tone={cameraState === "ready" ? "success" : "neutral"}
                            />
                            <StatusPill
                                label={
                                    trackingState === "tracking"
                                        ? "Face locked"
                                        : trackingState === "searching"
                                            ? "Finding face"
                                            : "Tracking ready"
                                }
                                tone={trackingState === "tracking" ? "success" : "neutral"}
                            />
                        </div>
                    </div>

                    <div className="relative aspect-video bg-slate-950">
                        <video
                            ref={videoRef}
                            className="absolute inset-0 h-full w-full object-cover"
                            playsInline
                            muted
                            style={{
                                transform: cameraFacingMode === "user" ? "scaleX(-1)" : "none",
                                zIndex: 0,
                            }}
                            width={1280}
                            height={720}
                        />

                        {cameraState === "ready" && (
                            <VirtualTryOn3D
                                landmarksRef={latestFaceLandmarksRef}
                                width={1280}
                                height={720}
                                mirrored={cameraFacingMode === "user"}
                            />
                        )}

                        <div className="absolute right-4 top-4 flex gap-2">
                            {cameraState === "ready" ? (
                                <IconButton
                                    onClick={stopCamera}
                                    title="Stop camera"
                                    tone="danger"
                                    icon={<CameraOff className="h-5 w-5" />}
                                />
                            ) : (
                                <IconButton
                                    onClick={() => startCamera()}
                                    title="Start camera"
                                    tone="success"
                                    icon={<Camera className="h-5 w-5" />}
                                />
                            )}

                            <IconButton
                                onClick={flipCamera}
                                title="Flip camera"
                                icon={<FlipHorizontal2 className="h-5 w-5" />}
                            />
                        </div>

                        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                            {modelState === "loading" && (
                                <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-800">
                                    <LoaderCircle className="h-4 w-4 animate-spin text-orange-600" />
                                    Loading face model
                                </div>
                            )}
                            {trackingState === "searching" && (
                                <div className="rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-slate-800">
                                    Aligning frame
                                </div>
                            )}
                            {trackingState === "tracking" && (
                                <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-3 py-1 text-xs font-semibold text-white">
                                    <BadgeCheck size={14} />
                                    Fit synced
                                </div>
                            )}
                        </div>

                        {errorMessage && (
                            <div className="absolute inset-0 flex items-center justify-center bg-slate-950/70 p-5">
                                <div className="max-w-md rounded-lg bg-white p-6 text-center shadow-xl">
                                    <p className="font-semibold text-slate-950">Camera Error</p>
                                    <p className="mt-2 text-sm leading-6 text-slate-600">{errorMessage}</p>
                                    <button
                                        onClick={() => startCamera()}
                                        className="mt-5 inline-flex cursor-pointer items-center justify-center rounded-lg bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-600"
                                    >
                                        Try Again
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="grid gap-4 bg-slate-900 px-5 py-5 md:grid-cols-[1fr_auto] md:items-center">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-700">
                                Now trying
                            </p>
                            <h3 className="mt-1 text-lg font-semibold text-white">{activeName}</h3>
                            <p className="mt-1 max-w-3xl text-sm leading-6 text-slate-400">
                                {activeDescription}
                            </p>
                        </div>
                        {!uploadedGlasses && selectedFrame?.price && (
                            <div className="rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-right">
                                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                                    Starting at
                                </p>
                                <p className="text-xl font-bold text-white">
                                    {moneyFormatter.format(selectedFrame.price)}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}

function SnapshotRow({ label, value }) {
    return (
        <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-3 last:border-0 last:pb-0">
            <p className="text-sm text-slate-400">{label}</p>
            <p className="max-w-[190px] text-right text-sm font-semibold text-white">{value}</p>
        </div>
    );
}

function StatusPill({ label, tone }) {
    const toneClass =
        tone === "success"
            ? "bg-emerald-500/15 text-emerald-200 border-emerald-400/20"
            : "bg-white/5 text-slate-300 border-white/10";

    return (
        <span className={`rounded-full border px-3 py-1 ${toneClass}`}>
            {label}
        </span>
    );
}

function IconButton({ icon, title, onClick, tone = "neutral" }) {
    const toneClass =
        tone === "danger"
            ? "bg-rose-500 text-white hover:bg-rose-600"
            : tone === "success"
                ? "bg-emerald-500 text-white hover:bg-emerald-600"
                : "bg-white/90 text-slate-800 hover:bg-white";

    return (
        <button
            onClick={onClick}
            title={title}
            className={`inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full shadow-lg transition active:scale-95 ${toneClass}`}
        >
            {icon}
        </button>
    );
}
