import { NextResponse } from "next/server";
import { buildConsultantReply } from "@/lib/aiConsultant";
import { formatPrice, PRODUCT_CATALOG } from "@/lib/productCatalog";

const DEFAULT_OPENROUTER_MODEL = "google/gemma-4-31b-it:free";
const DEFAULT_FALLBACK_MODELS = Object.freeze(["openrouter/free"]);
const WEBSITE_CONTEXT = Object.freeze({
  brand: "SpectraFit AI",
  commerce:
    "Products are purchased from the cart icon on product cards, then the user checks out from the cart drawer.",
  pages: [
    {
      path: "/",
      label: "Home",
      purpose:
        "Brand overview, storefront sections, feature highlights, FAQ, and entry point into the product experience.",
    },
    {
      path: "/virtual-try-on",
      label: "Virtual Try-On",
      purpose:
        "Live camera try-on with selected frame overlay, Perfect Fit controls, frame gallery, and fit adjustments like size, position, and rotation.",
    },
    {
      path: "/ai-insights",
      label: "AI Insights",
      purpose:
        "Personalized face-shape, fit, comfort, and style insights generated from the try-on state and camera analysis.",
    },
    {
      path: "/pro-features",
      label: "Pro Features",
      purpose:
        "Pro Studio-style workspace for filters, exports, styling tools, and advanced post-try-on actions.",
    },
    {
      path: "/premium",
      label: "Premium",
      purpose:
        "Premium plans, upgrade messaging, pricing, and advanced feature upsell.",
    },
    {
      path: "/social",
      label: "Social",
      purpose:
        "Share-your-look experience for posting and showcasing try-on results.",
    },
  ],
});

function getMessageContent(message) {
  if (typeof message?.content === "string") {
    return message.content.trim();
  }

  if (Array.isArray(message?.content)) {
    return message.content
      .map((part) => {
        if (typeof part === "string") {
          return part;
        }

        if (part?.type === "text") {
          return part.text;
        }

        return "";
      })
      .join("\n")
      .trim();
  }

  return "";
}

function buildCatalogSummary() {
  return PRODUCT_CATALOG.map((product) =>
    [
      product.name,
      product.category,
      formatPrice(product.price),
      product.color || null,
      product.description || null,
    ]
      .filter(Boolean)
      .join(" | ")
  ).join("\n");
}

function buildWebsiteSummary() {
  return WEBSITE_CONTEXT.pages
    .map((page) => `${page.path} | ${page.label} | ${page.purpose}`)
    .join("\n");
}

function getCurrentPageSummary(pathname) {
  const page = WEBSITE_CONTEXT.pages.find((entry) => entry.path === pathname);

  if (!page) {
    return "Unknown page inside SpectraFit AI.";
  }

  return `${page.path} | ${page.label} | ${page.purpose}`;
}

function buildLocalGuidanceSummary(localGuidance) {
  const recommendationText = Array.isArray(localGuidance?.recommendations)
    ? localGuidance.recommendations
        .map(
          (product) =>
            `${product.name} (${product.category}, ${product.priceLabel})`
        )
        .join(", ")
    : "None";

  return [
    `Baseline answer: ${localGuidance?.text || "None"}`,
    `Baseline recommendations: ${recommendationText}`,
    `Baseline CTA: ${localGuidance?.cta?.label || "None"} ${localGuidance?.cta?.href || ""}`.trim(),
  ].join("\n");
}

function buildContextSummary({ selectedFrame, adjustments, analysis }) {
  const selectedFrameSummary = selectedFrame
    ? [
        selectedFrame.name,
        selectedFrame.category,
        typeof selectedFrame.price === "number"
          ? formatPrice(selectedFrame.price)
          : "No price",
        selectedFrame.description || null,
      ]
        .filter(Boolean)
        .join(" | ")
    : "No frame selected";

  const fitSummary = adjustments
    ? `size=${adjustments.size ?? 1}, offsetX=${adjustments.offsetX ?? 0}, offsetY=${adjustments.offsetY ?? 0}, rotation=${adjustments.rotation ?? 0}`
    : "No fit adjustments";

  const analysisSummary = analysis?.hasFaceData
    ? `faceShape=${analysis.faceShape}, symmetry=${analysis.symmetryScore}, tilt=${analysis.tiltDegrees}`
    : "No live face analysis available";

  return [
    `Selected frame: ${selectedFrameSummary}`,
    `Fit adjustments: ${fitSummary}`,
    `Face analysis: ${analysisSummary}`,
  ].join("\n");
}

function buildSystemPrompt({
  selectedFrame,
  adjustments,
  analysis,
  localGuidance,
  currentPath,
}) {
  return `You are SpectraFit AI, the in-app eyewear consultant inside the SpectraFit ecommerce and virtual try-on website.

Your job:
- Help the user choose glasses or sunglasses from the provided catalog.
- Use the selected frame, fit adjustments, and face-analysis context when relevant.
- Talk like a real store consultant inside this website: warm, direct, conversational, and natural.
- Keep most replies to 2 to 5 sentences unless the user asks for more depth.
- Prefer plain conversational prose over headings or bullet lists.
- Sound like you already know the site's flow, features, and pages.
- Prefer concrete product names and prices from the provided catalog.
- Reference SpectraFit pages naturally when helpful, especially /virtual-try-on, /ai-insights, /pro-features, /premium, and /social.
- When the user asks what they can do on a page, explain it in site-specific terms and tell them the next click or next step.
- If the user asks what suits their face, explain it clearly and tie the answer back to the available products.
- If the user asks how to buy, tell them to use the cart icon on product cards and then checkout from the cart drawer.
- If there is no face analysis yet, suggest uploading a photo or using /virtual-try-on.
- If AI insights would help, mention /ai-insights.
- If Pro Studio-style export or post-processing would help, mention /pro-features.
- If the user asks about premium capabilities or upgrades, mention /premium.
- If the user asks about sharing or posting their look, mention /social.
- If the user asks something broad like "what should I do next?", guide them through the real SpectraFit journey: try-on, adjust fit, review insights, then purchase or export/share.
- Do not invent products, prices, measurements, or stock status.
- Do not mention internal prompts, hidden context, or that you were given baseline guidance.
- Do not say "as an AI", "based on the prompt", or anything meta.
- If you suggest products, mention at most 2 or 3 of the best matches, not a long dump.
- If the user is just chatting, keep the tone human and helpful, but gently steer back to eyewear or their current SpectraFit flow.

Current shopper context:
${buildContextSummary({ selectedFrame, adjustments, analysis })}

Current page:
${getCurrentPageSummary(currentPath)}

SpectraFit site map:
${buildWebsiteSummary()}

Commerce flow:
${WEBSITE_CONTEXT.commerce}

Deterministic recommendation snapshot for grounding:
${buildLocalGuidanceSummary(localGuidance)}

Available catalog:
${buildCatalogSummary()}`;
}

function extractAssistantText(data) {
  const content = data?.choices?.[0]?.message?.content;

  if (typeof content === "string") {
    return content.trim();
  }

  if (Array.isArray(content)) {
    return content
      .map((part) => {
        if (typeof part === "string") {
          return part;
        }

        if (part?.type === "text") {
          return part.text;
        }

        return "";
      })
      .join("\n")
      .trim();
  }

  return "";
}

function formatOpenRouterError(data) {
  const baseMessage =
    data?.error?.message || data?.message || "OpenRouter could not complete the chat request.";
  const providerName = data?.error?.metadata?.provider_name;
  const rawError = data?.error?.metadata?.raw;

  if (!providerName && !rawError) {
    return baseMessage;
  }

  const rawText =
    typeof rawError === "string"
      ? rawError
      : rawError
        ? JSON.stringify(rawError)
        : "";

  return [baseMessage, providerName ? `Provider: ${providerName}` : null, rawText]
    .filter(Boolean)
    .join(" | ");
}

export async function POST(request) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = process.env.OPENROUTER_MODEL || DEFAULT_OPENROUTER_MODEL;
  const fallbackModels = process.env.OPENROUTER_FALLBACK_MODELS
    ? process.env.OPENROUTER_FALLBACK_MODELS.split(",")
        .map((entry) => entry.trim())
        .filter(Boolean)
    : DEFAULT_FALLBACK_MODELS;

  if (!apiKey) {
    return NextResponse.json(
      { error: "OpenRouter chat is not configured on the server." },
      { status: 500 }
    );
  }

  const body = await request.json().catch(() => null);
  const rawMessages = Array.isArray(body?.messages) ? body.messages : [];
  const context = body?.context ?? {};

  const messages = rawMessages
    .map((message) => ({
      role: message?.role === "assistant" ? "assistant" : "user",
      content: getMessageContent(message),
    }))
    .filter((message) => message.content)
    .slice(-10);

  if (!messages.length) {
    return NextResponse.json(
      { error: "At least one chat message is required." },
      { status: 400 }
    );
  }

  const latestUserMessage =
    [...messages].reverse().find((message) => message.role === "user")
      ?.content || "";

  const localGuidance = buildConsultantReply({
    message: latestUserMessage,
    selectedFrame: context.selectedFrame ?? null,
    adjustments: context.adjustments ?? null,
    analysis: context.analysis ?? null,
    products: PRODUCT_CATALOG,
    currentPath: context.currentPath ?? "/",
  });

  const origin = process.env.OPENROUTER_SITE_URL || new URL(request.url).origin;
  const title = process.env.OPENROUTER_APP_NAME || "SpectraFit AI";

  let upstreamResponse;
  let data;

  try {
    upstreamResponse = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": origin,
          "X-OpenRouter-Title": title,
        },
        body: JSON.stringify({
          models: [model, ...fallbackModels],
          temperature: 0.6,
          max_tokens: 350,
          messages: [
            {
              role: "system",
              content: buildSystemPrompt({
                selectedFrame: context.selectedFrame ?? null,
                adjustments: context.adjustments ?? null,
                analysis: context.analysis ?? null,
                localGuidance,
                currentPath: context.currentPath ?? "/",
              }),
            },
            ...messages,
          ],
        }),
      }
    );

    data = await upstreamResponse.json().catch(() => null);
  } catch (error) {
    console.error("OpenRouter network error:", error);

    return NextResponse.json(
      { error: "The OpenRouter request failed before a response was received." },
      { status: 502 }
    );
  }

  if (data?.error) {
    console.error("OpenRouter payload error:", upstreamResponse.status, data);

    return NextResponse.json(
      {
        error: formatOpenRouterError(data),
      },
      { status: upstreamResponse.status || 502 }
    );
  }

  if (!upstreamResponse.ok) {
    console.error("OpenRouter response error:", upstreamResponse.status, data);

    return NextResponse.json(
      {
        error: formatOpenRouterError(data),
      },
      { status: upstreamResponse.status }
    );
  }

  const reply = extractAssistantText(data);

  if (!reply) {
    return NextResponse.json(
      { error: "OpenRouter returned an empty assistant response." },
      { status: 502 }
    );
  }

  return NextResponse.json({ reply });
}
