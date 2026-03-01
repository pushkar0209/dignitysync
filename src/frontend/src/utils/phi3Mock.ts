// DignitySync — Phi-3-mini On-Device Inference Simulation
// Simulates ONNX Runtime Web / WebGPU model loading and inference

import { transformToFormal } from "./silentInquiry";

export type Phi3State = "idle" | "loading" | "ready" | "inferring" | "done";

export interface Phi3Session {
  state: Phi3State;
  loadProgress: number; // 0-100
  outputTokens: string; // accumulated output so far (streaming)
  tokensPerSecond: number;
  totalTokens: number;
  inferenceMode: "WebGPU" | "WASM";
  modelSize: string;
  isPrivate: true;
}

const LOAD_STEPS = [
  { label: "Fetching ONNX weights...", target: 15 },
  { label: "Loading model shards...", target: 35 },
  { label: "Quantizing Int4...", target: 60 },
  { label: "Initializing WebGPU kernels...", target: 82 },
  { label: "Warming up attention heads...", target: 94 },
  { label: "Model ready!", target: 100 },
];

export interface Phi3LoadStep {
  label: string;
  target: number;
}

export function getPhi3LoadSteps(): Phi3LoadStep[] {
  return [...LOAD_STEPS];
}

function detectInferenceMode(): "WebGPU" | "WASM" {
  // Check for WebGPU support (navigator.gpu might not exist)
  try {
    if (typeof navigator !== "undefined" && "gpu" in navigator) {
      return "WebGPU";
    }
  } catch {
    // ignore
  }
  return "WASM";
}

export function createPhi3Session(onUpdate: (session: Phi3Session) => void): {
  loadModel: () => Promise<void>;
  infer: (input: string) => Promise<string>;
  reset: () => void;
  currentStep: () => string;
} {
  const inferenceMode = detectInferenceMode();
  let currentLoadStep = "";

  const session: Phi3Session = {
    state: "idle",
    loadProgress: 0,
    outputTokens: "",
    tokensPerSecond: 0,
    totalTokens: 0,
    inferenceMode,
    modelSize: "~2.1 GB (Int4 quantized)",
    isPrivate: true,
  };

  function emit() {
    onUpdate({ ...session });
  }

  async function loadModel(): Promise<void> {
    session.state = "loading";
    session.loadProgress = 0;
    session.outputTokens = "";
    session.totalTokens = 0;
    emit();

    for (const step of LOAD_STEPS) {
      currentLoadStep = step.label;
      const from = session.loadProgress;
      const to = step.target;
      const steps = Math.ceil((to - from) / 3);
      const increment = (to - from) / steps;

      for (let i = 0; i < steps; i++) {
        await new Promise<void>((resolve) =>
          setTimeout(resolve, 80 + Math.random() * 60),
        );
        session.loadProgress = Math.min(
          Math.round(session.loadProgress + increment),
          to,
        );
        emit();
      }
      session.loadProgress = to;
      emit();
      await new Promise<void>((resolve) =>
        setTimeout(resolve, 100 + Math.random() * 80),
      );
    }

    session.state = "ready";
    emit();
  }

  async function infer(input: string): Promise<string> {
    session.state = "inferring";
    session.outputTokens = "";
    session.totalTokens = 0;
    session.tokensPerSecond = 0;
    emit();

    // Use rule-based transform as the "model output"
    const formal = transformToFormal(input).formalText;

    // Build a richer response that demonstrates model "thinking"
    const preamble =
      "[Phi-3-mini inference] Register analysis complete.\n\nFormal academic output:\n\n";
    const fullOutput = preamble + formal;

    const chars = fullOutput.split("");
    const startTime = Date.now();
    const TARGET_TPS = inferenceMode === "WebGPU" ? 42 : 4; // tokens/sec
    const delayMs = 1000 / TARGET_TPS;

    let tokenCount = 0;
    for (const char of chars) {
      await new Promise<void>((resolve) => setTimeout(resolve, delayMs));
      session.outputTokens += char;
      tokenCount++;
      session.totalTokens = tokenCount;
      const elapsed = (Date.now() - startTime) / 1000;
      session.tokensPerSecond =
        elapsed > 0 ? Math.round(tokenCount / elapsed) : 0;
      emit();
    }

    session.state = "done";
    emit();
    return formal;
  }

  function reset() {
    session.state = "idle";
    session.loadProgress = 0;
    session.outputTokens = "";
    session.totalTokens = 0;
    session.tokensPerSecond = 0;
    currentLoadStep = "";
    emit();
  }

  function currentStep(): string {
    return currentLoadStep;
  }

  return { loadModel, infer, reset, currentStep };
}
