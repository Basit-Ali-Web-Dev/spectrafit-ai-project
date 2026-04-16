"use client";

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

function midpoint(pointA, pointB) {
  return {
    x: (pointA.x + pointB.x) / 2,
    y: (pointA.y + pointB.y) / 2,
  };
}

function distance(pointA, pointB) {
  return Math.hypot(pointB.x - pointA.x, pointB.y - pointA.y);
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

export default function VirtualTryOnSection() {
  const frames = useTryOnStore((state) => state.frames);
  const selectedFrameId = useTryOnStore((state) => state.selectedFrameId);
  const adjustments = useTryOnStore((state) => state.adjustments);
  const setAnalysis = useTryOnStore((state) => state.setAnalysis);

  const selectedFrame = useMemo(
    () => frames.find((frame) => frame.id === selectedFrameId) ?? frames[0],
    [frames, selectedFrameId]
  );
  const selectedFrameOverlaySrc =
    selectedFrame?.previewSrc ?? selectedFrame?.assetSrc ?? "";

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const imageRef = useRef(null);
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

  useEffect(() => {
    selectedFrameRef.current = selectedFrame;
  }, [selectedFrame]);

  useEffect(() => {
    adjustmentsRef.current = adjustments;
  }, [adjustments]);

  useEffect(() => {
    if (!selectedFrameOverlaySrc) {
      imageRef.current = null;
      return undefined;
    }

    const image = new Image();

    image.onload = () => {
      imageRef.current = image;
    };

    image.onerror = () => {
      imageRef.current = null;
      setErrorMessage("The selected frame asset could not be loaded.");
    };

    image.src = selectedFrameOverlaySrc;

    return () => {
      if (imageRef.current === image) {
        imageRef.current = null;
      }
    };
  }, [selectedFrameOverlaySrc]);

  const syncTrackingState = useCallback((nextState) => {
    if (trackingStateRef.current !== nextState) {
      trackingStateRef.current = nextState;
      setTrackingState(nextState);
    }
  }, []);

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !context) {
      return;
    }

    context.clearRect(0, 0, canvas.width, canvas.height);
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
    clearCanvas();
  }, [clearCanvas]);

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

  const renderOverlay = useCallback(async () => {
    if (!isRunningRef.current) {
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const detector = detectorRef.current;
    const frameImage = imageRef.current;

    if (!video || !canvas || !detector || !frameImage || video.readyState < 2) {
      animationFrameRef.current = requestAnimationFrame(renderOverlay);
      return;
    }

    if (isProcessingRef.current) {
      animationFrameRef.current = requestAnimationFrame(renderOverlay);
      return;
    }

    isProcessingRef.current = true;

    try {
      if (
        canvas.width !== video.videoWidth ||
        canvas.height !== video.videoHeight
      ) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }

      const context = canvas.getContext("2d");

      if (!context) {
        return;
      }

      context.clearRect(0, 0, canvas.width, canvas.height);
      context.imageSmoothingEnabled = true;
      context.imageSmoothingQuality = "high";

      await detector.send({ image: video });
      const face = latestFaceLandmarksRef.current;

      if (!face?.length) {
        syncTrackingState("searching");
        return;
      }

      const leftOuterLandmark = face[LEFT_OUTER_EYE];
      const leftInnerLandmark = face[LEFT_INNER_EYE];
      const rightInnerLandmark = face[RIGHT_INNER_EYE];
      const rightOuterLandmark = face[RIGHT_OUTER_EYE];

      if (
        !leftOuterLandmark ||
        !leftInnerLandmark ||
        !rightInnerLandmark ||
        !rightOuterLandmark
      ) {
        syncTrackingState("searching");
        return;
      }

      const leftOuter = {
        x: leftOuterLandmark.x * canvas.width,
        y: leftOuterLandmark.y * canvas.height,
      };
      const leftInner = {
        x: leftInnerLandmark.x * canvas.width,
        y: leftInnerLandmark.y * canvas.height,
      };
      const rightInner = {
        x: rightInnerLandmark.x * canvas.width,
        y: rightInnerLandmark.y * canvas.height,
      };
      const rightOuter = {
        x: rightOuterLandmark.x * canvas.width,
        y: rightOuterLandmark.y * canvas.height,
      };

      const leftEye = midpoint(leftOuter, leftInner);
      const rightEye = midpoint(rightOuter, rightInner);
      const eyeDistance = distance(leftEye, rightEye);
      const currentFrame = selectedFrameRef.current;
      const currentAdjustments = adjustmentsRef.current;
      const frameWidth =
        eyeDistance *
        (currentFrame?.frameWidthMultiplier ?? 2.3) *
        currentAdjustments.size;
      const frameAspectRatio =
        frameImage.naturalWidth / frameImage.naturalHeight || 2;
      const frameHeight = frameWidth / frameAspectRatio;
      const frameCenter = midpoint(leftEye, rightEye);
      const rotation =
        Math.atan2(rightEye.y - leftEye.y, rightEye.x - leftEye.x) +
        (currentAdjustments.rotation * Math.PI) / 180;
      const translateX = frameCenter.x + currentAdjustments.offsetX;
      const translateY =
        frameCenter.y +
        eyeDistance * (currentFrame?.verticalOffsetMultiplier ?? 0.11) +
        currentAdjustments.offsetY;
      const facialAnalysis = analyzeFaceLandmarks(
        face,
        canvas.width,
        canvas.height
      );

      syncTrackingState("tracking");

      if (
        facialAnalysis &&
        Date.now() - lastAnalysisSyncRef.current > 800
      ) {
        setAnalysis({
          ...facialAnalysis,
          fitCoverageRatio: Number(
            (
              frameWidth /
              Math.max(facialAnalysis.cheekWidth || canvas.width, 1)
            ).toFixed(2)
          ),
          frameId: currentFrame?.id ?? null,
        });
        lastAnalysisSyncRef.current = Date.now();
      }

      context.save();
      context.translate(translateX, translateY);
      context.rotate(rotation);
      context.drawImage(
        frameImage,
        -frameWidth / 2,
        -frameHeight / 2,
        frameWidth,
        frameHeight
      );
      context.restore();
    } catch {
      syncTrackingState("searching");
    } finally {
      isProcessingRef.current = false;

      if (isRunningRef.current) {
        animationFrameRef.current = requestAnimationFrame(renderOverlay);
      }
    }
  }, [setAnalysis, syncTrackingState]);

  const startCamera = useCallback(
    async (facingMode = cameraFacingMode) => {
      if (!navigator.mediaDevices?.getUserMedia) {
        setErrorMessage("This browser does not support camera access.");
        setCameraState("error");
        return;
      }

      setErrorMessage("");
      setCameraState("requesting");
      syncTrackingState("idle");

      try {
        await ensureDetector();
        teardownCamera();

        const stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode,
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
        });

        streamRef.current = stream;

        const video = videoRef.current;

        if (!video) {
          throw new Error("The camera surface is not ready yet.");
        }

        video.srcObject = stream;

        await new Promise((resolve) => {
          video.onloadedmetadata = () => resolve();
        });

        await video.play();

        setCameraState("live");
        syncTrackingState("searching");
        isRunningRef.current = true;
        animationFrameRef.current = requestAnimationFrame(renderOverlay);
      } catch (error) {
        teardownCamera();
        setCameraState("error");
        setErrorMessage(getCameraErrorMessage(error));
      }
    },
    [cameraFacingMode, ensureDetector, renderOverlay, syncTrackingState, teardownCamera]
  );

  const stopCamera = useCallback(() => {
    teardownCamera();
    setCameraState("idle");
    syncTrackingState("idle");
    setErrorMessage("");
  }, [syncTrackingState, teardownCamera]);

  const flipCamera = useCallback(async () => {
    const nextFacingMode =
      cameraFacingMode === "user" ? "environment" : "user";

    setCameraFacingMode(nextFacingMode);

    if (cameraState === "live") {
      await startCamera(nextFacingMode);
    }
  }, [cameraFacingMode, cameraState, startCamera]);

  useEffect(() => {
    if (hasRequestedCameraRef.current) {
      return;
    }

    hasRequestedCameraRef.current = true;
    void startCamera();
  }, [startCamera]);

  useEffect(() => {
    return () => {
      teardownCamera();
      detectorRef.current?.reset?.();
      void detectorRef.current?.close?.();
    };
  }, [teardownCamera]);

  const priceLabel =
    typeof selectedFrame?.price === "number"
      ? moneyFormatter.format(selectedFrame.price)
      : "Custom upload";

  const statusLabel =
    trackingState === "tracking"
      ? "Locked on face"
      : trackingState === "searching"
        ? "Looking for a face"
        : "Camera ready";

  return (
    <section
      id="virtual-try-on-stage"
      className="relative bg-[#eef7fb] px-6 py-20"
    >
      <div className="mx-auto mb-14 max-w-4xl text-center">
        <h2 className="text-4xl font-bold tracking-tight md:text-5xl">
          <span className="text-[#1f6f8b]">Professional</span>{" "}
          <span className="text-[#d89b2c]">Virtual Try-On</span>
        </h2>

        <p className="mx-auto mt-5 max-w-3xl text-lg text-gray-600">
          Live browser-based eyewear tracking with manual fit controls and
          custom upload support.
        </p>
      </div>

      <div className="mx-auto max-w-5xl">
        <div className="rounded-[32px] border border-white/60 bg-white/70 p-6 shadow-[0_30px_80px_rgba(31,111,139,0.18)] backdrop-blur-xl md:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#1f6f8b]/15 bg-white/75 px-4 py-2 text-sm text-[#1f6f8b]">
                <Sparkles size={16} />
                Real-time eye tracking
              </div>

              <h3 className="mt-5 text-3xl font-semibold text-slate-900">
                {selectedFrame?.name ?? "Choose a frame to begin"}
              </h3>

              <p className="mt-3 max-w-2xl text-base text-slate-600">
                {selectedFrame?.description ??
                  "Select a frame below, allow camera access, and the glasses will follow your face in real time."}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center">
              <button
                onClick={() =>
                  cameraState === "live" ? stopCamera() : startCamera()
                }
                className={`inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold transition ${
                  cameraState === "live"
                    ? "bg-slate-900 text-white hover:bg-slate-800"
                    : "bg-[#1f6f8b] text-white hover:bg-[#175469]"
                }`}
              >
                {cameraState === "live" ? (
                  <>
                    <CameraOff size={16} />
                    Stop Camera
                  </>
                ) : (
                  <>
                    {cameraState === "requesting" ? (
                      <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                      <Camera size={16} />
                    )}
                    {cameraState === "requesting"
                      ? "Opening..."
                      : "Start Camera"}
                  </>
                )}
              </button>

              <button
                onClick={flipCamera}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
              >
                <FlipHorizontal2 size={16} />
                Flip Camera
              </button>
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] border border-[#d5e8f0] bg-linear-to-br from-[#dceef6] via-white to-[#eff7fb] md:aspect-video">
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className={`absolute inset-0 h-full w-full object-cover ${
                  cameraState === "live" ? "opacity-100" : "opacity-0"
                }`}
                style={{ transform: "scaleX(-1)" }}
              />
              <canvas
                ref={canvasRef}
                className="absolute inset-0 h-full w-full"
                style={{ transform: "scaleX(-1)" }}
              />

              {cameraState !== "live" && (
                <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                  <div className="mb-5 rounded-3xl border border-[#1f6f8b]/15 bg-white/80 p-5 shadow-sm">
                    <img
                      src={selectedFrameOverlaySrc}
                      alt={selectedFrame?.name ?? "Selected frame"}
                      className="mx-auto h-20 w-auto object-contain"
                    />
                  </div>
                  <h4 className="text-2xl font-semibold text-slate-900">
                    Start the live camera preview
                  </h4>
                  <p className="mt-3 max-w-xl text-sm text-slate-600">
                    We keep the webcam stream in the browser and render the
                    selected frame directly on top of the face mesh.
                  </p>
                </div>
              )}

              <div className="pointer-events-none absolute inset-0 rounded-[28px] border border-white/40" />

              <div className="absolute left-4 top-4 flex flex-wrap gap-2">
                <StatusChip
                  tone="bg-white/80 text-slate-700"
                  label={
                    modelState === "ready"
                      ? "Tracker ready"
                      : modelState === "loading"
                        ? "Loading tracker"
                        : "Tracker idle"
                  }
                />
                <StatusChip
                  tone="bg-[#1f6f8b] text-white"
                  label={statusLabel}
                />
              </div>

              {errorMessage && (
                <div className="absolute bottom-4 left-4 right-4 rounded-2xl bg-red-500/90 px-4 py-3 text-sm text-white shadow-lg">
                  {errorMessage}
                </div>
              )}
            </div>

            <div className="grid content-start gap-4">
              <InfoCard
                eyebrow="Selected Frame"
                title={selectedFrame?.name ?? "No frame selected"}
                body={selectedFrame?.description ?? "Choose a frame below."}
                footer={`${selectedFrame?.category ?? "Custom"} | ${priceLabel}`}
              />
              <InfoCard
                eyebrow="How It Works"
                title="Auto-fit plus manual tuning"
                body="Eye landmarks control the baseline placement. Size, rotation, and X/Y sliders let you refine the look until it feels natural."
                footer="Best results: face the camera straight on with good light."
              />
              <InfoCard
                eyebrow="Privacy"
                title="Processed on-device"
                body="The camera stays in the browser while the try-on overlay runs locally on the page."
                footer={`Facing mode: ${
                  cameraFacingMode === "user" ? "Front camera" : "Rear camera"
                }`}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function StatusChip({ tone, label }) {
  return (
    <div
      className={`rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm ${tone}`}
    >
      {label}
    </div>
  );
}

function InfoCard({ eyebrow, title, body, footer }) {
  return (
    <div className="rounded-3xl border border-slate-200 bg-white/90 p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#1f6f8b]">
        {eyebrow}
      </p>
      <h4 className="mt-3 text-lg font-semibold text-slate-900">{title}</h4>
      <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
      <p className="mt-4 text-sm font-medium text-slate-700">{footer}</p>
    </div>
  );
}
