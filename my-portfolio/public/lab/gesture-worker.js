/**
 * Runs the hand-gesture network off the main thread, so the page stays smooth.
 * Used by src/components/gesture_demo.tsx. Pictures never leave the browser:
 * the only requests made here download the model and its runtime.
 *
 * In:  { type: "load" }              Out: { type: "progress", loaded, total }
 *                                         { type: "ready" }
 * In:  { type: "run", bitmap }       Out: { type: "result", probs, box, boxScore, mask, ms }
 * Any failure                        Out: { type: "error", message }
 */
import * as ort from "/ort/ort.wasm.min.mjs";

const MODEL = "/models/hand-gesture-v1.onnx";
const SIZE = 448;
/**
 * The network wants a depth channel, and webcams have none. This fixed value
 * scored best on a person left out of training: it matches estimating depth
 * with a second model, at half the download.
 */
const FIXED_DEPTH = 0.35;

ort.env.wasm.wasmPaths = "/ort/";
ort.env.wasm.numThreads = self.crossOriginIsolated
  ? Math.min(4, Math.max(1, Math.floor(navigator.hardwareConcurrency / 2)))
  : 1;

const canvas = new OffscreenCanvas(SIZE, SIZE);
const ctx = canvas.getContext("2d", { willReadFrequently: true });
const input = new Float32Array(4 * SIZE * SIZE).fill(FIXED_DEPTH, 3 * SIZE * SIZE);
let session;

async function load() {
  const response = await fetch(MODEL);
  if (!response.ok) throw new Error(`Model download failed (${response.status})`);
  const total = Number(response.headers.get("content-length")) || 28_500_000;
  const chunks = [];
  let loaded = 0;
  for (const reader = response.body.getReader(); ; ) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    loaded += value.length;
    postMessage({ type: "progress", loaded, total: Math.max(total, loaded) });
  }
  const bytes = new Uint8Array(await new Blob(chunks).arrayBuffer());
  session = await ort.InferenceSession.create(bytes, { executionProviders: ["wasm"] });
  postMessage({ type: "ready" });
}

async function run(bitmap) {
  const started = performance.now();
  ctx.drawImage(bitmap, 0, 0, SIZE, SIZE);
  bitmap.close();
  const { data } = ctx.getImageData(0, 0, SIZE, SIZE);
  const plane = SIZE * SIZE;
  for (let i = 0; i < plane; i++) {
    input[i] = data[i * 4] / 255;
    input[plane + i] = data[i * 4 + 1] / 255;
    input[2 * plane + i] = data[i * 4 + 2] / 255;
  }
  const { det, seg, cls } = await session.run({
    x: new ort.Tensor("float32", input, [1, 4, SIZE, SIZE]),
  });

  // Ten gesture scores -> probabilities.
  const top = Math.max(...cls.data);
  const exp = Array.from(cls.data, (v) => Math.exp(v - top));
  const sum = exp.reduce((a, b) => a + b, 0);

  // 7x7 cells, two boxes each: [centre x, centre y, width, height, score].
  let best = 0;
  for (let i = 0; i < det.data.length; i += 5) {
    if (det.data[i + 4] > det.data[best + 4]) best = i;
  }
  const [cx, cy, w, h, boxScore] = det.data.slice(best, best + 5);

  // The outline, as a see-through red picture the page can draw on top.
  const mask = new ImageData(SIZE, SIZE);
  let covered = 0;
  for (let i = 0; i < plane; i++) {
    if (seg.data[i] <= 0) continue;
    covered++;
    mask.data.set([255, 79, 79, 115], i * 4);
  }

  const message = {
    type: "result",
    probs: exp.map((v) => v / sum),
    box: [cx - w / 2, cy - h / 2, w, h],
    boxScore,
    covered: covered / plane,
    mask: await createImageBitmap(mask),
    ms: performance.now() - started,
  };
  postMessage(message, [message.mask]);
}

onmessage = async ({ data }) => {
  try {
    if (data.type === "load") await load();
    else await run(data.bitmap);
  } catch (error) {
    postMessage({ type: "error", message: String(error?.message ?? error) });
  }
};
