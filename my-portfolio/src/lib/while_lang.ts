/**
 * The While language: lexer, parser and step recorder for the Lab playground.
 *
 * A TypeScript port of the Python interpreter (while_lang/lexer.py, parser.py,
 * interpreter.py). It accepts the same programs and reports mistakes at the
 * same line and column.
 *
 *   S ::= x := a | skip | S ; S | if b then S else S | while b do S | { S }
 *   a ::= n | x | a + a | a - a | a * a | -a | ( a )
 *   b ::= tt | ff | a = a | a != a | a <= a | ... | not b | b and b | ( b )
 *
 * One difference: numbers here are ordinary JavaScript numbers, so a run stops
 * with a message once a value is too large to be exact.
 */

export type State = Record<string, number>;

/** One recorded moment: the state AFTER the described thing happened. */
export type Step = { state: State; line: number; say: string; changed?: string };

export type Run = {
  steps: Step[];
  /** Why the run was cut short, if it was. */
  stopped?: string;
};

export class WhileError extends Error {
  constructor(
    message: string,
    readonly line: number,
    readonly column: number,
    readonly hint = "",
  ) {
    super(message);
  }
}

export const STEP_LIMIT = 400;

/* ---------- Lexer ---------- */

type Token = { kind: string; text: string; line: number; column: number; start: number };

const KEYWORDS = new Set(["tt", "ff", "skip", "if", "then", "else", "while", "do"]);
const SYMBOLS: Record<string, string> = {
  "and": "&&", "∧": "&&", "not": "!", "¬": "!",
  "≔": ":=", "×": "*", "≤": "<=", "≥": ">=", "≠": "!=",
};
/** Groups: 1 space or comment, 2 newline, 3 number, 4 word, 5 symbol. */
const TOKEN =
  /([ \t\r]+|(?:#|\/\/)[^\n]*)|(\n)|(\d+)|([\p{L}_][\p{L}\p{N}_]*)|(:=|<=|>=|!=|&&|[-+*×=<>≤≥≠!¬∧;:(){}≔])/uy;

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let line = 1;
  let lineStart = 0;
  let at = 0;
  while (at < source.length) {
    TOKEN.lastIndex = at;
    const found = TOKEN.exec(source);
    const column = at - lineStart + 1;
    if (!found) {
      const char = String.fromCodePoint(source.codePointAt(at)!);
      throw new WhileError(`"${char}" is not part of the language`, line, column);
    }
    const [text, , newline, number, word, symbol] = found;
    if (number) {
      tokens.push({ kind: "number", text, line, column, start: at });
    } else if (word || symbol) {
      const kind = SYMBOLS[text] ?? (symbol || KEYWORDS.has(text) ? text : "name");
      tokens.push({ kind, text, line, column, start: at });
    }
    at += text.length;
    if (newline) {
      line++;
      lineStart = at;
    }
  }
  tokens.push({ kind: "end", text: "", line, column: at - lineStart + 1, start: at });
  return tokens;
}

/* ---------- Parser ---------- */

type Num = (state: State) => number;
type Bool = (state: State) => boolean;
type Condition = { test: Bool; text: string };
type Stmt =
  | { kind: "skip"; line: number }
  | { kind: "assign"; line: number; name: string; value: Num }
  | { kind: "if"; line: number; condition: Condition; then: Stmt[]; else: Stmt[] }
  | { kind: "while"; line: number; condition: Condition; body: Stmt[] };

class TooLarge extends Error {}
const exact = (n: number) => {
  if (!Number.isSafeInteger(n)) throw new TooLarge();
  return n;
};

const COMPARE: Record<string, (a: number, b: number) => boolean> = {
  "=": (a, b) => a === b,
  "!=": (a, b) => a !== b,
  "<=": (a, b) => a <= b,
  ">=": (a, b) => a >= b,
  "<": (a, b) => a < b,
  ">": (a, b) => a > b,
};

const HINTS: Record<string, string> = {
  do: "Write while x > 0 do { ... }",
  then: "Write if x = 0 then { ... } else { ... }",
  else: "Every if needs an else. Use else { skip } to do nothing.",
  "}": "A block opened with { must be closed with }.",
  ")": "An expression opened with ( must be closed with ).",
};

export function parse(source: string): Stmt[] {
  const tokens = tokenize(source);
  let at = 0;

  const fail = (message: string, hint = ""): never => {
    const { line, column, text, kind } = tokens[at];
    const found = text ? `"${text}"` : "the end of the program";
    throw new WhileError(
      `${message}, but found ${found}`,
      line,
      column,
      kind === ":" ? "Blocks use do { ... }, not a colon." : hint,
    );
  };
  const match = (kind: string) => tokens[at].kind === kind && Boolean(++at);
  const expect = (kind: string, hint = HINTS[kind]) => {
    if (!match(kind)) fail(`Expected ${kind === "end" ? "the end of the program" : `"${kind}"`}`, hint);
  };

  const atom = (): Num => {
    const { kind, text } = tokens[at];
    if (match("number")) {
      const n = Number(text);
      return () => exact(n);
    }
    // Object.hasOwn, so a variable called "constructor" still starts at 0.
    if (match("name")) return (s) => (Object.hasOwn(s, text) ? s[text] : 0);
    if (match("(")) {
      const inner = sum();
      expect(")");
      return inner;
    }
    return fail("Expected a number or a variable", kind === "end" ? "Something is missing here." : "");
  };
  const unary = (): Num => {
    if (!match("-")) return atom();
    const value = unary();
    return (s) => 0 - value(s);
  };
  const product = (): Num => {
    let left = unary();
    while (match("*")) {
      const [a, b] = [left, unary()];
      left = (s) => exact(a(s) * b(s));
    }
    return left;
  };
  const sum = (): Num => {
    let left = product();
    for (;;) {
      const sign = match("+") ? 1 : match("-") ? -1 : 0;
      if (!sign) return left;
      const [a, b] = [left, product()];
      left = (s) => exact(a(s) + sign * b(s));
    }
  };

  const comparison = (): Bool => {
    const a = sum();
    const compare = COMPARE[tokens[at].kind];
    if (!compare) return fail("Expected a comparison", "Compare two values, such as y > 0");
    at++;
    const b = sum();
    return (s) => compare(a(s), b(s));
  };
  const negation = (): Bool => {
    if (match("!")) {
      const value = negation();
      return (s) => !value(s);
    }
    if (match("tt")) return () => true;
    if (match("ff")) return () => false;
    // "(" can open a number or a whole condition: try the first, then the second.
    const start = at;
    try {
      return comparison();
    } catch (error) {
      if (tokens[start].kind !== "(") throw error;
      at = start + 1;
      const inner = conjunction();
      expect(")");
      return inner;
    }
  };
  const conjunction = (): Bool => {
    let left = negation();
    while (match("&&")) {
      const [a, b] = [left, negation()];
      left = (s) => a(s) && b(s);
    }
    return left;
  };
  const condition = (): Condition => {
    const { start } = tokens[at];
    const test = conjunction();
    const last = tokens[at - 1];
    return { test, text: source.slice(start, last.start + last.text.length) };
  };

  const statement = (): Stmt[] => {
    const { kind, text, line } = tokens[at];
    if (match("skip")) return [{ kind: "skip", line }];
    if (match("if")) {
      const test = condition();
      expect("then");
      const yes = statement();
      expect("else");
      return [{ kind: "if", line, condition: test, then: yes, else: statement() }];
    }
    if (match("while")) {
      const test = condition();
      expect("do");
      return [{ kind: "while", line, condition: test, body: statement() }];
    }
    if (match("{")) {
      const body = sequence("}");
      expect("}");
      return body;
    }
    if (match("name")) {
      expect(":=", `Assign with := such as ${text} := 5`);
      return [{ kind: "assign", line, name: text, value: sum() }];
    }
    return fail(
      "Expected a statement",
      kind === "(" ? "Use { } around statements. ( ) is only for expressions." : "",
    );
  };
  const sequence = (end: string): Stmt[] => {
    const all = statement();
    while (match(";")) {
      if (tokens[at].kind === end || tokens[at].kind === "end") break;
      all.push(...statement());
    }
    if (["name", "{", "skip", "if", "while"].includes(tokens[at].kind)) {
      fail("Missing ; between statements", "Put ; at the end of the line before.");
    }
    return all;
  };

  const program = sequence("end");
  expect("end");
  return program;
}

/* ---------- Step recorder ---------- */

class OutOfSteps extends Error {}

/** Runs the whole program once, recording every step so the UI can replay it. */
export function trace(program: Stmt[], start: State): Run {
  let state = start;
  const steps: Step[] = [{ state, line: 0, say: "Ready. Press Next step to begin." }];
  const record = (line: number, say: string, changed?: string) => {
    if (steps.length > STEP_LIMIT) throw new OutOfSteps();
    steps.push({ state, line, say, changed });
  };
  const run = (statements: Stmt[]) => {
    for (const s of statements) {
      if (s.kind === "skip") {
        record(s.line, "skip does nothing.");
      } else if (s.kind === "assign") {
        const value = s.value(state);
        state = { ...state, [s.name]: value };
        record(s.line, `${s.name} is now ${value}.`, s.name);
      } else if (s.kind === "if") {
        const yes = s.condition.test(state);
        record(s.line, `${s.condition.text} is ${yes}, so take the ${yes ? "then" : "else"} branch.`);
        run(yes ? s.then : s.else);
      } else {
        for (;;) {
          const again = s.condition.test(state);
          record(s.line, `${s.condition.text} is ${again}, so ${again ? "go round the loop" : "leave the loop"}.`);
          if (!again) break;
          run(s.body);
        }
      }
    }
  };
  try {
    run(program);
  } catch (error) {
    if (error instanceof OutOfSteps) {
      return { steps, stopped: `Stopped after ${STEP_LIMIT} steps. This program may never finish.` };
    }
    if (error instanceof TooLarge) {
      return { steps, stopped: "Stopped because a number got too large to store exactly." };
    }
    throw error;
  }
  return { steps };
}

/** Reads "m = 17, n = 5". */
export function parseStart(text: string): State {
  const state: State = {};
  for (const part of text.split(",")) {
    if (!part.trim()) continue;
    const found = /^\s*([\p{L}_][\p{L}\p{N}_]*)\s*=\s*(-?\d+)\s*$/u.exec(part);
    const value = Number(found?.[2]);
    if (!found || !Number.isSafeInteger(value)) {
      throw new WhileError("Write start values like m = 17, n = 5", 0, 0);
    }
    state[found[1]] = value;
  }
  return state;
}
