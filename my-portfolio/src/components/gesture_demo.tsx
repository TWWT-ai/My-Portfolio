"use client";

/**
 * The hand-gesture demo on /lab.
 *
 * Starts on a sample picture with the camera off. The box, outline and score on
 * it are the network's own saved output, not drawn by hand. "Use my camera"
 * asks for the camera, then downloads the network and runs it in
 * public/lab/gesture-worker.js. No picture leaves the browser.
 *
 * FAST MODE. Using several CPU cores needs headers that only /lab?camera=on sends
 * (see next.config.ts), so the button first reloads the page at that address,
 * which then starts by itself. A browser that still says no runs on one core.
 *
 * The camera is switched off when the visitor presses Stop or leaves the page.
 */

import { useEffect, useEffectEvent, useRef, useState } from "react";

const GESTURES = ["call", "dislike", "like", "ok", "one", "palm", "peace", "rock", "stop", "three"];

/** Below this, say "Not sure" rather than guess out loud. */
const SURE = 0.6;
/** Below these, treat the picture as having no hand in it. */
const MIN_BOX_SCORE = 0.2;
const MIN_COVERED = 0.004;

const WIDTH = 960;
const HEIGHT = 720;
const BOX_COLOUR = "#6dff8a";
const BOX_WIDTH = 6;

type Overlay = { box: number[]; mask: CanvasImageSource };
type Reading = { label: string | null; score: number; ms?: number };
type Phase = "sample" | "starting" | "loading" | "live" | "failed";

/** The network's output on /lab/sample.webp. */
const SAMPLE_BOX = [0.383, 0.244, 0.244, 0.455];
const SAMPLE_READING: Reading = { label: "rock", score: 0.996 };

/** The largest centred 4:3 area, the shape the network was trained on. */
function crop(video: HTMLVideoElement): [number, number, number, number] {
  const { videoWidth: vw, videoHeight: vh } = video;
  const w = Math.min(vw, (vh * 4) / 3);
  const h = (w * 3) / 4;
  return [(vw - w) / 2, (vh - h) / 2, w, h];
}

function cameraProblem(error: unknown): string {
  const name = error instanceof DOMException ? error.name : "";
  if (name === "NotAllowedError") {
    return "The camera is blocked. Allow it from your browser's address bar, then try again.";
  }
  if (name === "NotFoundError") return "No camera was found on this device.";
  if (name === "NotReadableError") return "Another app is using the camera. Close it, then try again.";
  return "The camera could not be started.";
}

export default function GestureDemo() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [phase, setPhase] = useState<Phase>("sample");
  const [problem, setProblem] = useState("");
  const [progress, setProgress] = useState(0);
  const [reading, setReading] = useState<Reading>(SAMPLE_READING);
  const [showOutline, setShowOutline] = useState(true);
  const [showBox, setShowBox] = useState(true);

  const layers = useRef({ showOutline, showBox });
  const overlay = useRef<Overlay | null>(null);
  const shutdown = useRef<() => void>(() => {});

  const onCamera = phase === "loading" || phase === "live";

  useEffect(() => {
    layers.current = { showOutline, showBox };
  }, [showOutline, showBox]);

  // Leaving the page switches the camera off and stops the worker.
  useEffect(() => () => shutdown.current(), []);

  // The camera picture, mirrored so it behaves like a mirror.
  useEffect(() => {
    if (!onCamera) return;
    let frame = 0;
    const draw = () => {
      const ctx = canvasRef.current?.getContext("2d");
      const video = videoRef.current;
      if (ctx && video && video.videoWidth > 0) {
        ctx.setTransform(-1, 0, 0, 1, WIDTH, 0);
        ctx.drawImage(video, ...crop(video), 0, 0, WIDTH, HEIGHT);
        if (overlay.current) drawOverlay(ctx, overlay.current, layers.current);
      }
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, [onCamera]);

  const stop = (next: Phase = "sample", why = "") => {
    shutdown.current();
    setPhase(next);
    setProblem(why);
    setReading(SAMPLE_READING);
  };

  const start = async () => {
    setPhase("starting");
    setProblem("");
    setProgress(0);

    let stopped = false;
    let stream: MediaStream | undefined;
    let worker: Worker | undefined;
    shutdown.current = () => {
      stopped = true;
      stream?.getTracks().forEach((track) => track.stop());
      worker?.terminate();
      overlay.current = null;
    };

    try {
      // Camera first: if it is refused, nothing has been downloaded.
      stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
      });
      const video = videoRef.current;
      if (stopped || !video) return stream.getTracks().forEach((track) => track.stop());
      video.srcObject = stream;
      await video.play();
    } catch (error) {
      if (!stopped) stop("failed", cameraProblem(error));
      return;
    }
    if (stopped) return;

    stream.getVideoTracks()[0].onended = () => stop("failed", "The camera was disconnected.");
    setReading({ label: null, score: 0 });
    setPhase("loading");

    const failed = () => stop("failed", "The network could not be loaded. Check your connection, then try again.");
    let average: number[] | null = null;

    const look = async () => {
      const video = videoRef.current;
      if (stopped || !video) return;
      try {
        const bitmap = await createImageBitmap(video, ...crop(video), { resizeWidth: 448, resizeHeight: 448 });
        worker?.postMessage({ type: "run", bitmap }, [bitmap]);
      } catch {
        setTimeout(look, 200); // no frame ready yet
      }
    };

    try {
      worker = new Worker("/lab/gesture-worker.js", { type: "module" });
    } catch {
      return failed();
    }
    worker.onerror = failed;
    worker.onmessage = ({ data }) => {
      if (stopped) return;
      if (data.type === "progress") return setProgress(data.loaded / data.total);
      if (data.type === "error") return failed();
      if (data.type === "ready") {
        setPhase("live");
      } else {
        const probs: number[] = data.probs;
        if (data.boxScore >= MIN_BOX_SCORE && data.covered >= MIN_COVERED) {
          // Blend with the previous looks so the name does not flicker.
          const before: number[] = average ?? probs;
          average = probs.map((p, i) => 0.6 * p + 0.4 * before[i]);
          const score = Math.max(...average);
          overlay.current = data;
          setReading({ label: GESTURES[average.indexOf(score)], score, ms: data.ms });
        } else {
          average = null;
          overlay.current = null;
          setReading({ label: null, score: 0, ms: data.ms });
        }
      }
      // Wait for a visible tab, so a hidden one does no work.
      requestAnimationFrame(look);
    };
    worker.postMessage({ type: "load" });
  };

  const begin = () => {
    if (window.crossOriginIsolated) return void start();
    setPhase("starting");
    // A full page load on purpose: router.push() would keep the old headers.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/lab?camera=on");
  };

  const startAfterReload = useEffectEvent(() => {
    // Drop "?camera=on", so refreshing or sharing the page does not ask again.
    window.history.replaceState(null, "", "/lab");
    start();
  });
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has("camera")) return;
    const timer = setTimeout(startAfterReload);
    return () => clearTimeout(timer);
  }, []);

  const live = phase === "live";
  const sure = reading.label !== null && reading.score >= SURE;
  const answer = sure ? reading.label : reading.label ? "Not sure" : "No hand yet";

  return (
    <section className="demo" id="gesture" aria-labelledby="gesture-title">
      <div className="stage">
        {onCamera ? (
          <canvas
            ref={canvasRef}
            width={WIDTH}
            height={HEIGHT}
            role="img"
            aria-label="Your camera, with the hand marked"
          />
        ) : (
          /* Plain markup, not the canvas: drawing the sample from JavaScript
             blocked the page while it loaded. */
          <svg
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            preserveAspectRatio="xMidYMid slice"
            role="img"
            aria-label="Sample picture of a hand making the rock sign, with a box and an outline around it"
          >
            <image href="/lab/sample.webp" width={WIDTH} height={HEIGHT} />
            {showOutline && <image href="/lab/sample-mask.png" width={WIDTH} height={HEIGHT} />}
            {showBox && (
              <rect
                x={SAMPLE_BOX[0] * WIDTH}
                y={SAMPLE_BOX[1] * HEIGHT}
                width={SAMPLE_BOX[2] * WIDTH}
                height={SAMPLE_BOX[3] * HEIGHT}
                fill="none"
                stroke={BOX_COLOUR}
                strokeWidth={BOX_WIDTH}
              />
            )}
          </svg>
        )}
        <video ref={videoRef} muted playsInline aria-hidden="true" tabIndex={-1} />
        <span className={`stage-pill${onCamera ? " is-live" : ""}`}>
          {onCamera ? "Camera on" : "Sample picture"}
        </span>
      </div>

      <div className="demo-side">
        <h2 id="gesture-title">Show it your hand</h2>

        {phase === "loading" ? (
          <>
            <p role="status">Downloading the network. This happens once.</p>
            <div
              className="meter"
              role="progressbar"
              aria-label="Download"
              aria-valuenow={Math.round(progress * 100)}
            >
              <span style={{ width: `${progress * 100}%` }} />
            </div>
          </>
        ) : (
          <div>
            <p className="demo-result" role="status">{answer}</p>
            <p>
              {reading.label && `${Math.floor(reading.score * 100)}% sure`}
              {live && reading.ms && `${reading.label ? ", " : ""}${Math.round(reading.ms)} ms per look`}
            </p>
          </div>
        )}

        {problem && <p className="say is-bad" role="alert">{problem}</p>}

        {!onCamera && (
          <p>
            <strong>Your video never leaves your device.</strong> The network runs in this page. The
            first time, it downloads about 45 MB.
          </p>
        )}

        <div className="demo-actions">
          {onCamera ? (
            <button type="button" className="btn" onClick={() => stop()}>Stop camera</button>
          ) : (
            <button type="button" className="btn" disabled={phase === "starting"} onClick={begin}>
              {phase === "starting" ? "Waiting for the camera" : phase === "failed" ? "Try again" : "Use my camera"}
            </button>
          )}
        </div>

        <div className="demo-checks">
          <label><input type="checkbox" checked={showOutline} onChange={(e) => setShowOutline(e.target.checked)} />Outline</label>
          <label><input type="checkbox" checked={showBox} onChange={(e) => setShowBox(e.target.checked)} />Box</label>
        </div>

        <ul className="gesture-names" aria-label="Gestures it knows">
          {GESTURES.map((name) => <li key={name}>{name}</li>)}
        </ul>
      </div>
    </section>
  );
}

function drawOverlay(
  ctx: CanvasRenderingContext2D,
  { box: [x, y, w, h], mask }: Overlay,
  { showOutline, showBox }: { showOutline: boolean; showBox: boolean },
) {
  if (showOutline) ctx.drawImage(mask, 0, 0, WIDTH, HEIGHT);
  if (showBox) {
    ctx.strokeStyle = BOX_COLOUR;
    ctx.lineWidth = BOX_WIDTH;
    ctx.strokeRect(x * WIDTH, y * HEIGHT, w * WIDTH, h * HEIGHT);
  }
}
