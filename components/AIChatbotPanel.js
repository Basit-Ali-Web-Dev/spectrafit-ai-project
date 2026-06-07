"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bot,
  ImageUp,
  LoaderCircle,
  SendHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { analyzeFaceLandmarks } from "@/lib/aiInsights";
import {
  buildConsultantReply,
  buildPhotoAnalysisReply,
  buildWelcomeMessage,
} from "@/lib/aiConsultant";
import { PRODUCT_CATALOG } from "@/lib/productCatalog";
import { useTryOnStore } from "@/stores/useTryOnStore";

function createMessage(role, payload) {
  return {
    id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    role,
    createdAt: Date.now(),
    ...payload,
  };
}

function formatMessageTime(value) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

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

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("The uploaded photo could not be read."));
    };

    image.src = objectUrl;
  });
}

async function analyzeUploadedPhoto(file) {
  const image = await loadImageFromFile(file);
  const FaceMesh = await loadFaceMeshScript();
  const detector = new FaceMesh({
    locateFile: (assetFile) => `/mediapipe/face_mesh/${assetFile}`,
  });

  let detectedFace = null;

  detector.setOptions({
    maxNumFaces: 1,
    refineLandmarks: true,
    minDetectionConfidence: 0.5,
    minTrackingConfidence: 0.5,
  });
  detector.onResults((results) => {
    detectedFace = results?.multiFaceLandmarks?.[0] ?? null;
  });

  try {
    await detector.initialize();
    await detector.send({ image });
  } finally {
    if (typeof detector.close === "function") {
      await detector.close();
    }
  }

  if (!detectedFace?.length) {
    return null;
  }

  return analyzeFaceLandmarks(detectedFace, image.naturalWidth, image.naturalHeight);
}

export default function AIChatbotPanel() {
  const frames = useTryOnStore((state) => state.frames);
  const selectedFrameId = useTryOnStore((state) => state.selectedFrameId);
  const adjustments = useTryOnStore((state) => state.adjustments);
  const storeAnalysis = useTryOnStore((state) => state.analysis);

  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState([]);
  const [photoAnalysis, setPhotoAnalysis] = useState(null);
  const [isAnalyzingPhoto, setIsAnalyzingPhoto] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const bodyRef = useRef(null);
  const fileInputRef = useRef(null);
  const pathname = usePathname();

  const selectedFrame = useMemo(
    () => frames.find((frame) => frame.id === selectedFrameId) ?? frames[0],
    [frames, selectedFrameId]
  );

  const effectiveAnalysis = useMemo(() => {
    const photoMeasuredAt = photoAnalysis?.measuredAt ?? 0;
    const storeMeasuredAt = storeAnalysis?.measuredAt ?? 0;

    return photoMeasuredAt > storeMeasuredAt ? photoAnalysis : storeAnalysis;
  }, [photoAnalysis, storeAnalysis]);

  const welcomePayload = useMemo(
    () =>
      buildWelcomeMessage({
        selectedFrame,
        adjustments,
        analysis: effectiveAnalysis,
        currentPath: pathname,
      }),
    [adjustments, effectiveAnalysis, pathname, selectedFrame]
  );

  useEffect(() => {
    setMessages((currentMessages) => {
      if (!currentMessages.length) {
        return [
          createMessage("assistant", {
            kind: "welcome",
            ...welcomePayload,
          }),
        ];
      }

      if (
        currentMessages.length === 1 &&
        currentMessages[0].role === "assistant" &&
        currentMessages[0].kind === "welcome"
      ) {
        return [
          {
            ...currentMessages[0],
            text: welcomePayload.text,
            cta: welcomePayload.cta,
          },
        ];
      }

      return currentMessages;
    });
  }, [welcomePayload]);

  useEffect(() => {
    if (!open || !bodyRef.current) {
      return;
    }

    bodyRef.current.scrollTo({
      top: bodyRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, open]);

  async function handleSend(event) {
    event.preventDefault();

    const trimmedMessage = draft.trim();

    if (!trimmedMessage || isSending) {
      return;
    }

    const conversationMessages = [
      ...messages
        .filter((message) => message.role === "assistant" || message.role === "user")
        .map((message) => ({
          role: message.role,
          content: message.text,
        })),
      {
        role: "user",
        content: trimmedMessage,
      },
    ];

    setMessages((currentMessages) => [
      ...currentMessages,
      createMessage("user", {
        text: trimmedMessage,
      }),
    ]);
    setDraft("");
    setIsSending(true);

    try {
      const response = await fetch("/api/ai-consultant", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: conversationMessages,
          context: {
            selectedFrame,
            adjustments,
            analysis: effectiveAnalysis,
            currentPath: pathname,
          },
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.reply) {
        throw new Error(
          data?.error || "The live AI consultant is unavailable right now."
        );
      }

      setMessages((currentMessages) => [
        ...currentMessages,
        createMessage("assistant", {
          text: data.reply,
        }),
      ]);
    } catch (error) {
      const fallbackReply = buildConsultantReply({
        message: trimmedMessage,
        selectedFrame,
        adjustments,
        analysis: effectiveAnalysis,
        products: PRODUCT_CATALOG,
        currentPath: pathname,
      });
      const liveModelNote =
        process.env.NODE_ENV === "development"
          ? `\n\nLive model note: ${error?.message || "Unknown upstream error."}`
          : "\n\nI could not reach the live AI model just now, so I answered from the local fitting logic instead.";

      setMessages((currentMessages) => [
        ...currentMessages,
        createMessage("assistant", {
          ...fallbackReply,
          text: `${fallbackReply.text}${liveModelNote}`,
        }),
      ]);
    } finally {
      setIsSending(false);
    }
  }

  async function handlePhotoUpload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    setMessages((currentMessages) => [
      ...currentMessages,
      createMessage("user", {
        text: `Uploaded photo: ${file.name}`,
      }),
    ]);
    setIsAnalyzingPhoto(true);

    try {
      const analyzedPhoto = await analyzeUploadedPhoto(file);

      if (!analyzedPhoto) {
        setMessages((currentMessages) => [
          ...currentMessages,
          createMessage("assistant", {
            text: "I could not detect a clear face in that photo. Try a front-facing image with one visible face and even lighting.",
          }),
        ]);
        return;
      }

      const nextPhotoAnalysis = {
        ...analyzedPhoto,
        measuredAt: Date.now(),
      };

      setPhotoAnalysis(nextPhotoAnalysis);

      setMessages((currentMessages) => [
        ...currentMessages,
        createMessage(
          "assistant",
          buildPhotoAnalysisReply({
            selectedFrame,
            adjustments,
            analysis: nextPhotoAnalysis,
            products: PRODUCT_CATALOG,
          })
        ),
      ]);
    } catch (error) {
      setMessages((currentMessages) => [
        ...currentMessages,
        createMessage("assistant", {
          text:
            error?.message ||
            "The uploaded photo could not be analyzed right now. Please try another image.",
        }),
      ]);
    } finally {
      setIsAnalyzingPhoto(false);
    }
  }

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full bg-orange-500 text-white shadow-lg shadow-orange-700/25 transition hover:scale-105 hover:bg-orange-600 active:scale-95"
          aria-label="Open AI glasses consultant"
        >
          <Bot size={20} />
        </button>
      )}

      {open && (
        <div className="fixed bottom-6 right-6 z-50 flex h-[420px] w-[340px] max-w-[calc(100vw-2rem)] flex-col rounded-lg bg-linear-to-br from-[#1e2a36] to-[#223645] text-white shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-400 text-black">
                <Sparkles size={18} />
              </div>
              <div>
                <p className="text-sm font-semibold">AI Glasses Consultant</p>
                <p className="text-xs text-green-400">Live product and fit guidance</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-gray-300 transition hover:text-white"
              aria-label="Close AI glasses consultant"
            >
              <X size={18} />
            </button>
          </div>

          <div ref={bodyRef} className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            {isSending ? (
              <div className="flex justify-start">
                <div className="max-w-[85%] rounded-xl bg-white/10 p-3 text-white">
                  <div className="flex items-center gap-2">
                    <LoaderCircle size={14} className="animate-spin" />
                    <span>Thinking...</span>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          <div className="space-y-2 border-t border-white/10 p-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isAnalyzingPhoto}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-white/10 py-2 text-sm transition hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isAnalyzingPhoto ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <ImageUp size={16} />
              )}
              {isAnalyzingPhoto
                ? "Analyzing photo..."
                : "Upload photo for AI analysis"}
            </button>

            <form onSubmit={handleSend} className="flex gap-2">
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Ask about fit, budget, or frame recommendations..."
                className="flex-1 rounded-lg bg-white/10 px-3 py-2 text-sm outline-none placeholder:text-gray-400"
                disabled={isSending}
              />
              <button
                type="submit"
                className="rounded-lg bg-sky-500 px-4 transition hover:bg-sky-600 disabled:cursor-not-allowed disabled:opacity-70"
                aria-label="Send message"
                disabled={isSending}
              >
                {isSending ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <SendHorizontal size={16} />
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

function ChatMessage({ message }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] rounded-xl p-3 ${
          isUser ? "bg-sky-500 text-white" : "bg-white/10 text-white"
        }`}
      >
        <p className="whitespace-pre-wrap">{message.text}</p>

        {message.recommendations?.length ? (
          <div className="mt-3 space-y-2">
            {message.recommendations.map((product) => (
              <div key={product.id} className="rounded-lg bg-black/10 p-2">
                <p className="font-medium">{product.name}</p>
                <p className="text-xs text-gray-200">
                  {product.category} | {product.priceLabel}
                </p>
                <p className="mt-1 text-xs text-gray-300">{product.description}</p>
              </div>
            ))}
          </div>
        ) : null}

        {message.cta ? (
          <Link
            href={message.cta.href}
            className="mt-3 inline-flex rounded-lg bg-white/10 px-3 py-2 text-xs font-medium text-white transition hover:bg-white/15"
          >
            {message.cta.label}
          </Link>
        ) : null}

        <p className="mt-2 text-[10px] text-gray-400">
          {formatMessageTime(message.createdAt)}
        </p>
      </div>
    </div>
  );
}
