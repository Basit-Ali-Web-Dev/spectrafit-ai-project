const FRAME_INSIGHT_PROFILES = {
  "aviator-air": {
    family: "Aviator",
    mood: "Confident, travel-ready, and sharp",
    bestFaceShapes: ["Oval", "Square", "Heart"],
    trendBase: 88,
    comfortBase: 86,
    personalizationBase: 84,
    similarStyles: 12,
    trendingNow: 8,
  },
  "wayfarer-core": {
    family: "Wayfarer",
    mood: "Balanced, classic, and everyday-friendly",
    bestFaceShapes: ["Oval", "Round", "Heart"],
    trendBase: 83,
    comfortBase: 91,
    personalizationBase: 88,
    similarStyles: 10,
    trendingNow: 6,
  },
  "round-studio": {
    family: "Round",
    mood: "Editorial, soft, and creative",
    bestFaceShapes: ["Square", "Diamond", "Heart"],
    trendBase: 81,
    comfortBase: 87,
    personalizationBase: 86,
    similarStyles: 9,
    trendingNow: 5,
  },
  "square-focus": {
    family: "Square",
    mood: "Structured, modern, and camera-ready",
    bestFaceShapes: ["Oval", "Round", "Heart"],
    trendBase: 85,
    comfortBase: 88,
    personalizationBase: 87,
    similarStyles: 11,
    trendingNow: 7,
  },
  "cateye-muse": {
    family: "Cateye",
    mood: "Fashion-forward, lifted, and expressive",
    bestFaceShapes: ["Oval", "Heart", "Diamond"],
    trendBase: 90,
    comfortBase: 84,
    personalizationBase: 89,
    similarStyles: 8,
    trendingNow: 9,
  },
  "luxury-line": {
    family: "Oversized",
    mood: "Dramatic, premium, and statement-led",
    bestFaceShapes: ["Oval", "Oblong", "Heart"],
    trendBase: 92,
    comfortBase: 82,
    personalizationBase: 85,
    similarStyles: 7,
    trendingNow: 10,
  },
};

const FACE_SHAPE_STYLE_MAP = {
  Oval: ["Rectangle", "Square", "Aviator"],
  Round: ["Square", "Wayfarer", "Geometric"],
  Square: ["Round", "Oval", "Aviator"],
  Heart: ["Cateye", "Round", "Light Aviator"],
  Oblong: ["Oversized", "Wayfarer", "Tall Rectangle"],
  Triangle: ["Browline", "Aviator", "Cateye"],
  Diamond: ["Oval", "Rimless", "Cateye"],
  Balanced: ["Wayfarer", "Aviator", "Square"],
};

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function round(value, decimals = 2) {
  return Number(value.toFixed(decimals));
}

function distance(pointA, pointB) {
  return Math.hypot(pointB.x - pointA.x, pointB.y - pointA.y);
}

function pointFromLandmark(face, index, width, height) {
  const landmark = face?.[index];

  if (!landmark) {
    return null;
  }

  return {
    x: landmark.x * width,
    y: landmark.y * height,
  };
}

function getAdjustmentPenalty(adjustments) {
  const sizePenalty = Math.abs((adjustments?.size ?? 1) - 1) * 120;
  const offsetPenalty =
    (Math.abs(adjustments?.offsetX ?? 0) + Math.abs(adjustments?.offsetY ?? 0)) *
    0.55;
  const rotationPenalty = Math.abs(adjustments?.rotation ?? 0) * 2.2;

  return sizePenalty + offsetPenalty + rotationPenalty;
}

function getFitAlignmentScore(adjustments) {
  return clamp(100 - getAdjustmentPenalty(adjustments), 62, 99);
}

function getFaceShapeTip(faceShape) {
  switch (faceShape) {
    case "Round":
      return "Angular lines help add definition, so structured frames usually read strongest on your face.";
    case "Square":
      return "Softer curves can balance a stronger jawline and keep the look relaxed.";
    case "Heart":
      return "Frames with lighter lower rims tend to balance a broader forehead nicely.";
    case "Oblong":
      return "Taller or oversized frames can shorten the visual length of the face for a more balanced profile.";
    case "Triangle":
      return "Styles with stronger brow detail can rebalance proportions and lift the upper face.";
    case "Diamond":
      return "Rounded or softly lifted silhouettes usually complement prominent cheek structure well.";
    case "Oval":
      return "Your proportions are flexible, so the best result usually comes from matching the frame mood to the occasion.";
    default:
      return "Run the live try-on camera for a more accurate facial-shape estimate and more tailored guidance.";
  }
}

function getFrameProfile(frame) {
  if (!frame) {
    return {
      family: "Frame",
      mood: "Versatile and wearable",
      bestFaceShapes: ["Balanced"],
      trendBase: 80,
      comfortBase: 84,
      personalizationBase: 82,
      similarStyles: 6,
      trendingNow: 4,
    };
  }

  if (frame.styleFamily || frame.bestFaceShapes || frame.recommendation) {
    return {
      family: frame.styleFamily || frame.frameShape || "Frame",
      mood:
        frame.recommendationSummary ||
        frame.tag ||
        "Versatile and wearable",
      bestFaceShapes: frame.bestFaceShapes || ["Balanced"],
      trendBase: frame.recommendation?.trendBase ?? 80,
      comfortBase: frame.recommendation?.comfortBase ?? 84,
      personalizationBase: frame.recommendation?.personalizationBase ?? 82,
      similarStyles: frame.recommendation?.similarStyles ?? 6,
      trendingNow: frame.recommendation?.trendingNow ?? 4,
    };
  }

  return (
    FRAME_INSIGHT_PROFILES[frame.id] || {
      family: frame.category === "Sunglasses" ? "Sun Frame" : "Optical Frame",
      mood: frame.tag || "Versatile and wearable",
      bestFaceShapes: ["Balanced"],
      trendBase: 78,
      comfortBase: 84,
      personalizationBase: 82,
      similarStyles: 6,
      trendingNow: 4,
    }
  );
}

function toList(value) {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
}

function normalizeToken(value) {
  return String(value ?? "")
    .trim()
    .toLowerCase();
}

function getFrameVocabulary(frame, profile = getFrameProfile(frame)) {
  return [
    frame?.name,
    frame?.category,
    frame?.description,
    frame?.tag,
    frame?.styleFamily,
    frame?.frameShape,
    frame?.lensType,
    frame?.material,
    frame?.fit,
    profile.family,
    ...toList(frame?.bestFaceShapes),
    ...toList(frame?.occasions),
    ...toList(frame?.styleKeywords),
  ]
    .filter(Boolean)
    .flatMap((value) => normalizeToken(value).split(/[^a-z0-9]+/))
    .filter((value) => value.length > 2);
}

function hasStyleMatch(frame, profile, bestStyles) {
  const searchable = normalizeToken(
    [
      frame?.styleFamily,
      frame?.frameShape,
      frame?.category,
      frame?.lensType,
      profile.family,
    ]
      .filter(Boolean)
      .join(" ")
  );

  return bestStyles.some((style) => searchable.includes(normalizeToken(style)));
}

function getStyleAlignmentScore(frame, profile, bestStyles) {
  if (hasStyleMatch(frame, profile, bestStyles)) return 94;
  if (bestStyles.some((style) => normalizeToken(profile.family).includes(normalizeToken(style)))) return 90;
  return 76;
}

function getSimilarityDetails(selectedFrame, candidateFrame) {
  if (!selectedFrame || !candidateFrame) {
    return {
      score: 70,
      sharedTerms: [],
    };
  }

  if (selectedFrame.id === candidateFrame.id) {
    return {
      score: 100,
      sharedTerms: ["selected"],
    };
  }

  const selectedProfile = getFrameProfile(selectedFrame);
  const candidateProfile = getFrameProfile(candidateFrame);
  const selectedTokens = new Set(getFrameVocabulary(selectedFrame, selectedProfile));
  const candidateTokens = new Set(getFrameVocabulary(candidateFrame, candidateProfile));
  const sharedTerms = [...candidateTokens].filter((token) => selectedTokens.has(token));
  let score = 58 + Math.min(sharedTerms.length * 5, 24);

  if (selectedFrame.styleFamily === candidateFrame.styleFamily) score += 18;
  if (selectedFrame.category === candidateFrame.category) score += 8;
  if (selectedFrame.lensType === candidateFrame.lensType) score += 6;

  return {
    score: clamp(Math.round(score), 52, 99),
    sharedTerms,
  };
}

function scoreCatalogFrame({ candidate, selectedFrame, detectedFaceShape, bestStyles, adjustments, analysis }) {
  const profile = getFrameProfile(candidate);
  const fitAlignment = getFitAlignmentScore(adjustments);
  const faceShapeMatch =
    detectedFaceShape === "Balanced" || profile.bestFaceShapes.includes(detectedFaceShape);
  const styleAligned = hasStyleMatch(candidate, profile, bestStyles);
  const shapeScore = faceShapeMatch ? 98 : styleAligned ? 86 : 72;
  const styleScore = getStyleAlignmentScore(candidate, profile, bestStyles);
  const comfortScore = clamp(
    Math.round(
      profile.comfortBase -
        Math.abs((adjustments?.size ?? 1) - 1) * 36 -
        (Math.abs(adjustments?.offsetX ?? 0) + Math.abs(adjustments?.offsetY ?? 0)) *
          0.18
    ),
    62,
    98
  );
  const trendScore = clamp(
    Math.round(
      profile.trendBase +
        (candidate?.recommendation?.trendingNow ?? profile.trendingNow ?? 0) * 0.55 -
        Math.abs(adjustments?.rotation ?? 0) * 0.55
    ),
    64,
    99
  );
  const personalizationScore = clamp(
    Math.round(
      profile.personalizationBase * 0.32 +
        shapeScore * 0.24 +
        styleScore * 0.18 +
        comfortScore * 0.16 +
        (analysis?.symmetryScore || fitAlignment) * 0.1
    ),
    62,
    99
  );
  const matchScore = clamp(
    Math.round(
      personalizationScore * 0.36 +
        comfortScore * 0.22 +
        trendScore * 0.18 +
        shapeScore * 0.16 +
        fitAlignment * 0.08
    ),
    62,
    99
  );
  const similarity = getSimilarityDetails(selectedFrame, candidate);

  return {
    frame: candidate,
    profile,
    faceShapeMatch,
    styleAligned,
    shapeScore,
    styleScore,
    comfortScore,
    trendScore,
    personalizationScore,
    matchScore,
    similarityScore: similarity.score,
    sharedTerms: similarity.sharedTerms,
  };
}

function buildRecommendationReason(scored, type, context) {
  const { frame, profile, faceShapeMatch, styleAligned, sharedTerms } = scored;
  const shape = context.detectedFaceShape;
  const shapeLabel = shape === "Balanced" ? "balanced proportions" : `${shape.toLowerCase()} face proportions`;

  if (type === "trend") {
    const occasion = frame.occasions?.[0] ?? frame.tag ?? "current styling";
    return `${profile.family} demand is high right now, and this frame works especially well for ${occasion.toLowerCase()}.`;
  }

  if (type === "similar") {
    if (frame.styleFamily === context.selectedFrame?.styleFamily) {
      return `Closest to ${context.selectedFrame.name} with the same ${profile.family.toLowerCase()} styling language.`;
    }

    const usefulTerms = sharedTerms
      .filter((term) => term !== "selected")
      .slice(0, 2)
      .join(" and ");

    return usefulTerms
      ? `Shares ${usefulTerms} cues with ${context.selectedFrame?.name ?? "your current frame"}, but gives you a different finish.`
      : `A nearby alternative to ${context.selectedFrame?.name ?? "your current frame"} with a fresh profile.`;
  }

  if (faceShapeMatch) {
    return `${profile.family} geometry is a strong match for ${shapeLabel} and keeps the fit score high.`;
  }

  if (styleAligned) {
    return `${profile.family} aligns with the ${context.bestStyles.slice(0, 2).join(" / ")} styles recommended for ${shapeLabel}.`;
  }

  return `${frame.fit ?? "Balanced fit"} and ${frame.lensType ?? "versatile lens"} make this a useful recommendation across comfort, trend, and style.`;
}

function mapRecommendation(scored, type, context) {
  const { frame, profile } = scored;

  return {
    id: frame.id,
    name: frame.name,
    category: frame.category,
    price: frame.price,
    image: frame.previewSrc ?? frame.assetSrc,
    glbSrc: frame.glbSrc,
    styleFamily: profile.family,
    frameShape: frame.frameShape,
    lensType: frame.lensType,
    fit: frame.fit,
    bestFaceShapes: frame.bestFaceShapes ?? profile.bestFaceShapes,
    occasions: frame.occasions ?? [],
    score:
      type === "trend"
        ? scored.trendScore
        : type === "similar"
          ? scored.similarityScore
          : scored.matchScore,
    matchScore: scored.matchScore,
    trendScore: scored.trendScore,
    comfortScore: scored.comfortScore,
    similarityScore: scored.similarityScore,
    reason: buildRecommendationReason(scored, type, context),
  };
}

export function analyzeFaceLandmarks(face, width, height) {
  const foreheadLeft = pointFromLandmark(face, 103, width, height);
  const foreheadRight = pointFromLandmark(face, 332, width, height);
  const cheekLeft = pointFromLandmark(face, 234, width, height);
  const cheekRight = pointFromLandmark(face, 454, width, height);
  const jawLeft = pointFromLandmark(face, 136, width, height);
  const jawRight = pointFromLandmark(face, 365, width, height);
  const top = pointFromLandmark(face, 10, width, height);
  const chin = pointFromLandmark(face, 152, width, height);
  const eyeLeft = pointFromLandmark(face, 33, width, height);
  const eyeRight = pointFromLandmark(face, 263, width, height);

  if (
    !foreheadLeft ||
    !foreheadRight ||
    !cheekLeft ||
    !cheekRight ||
    !jawLeft ||
    !jawRight ||
    !top ||
    !chin ||
    !eyeLeft ||
    !eyeRight
  ) {
    return null;
  }

  const foreheadWidth = distance(foreheadLeft, foreheadRight);
  const cheekWidth = distance(cheekLeft, cheekRight);
  const jawWidth = distance(jawLeft, jawRight);
  const faceHeight = distance(top, chin);
  const faceHeightToWidth = faceHeight / Math.max(cheekWidth, 1);
  const widthToHeight = cheekWidth / Math.max(faceHeight, 1);
  const jawToForehead = jawWidth / Math.max(foreheadWidth, 1);
  const tiltDegrees =
    (Math.atan2(eyeRight.y - eyeLeft.y, eyeRight.x - eyeLeft.x) * 180) / Math.PI;

  let faceShape = "Oval";

  if (faceHeightToWidth > 1.45) {
    faceShape = "Oblong";
  } else if (foreheadWidth > jawWidth * 1.08) {
    faceShape = "Heart";
  } else if (jawWidth > foreheadWidth * 1.08) {
    faceShape = "Triangle";
  } else if (widthToHeight > 0.82) {
    faceShape = jawToForehead > 0.97 ? "Square" : "Round";
  }

  return {
    hasFaceData: true,
    faceShape,
    foreheadWidth: round(foreheadWidth),
    cheekWidth: round(cheekWidth),
    jawWidth: round(jawWidth),
    faceHeight: round(faceHeight),
    faceHeightToWidth: round(faceHeightToWidth),
    jawToForehead: round(jawToForehead),
    tiltDegrees: round(tiltDegrees, 1),
    symmetryScore: clamp(Math.round(100 - Math.abs(tiltDegrees) * 3.2), 64, 99),
    measuredAt: Date.now(),
  };
}

export function buildPersonalizedInsights({ frame, frames = [], adjustments, analysis }) {
  const profile = getFrameProfile(frame);
  const detectedFaceShape = analysis?.hasFaceData ? analysis.faceShape : "Balanced";
  const fitAlignment = getFitAlignmentScore(adjustments);
  const faceShapeMatch = profile.bestFaceShapes.includes(detectedFaceShape);
  const faceMatchScore = clamp(
    Math.round(
      fitAlignment * 0.48 +
        (analysis?.symmetryScore ?? 82) * 0.32 +
        (faceShapeMatch ? 14 : analysis?.hasFaceData ? -4 : 6)
    ),
    66,
    98
  );
  const trendScore = clamp(
    Math.round(profile.trendBase - Math.abs(adjustments?.rotation ?? 0) * 0.8),
    68,
    98
  );
  const comfortScore = clamp(
    Math.round(
      profile.comfortBase -
        Math.abs((adjustments?.size ?? 1) - 1) * 42 -
        (Math.abs(adjustments?.offsetX ?? 0) + Math.abs(adjustments?.offsetY ?? 0)) *
          0.25
    ),
    62,
    98
  );
  const personalizationScore = clamp(
    Math.round((faceMatchScore + fitAlignment + profile.personalizationBase) / 3),
    64,
    98
  );
  const perfectMatchScore = Math.round(
    (faceMatchScore + trendScore + comfortScore + personalizationScore) / 4
  );
  const bestStyles =
    FACE_SHAPE_STYLE_MAP[detectedFaceShape] || FACE_SHAPE_STYLE_MAP.Balanced;
  const catalogFrames = [...frames];

  if (frame && !catalogFrames.some((candidate) => candidate.id === frame.id)) {
    catalogFrames.unshift(frame);
  }

  const scoredFrames = catalogFrames
    .filter(Boolean)
    .map((candidate) =>
      scoreCatalogFrame({
        candidate,
        selectedFrame: frame,
        detectedFaceShape,
        bestStyles,
        adjustments,
        analysis,
      })
    );

  const context = {
    selectedFrame: frame,
    detectedFaceShape,
    bestStyles,
  };

  const perfectMatchItems = [...scoredFrames]
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 3)
    .map((item) => mapRecommendation(item, "match", context));

  const trendingItems = [...scoredFrames]
    .sort((a, b) => b.trendScore - a.trendScore)
    .slice(0, 3)
    .map((item) => mapRecommendation(item, "trend", context));

  const similarCandidates = [...scoredFrames]
    .filter((item) => item.frame.id !== frame?.id)
    .sort((a, b) => b.similarityScore - a.similarityScore)
    .slice(0, 3);

  const similarStyleItems = similarCandidates.map((item) =>
    mapRecommendation(item, "similar", context)
  );
  const selectedScored =
    scoredFrames.find((item) => item.frame.id === frame?.id) ?? scoredFrames[0];

  const personalizedTips = [];

  personalizedTips.push(
    `${frame?.name ?? "This frame"} reads as ${profile.mood.toLowerCase()}, which suits ${detectedFaceShape.toLowerCase()} proportions especially well.`
  );

  if (Math.abs((adjustments?.size ?? 1) - 1) > 0.08) {
    personalizedTips.push(
      adjustments.size > 1
        ? "You sized the frame up in try-on, so a slightly wider temple fit may feel more natural in the final pair."
        : "You sized the frame down in try-on, which suggests a more compact front width may sit cleaner on your face."
    );
  } else {
    personalizedTips.push(
      "Your size adjustment stayed close to the auto-fit, which is a good signal that the frame width is already in a comfortable range."
    );
  }

  if (Math.abs(adjustments?.rotation ?? 0) > 3 || Math.abs(analysis?.tiltDegrees ?? 0) > 4) {
    personalizedTips.push(
      "There was a noticeable tilt during fit tuning, so check bridge alignment and temple balance when comparing similar styles."
    );
  } else {
    personalizedTips.push(
      "The frame stayed level during tuning, which usually points to a stable bridge fit and balanced weight distribution."
    );
  }

  if (!analysis?.hasFaceData) {
    personalizedTips.push(
      "Open the live camera on the virtual try-on page to unlock more accurate face-shape and symmetry analysis."
    );
  }

  const displayPerfectMatchScore = selectedScored?.matchScore ?? perfectMatchScore;
  const displayFaceMatchScore = selectedScored?.shapeScore ?? faceMatchScore;
  const displayTrendScore = selectedScored?.trendScore ?? trendScore;
  const displayComfortScore = selectedScored?.comfortScore ?? comfortScore;
  const displayPersonalizationScore =
    selectedScored?.personalizationScore ?? personalizationScore;

  return {
    selectedFrameName: frame?.name ?? "No frame selected",
    selectedFrameCategory: frame?.category ?? "Custom",
    selectedFrameFamily: profile.family,
    selectedFrameMood: profile.mood,
    perfectMatchScore: displayPerfectMatchScore,
    faceMatchScore: displayFaceMatchScore,
    trendScore: displayTrendScore,
    comfortScore: displayComfortScore,
    personalizationScore: displayPersonalizationScore,
    fitAlignment,
    detectedFaceShape,
    bestStyles,
    faceShapeTip: getFaceShapeTip(detectedFaceShape),
    personalizedTips,
    catalogSize: catalogFrames.length,
    perfectMatchItems,
    trendingItems,
    similarStyleItems,
    rankedFrames: [...scoredFrames]
      .sort((a, b) => b.matchScore - a.matchScore)
      .map((item) => mapRecommendation(item, "match", context)),
    recommendationStats: [
      {
        num: similarStyleItems.length,
        label: "Similar styles shown",
        icon: "Style",
        items: similarStyleItems,
      },
      {
        num: trendingItems.length,
        label: "Trending now",
        icon: "Trend",
        items: trendingItems,
      },
      {
        num: perfectMatchItems.length,
        label: "Perfect matches",
        icon: "Match",
        items: perfectMatchItems,
      },
    ],
    insightCards: [
      {
        title: "AI Face Match Score",
        desc: analysis?.hasFaceData
          ? `${profile.family} frames pair ${faceShapeMatch ? "strongly" : "moderately"} with your ${detectedFaceShape.toLowerCase()} face shape`
          : `Frame compatibility based on the selected ${profile.family.toLowerCase()} profile`,
        value: `${displayFaceMatchScore}%`,
        bar: `${displayFaceMatchScore}%`,
        color: "bg-orange-500",
        icon: "Face",
      },
      {
        title: "Style Trend Analysis",
        desc: `${profile.mood} with a ${profile.family.toLowerCase()} silhouette`,
        value: `${displayTrendScore}%`,
        bar: `${displayTrendScore}%`,
        color: "bg-cyan-500",
        icon: "Trend",
      },
      {
        title: "AI Comfort Prediction",
        desc: "Estimated from live fit tuning and overlay stability",
        value: `${displayComfortScore}%`,
        bar: `${displayComfortScore}%`,
        color: "bg-violet-500",
        icon: "Comfort",
      },
      {
        title: "Personalization Score",
        desc: "How well this frame and your adjustments align together",
        value: `${displayPersonalizationScore}%`,
        bar: `${displayPersonalizationScore}%`,
        color: "bg-fuchsia-500",
        icon: "Target",
      },
    ],
  };
}
