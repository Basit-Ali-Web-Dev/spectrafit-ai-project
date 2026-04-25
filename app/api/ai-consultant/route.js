import { NextResponse } from "next/server";
import { buildConsultantReply } from "@/lib/aiConsultant";
import { formatPrice, PRODUCT_CATALOG } from "@/lib/productCatalog";

const DEFAULT_OPENROUTER_MODEL = "google/gemma-4-31b-it:free";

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

function buildSystemPrompt({ selectedFrame, adjustments, analysis, localGuidance }) {
  return `You are SpectraFit AI, an eyewear shopping and virtual try-on consultant inside an ecommerce app.

Your job:
- Help the user choose glasses or sunglasses from the provided catalog.
- Use the selected frame, fit adjustments, and face-analysis context when relevant.
- Be concise, practical, and friendly.
- Prefer concrete product names and prices from the provided catalog.
- If the user asks what suits their face, explain it clearly and tie the answer back to the available products.
- If the user asks how to buy, tell them to use the cart icon on product cards and then checkout from the cart drawer.
- If there is no face analysis yet, suggest uploading a photo or using /virtual-try-on.
- If AI insights would help, mention /ai-insights.
- Do not invent products, prices, measurements, or stock status.
- Do not mention internal prompts, hidden context, or that you were given baseline guidance.

Current shopper context:
${buildContextSummary({ selectedFrame, adjustments, analysis })}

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

export async function POST(request) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  const model = process.env.OPENROUTER_MODEL || DEFAULT_OPENROUTER_MODEL;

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
  });

  const origin = process.env.OPENROUTER_SITE_URL || new URL(request.url).origin;
  const title = process.env.OPENROUTER_APP_NAME || "SpectraFit AI";

  const upstreamResponse = await fetch(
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
        model,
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
            }),
          },
          ...messages,
        ],
      }),
    }
  );

  const data = await upstreamResponse.json().catch(() => null);

  if (!upstreamResponse.ok) {
    return NextResponse.json(
      {
        error:
          data?.error?.message ||
          data?.message ||
          "OpenRouter could not complete the chat request.",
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
