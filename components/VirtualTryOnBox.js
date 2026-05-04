'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
    Camera,
    CameraOff,
    FlipHorizontal2,
    LoaderCircle,
    Sparkles,
} from "lucide-react";
import { analyzeFaceLandmarks } from "@/lib/aiInsights";
import { useTryOnStore } from "@/stores/useTryOnStore";
import dynamic from 'next/dynamic';

// Dynamically import 3D component to avoid SSR issues
const VirtualTryOn3D = dynamic(() => import('@/components/VirtualTryOn3D'), {
    ssr: false,
    loading: () => (
        <div className="w-full h-full bg-gray-900 rounded-lg flex items-center justify-center">
            <div className="text-center text-white">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
                <p>Loading 3D Try-On...</p>
            </div>
        </div>
    ),
});
import ImageUploadPanel from "@/components/ImageUploadPanel";

const LEFT_OUTER_EYE = 33;
const LEFT_INNER_EYE = 133;
const RIGHT_INNER_EYE = 362;
const RIGHT_OUTER_EYE = 263;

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

    // MediaPipe processing loop for 3D component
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

                // Update analysis for UI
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

                // Start MediaPipe processing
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

    const captureFrame = useCallback(async () => {
        const video = videoRef.current;
        if (!video) return null;

        try {
            const canvas = document.createElement("canvas");
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const context = canvas.getContext("2d");

            if (!context) return null;

            context.drawImage(video, 0, 0);
            return canvas.toDataURL("image/png");
        } catch (error) {
            console.error("Frame capture failed:", error);
            return null;
        }
    }, []);

    // Auto-start camera on mount
    useEffect(() => {
        startCamera();
        return () => {
            teardownCamera();
        };
    }, [startCamera, teardownCamera]);

    return (
        <section className="relative bg-gradient-to-br from-slate-50 to-blue-50 py-12">
            <div className="container mx-auto px-4">
                <div className="max-w-6xl mx-auto">
                    {/* Header */}
                    <div className="text-center mb-8">
                        <h1 className="text-4xl font-bold text-gray-900 mb-4">
                            Virtual Glasses Try-On
                        </h1>
                        <p className="text-lg text-gray-600 mb-6">
                            Experience glasses in 3D with full head rotation tracking
                        </p>

                        {/* Upload Button */}
                        <button
                            onClick={() => setShowUploadPanel(!showUploadPanel)}
                            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition"
                        >
                            <Sparkles className="w-4 h-4" />
                            Upload Custom Glasses
                        </button>
                    </div>

                    {/* Upload Panel */}
                    {showUploadPanel && (
                        <div className="mb-8">
                            <ImageUploadPanel />
                        </div>
                    )}

                    {/* Main Try-On Area */}
                    <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                        <div className="relative aspect-video bg-gray-900">
                            {/* Video Element — live camera feed */}
                            <video
                                ref={videoRef}
                                className="absolute inset-0 w-full h-full object-cover"
                                playsInline
                                muted
                                style={{
                                    transform: cameraFacingMode === "user" ? "scaleX(-1)" : "none",
                                    zIndex: 0,
                                }}
                                width={1280}
                                height={720}
                            />

                            {/* 3D glasses overlay — rendered on top of video */}
                            {cameraState === "ready" && (
                                <VirtualTryOn3D
                                    landmarksRef={latestFaceLandmarksRef}
                                    width={1280}
                                    height={720}
                                    mirrored={cameraFacingMode === "user"}
                                />
                            )}

                            {/* Camera Controls Overlay */}
                            <div className="absolute top-4 right-4 flex gap-2">
                                {cameraState === "ready" ? (
                                    <button
                                        onClick={stopCamera}
                                        className="bg-red-600 hover:bg-red-700 text-white p-3 rounded-full transition"
                                        title="Stop Camera"
                                    >
                                        <CameraOff className="w-5 h-5" />
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => startCamera()}
                                        className="bg-green-600 hover:bg-green-700 text-white p-3 rounded-full transition"
                                        title="Start Camera"
                                    >
                                        <Camera className="w-5 h-5" />
                                    </button>
                                )}

                                <button
                                    onClick={flipCamera}
                                    className="bg-blue-600 hover:bg-blue-700 text-white p-3 rounded-full transition"
                                    title="Flip Camera"
                                >
                                    <FlipHorizontal2 className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Status Indicators */}
                            <div className="absolute top-4 left-4 flex gap-2">
                                {modelState === "loading" && (
                                    <div className="bg-yellow-500 text-white px-3 py-1 rounded-full text-sm flex items-center gap-1">
                                        <LoaderCircle className="w-4 h-4 animate-spin" />
                                        Loading AI Model
                                    </div>
                                )}

                                {trackingState === "searching" && (
                                    <div className="bg-orange-500 text-white px-3 py-1 rounded-full text-sm">
                                        Searching for face...
                                    </div>
                                )}

                                {trackingState === "tracking" && (
                                    <div className="bg-green-500 text-white px-3 py-1 rounded-full text-sm">
                                        Face detected
                                    </div>
                                )}
                            </div>

                            {/* Error Message */}
                            {errorMessage && (
                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                    <div className="bg-white rounded-lg p-6 max-w-md text-center">
                                        <p className="text-red-600 font-semibold mb-2">Camera Error</p>
                                        <p className="text-gray-600 mb-4">{errorMessage}</p>
                                        <button
                                            onClick={() => startCamera()}
                                            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded transition"
                                        >
                                            Try Again
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Frame Info */}
                        <div className="p-6 bg-gray-50 border-t">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="font-semibold text-gray-900">
                                        {uploadedGlasses ? "Custom Glasses" : selectedFrame?.name}
                                    </h3>
                                    <p className="text-sm text-gray-600">
                                        {uploadedGlasses ? "Uploaded by you" : selectedFrame?.description}
                                    </p>
                                </div>
                                {selectedFrame?.price && (
                                    <div className="text-right">
                                        <p className="font-semibold text-gray-900">
                                            {moneyFormatter.format(selectedFrame.price)}
                                        </p>
                                        <p className="text-sm text-gray-600">Starting price</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}