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
const PAGE_GUIDES = Object.freeze({
  "/": {
    label: "home page",
    text: "You are on the SpectraFit home page, where the user can browse the storefront sections, explore product highlights, and jump into the virtual try-on experience.",
    cta: { label: "Open virtual try-on", href: "/virtual-try-on" },
  },
  "/virtual-try-on": {
    label: "virtual try-on page",
    text: "You are on the virtual try-on page, where the user can open the live camera, test frames on the face, adjust size, position, and rotation, and browse the try-on gallery.",
    cta: { label: "Review AI insights", href: "/ai-insights" },
  },
  "/ai-insights": {
    label: "AI insights page",
    text: "You are on the AI insights page, which explains the current frame match, face-shape compatibility, comfort prediction, and styling guidance from the try-on session.",
    cta: { label: "Back to virtual try-on", href: "/virtual-try-on" },
  },
  "/pro-features": {
    label: "pro features page",
    text: "You are on the Pro Features page, which is the best place for post-try-on actions like pro styling tools, exports, and advanced feature workflows.",
    cta: { label: "Open Pro Features", href: "/pro-features" },
  },
  "/premium": {
    label: "premium page",
    text: "You are on the premium page, where the user can review paid plans, upgrade options, and premium-only capabilities.",
    cta: { label: "View premium plans", href: "/premium" },
  },
  "/social": {
    label: "social page",
    text: "You are on the social page, where the user can share and showcase their try-on looks.",
    cta: { label: "Share your look", href: "/social" },
  },
});

function normalizeText(value) {
  return (value || "").trim().toLowerCase();
}

function includesAny(text, phrases) {
  return phrases.some((phrase) => text.includes(phrase));
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function includesAnyWholeWord(text, words) {
  return words.some((word) =>
    new RegExp(`(^|\\s|[?!,.])${escapeRegExp(word)}($|\\s|[?!,.])`).test(text)
  );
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

function isTrendingIntent(text) {
  return (
    includesAny(text, [
      "trend",
      "trending",
      "trendin",
      "popular",
      "hot right now",
      "in trend",
      "viral",
      "best seller",
      "bestseller",
    ]) ||
    /tr[ei]nd/.test(text) ||
    /tring/.test(text)
  );
}

function getTrendingProducts({ products, requestedCategory }) {
  const TRENDING_IDS = [
    "luxury-line",
    "cateye-muse",
    "aviator-air",
    "square-focus",
    "wayfarer-core",
    "round-studio",
  ];

  const filteredProducts = requestedCategory
    ? products.filter((product) => product.category === requestedCategory)
    : products;

  const lookup = new Map(filteredProducts.map((product) => [product.id, product]));

  return TRENDING_IDS.map((id) => lookup.get(id))
    .filter(Boolean)
    .slice(0, 3)
    .map((product) => ({
      id: product.id,
      name: product.name,
      category: product.category,
      description:
        product.description || "A trend-forward pick inside the current SpectraFit lineup.",
      priceLabel: formatPrice(product.price),
    }));
}

function getPageGuide(currentPath) {
  return PAGE_GUIDES[currentPath] || null;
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

export function buildWelcomeMessage({
  selectedFrame,
  adjustments,
  analysis,
  currentPath = "/",
}) {
  const insights = buildPersonalizedInsights({
    frame: selectedFrame,
    adjustments,
    analysis,
  });
  const pageGuide = getPageGuide(currentPath);
  const analysisLabel = analysis?.hasFaceData
    ? `I can already see a ${insights.detectedFaceShape.toLowerCase()} face-shape profile from your latest scan.`
    : "I can recommend styles right now, and I get more accurate once you upload a photo or use the live try-on.";
  const pageLabel = pageGuide
    ? `Right now you are on the ${pageGuide.label}.`
    : "I can guide you through the main SpectraFit flow from browsing to try-on to purchase.";

  return {
    text: `I am your SpectraFit consultant. Your current frame is ${insights.selectedFrameName}, and it is sitting at a ${insights.perfectMatchScore}% overall match. ${pageLabel} ${analysisLabel}`,
    cta: analysis?.hasFaceData
      ? { label: "Open AI insights", href: "/ai-insights" }
      : pageGuide?.cta ?? { label: "Open virtual try-on", href: "/virtual-try-on" },
  };
}

export function buildPhotoAnalysisReply({
  selectedFrame,
  adjustments,
  analysis,
  products,
}) {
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
    text: `I checked your uploaded photo and I would read your face shape as ${insights.detectedFaceShape.toLowerCase()} with ${analysis.symmetryScore}% symmetry. ${insights.selectedFrameName} is currently landing at a ${insights.perfectMatchScore}% overall match, and the style families I would keep closest are ${insights.bestStyles.join(", ")}.`,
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
  currentPath = "/",
}) {
  const text = normalizeText(message);
  const insights = buildPersonalizedInsights({
    frame: selectedFrame,
    adjustments,
    analysis,
  });
  const pageGuide = getPageGuide(currentPath);

  if (!text) {
    return {
      text: "Ask me about fit, face shape, budget, products, or what to do next on this page, and I will guide you through it.",
    };
  }

  if (includesAnyWholeWord(text, ["hello", "hi", "hey", "salam", "assalam"])) {
    return buildWelcomeMessage({
      selectedFrame,
      adjustments,
      analysis,
      currentPath,
    });
  }

  if (
    includesAny(text, [
      "this page",
      "current page",
      "what can i do here",
      "what should i do here",
      "what is this page",
      "where am i",
    ])
  ) {
    if (!pageGuide) {
      return {
        text: "You are inside SpectraFit AI. The main journey is browse a frame, open virtual try-on, fine-tune the fit, review AI insights, and then purchase or move into pro tools.",
        cta: { label: "Open virtual try-on", href: "/virtual-try-on" },
      };
    }

    return {
      text: `${pageGuide.text} If you want the most useful next step, I would suggest ${pageGuide.cta.label.toLowerCase()} next.`,
      cta: pageGuide.cta,
    };
  }

  if (
    includesAny(text, [
      "what next",
      "next step",
      "what should i do next",
      "guide me",
      "help me choose",
    ])
  ) {
    if (!analysis?.hasFaceData) {
      return {
        text: "The strongest next move is to open the live try-on, test a frame on your face, and make a quick size and position adjustment. Once that is done, the AI insights page becomes much more useful.",
        cta: { label: "Open virtual try-on", href: "/virtual-try-on" },
      };
    }

    return {
      text: "You already have enough try-on data for a solid recommendation. I would review the AI insights next, then either purchase the current frame if the score feels right or compare one or two similar styles before checkout.",
      cta: { label: "Open AI insights", href: "/ai-insights" },
    };
  }

  if (includesAny(text, ["buy", "purchase", "cart", "checkout"])) {
    return {
      text: `You can buy frames from the product cards using the cart icon, then finish the order from the cart drawer. If you want the closest purchase option to your current try-on, I would start with ${selectedFrame?.name ?? "the selected frame"}${selectedFrame?.price ? ` at ${formatPrice(selectedFrame.price)}` : ""}.`,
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
        text: `I do not have a live face scan yet, so I am reading this from your selected frame only. Upload a photo here or open the virtual try-on to unlock a more accurate face-shape match. Based on the current frame, I would explore ${insights.bestStyles.join(", ")} first.`,
        cta: { label: "Open virtual try-on", href: "/virtual-try-on" },
      };
    }

    return {
      text: `Your latest analysis points to a ${insights.detectedFaceShape.toLowerCase()} face shape. The styles I would prioritize are ${insights.bestStyles.join(", ")}, and the key fit note for you is this: ${insights.faceShapeTip}`,
      cta: { label: "Open AI insights", href: "/ai-insights" },
    };
  }

  if (includesAny(text, ["current frame", "selected frame", "this frame", "fit score", "match score"])) {
    return {
      text: `${insights.selectedFrameName} is a ${insights.selectedFrameFamily.toLowerCase()} ${insights.selectedFrameCategory.toLowerCase()} style. Right now it is scoring ${insights.perfectMatchScore}% overall, with ${insights.faceMatchScore}% face match and ${insights.comfortScore}% predicted comfort.${selectedFrame?.price ? ` The price is ${formatPrice(selectedFrame.price)}.` : ""}`,
      cta: { label: "See detailed insights", href: "/ai-insights" },
    };
  }

  if (isTrendingIntent(text)) {
    const requestedCategory = getRequestedCategory(text);
    const trendingProducts = getTrendingProducts({
      products,
      requestedCategory,
    });

    if (!trendingProducts.length) {
      return {
        text: "I do not have a strong trending list for that category yet, but I can still recommend the best options by budget, fit, or face shape.",
      };
    }

    return {
      text: `The trend-forward picks I would surface in SpectraFit right now are ${trendingProducts
        .map((product) => `${product.name} at ${product.priceLabel}`)
        .join(", ")}.`,
      recommendations: trendingProducts,
      cta: { label: "Try frames live", href: "/virtual-try-on" },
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
      : `These are the strongest matches I would show you${recommendationSet.requestedCategory ? ` for ${recommendationSet.requestedCategory.toLowerCase()}` : ""} right now.`;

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
      text: "Use the upload button below and I will estimate your face shape from the photo, compare it with your current frame, and tell you if I would keep it or move you toward a better match.",
    };
  }

  if (includesAny(text, ["pro", "export", "filters", "studio"])) {
    return {
      text: "For post-try-on work like export-style actions, pro tools, or studio-style features, the right place is the Pro Features page. That is the page I would use after you are happy with the frame fit.",
      cta: { label: "Open Pro Features", href: "/pro-features" },
    };
  }

  if (includesAny(text, ["premium", "plan", "upgrade", "subscription"])) {
    return {
      text: "If you want to review upgrades or paid capabilities, head to the Premium page. That is where the pricing and premium feature messaging live in SpectraFit.",
      cta: { label: "View premium plans", href: "/premium" },
    };
  }

  if (includesAny(text, ["share", "social", "post my look"])) {
    return {
      text: "If you want to show off the result, the Social page is the right next stop. That is where the share-your-look flow belongs.",
      cta: { label: "Open Social", href: "/social" },
    };
  }

  return {
    text: `I can help with the current ${insights.selectedFrameName} fit, recommend frames by budget or style, explain what this page does, or analyze an uploaded photo for face shape. If you want a quick start, ask me something like "best sunglasses under $150", "what should I do next", or "what suits my face shape?"`,
  };
}
