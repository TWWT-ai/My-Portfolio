"use client";

/**
 * The While playground on /lab. The program is re-parsed and re-run on every
 * keystroke (at most STEP_LIMIT steps), and the buttons only move through the
 * recording. The language itself lives in src/lib/while_lang.ts.
 */

import { useMemo, useState } from "react";
import { parse, parseStart, trace, WhileError, type Run } from "@/lib/while_lang";

const EXAMPLES: Record<string, { start: string; source: string }> = {
  "Count up": {
    start: "n = 5",
    source: "x := 0;\ny := n;\nwhile y > 0 do {\n    x := x + 1;\n    y := y - 1\n}",
  },
  "Division": {
    start: "m = 17, n = 5",
    source: "r := m;\nd := 0;\nwhile n <= r do {\n    d := d + 1;\n    r := r - n\n}",
  },
  "Square root": {
    start: "x = 30",
    source: "z := 0;\nwhile (z + 1) * (z + 1) <= x do {\n    z := z + 1\n};\nr := x - z * z",
  },
  "Endless loop": { start: "x = 1", source: "while x > 0 do {\n    x := x + 1\n}" },
  "Spot the mistake": {
    start: "n = 3",
    source: "x := 0\ny := n;\nwhile y > 0 do {\n    y := y - 1\n}",
  },
};
const NAMES = Object.keys(EXAMPLES);

function runProgram(source: string, start: string): Run | WhileError {
  try {
    return trace(parse(source), parseStart(start));
  } catch (error) {
    if (error instanceof WhileError) return error;
    throw error;
  }
}

export default function WhilePlayground() {
  const [example, setExample] = useState(NAMES[0]);
  const [{ source, start }, setProgram] = useState(EXAMPLES[NAMES[0]]);
  const [at, setAt] = useState(0);
  const run = useMemo(() => runProgram(source, start), [source, start]);

  const change = (next: Partial<{ source: string; start: string }>) => {
    setProgram({ source, start, ...next });
    setAt(0);
  };

  const lines = source.split("\n").length;
  const error = run instanceof WhileError ? run : null;
  const steps = run instanceof WhileError ? [] : run.steps;
  const stopped = run instanceof WhileError ? undefined : run.stopped;
  const step = steps[at];
  const last = steps.length - 1;
  const line = error ? error.line : (step?.line ?? 0);

  const names = [...new Set(steps.flatMap((s) => Object.keys(s.state)))];
  const largest = steps.reduce(
    (max, s) => Object.values(s.state).reduce((m, v) => Math.max(m, Math.abs(v)), max),
    1,
  );

  let say = "";
  if (error) {
    say = error.line
      ? `Line ${error.line}, column ${error.column}: ${error.message}. ${error.hint}`
      : `${error.message}.`;
  } else if (step) {
    say = (step.line ? `Line ${step.line}: ` : "") + step.say;
    if (at === last && stopped) say = stopped;
  }

  return (
    <section className="demo" id="playground" aria-labelledby="playground-title">
      <div className="editor">
        <div className="editor-fields">
          <label>
            Example
            <select
              value={example}
              onChange={(e) => {
                setExample(e.target.value);
                change(EXAMPLES[e.target.value]);
              }}
            >
              {NAMES.map((name) => <option key={name}>{name}</option>)}
            </select>
          </label>
          <label>
            Start values
            <input
              value={start}
              onChange={(e) => change({ start: e.target.value })}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
            />
          </label>
        </div>
        <div className="code">
          {line > 0 && (
            <div
              className={`code-line${error ? " is-bad" : ""}`}
              style={{ top: 12 + (line - 1) * 28 }}
              aria-hidden="true"
            />
          )}
          <div className="code-nums" aria-hidden="true">
            {Array.from({ length: lines }, (_, i) => i + 1).join("\n")}
          </div>
          <textarea
            aria-label="Your While program"
            value={source}
            onChange={(e) => change({ source: e.target.value })}
            style={{ height: Math.max(9, lines + 1) * 28 + 24 }}
            wrap="off"
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
          />
        </div>
      </div>

      <div className="demo-side">
        <h2 id="playground-title">Step through a program</h2>
        <p>
          {error
            ? "The program has a mistake"
            : `Step ${at} of ${last}${at === last && !stopped ? ", finished" : ""}`}
        </p>
        <p className={`say${error ? " is-bad" : ""}`} role="status">{say}</p>
        <div className="demo-actions">
          <button type="button" className="btn" disabled={at >= last} onClick={() => setAt(at + 1)}>Next step</button>
          <button type="button" className="btn btn-soft" disabled={at === 0} onClick={() => setAt(at - 1)}>Back</button>
          <button type="button" className="btn btn-soft" disabled={at >= last} onClick={() => setAt(last)}>Run to end</button>
          <button type="button" className="btn btn-soft" disabled={at === 0} onClick={() => setAt(0)}>Reset</button>
        </div>
        {step && names.length > 0 && (
          <dl className="vars" aria-label="Variables">
            {names.map((name) => {
              const value = Object.hasOwn(step.state, name) ? step.state[name] : 0;
              return (
                <div key={name} className={step.changed === name ? "is-new" : undefined}>
                  <dt>{name}</dt>
                  <dd className="vars-bar" aria-hidden="true">
                    <span style={{ width: `${(Math.abs(value) / largest) * 100}%` }} />
                  </dd>
                  <dd>{value}</dd>
                </div>
              );
            })}
          </dl>
        )}
      </div>
    </section>
  );
}
