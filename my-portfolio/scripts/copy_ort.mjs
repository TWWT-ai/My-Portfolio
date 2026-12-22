/**
 * Copies the ONNX runtime into public/ort, where the Lab's worker loads it.
 * Runs after every `npm install`, so the 15 MB binary stays out of git and
 * always matches the installed version.
 */
import { copyFileSync, mkdirSync } from "node:fs";

const from = new URL("../node_modules/onnxruntime-web/dist/", import.meta.url);
const to = new URL("../public/ort/", import.meta.url);

mkdirSync(to, { recursive: true });
for (const file of [
  "ort.wasm.min.mjs",
  "ort-wasm-simd-threaded.mjs",
  "ort-wasm-simd-threaded.wasm",
]) {
  copyFileSync(new URL(file, from), new URL(file, to));
}
