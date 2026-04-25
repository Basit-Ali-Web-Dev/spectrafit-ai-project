import { buildPersonalizedInsights } from "./aiInsights";
import { formatPrice } from "./productCatalog";

const COLOR_KEYWORDS = [
  "black",
  "blue",
  "brown",
  "gold",
  "green",
  "pink",
  "rose",
  "silver",
  "white",
];

function normalizeText(value) {
  return (value || "").trim().toLowerCase();
}

function includesAny(text, phrases) {
  return phrases.some((phrase) => text.includes(phrase));
}

function getBudgetFromText(text) {
  const patterns = [
    /\$\s?(\d+(?:\.\d+)?)/,
    /under\s+(\d+(?:\.\d+)?)/,
    /below\s+(\d+(?:\.\d+)?)/,
    /less than\s+(\d+(?:\.\d+)?)/,
    /up to\s+(\d+(?:\.\d+)?)/,
    /budget\s+(?:is\s+)?(\d+(?:\.\d+)?)/,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);

    if (match) {
      return Number(match[1]);
    }
  }

  return null;
}

function getRequestedCategory(text) {
  if (text.includes("sunglass")) {
    return "Sunglasses";
  }

  if (text.includes("glasses") || text.includes("eyeglass")) {
    return "Glasses";
  }

  return null;
}

function getRequestedColors(text) {
  return COLOR_KEYWORDS.filter((color) => text.includes(color));
}

function scoreProduct(product, { budget, requestedCategory, requestedColors, selectedFrame, text }) {
  const haystack = [
    product.name,
    product.category,
    product.description,
    product.color,
    product.tag,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  let score = 0;

  if (requestedCategory && product.category === requestedCategory) {
    score += 6;
  } else if (!requestedCategory && selectedFrame?.category === product.category) {
    score += 3;
  }

  if (requestedColors.length) {
    score += requestedColors.some((color) => haystack.includes(color)) ? 5 : -2;
  }

  if (budget !== null) {
    if (product.price <= budget) {
      score += 8 + (budget - product.price) / Math.max(budget, 1);
    } else {
      score -= 8;
    }
  }

  if (selectedFrame?.id === product.id) {
    score += 4;
  }

  if (includesAny(text, ["budget", "affordable", "cheap", "value"]) && product.price <= 150) {
    score += 3;
  }

  if (includesAny(text, ["premium", "luxury", "statement"]) && product.price >= 160) {
    score += 2;
  }

  if (
    includesAny(text, ["daily", "everyday", "office", "work"]) &&
    includesAny(haystack, ["daily", "everyday", "balanced"])
  ) {
    score += 2;
  }

  return score;
}

function getRecommendedProducts({ products, text, selectedFrame }) {
  const budget = getBudgetFromText(text);
  const requestedCategory = getRequestedCategory(text);
  const requestedColors = getRequestedColors(text);
  const scorableProducts = products.filter((product) => typeof product.price === "number");

  const rankedProducts = scorableProducts
    .map((product) => ({
      product,
      score: scoreProduct(product, {
        budget,
        requestedCategory,
        requestedColors,
        selectedFrame,
        text,
      }),
    }))
    .sort((left, right) => {
      if (right.score !== left.score) {
        return right.score - left.score;
      }

      return left.product.price - right.product.price;
    });

  const inBudgetProducts =
    budget === null
      ? rankedProducts
      : rankedProducts.filter((entry) => entry.product.price <= budget);

  const chosenProducts = (inBudgetProducts.length ? inBudgetProducts : rankedProducts)
    .slice(0, 3)
    .map((entry) => ({
      id: entry.product.id,
      name: entry.product.name,
      category: entry.product.category,
      description: entry.product.description || "A strong match for your current request.",
      priceLabel: formatPrice(entry.product.price),
    }));

  return {
    budget,
    requestedCategory,
    requestedColors,
    outOfBudget: budget !== null && !inBudgetProducts.length,
    products: chosenProducts,
  };
}

export function buildWelcomeMessage({ selectedFrame, adjustments, analysis }) {
  const insights = buildPersonalizedInsights({
    frame: selectedFrame,
    adjustments,
    analysis,
  });
  const analysisLabel = analysis?.hasFaceData
    ? `I can already see a ${insights.detectedFaceShape.toLowerCase()} face-shape profile from your latest scan.`
    : "I can recommend styles right now, and I get more accurate once you upload a photo or use the live try-on.";

  return {
    text: `I am your AI glasses consultant. Your current frame is ${insights.selectedFrameName}, and it is sitting at a ${insights.perfectMatchScore}% overall match. ${analysisLabel}`,
    cta: analysis?.hasFaceData
      ? { label: "Open AI insights", href: "/ai-insights" }
      : { label: "Open virtual try-on", href: "/virtual-try-on" },
  };
}

export function buildPhotoAnalysisReply({ selectedFrame, adjustments, analysis, products }) {
  const insights = buildPersonalizedInsights({
    frame: selectedFrame,
    adjustments,
    analysis,
  });
  const recommendations = getRecommendedProducts({
    products,
    text: `${selectedFrame?.category ?? "glasses"} recommend`,
    selectedFrame,
  }).products;

  return {
    text: `I analyzed your uploaded photo and estimate a ${insights.detectedFaceShape.toLowerCase()} face shape with ${analysis.symmetryScore}% symmetry. ${insights.selectedFrameName} is currently scoring ${insights.perfectMatchScore}% overall, and the strongest style families for you are ${insights.bestStyles.join(", ")}.`,
    recommendations,
    cta: { label: "Review full AI insights", href: "/ai-insights" },
  };
}

export function buildConsultantReply({
  message,
  selectedFrame,
  adjustments,
  analysis,
  products,
}) {
  const text = normalizeText(message);
  const insights = buildPersonalizedInsights({
    frame: selectedFrame,
    adjustments,
    analysis,
  });

  if (!text) {
    return {
      text: "Ask me about fit, face shape, price, budget, or frame recommendations and I will guide you from your current try-on data.",
    };
  }

  if (includesAny(text, ["hello", "hi", "hey", "salam", "assalam"])) {
    return buildWelcomeMessage({ selectedFrame, adjustments, analysis });
  }

  if (includesAny(text, ["buy", "purchase", "cart", "checkout"])) {
    return {
      text: `You can buy frames from the product cards with the cart icon. If you want the closest purchase option to your current try-on, start with ${selectedFrame?.name ?? "the selected frame"}${selectedFrame?.price ? ` at ${formatPrice(selectedFrame.price)}` : ""}.`,
      cta: { label: "Browse virtual try-on frames", href: "/virtual-try-on" },
    };
  }

  if (
    includesAny(text, [
      "face shape",
      "what suits",
      "suit me",
      "my face",
      "best style",
      "shape",
    ])
  ) {
    if (!analysis?.hasFaceData) {
      return {
        text: `I do not have a live face scan yet, so I am using your selected frame only. Upload a photo here or open the virtual try-on to unlock a more accurate face-shape match. Based on the current frame, the strongest families to explore are ${insights.bestStyles.join(", ")}.`,
        cta: { label: "Open virtual try-on", href: "/virtual-try-on" },
      };
    }

    return {
      text: `Your latest analysis points to a ${insights.detectedFaceShape.toLowerCase()} face shape. The styles I would prioritize are ${insights.bestStyles.join(", ")}, and my main fit note is: ${insights.faceShapeTip}`,
      cta: { label: "Open AI insights", href: "/ai-insights" },
    };
  }

  if (includesAny(text, ["current frame", "selected frame", "this frame", "fit score", "match score"])) {
    return {
      text: `${insights.selectedFrameName} is a ${insights.selectedFrameFamily.toLowerCase()} ${insights.selectedFrameCategory.toLowerCase()} style. Right now it is scoring ${insights.perfectMatchScore}% overall, with ${insights.faceMatchScore}% face match and ${insights.comfortScore}% predicted comfort.${selectedFrame?.price ? ` Price: ${formatPrice(selectedFrame.price)}.` : ""}`,
      cta: { label: "See detailed insights", href: "/ai-insights" },
    };
  }

  if (includesAny(text, ["price", "budget", "recommend", "suggest", "best", "sunglass", "glasses"])) {
    const recommendationSet = getRecommendedProducts({
      products,
      text,
      selectedFrame,
    });

    if (!recommendationSet.products.length) {
      return {
        text: "I could not find a good catalog match for that request yet. Try asking for sunglasses, glasses, a budget like under $150, or a color like black or gold.",
      };
    }

    const intro = recommendationSet.outOfBudget
      ? `I could not keep the picks under ${formatPrice(recommendationSet.budget)}, so these are the closest strong options.`
      : `These are my strongest picks${recommendationSet.requestedCategory ? ` for ${recommendationSet.requestedCategory.toLowerCase()}` : ""} right now.`;

    return {
      text: `${intro} ${recommendationSet.products
        .map((product) => `${product.name} at ${product.priceLabel}`)
        .join(", ")}.`,
      recommendations: recommendationSet.products,
      cta: { label: "Try frames live", href: "/virtual-try-on" },
    };
  }

  if (includesAny(text, ["upload", "photo", "image"])) {
    return {
      text: "Use the upload button below and I will estimate face shape from your photo, then compare it with your current frame and suggest better matches if needed.",
    };
  }

  return {
    text: `I can help in three useful ways right now: explain your current ${insights.selectedFrameName} fit, recommend frames by budget or category, or analyze an uploaded photo for face shape. If you want a quick next step, ask me something like "best sunglasses under $150" or "what suits my face shape?"`,
  };
}
