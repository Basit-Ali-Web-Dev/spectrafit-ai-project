"use client";

import { useEffect } from "react";
import { Eye, ShoppingCart, Upload } from "lucide-react";
import { useAddToCart } from "@/hooks/useAddToCart";
import { useTryOnStore } from "@/stores/useTryOnStore";

const moneyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export default function TryOnFrameGallery() {
  const frames = useTryOnStore((state) => state.frames);
  const selectedFrameId = useTryOnStore((state) => state.selectedFrameId);
  const setSelectedFrame = useTryOnStore((state) => state.setSelectedFrame);
  const addCustomFrame = useTryOnStore((state) => state.addCustomFrame);
  const addToCart = useAddToCart();

  // Load Google's model-viewer web component once
  useEffect(() => {
    if (document.querySelector('script[data-model-viewer]')) return;
    const s = document.createElement('script');
    s.type = 'module';
    s.src = 'https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js';
    s.dataset.modelViewer = '1';
    document.head.appendChild(s);
  }, []);

  const handleTryOn = (frameId) => {
    setSelectedFrame(frameId);
    document
      .getElementById("virtual-try-on-stage")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    addCustomFrame(file);
    event.target.value = "";
    document
      .getElementById("virtual-try-on-stage")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section className="w-full bg-[#eef6f9] py-14">
      <div className="max-w-5xl mx-auto px-6">
        <div className="rounded-xl p-6 bg-white shadow-lg backdrop-blur-xl flex flex-col gap-8">

          <div className="flex flex-col md:flex-row md:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[#1f6f8b]">
                Frame Library
              </p>
              <h3 className="mt-3 text-3xl font-semibold text-slate-900">
                Pick a frame, then jump into the camera
              </h3>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                Click any frame to try it on live via your camera. You can
                also upload your own glasses image (PNG, SVG, or WebP) to
                preview it on your face in real time.
              </p>
            </div>

            <div>
              <label
                htmlFor="custom-frame-upload"
                className="inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-[#1f6f8b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#175469]"
              >
                <Upload size={16} />
                Upload Custom Frame
              </label>
              <input
                id="custom-frame-upload"
                type="file"
                accept="image/png,image/svg+xml,image/webp"
                className="hidden"
                onChange={handleUpload}
              />
            </div>
          </div>

          {/* Gallery of Frames */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 mt-8">
            {frames.map((frame) => {
              const isSelected = frame.id === selectedFrameId;
              const isPurchasable =
                typeof frame.price === "number" && !frame.isCustom;
              const priceLabel =
                typeof frame.price === "number"
                  ? moneyFormatter.format(frame.price)
                  : "Custom upload";

              return (
                <div
                  key={frame.id}
                  className={`rounded-2xl border p-5 flex flex-col transition-all duration-300 ${
                    isSelected
                      ? "border-[#1f6f8b] bg-[#f6fbfd] shadow-xl"
                      : "border-[#d8e6ec] bg-[#eaf4f8] hover:border-slate-300"
                  }`}
                >
                  <div className="rounded-xl mb-5 overflow-hidden relative bg-linear-to-b from-gray-100 to-gray-200" style={{ height: '180px' }}>
                    {frame.glbSrc ? (
                      // eslint-disable-next-line react/no-unknown-property
                      <model-viewer
                        src={frame.glbSrc}
                        auto-rotate
                        rotation-per-second="20deg"
                        camera-controls
                        shadow-intensity="1"
                        exposure="1.1"
                        style={{ width: '100%', height: '100%', backgroundColor: 'transparent' }}
                      />
                    ) : (
                      <img
                        src={frame.previewSrc ?? frame.assetSrc}
                        alt={frame.name}
                        className="w-full h-full object-contain p-4"
                      />
                    )}
                    <span className="absolute top-3 right-3 text-gray-500 text-xs font-medium bg-white/70 px-2 py-0.5 rounded-full">
                      3D
                    </span>
                  </div>

                  <h4 className="font-semibold text-base mb-1">{frame.name}</h4>

                  <p className="font-bold mb-2">{priceLabel}</p>

                  <p className="text-sm text-gray-600 mb-4">{frame.description}</p>

                  <div className="flex gap-3 text-sm mb-6">
                    <span className="bg-orange-400 text-white px-3 py-1 rounded-full">
                      {frame.category}
                    </span>
                    <span className="text-gray-700">{frame.tag}</span>
                  </div>

                  <div className="mt-auto relative flex justify-center">
                    <button
                      onClick={() => handleTryOn(frame.id)}
                      className="flex items-center gap-2 text-sm text-gray-700"
                    >
                      <Eye size={16} />
                      Try On
                    </button>

                    <button
                      onClick={() =>
                        addToCart({
                          id: frame.id,
                          name: frame.name,
                          price: frame.price,
                          image: frame.previewSrc ?? frame.assetSrc,
                        })
                      }
                      disabled={!isPurchasable}
                      className={`absolute right-0 bottom-0 w-10 h-10 flex items-center justify-center rounded-lg text-white ${
                        isPurchasable
                          ? "bg-green-500"
                          : "bg-slate-300 cursor-not-allowed"
                      }`}
                    >
                      <ShoppingCart size={18} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
