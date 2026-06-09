export type Sport = "hockey" | "basketball" | "soccer" | "football" | "rugby";
export type ImpactType = "collision" | "object_hit" | "fall" | "twist";
export type BodyRegion = "head_face" | "upper_body" | "lower_body";
export type RiskLevel = "low" | "moderate" | "high";
export type ModelVersion =
  | "resnet50_mild_blur_4f"
  | "classical_hog_motion_svm_16f"
  | "baseline_moderate";

export type AssessmentInput = {
  sourceType: "upload" | "youtube";
  video?: File | null;
  youtubeUrl?: string;
  sport: Sport;
  impactType: ImpactType;
  bodyRegion: BodyRegion;
  modelVersion: ModelVersion;
};

export type AssessmentResult = {
  risk_level: RiskLevel;
  confidence?: number;
  latency_ms?: number;
  probabilities?: Partial<Record<RiskLevel, number>>;
  model_version?: string;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function requestAssessment(input: AssessmentInput): Promise<AssessmentResult> {
  if (input.modelVersion === "baseline_moderate") {
    return { risk_level: "moderate", model_version: "baseline_moderate", latency_ms: 0 };
  }

  if (!API_URL) {
    throw new Error("Set NEXT_PUBLIC_API_URL to your FastAPI backend URL.");
  }

  const form = new FormData();
  form.append("sport", input.sport);
  form.append("impact_type", input.impactType);
  form.append("body_region", input.bodyRegion);
  form.append("model_version", input.modelVersion);

  if (input.sourceType === "upload") {
    if (!input.video) {
      throw new Error("Upload a video clip before running assessment.");
    }
    form.append("video", input.video);
  } else {
    if (!input.youtubeUrl?.trim()) {
      throw new Error("Paste a YouTube URL before running assessment.");
    }
    form.append("video_url", input.youtubeUrl.trim());
  }

  const response = await fetch(`${API_URL.replace(/\/$/, "")}/predict`, {
    method: "POST",
    body: form
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(detail || `Prediction request failed with status ${response.status}.`);
  }

  return response.json();
}
