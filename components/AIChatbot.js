"use client";

import { useState } from "react";

export default function AIChatbot() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* SMALL FLOATING CHAT ICON (BOTTOM LEFT) */}
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-6 left-6 z-50
                   w-12 h-12 rounded-full
                   bg-orange-400 shadow-lg
                   flex items-center justify-center
                   hover:scale-105 active:scale-95 transition"
      >
        🤖
      </button>

      {/* CHATBOT PANEL (BOTTOM RIGHT) */}
      {open && (
        <div
          className="fixed bottom-6 right-6 z-50
                     w-[340px] h-[420px]
                     rounded-2xl
                     bg-linear-to-br from-[#1e2a36] to-[#223645]
                     shadow-2xl
                     flex flex-col text-white"
        >
          {/* HEADER */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-orange-400 flex items-center justify-center text-black font-bold">
                AI
              </div>
              <div>
                <p className="text-sm font-semibold">AI Glasses Consultant</p>
                <p className="text-xs text-green-400">
                  ● Powered by Gemini AI
                </p>
              </div>
            </div>

            <button
              onClick={() => setOpen(false)}
              className="text-gray-300 hover:text-white"
            >
              ✕
            </button>
          </div>

          {/* CHAT BODY */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3 text-sm">
            {/* AI MESSAGE */}
            <div className="bg-white/10 rounded-xl p-3 max-w-[85%]">
              I can analyze your face shape from photos and provide
              personalized glasses recommendations.  
              Upload a photo or ask me anything about eyewear!
              <p className="text-[10px] text-gray-400 mt-1">01:27 AM</p>
            </div>
          </div>

          {/* INPUT AREA */}
          <div className="border-t border-white/10 p-3 space-y-2">
            <button
              className="w-full flex items-center justify-center gap-2
                         bg-white/10 rounded-lg py-2 text-sm
                         hover:bg-white/15 transition"
            >
              📷 Upload photo for AI analysis
            </button>

            <div className="flex gap-2">
              <input
                placeholder="Ask me about glasses or upload a photo..."
                className="flex-1 bg-white/10 rounded-lg px-3 py-2 text-sm
                           outline-none placeholder:text-gray-400"
              />
              <button
                className="bg-sky-500 px-4 rounded-lg
                           hover:bg-sky-600 transition"
              >
                ➤
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
