// DignitySync — Bhashini WebSocket ASR Pipeline Simulation
// Simulates low-latency, full-duplex voice transcription via state machine

export type BhashiniState =
  | "idle"
  | "connecting"
  | "streaming"
  | "processing"
  | "done"
  | "error";

export interface BhashiniTranscriptChunk {
  word: string;
  isFinal: boolean;
  timestamp: number;
  detectedTerm?: string; // if this word matches a glossary term
}

export interface BhashiniSession {
  state: BhashiniState;
  transcript: string;
  chunks: BhashiniTranscriptChunk[];
  detectedTerms: string[];
}

// Sample academic lecture transcripts to simulate
const SAMPLE_TRANSCRIPTS = [
  "The capacitor stores electrical energy in the electric field between its two electrodes. The voltage across the capacitor increases as charge accumulates on the plates.",
  "In this experiment we observe osmosis through a semipermeable membrane. The catalyst accelerates the reaction without being consumed by the chemical process.",
  "The algorithm processes data using vector operations efficiently. The derivative of the polynomial function gives us the instantaneous rate of change.",
  "Photosynthesis converts light energy into chemical energy stored in glucose molecules. The enzyme speeds up the metabolic process in all living cells.",
];

let transcriptIndex = 0;

function getNextTranscript(): string {
  const t = SAMPLE_TRANSCRIPTS[transcriptIndex % SAMPLE_TRANSCRIPTS.length];
  transcriptIndex++;
  return t;
}

function detectGlossaryTerm(
  word: string,
  glossaryTerms: string[],
): string | undefined {
  const cleanWord = word.toLowerCase().replace(/[^a-z]/g, "");
  for (const term of glossaryTerms) {
    const cleanTerm = term.toLowerCase().replace(/[^a-z]/g, "");
    if (
      cleanTerm === cleanWord ||
      cleanTerm.startsWith(cleanWord) ||
      cleanWord.startsWith(cleanTerm)
    ) {
      return term;
    }
  }
  return undefined;
}

export function createBhashiniSession(
  glossaryTerms: string[],
  onUpdate: (session: BhashiniSession) => void,
): { start: () => void; stop: () => void } {
  let aborted = false;
  let timeoutIds: ReturnType<typeof setTimeout>[] = [];

  const session: BhashiniSession = {
    state: "idle",
    transcript: "",
    chunks: [],
    detectedTerms: [],
  };

  function emit() {
    onUpdate({ ...session, chunks: [...session.chunks] });
  }

  function scheduleTimeout(fn: () => void, delay: number) {
    const id = setTimeout(() => {
      if (!aborted) fn();
    }, delay);
    timeoutIds.push(id);
  }

  function start() {
    aborted = false;
    session.state = "connecting";
    session.transcript = "";
    session.chunks = [];
    session.detectedTerms = [];
    emit();

    scheduleTimeout(() => {
      if (aborted) return;
      session.state = "streaming";
      emit();

      const transcript = getNextTranscript();
      const words = transcript.split(/\s+/);
      let cumulativeDelay = 0;

      words.forEach((word, idx) => {
        cumulativeDelay += 140 + Math.random() * 60; // 140-200ms per word
        scheduleTimeout(() => {
          if (aborted) return;

          const detectedTerm = detectGlossaryTerm(word, glossaryTerms);
          const chunk: BhashiniTranscriptChunk = {
            word,
            isFinal: idx === words.length - 1,
            timestamp: Date.now(),
            detectedTerm,
          };

          session.chunks.push(chunk);
          session.transcript = session.chunks.map((c) => c.word).join(" ");

          if (detectedTerm && !session.detectedTerms.includes(detectedTerm)) {
            session.detectedTerms.push(detectedTerm);
          }

          emit();

          // After last word: processing → done
          if (idx === words.length - 1) {
            scheduleTimeout(() => {
              if (aborted) return;
              session.state = "processing";
              emit();

              scheduleTimeout(() => {
                if (aborted) return;
                session.state = "done";
                emit();
              }, 600);
            }, 200);
          }
        }, cumulativeDelay);
      });
    }, 800);
  }

  function stop() {
    aborted = true;
    timeoutIds.forEach(clearTimeout);
    timeoutIds = [];
    session.state = "idle";
    emit();
  }

  return { start, stop };
}
