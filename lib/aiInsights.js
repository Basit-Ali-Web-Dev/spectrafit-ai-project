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

export function buildPersonalizedInsights({ frame, adjustments, analysis }) {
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
  const perfectMatches = faceShapeMatch
    ? Math.max(3, profile.bestFaceShapes.length + 2)
    : Math.max(2, profile.bestFaceShapes.length);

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

  return {
    selectedFrameName: frame?.name ?? "No frame selected",
    selectedFrameCategory: frame?.category ?? "Custom",
    selectedFrameFamily: profile.family,
    selectedFrameMood: profile.mood,
    perfectMatchScore,
    faceMatchScore,
    trendScore,
    comfortScore,
    personalizationScore,
    fitAlignment,
    detectedFaceShape,
    bestStyles,
    faceShapeTip: getFaceShapeTip(detectedFaceShape),
    personalizedTips,
    recommendationStats: [
      {
        num: profile.similarStyles,
        label: "AI Similar Styles",
        icon: "Style",
      },
      {
        num: profile.trendingNow,
        label: "Trending Now",
        icon: "Trend",
      },
      {
        num: perfectMatches,
        label: "Perfect Matches",
        icon: "Match",
      },
    ],
    insightCards: [
      {
        title: "AI Face Match Score",
        desc: analysis?.hasFaceData
          ? `${profile.family} frames pair ${faceShapeMatch ? "strongly" : "moderately"} with your ${detectedFaceShape.toLowerCase()} face shape`
          : `Frame compatibility based on the selected ${profile.family.toLowerCase()} profile`,
        value: `${faceMatchScore}%`,
        bar: `${faceMatchScore}%`,
        color: "bg-green-400",
        icon: "Face",
      },
      {
        title: "Style Trend Analysis",
        desc: `${profile.mood} with a ${profile.family.toLowerCase()} silhouette`,
        value: `${trendScore}%`,
        bar: `${trendScore}%`,
        color: "bg-sky-400",
        icon: "Trend",
      },
      {
        title: "AI Comfort Prediction",
        desc: "Estimated from live fit tuning and overlay stability",
        value: `${comfortScore}%`,
        bar: `${comfortScore}%`,
        color: "bg-orange-400",
        icon: "Comfort",
      },
      {
        title: "Personalization Score",
        desc: "How well this frame and your adjustments align together",
        value: `${personalizationScore}%`,
        bar: `${personalizationScore}%`,
        color: "bg-pink-500",
        icon: "Target",
      },
    ],
  };
}
