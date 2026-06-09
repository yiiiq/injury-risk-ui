"use client";

import {
  Activity,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Clock3,
  FileVideo,
  Loader2,
  ShieldCheck,
  UploadCloud,
  X
} from "lucide-react";
import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import {
  AssessmentResult,
  BodyRegion,
  ImpactType,
  ModelVersion,
  requestAssessment,
  RiskLevel,
  Sport
} from "@/lib/api";

const sports: Array<{ value: Sport; label: string }> = [
  { value: "hockey", label: "Hockey" },
  { value: "basketball", label: "Basketball" },
  { value: "soccer", label: "Soccer" },
  { value: "football", label: "Football" },
  { value: "rugby", label: "Rugby" }
];

const impactTypes: Array<{ value: ImpactType; label: string }> = [
  { value: "collision", label: "Collision" },
  { value: "object_hit", label: "Object hit" },
  { value: "fall", label: "Fall" },
  { value: "twist", label: "Twist" }
];

const bodyRegions: Array<{ value: BodyRegion; label: string }> = [
  { value: "head_face", label: "Head / face" },
  { value: "upper_body", label: "Upper body" },
  { value: "lower_body", label: "Lower body" }
];

const modelOptions: Array<{ value: ModelVersion; label: string; detail: string; badge: string }> = [
  {
    value: "resnet50_mild_blur_4f",
    label: "Default: neural network ResNet50 mild blur",
    detail: "Frozen ResNet50 feature extractor with trained temporal head, 4 frames",
    badge: "Default Neural Network"
  },
  {
    value: "classical_hog_motion_svm_16f",
    label: "Classical model: linear SVM",
    detail: "HOG + motion features, linear SVM classifier, 16 frames",
    badge: "Classical"
  },
  {
    value: "baseline_moderate",
    label: "Baseline: always moderate",
    detail: "No visual inference; blindly returns moderate risk with 0 ms model latency",
    badge: "Baseline"
  }
];

const riskCopy: Record<RiskLevel, { label: string; className: string; summary: string }> = {
  low: {
    label: "Low",
    className: "riskLow",
    summary: "Low estimated injury risk"
  },
  moderate: {
    label: "Moderate",
    className: "riskModerate",
    summary: "Moderate estimated injury risk"
  },
  high: {
    label: "High",
    className: "riskHigh",
    summary: "High estimated injury risk"
  }
};

function formatPercent(value?: number) {
  if (value === undefined || Number.isNaN(value)) return "N/A";
  return `${Math.round(value * 100)}%`;
}

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function Home() {
  const [video, setVideo] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [sport, setSport] = useState<Sport>("hockey");
  const [impactType, setImpactType] = useState<ImpactType>("collision");
  const [bodyRegion, setBodyRegion] = useState<BodyRegion>("head_face");
  const [modelVersion, setModelVersion] = useState<ModelVersion>("resnet50_mild_blur_4f");
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isAssessing, setIsAssessing] = useState(false);

  useEffect(() => {
    return () => {
      if (videoPreviewUrl) URL.revokeObjectURL(videoPreviewUrl);
    };
  }, [videoPreviewUrl]);

  const selectedRisk = result ? riskCopy[result.risk_level] : null;

  const canAssess = useMemo(() => {
    if (isAssessing) return false;
    return Boolean(video);
  }, [isAssessing, video]);

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setResult(null);
    setError(null);
    setVideo(file);
    if (videoPreviewUrl) URL.revokeObjectURL(videoPreviewUrl);
    setVideoPreviewUrl(file ? URL.createObjectURL(file) : null);
  }

  function clearVideo() {
    setVideo(null);
    setResult(null);
    if (videoPreviewUrl) URL.revokeObjectURL(videoPreviewUrl);
    setVideoPreviewUrl(null);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsAssessing(true);
    setError(null);
    setResult(null);

    try {
      const assessment = await requestAssessment({
        sourceType: "upload",
        video,
        sport,
        impactType,
        bodyRegion,
        modelVersion
      });
      setResult(assessment);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Prediction failed.");
    } finally {
      setIsAssessing(false);
    }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brandLockup">
          <div className="brandMark" aria-hidden="true">
            <Activity size={22} />
          </div>
          <div>
            <p className="eyebrow">ImpactLens</p>
            <h1>Sports Injury Risk Assessment</h1>
          </div>
        </div>
        <div className="statusPill">
          <ShieldCheck size={16} />
          <span>Model target: risk_level</span>
        </div>
      </header>

      <section className="workspace">
        <form className="inputPanel" onSubmit={onSubmit}>
          <div className="panelHeader">
            <div>
              <p className="eyebrow">Case Intake</p>
              <h2>Video evidence</h2>
            </div>
            <div className="sourceBadge">
              <FileVideo size={16} />
              Clip upload
            </div>
          </div>

          <div className="uploadZone">
            <input
              id="video-upload"
              type="file"
              accept="video/mp4,video/quicktime,.mp4,.mov"
              onChange={onFileChange}
            />
            {videoPreviewUrl ? (
              <div className="videoPreview">
                <video src={videoPreviewUrl} controls />
                <button type="button" className="iconButton clearButton" onClick={clearVideo} aria-label="Remove video">
                  <X size={18} />
                </button>
              </div>
            ) : (
              <label htmlFor="video-upload" className="dropTarget">
                <UploadCloud size={34} />
                <span>Drop or select a sports impact clip</span>
                <small>.mp4 or .mov, up to 250 MB</small>
              </label>
            )}
            {video ? (
              <div className="fileMeta">
                <span>{video.name}</span>
                <span>{formatBytes(video.size)}</span>
              </div>
            ) : null}
          </div>

          <div className="fieldGrid">
            <label className="selectField">
              <span>Sport</span>
              <div>
                <select value={sport} onChange={(event) => setSport(event.target.value as Sport)}>
                  {sports.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={18} />
              </div>
            </label>

            <label className="selectField">
              <span>Impact type</span>
              <div>
                <select value={impactType} onChange={(event) => setImpactType(event.target.value as ImpactType)}>
                  {impactTypes.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={18} />
              </div>
            </label>

            <label className="selectField">
              <span>Body region</span>
              <div>
                <select value={bodyRegion} onChange={(event) => setBodyRegion(event.target.value as BodyRegion)}>
                  {bodyRegions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={18} />
              </div>
            </label>
          </div>

          <fieldset className="modelSelector">
            <legend>Model selection</legend>
            <div className="modelOptionGrid">
              {modelOptions.map((option) => (
                <label className={modelVersion === option.value ? "modelOption selected" : "modelOption"} key={option.value}>
                  <input
                    type="radio"
                    name="model-version"
                    value={option.value}
                    checked={modelVersion === option.value}
                    onChange={() => {
                      setModelVersion(option.value);
                      setResult(null);
                      setError(null);
                    }}
                  />
                  <span className="modelOptionText">
                    <span className="modelOptionTopline">
                      <strong>{option.label}</strong>
                      <em>{option.badge}</em>
                    </span>
                    <small>{option.detail}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <button className="primaryButton" disabled={!canAssess} type="submit">
            {isAssessing ? <Loader2 className="spin" size={18} /> : <ClipboardList size={18} />}
            Run assessment
            <ArrowRight size={18} />
          </button>
        </form>

        <aside className="resultPanel">
          <div className="panelHeader">
            <div>
              <p className="eyebrow">Prediction</p>
              <h2>Risk level</h2>
            </div>
            <div className="targetStack" aria-label="Available risk classes">
              <span>Low</span>
              <span>Moderate</span>
              <span>High</span>
            </div>
          </div>

          {error ? (
            <div className="notice errorNotice">
              <AlertTriangle size={20} />
              <p>{error}</p>
            </div>
          ) : null}

          {selectedRisk ? (
            <div className={`riskResult ${selectedRisk.className}`}>
              <div className="riskGauge">
                <span>{selectedRisk.label}</span>
              </div>
              <div>
                <p className="resultLabel">{selectedRisk.summary}</p>
                <p className="resultMeta">
                  Confidence {formatPercent(result?.confidence)}
                  {result?.latency_ms !== undefined ? ` · ${Math.round(result.latency_ms)} ms` : ""}
                </p>
              </div>
            </div>
          ) : (
            <div className="emptyResult">
              <div className="frameStrip" aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
              </div>
              <p>Awaiting assessment</p>
            </div>
          )}

          <div className="probabilityList">
            {(["low", "moderate", "high"] as RiskLevel[]).map((level) => {
              const value = result?.probabilities?.[level];
              return (
                <div className="probabilityRow" key={level}>
                  <span>{riskCopy[level].label}</span>
                  <div className="barTrack">
                    <span style={{ width: value === undefined ? "0%" : `${Math.round(value * 100)}%` }} />
                  </div>
                  <strong>{formatPercent(value)}</strong>
                </div>
              );
            })}
          </div>

          <div className="auditGrid">
            <div>
              <Clock3 size={18} />
              <span>Latency</span>
              <strong>{result?.latency_ms !== undefined ? `${Math.round(result.latency_ms)} ms` : "Pending"}</strong>
            </div>
            <div>
              <CheckCircle2 size={18} />
              <span>Model</span>
              <strong>{result?.model_version ?? modelOptions.find((option) => option.value === modelVersion)?.label}</strong>
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}
