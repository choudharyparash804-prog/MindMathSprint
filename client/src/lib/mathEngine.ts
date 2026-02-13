import type {
  Difficulty,
  Question,
  QuestionKind,
  QuestionOption,
  Topic,
  OptionKey,
  Mode,
  SessionSummary,
} from "@shared/schema";

const optionKeys: OptionKey[] = ["A", "B", "C", "D"];

function randInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function choice<T>(arr: T[]) {
  return arr[Math.floor(Math.random() * arr.length)];
}
function shuffle<T>(arr: T[]) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

function difficultyTimeLimit(d: Difficulty) {
  if (d === "beginner") return 18;
  if (d === "intermediate") return 14;
  return 10;
}

function makeOptions(correct: number, wrongs: number[]): QuestionOption[] {
  const values = shuffle([correct, ...wrongs])
    .slice(0, 4)
    .map((v) => Math.round(v * 1000) / 1000);

  // Ensure unique
  const unique: number[] = [];
  for (const v of values) {
    if (!unique.includes(v)) unique.push(v);
  }
  while (unique.length < 4) unique.push(unique[unique.length - 1] + randInt(1, 4));

  const final = unique.slice(0, 4);
  return final.map((value, i) => ({ key: optionKeys[i], value }));
}

function smartWrongs(correct: number, scale = 10) {
  const deltas = shuffle([
    randInt(1, 4),
    randInt(2, 8),
    -randInt(1, 6),
    randInt(7, 16),
    -randInt(7, 14),
  ]);

  const wrongs: number[] = [];
  for (const d of deltas) {
    const v = correct + d * Math.max(1, Math.round(scale / 10));
    if (!wrongs.includes(v) && v !== correct) wrongs.push(v);
    if (wrongs.length >= 3) break;
  }
  while (wrongs.length < 3) {
    const v = correct + randInt(-12, 12);
    if (v !== correct && !wrongs.includes(v)) wrongs.push(v);
  }
  return wrongs;
}

function toPercent(n: number) {
  return Math.round(n * 100) / 100;
}

function genArithmetic(d: Difficulty, topic: Topic): { prompt: string; answer: number; explanation?: string } {
  const level = d === "beginner" ? 1 : d === "intermediate" ? 2 : 3;

  const rangeA = level === 1 ? [2, 30] : level === 2 ? [10, 70] : [20, 140];
  const rangeB = level === 1 ? [2, 20] : level === 2 ? [5, 35] : [10, 60];

  let a = randInt(rangeA[0], rangeA[1]);
  let b = randInt(rangeB[0], rangeB[1]);

  if (topic === "addition") {
    return { prompt: `${a} + ${b} = ?`, answer: a + b };
  }
  if (topic === "subtraction") {
    if (b > a) [a, b] = [b, a];
    return { prompt: `${a} − ${b} = ?`, answer: a - b };
  }
  if (topic === "multiplication") {
    a = randInt(level === 1 ? 2 : 6, level === 1 ? 12 : level === 2 ? 18 : 24);
    b = randInt(level === 1 ? 2 : 6, level === 1 ? 12 : level === 2 ? 18 : 24);
    return { prompt: `${a} × ${b} = ?`, answer: a * b };
  }
  // division
  b = randInt(level === 1 ? 2 : 3, level === 1 ? 12 : 18);
  const q = randInt(level === 1 ? 2 : 3, level === 1 ? 12 : level === 2 ? 18 : 26);
  const dividend = b * q;
  return { prompt: `${dividend} ÷ ${b} = ?`, answer: q };
}

function genPercentage(d: Difficulty) {
  const base = d === "beginner" ? randInt(50, 300) : d === "intermediate" ? randInt(120, 900) : randInt(400, 2400);
  const perc = d === "beginner" ? choice([5, 10, 12, 15, 20, 25, 50]) : d === "intermediate" ? choice([7, 8, 12, 18, 22, 35, 45]) : choice([6, 9, 13, 17, 24, 36, 48]);
  const ans = toPercent((base * perc) / 100);
  return {
    prompt: `${perc}% of ${base} = ?`,
    answer: ans,
    explanation: `${perc}% means ×${perc}/100`,
  };
}

function genSquare(d: Difficulty) {
  const n = d === "beginner" ? randInt(8, 25) : d === "intermediate" ? randInt(15, 45) : randInt(25, 75);
  return { prompt: `${n}² = ?`, answer: n * n };
}

function genCube(d: Difficulty) {
  const n = d === "beginner" ? randInt(2, 12) : d === "intermediate" ? randInt(4, 18) : randInt(6, 22);
  return { prompt: `${n}³ = ?`, answer: n * n * n };
}

function genAverage(d: Difficulty) {
  const count = d === "beginner" ? 3 : 4;
  const nums = Array.from({ length: count }, () => randInt(d === "beginner" ? 4 : 10, d === "beginner" ? 40 : d === "intermediate" ? 65 : 110));
  const sum = nums.reduce((a, b) => a + b, 0);
  const avg = toPercent(sum / count);
  return { prompt: `Average of ${nums.join(", ")} = ?`, answer: avg };
}

function genRatio(d: Difficulty) {
  let a = randInt(2, d === "beginner" ? 8 : 14);
  let b = randInt(2, d === "beginner" ? 8 : 14);
  const k = randInt(2, d === "beginner" ? 8 : 12);
  a *= k;
  b *= k;
  // simplify
  const g = gcd(a, b);
  const sa = a / g;
  const sb = b / g;
  return { prompt: `Simplify ratio ${a}:${b}`, answer: sa * 1000 + sb, explanation: `Answer shown as A·1000 + B (UI renders A:B).` };
}

function genSimplification(d: Difficulty) {
  const a = randInt(2, d === "beginner" ? 12 : d === "intermediate" ? 18 : 28);
  const b = randInt(2, d === "beginner" ? 12 : d === "intermediate" ? 18 : 28);
  const c = randInt(2, d === "beginner" ? 10 : 16);
  // (a*b)/c where divisible
  const numerator = a * b;
  const denom = c;
  const ans = Math.round(numerator / denom);
  return { prompt: `Simplify: (${a}×${b}) ÷ ${c}`, answer: ans };
}

function genBodmas(d: Difficulty) {
  const a = randInt(2, d === "beginner" ? 12 : 22);
  const b = randInt(2, d === "beginner" ? 10 : 18);
  const c = randInt(2, d === "beginner" ? 10 : 18);
  const op = choice<"+" | "-">(["+", "-"]);
  const prompt = `${a} ${op} ${b} × ${c} = ?`;
  const ans = op === "+" ? a + b * c : a - b * c;
  return { prompt, answer: ans, explanation: `Multiply first: ${b}×${c} then ${a}${op} result` };
}

function gcd(x: number, y: number): number {
  let a = Math.abs(x);
  let b = Math.abs(y);
  while (b) [a, b] = [b, a % b];
  return a || 1;
}

export function generateQuestion({
  difficulty,
  mode,
  topic,
}: {
  difficulty: Difficulty;
  mode: Mode;
  topic?: Topic;
}): Question {
  const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;

  const effectiveTopic: Topic =
    mode === "topic_practice" && topic ? topic : choice([
      "addition",
      "subtraction",
      "multiplication",
      "division",
      "percentage",
      "square",
      "cube",
      "average",
      "ratio",
      "simplification",
      "bodmas",
    ] as Topic[]);

  let kind: QuestionKind = "arithmetic";
  let prompt = "";
  let answer = 0;
  let explanation: string | undefined;

  if (["addition", "subtraction", "multiplication", "division"].includes(effectiveTopic)) {
    kind = "arithmetic";
    ({ prompt, answer, explanation } = genArithmetic(difficulty, effectiveTopic));
  } else if (effectiveTopic === "percentage") {
    kind = "percentage";
    ({ prompt, answer, explanation } = genPercentage(difficulty));
  } else if (effectiveTopic === "square") {
    kind = "square";
    ({ prompt, answer, explanation } = genSquare(difficulty));
  } else if (effectiveTopic === "cube") {
    kind = "cube";
    ({ prompt, answer, explanation } = genCube(difficulty));
  } else if (effectiveTopic === "average") {
    kind = "average";
    ({ prompt, answer, explanation } = genAverage(difficulty));
  } else if (effectiveTopic === "ratio") {
    kind = "ratio";
    ({ prompt, answer, explanation } = genRatio(difficulty));
  } else if (effectiveTopic === "simplification") {
    kind = "simplification";
    ({ prompt, answer, explanation } = genSimplification(difficulty));
  } else {
    kind = "bodmas";
    ({ prompt, answer, explanation } = genBodmas(difficulty));
  }

  const wrongs =
    kind === "ratio"
      ? shuffle([answer + 1000, answer - 1000, answer + 2, answer - 2]).filter((x) => x !== answer).slice(0, 3)
      : smartWrongs(answer, difficulty === "advanced" ? 22 : difficulty === "intermediate" ? 16 : 10);

  const options = makeOptions(answer, wrongs);
  const correctOption = options.find((o) => o.value === Math.round(answer * 1000) / 1000) ?? options[0];
  const correctKey = correctOption.key;

  return {
    id,
    kind,
    difficulty,
    topic: effectiveTopic,
    prompt,
    options,
    correctKey,
    explanation,
    timeLimitSeconds: difficultyTimeLimit(difficulty),
  };
}

export function computeSessionSummary(input: {
  mode: Mode;
  difficulty: Difficulty;
  topic?: Topic;
  totalQuestions: number;
  attempted: number;
  correct: number;
  bestStreak: number;
  durationSeconds: number;
}): SessionSummary {
  const wrong = Math.max(0, input.attempted - input.correct);
  const accuracy = input.attempted === 0 ? 0 : Math.round((input.correct / input.attempted) * 1000) / 10;
  const scoreBase = input.correct * 10 + Math.max(0, input.bestStreak - 3) * 2;
  const timeBonus = input.mode === "speed_test" ? Math.round((input.correct * 60) / Math.max(1, input.durationSeconds)) : 0;
  const score = Math.round(scoreBase + timeBonus);

  return {
    mode: input.mode,
    difficulty: input.difficulty,
    topic: input.topic,
    totalQuestions: input.totalQuestions,
    attempted: input.attempted,
    correct: input.correct,
    wrong,
    accuracy,
    score,
    bestStreak: input.bestStreak,
    durationSeconds: input.durationSeconds,
  };
}
