/**
 * PageCast Browser Playground — 100% client-side PDF/EPUB speech cleaner + Kokoro-82M WebAssembly TTS.
 * Runs entirely on the visitor's own CPU/RAM with zero server or backend required.
 */

const KOKORO_CDN = "https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.min.js";
const PDFJS_CDN = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/pdf.min.mjs";
const PDFJS_WORKER = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/pdf.worker.min.mjs";
const JSZIP_CDN = "https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm";
const MODEL_ID = "onnx-community/Kokoro-82M-v1.0-ONNX";
const MAX_DEMO_CHARS = 2200;

const SAMPLES = {
  tech: `Modern data pipelines rely on idempotent caching [1, 4–7]. You can read the official specification at https://www.docs.python.org/3/library/hashlib.html?highlight=sha256#hash-algorithms for implementation details.

\`\`\`python
import hashlib
def cache_key(voice: str, text: str) -> str:
    return hashlib.sha256(f"{voice}|{text}".encode()).hexdigest()
\`\`\`

---

By hashing each paragraph with its voice and speed settings, interrupted audiobook runs resume cleanly without wasting compute.`,
  classic: `The Time Traveller (for so it will be convenient to speak of him) was expounding a recondite matter to us. His grey eyes shone and twinkled, and his usually pale face was flushed and animated.

"You must follow me carefully. I shall have to controvert one or two ideas that are almost universally accepted. The geometry, for instance, they taught you at school is founded on a misconception."`,
};

const CODE_OMITTED_CUE = "Code example omitted.";
const URL_RE = /\b(?:https?:\/\/|www\.)[^\s<>()"']+/gi;
const TRAILING_PUNCT_RE = /[.,;:!?)\]]+$/;
const CITATION_RE = /\s*\[\s*\d+(?:\s*[-–—,]\s*\d+)*\s*\]/g;
const DIVIDER_RE = /^\s*(?:[-=_*•·~]\s*){3,}$/;
const FENCED_CODE_RE = /```[\s\S]*?```/g;
const CODE_HINT_RE =
  /^\s*(?:(?:def|class|async\s+def|import|from\s+\w+\s+import|return|elif|except|try:|finally:)\b|(?:function|const|let|var|export|interface|type|public|private|static)\s+\w+|(?:SELECT|INSERT\s+INTO|UPDATE|DELETE\s+FROM|CREATE\s+TABLE)\b|(?:#include|#!\/|\$\s+\w+)|[{}\[\]();]\s*$)/;

function shortenUrl(rawMatch) {
  let raw = rawMatch;
  let trailing = "";
  const punct = raw.match(TRAILING_PUNCT_RE);
  if (punct) {
    trailing = punct[0];
    raw = raw.slice(0, -trailing.length);
  }
  try {
    const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    let host = new URL(candidate).hostname.toLowerCase();
    if (host.startsWith("www.")) host = host.slice(4);
    return host ? `${host}${trailing}` : rawMatch;
  } catch {
    return rawMatch;
  }
}

function looksLikeCodeLine(line) {
  const s = line.trim();
  if (!s || s === CODE_OMITTED_CUE) return false;
  if (CODE_HINT_RE.test(s)) return true;
  if (s.length <= 120) {
    const hits = (s.match(/[{};=<>()\[\]|\\`]/g) || []).length;
    if (hits >= 4 && hits / Math.max(1, s.length) >= 0.08) return true;
  }
  return false;
}

function cleanTextForSpeech(raw, { skipCode = true, cleanNoise = true } = {}) {
  if (!raw) return "";
  let text = raw.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  text = text.replace(/([A-Za-z])-\s*\n\s*([a-z])/g, "$1$2");

  if (skipCode) {
    text = text.replace(FENCED_CODE_RE, `\n\n${CODE_OMITTED_CUE}\n\n`);
    const out = [];
    let codeRun = [];
    const flush = () => {
      if (codeRun.length >= 2) {
        if (out[out.length - 1] !== CODE_OMITTED_CUE) {
          out.push("", CODE_OMITTED_CUE, "");
        }
      } else if (codeRun.length === 1) {
        out.push(codeRun[0]);
      }
      codeRun = [];
    };
    for (const line of text.split("\n")) {
      if (looksLikeCodeLine(line)) {
        codeRun.push(line);
      } else {
        flush();
        if (line.trim() === CODE_OMITTED_CUE && out[out.length - 1]?.trim() === CODE_OMITTED_CUE) {
          continue;
        }
        out.push(line);
      }
    }
    flush();
    text = out.join("\n");
  }

  const paragraphs = [];
  for (const block of text.split(/\n\s*\n/)) {
    const lines = block
      .split("\n")
      .filter((ln) => !DIVIDER_RE.test(ln))
      .map((ln) => ln.replace(/[ \t]+/g, " ").trim())
      .filter(Boolean);
    let joined = lines.join(" ");
    if (cleanNoise) {
      joined = joined.replace(URL_RE, shortenUrl).replace(CITATION_RE, "");
    }
    joined = joined.replace(/[ \t]+/g, " ").trim();
    if (joined) paragraphs.push(joined);
  }
  return paragraphs.join("\n\n").trim();
}

async function loadPdfWorkerBlobUrl() {
  const res = await fetch(PDFJS_WORKER);
  if (!res.ok) throw new Error("Failed to fetch PDF.js worker");
  const code = await res.text();
  return URL.createObjectURL(new Blob([code], { type: "text/javascript" }));
}

let cachedPdfWorkerUrl = null;

async function extractFileText(file, skipCode) {
  const name = file.name.toLowerCase();
  if (name.endsWith(".txt") || name.endsWith(".md")) {
    return (await file.text()).slice(0, 12000);
  }
  if (name.endsWith(".pdf")) {
    const pdfjs = await import(PDFJS_CDN);
    if (!cachedPdfWorkerUrl) {
      try {
        cachedPdfWorkerUrl = await loadPdfWorkerBlobUrl();
        pdfjs.GlobalWorkerOptions.workerSrc = cachedPdfWorkerUrl;
      } catch {
        // Fallback: run without dedicated worker if blocked
      }
    }
    const data = new Uint8Array(await file.arrayBuffer());
    const doc = await pdfjs.getDocument({ data, disableWorker: !cachedPdfWorkerUrl }).promise;
    const maxPages = Math.min(doc.numPages, 4);
    const pages = [];
    for (let i = 1; i <= maxPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      pages.push(content.items.map((it) => it.str).join(" "));
    }
    return pages.join("\n\n").slice(0, 12000);
  }
  if (name.endsWith(".epub")) {
    const { default: JSZip } = await import(JSZIP_CDN);
    const zip = await JSZip.loadAsync(await file.arrayBuffer());
    const htmlFiles = Object.keys(zip.files)
      .filter((k) => /\.(x?html?|htm)$/i.test(k) && !/nav|toc/i.test(k))
      .sort()
      .slice(0, 3);
    const parser = new DOMParser();
    const parts = [];
    for (const path of htmlFiles) {
      const rawHtml = await zip.files[path].async("string");
      const doc = parser.parseFromString(rawHtml, "text/html");
      doc.querySelectorAll("script,style,nav,sup").forEach((el) => el.remove());
      if (skipCode) {
        doc.querySelectorAll("pre").forEach((el) => {
          el.textContent = `\n\n${CODE_OMITTED_CUE}\n\n`;
        });
      }
      const txt = (doc.body?.innerText || doc.body?.textContent || "").trim();
      if (txt.split(/\s+/).length >= 15) parts.push(txt);
    }
    return parts.join("\n\n").slice(0, 12000);
  }
  throw new Error("Unsupported file type. Use .pdf, .epub, .txt, or .md.");
}

function splitIntoSpeechChunks(text, maxChars = 320) {
  const chunks = [];
  for (const para of text.split(/\n\n+/)) {
    const trimmed = para.trim();
    if (!trimmed) continue;
    if (trimmed.length <= maxChars) {
      chunks.push({ text: trimmed, pauseAfterMs: 450 });
      continue;
    }
    const sentences = trimmed.split(/(?<=[.!?…])\s+/);
    let current = "";
    for (const s of sentences) {
      if (!current) {
        current = s;
      } else if (current.length + 1 + s.length <= maxChars) {
        current = `${current} ${s}`;
      } else {
        chunks.push({ text: current, pauseAfterMs: 180 });
        current = s;
      }
    }
    if (current) chunks.push({ text: current, pauseAfterMs: 450 });
  }
  return chunks;
}

function concatFloat32Arrays(arrays) {
  const total = arrays.reduce((sum, arr) => sum + arr.length, 0);
  const out = new Float32Array(total);
  let offset = 0;
  for (const arr of arrays) {
    out.set(arr, offset);
    offset += arr.length;
  }
  return out;
}

function encodeWavBlob(samples, sampleRate) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);
  const writeStr = (off, s) => {
    for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i));
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, samples.length * 2, true);
  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }
  return new Blob([buffer], { type: "audio/wav" });
}

function initPlayground() {
  const root = document.getElementById("pagecast-playground");
  if (!root) return;

  const rawInput = document.getElementById("pg-raw");
  const cleanPreview = document.getElementById("pg-clean");
  const cleanStats = document.getElementById("pg-clean-stats");
  const fileInput = document.getElementById("pg-file");
  const skipCodeEl = document.getElementById("pg-skip-code");
  const cleanNoiseEl = document.getElementById("pg-clean-noise");
  const voiceEl = document.getElementById("pg-voice");
  const speedEl = document.getElementById("pg-speed");
  const rightsEl = document.getElementById("pg-rights");
  const synthBtn = document.getElementById("pg-synth-btn");
  const statusEl = document.getElementById("pg-status");
  const audioWrap = document.getElementById("pg-audio-wrap");
  const audioEl = document.getElementById("pg-audio");
  const downloadEl = document.getElementById("pg-download");

  let ttsInstance = null;
  let lastBlobUrl = null;

  function refreshCleaned() {
    const cleaned = cleanTextForSpeech(rawInput.value, {
      skipCode: skipCodeEl.checked,
      cleanNoise: cleanNoiseEl.checked,
    });
    const truncated = cleaned.length > MAX_DEMO_CHARS;
    const finalText = truncated ? cleaned.slice(0, MAX_DEMO_CHARS) : cleaned;
    cleanPreview.value = finalText;
    const saved = Math.max(0, rawInput.value.length - cleaned.length);
    cleanStats.textContent = `${finalText.length.toLocaleString()} chars ready for speech (${saved.toLocaleString()} chars of URLs/code/noise cleaned${truncated ? ` · capped at ${MAX_DEMO_CHARS} chars for browser demo` : ""})`;
    synthBtn.disabled = !rightsEl.checked || !finalText.trim();
  }

  root.querySelectorAll("[data-sample]").forEach((btn) => {
    btn.addEventListener("click", () => {
      rawInput.value = SAMPLES[btn.dataset.sample] || "";
      refreshCleaned();
    });
  });

  fileInput.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    statusEl.textContent = `Parsing ${file.name} locally in your browser...`;
    try {
      rawInput.value = await extractFileText(file, skipCodeEl.checked);
      refreshCleaned();
      statusEl.textContent = `Loaded ${file.name} (parsed 100% locally — nothing uploaded).`;
    } catch (err) {
      statusEl.textContent = `Error: ${err.message}`;
    }
  });

  [rawInput, skipCodeEl, cleanNoiseEl, rightsEl].forEach((el) =>
    el.addEventListener("input", refreshCleaned)
  );
  [skipCodeEl, cleanNoiseEl, rightsEl].forEach((el) =>
    el.addEventListener("change", refreshCleaned)
  );

  synthBtn.addEventListener("click", async () => {
    const text = cleanPreview.value.trim();
    if (!text) return;

    synthBtn.disabled = true;
    audioWrap.hidden = true;

    try {
      if (!ttsInstance) {
        statusEl.textContent =
          "First-time setup: downloading Kokoro-82M ONNX weights (~86 MB, cached in your browser)...";
        const { KokoroTTS } = await import(KOKORO_CDN);
        ttsInstance = await KokoroTTS.from_pretrained(MODEL_ID, {
          dtype: "q8",
          device: "wasm",
          progress_callback: (p) => {
            if (p && typeof p.progress === "number") {
              statusEl.textContent = `Downloading local neural voice model (${Math.round(p.progress)}%)...`;
            }
          },
        });
      }

      const chunks = splitIntoSpeechChunks(text, 320);
      const pcmParts = [];
      let sampleRate = 24000;

      for (let i = 0; i < chunks.length; i++) {
        statusEl.textContent = `Synthesizing chunk ${i + 1} of ${chunks.length} locally on your device...`;
        // Yield to UI thread so the browser tab never freezes
        await new Promise((r) => setTimeout(r, 0));

        const audio = await ttsInstance.generate(chunks[i].text, {
          voice: voiceEl.value || "af_nova",
          speed: parseFloat(speedEl.value) || 0.94,
        });
        sampleRate = audio.sampling_rate || 24000;
        if (audio.audio && audio.audio.length) {
          pcmParts.push(audio.audio);
          if (i < chunks.length - 1 && chunks[i].pauseAfterMs > 0) {
            const silenceLen = Math.floor((sampleRate * chunks[i].pauseAfterMs) / 1000);
            pcmParts.push(new Float32Array(silenceLen));
          }
        }
      }

      const merged = concatFloat32Arrays(pcmParts);
      const blob = encodeWavBlob(merged, sampleRate);

      if (lastBlobUrl) URL.revokeObjectURL(lastBlobUrl);
      lastBlobUrl = URL.createObjectURL(blob);
      audioEl.src = lastBlobUrl;
      downloadEl.href = lastBlobUrl;
      downloadEl.download = "pagecast-browser-sample.wav";
      audioWrap.hidden = false;
      statusEl.textContent = `Done! Generated ${(merged.length / sampleRate).toFixed(1)}s of audio (${chunks.length} chunks) 100% locally in your browser.`;
    } catch (err) {
      statusEl.textContent = `Browser synthesis error: ${err.message}`;
    } finally {
      synthBtn.disabled = !rightsEl.checked || !cleanPreview.value.trim();
    }
  });

  // Load the tech sample by default so visitors immediately see the cleaner in action
  rawInput.value = SAMPLES.tech;
  refreshCleaned();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initPlayground);
} else {
  initPlayground();
}
