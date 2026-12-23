import type { GradeTier, MathTopic } from '../types/game';

export interface MathQuestion {
  id: string;
  topic: MathTopic;
  gradeTier: GradeTier;
  difficulty: 1 | 2 | 3;
  prompt: string;
  visualSvg?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  hint: string;
}

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function buildOptions(correct: string, distractors: string[]): { options: [string, string, string, string]; correctIndex: 0 | 1 | 2 | 3 } {
  const unique = new Set<string>([correct]);
  for (const d of distractors) {
    if (d !== correct && unique.size < 4) unique.add(d);
  }
  let fallback = 1;
  while (unique.size < 4) {
    const num = Number(correct);
    const candidate = Number.isFinite(num) ? String(num + fallback * 2) : `${correct} (${fallback})`;
    unique.add(candidate);
    fallback += 1;
  }
  const arr = Array.from(unique);
  // Fisher-Yates shuffle
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  const correctIndex = arr.indexOf(correct) as 0 | 1 | 2 | 3;
  return { options: [arr[0], arr[1], arr[2], arr[3]], correctIndex };
}

export function getQuizTimeLimit(gradeTier: GradeTier, difficulty: 1 | 2 | 3): number {
  if (gradeTier === 1) return difficulty === 3 ? 9 : 8;
  if (gradeTier === 2) return difficulty === 3 ? 8 : 7;
  return difficulty === 3 ? 7 : 6;
}

function genArithmetic(gradeTier: GradeTier, difficulty: 1 | 2 | 3): MathQuestion {
  const id = `ARITH_${gradeTier}_${Date.now()}_${randInt(10, 99)}`;
  if (gradeTier === 1) {
    const a = randInt(4, 12 + difficulty * 4);
    const b = randInt(3, 9);
    const c = randInt(5, 25);
    const ans = a * b + c;
    const { options, correctIndex } = buildOptions(String(ans), [
      String(ans + 10),
      String(ans - b),
      String(a * (b + 1) + c),
    ]);
    return {
      id,
      topic: 'ARITHMETIC',
      gradeTier,
      difficulty,
      prompt: `Tính nhanh: ${a} × ${b} + ${c} = ?`,
      options,
      correctIndex,
      hint: `${a} × ${b} = ${a * b}, sau đó ${a * b} + ${c} = ${ans}.`,
    };
  }

  if (gradeTier === 2) {
    const base = randInt(4, 9 + difficulty);
    const sub = randInt(10, 35);
    const ans = base * base - sub;
    const { options, correctIndex } = buildOptions(String(ans), [
      String(base * 2 - sub),
      String(ans + 10),
      String(ans - 4),
    ]);
    return {
      id,
      topic: 'ARITHMETIC',
      gradeTier,
      difficulty,
      prompt: `Tính giá trị: ${base}² − ${sub} = ?`,
      options,
      correctIndex,
      hint: `${base}² = ${base * base}, trừ ${sub} được ${ans}.`,
    };
  }

  // Grade 3: powers / logarithms quick calc
  const exp = randInt(3, 6);
  const mult = randInt(2, 5);
  const ans = Math.pow(2, exp) * mult;
  const { options, correctIndex } = buildOptions(String(ans), [
    String(Math.pow(2, exp - 1) * mult),
    String(Math.pow(2, exp) + mult),
    String(ans + 8),
  ]);
  return {
    id,
    topic: 'ARITHMETIC',
    gradeTier,
    difficulty,
    prompt: `Tính nhanh: 2^${exp} × ${mult} = ?`,
    options,
    correctIndex,
    hint: `2^${exp} = ${Math.pow(2, exp)}, nhân ${mult} được ${ans}.`,
  };
}

function genAlgebra(gradeTier: GradeTier, difficulty: 1 | 2 | 3): MathQuestion {
  const id = `ALG_${gradeTier}_${Date.now()}_${randInt(10, 99)}`;
  if (gradeTier === 1) {
    const x = randInt(4, 15 + difficulty * 3);
    const add = randInt(8, 25);
    const total = x + add;
    const { options, correctIndex } = buildOptions(`x = ${x}`, [
      `x = ${total + add}`,
      `x = ${x + 2}`,
      `x = ${Math.max(1, x - 3)}`,
    ]);
    return {
      id,
      topic: 'ALGEBRA',
      gradeTier,
      difficulty,
      prompt: `Tìm x biết: x + ${add} = ${total}`,
      options,
      correctIndex,
      hint: `Chuyển vế: x = ${total} − ${add} = ${x}.`,
    };
  }

  if (gradeTier === 2) {
    const a = randInt(2, 5);
    const x = randInt(3, 10 + difficulty * 2);
    const b = randInt(3, 14);
    const rhs = a * x - b;
    const { options, correctIndex } = buildOptions(`x = ${x}`, [
      `x = ${Math.max(1, Math.round((rhs - b) / a))}`,
      `x = ${x + 2}`,
      `x = ${x - 1}`,
    ]);
    return {
      id,
      topic: 'ALGEBRA',
      gradeTier,
      difficulty,
      prompt: `Tìm x biết: ${a}x − ${b} = ${rhs}`,
      options,
      correctIndex,
      hint: `${a}x = ${rhs} + ${b} = ${a * x} → x = ${x}.`,
    };
  }

  // Grade 3: quick quadratic / derivative evaluation
  const k = randInt(2, 5);
  const x0 = randInt(2, 4);
  const ans = 2 * k * x0;
  const { options, correctIndex } = buildOptions(String(ans), [
    String(k * x0 * x0),
    String(k * x0),
    String(ans + 2),
  ]);
  return {
    id,
    topic: 'ALGEBRA',
    gradeTier,
    difficulty,
    prompt: `Cho f(x) = ${k}x². Tính đạo hàm f'(${x0}) = ?`,
    options,
    correctIndex,
    hint: `f'(x) = ${2 * k}x → f'(${x0}) = ${2 * k} × ${x0} = ${ans}.`,
  };
}

function genGeometry(gradeTier: GradeTier, difficulty: 1 | 2 | 3): MathQuestion {
  const id = `GEO_${gradeTier}_${Date.now()}_${randInt(10, 99)}`;
  if (gradeTier === 1) {
    const w = randInt(4, 10 + difficulty * 2);
    const h = randInt(3, 8);
    const area = w * h;
    const perim = 2 * (w + h);
    const svg = `<svg viewBox="0 0 220 90" width="200" height="82"><rect x="45" y="18" width="130" height="52" rx="4" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="3"/><text x="110" y="13" text-anchor="middle" font-size="13" font-weight="800" fill="#1E3A8A">${w} cm</text><text x="184" y="48" font-size="13" font-weight="800" fill="#1E3A8A">${h} cm</text></svg>`;
    const { options, correctIndex } = buildOptions(`${area} cm²`, [
      `${perim} cm²`,
      `${w + h} cm²`,
      `${area + w} cm²`,
    ]);
    return {
      id,
      topic: 'GEOMETRY',
      gradeTier,
      difficulty,
      prompt: `Tính diện tích hình chữ nhật dưới đây:`,
      visualSvg: svg,
      options,
      correctIndex,
      hint: `Diện tích = dài × rộng = ${w} × ${h} = ${area} cm² (đừng nhầm với chu vi ${perim}).`,
    };
  }

  if (gradeTier === 2) {
    const base = randInt(3, 7) * 2;
    const height = randInt(4, 9);
    const area = (base * height) / 2;
    const svg = `<svg viewBox="0 0 220 96" width="200" height="86"><polygon points="35,78 185,78 110,16" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="3"/><line x1="110" y1="16" x2="110" y2="78" stroke="#EF4444" stroke-width="2" stroke-dasharray="4,3"/><text x="110" y="93" text-anchor="middle" font-size="13" font-weight="800" fill="#1E3A8A">đáy = ${base} cm</text><text x="120" y="54" font-size="12" font-weight="800" fill="#DC2626">h = ${height} cm</text></svg>`;
    const { options, correctIndex } = buildOptions(`${area} cm²`, [
      `${base * height} cm²`,
      `${area + base} cm²`,
      `${base + height} cm²`,
    ]);
    return {
      id,
      topic: 'GEOMETRY',
      gradeTier,
      difficulty,
      prompt: `Tính diện tích tam giác có kích thước sau:`,
      visualSvg: svg,
      options,
      correctIndex,
      hint: `S = (đáy × cao) : 2 = (${base} × ${height}) : 2 = ${area} cm².`,
    };
  }

  // Grade 3: Special trig / right triangle
  const triples: Array<[number, number, number]> = [
    [3, 4, 5],
    [6, 8, 10],
    [5, 12, 13],
    [9, 12, 15],
  ];
  const [a, b, c] = triples[randInt(0, triples.length - 1)];
  const svg = `<svg viewBox="0 0 220 96" width="200" height="86"><polygon points="45,78 175,78 45,16" fill="#DBEAFE" stroke="#1D4ED8" stroke-width="3"/><rect x="45" y="66" width="12" height="12" fill="none" stroke="#1D4ED8" stroke-width="2"/><text x="26" y="52" font-size="13" font-weight="800" fill="#1E3A8A">${a}</text><text x="110" y="93" text-anchor="middle" font-size="13" font-weight="800" fill="#1E3A8A">${b}</text><text x="122" y="42" font-size="14" font-weight="800" fill="#DC2626">c = ?</text></svg>`;
  const { options, correctIndex } = buildOptions(String(c), [
    String(c + 1),
    String(a + b),
    String(c - 1),
  ]);
  return {
    id,
    topic: 'GEOMETRY',
    gradeTier,
    difficulty,
    prompt: `Tìm cạnh huyền c của tam giác vuông:`,
    visualSvg: svg,
    options,
    correctIndex,
    hint: `Pythagore: c = √(${a}² + ${b}²) = √${a * a + b * b} = ${c}.`,
  };
}

function genLogic(gradeTier: GradeTier, difficulty: 1 | 2 | 3): MathQuestion {
  const id = `LOG_${gradeTier}_${Date.now()}_${randInt(10, 99)}`;
  if (gradeTier === 1) {
    const start = randInt(2, 10);
    const step = randInt(3, 6 + difficulty);
    const seq = [start, start + step, start + step * 2, start + step * 3];
    const ans = start + step * 4;
    const { options, correctIndex } = buildOptions(String(ans), [
      String(ans + step),
      String(ans - 1),
      String(ans + 2),
    ]);
    return {
      id,
      topic: 'LOGIC',
      gradeTier,
      difficulty,
      prompt: `Tìm số tiếp theo của dãy: ${seq.join(', ')}, ?`,
      options,
      correctIndex,
      hint: `Mỗi số tăng thêm +${step} → ${seq[3]} + ${step} = ${ans}.`,
    };
  }

  if (gradeTier === 2) {
    const start = randInt(2, 4);
    const seq = [start, start + 3, start + 8, start + 15]; // +3, +5, +7, +9
    const ans = start + 24;
    const { options, correctIndex } = buildOptions(String(ans), [
      String(ans - 2),
      String(ans + 2),
      String(seq[3] + 7),
    ]);
    return {
      id,
      topic: 'LOGIC',
      gradeTier,
      difficulty,
      prompt: `Quy luật dãy số: ${seq.join(', ')}, ?`,
      options,
      correctIndex,
      hint: `Khoảng cách tăng dần +3, +5, +7, +9 → ${seq[3]} + 9 = ${ans}.`,
    };
  }

  // Grade 3: Combinatorics quick calc
  const n = randInt(4, 6);
  const ans = (n * (n - 1)) / 2;
  const { options, correctIndex } = buildOptions(String(ans), [
    String(n * (n - 1)),
    String(ans + n),
    String(n * 2),
  ]);
  return {
    id,
    topic: 'LOGIC',
    gradeTier,
    difficulty,
    prompt: `Có bao nhiêu cách chọn 2 bạn từ nhóm ${n} bạn (C(${n},2))?`,
    options,
    correctIndex,
    hint: `C(${n}, 2) = ${n} × ${n - 1} / 2 = ${ans}.`,
  };
}

function genFraction(gradeTier: GradeTier, difficulty: 1 | 2 | 3): MathQuestion {
  const id = `FRAC_${gradeTier}_${Date.now()}_${randInt(10, 99)}`;
  if (gradeTier === 1) {
    const denom = [2, 4, 5, 10][randInt(0, 3)];
    const mult = randInt(2, 6 + difficulty);
    const num = randInt(1, denom - 1);
    const whole = denom * mult;
    const ans = num * mult;
    const { options, correctIndex } = buildOptions(String(ans), [
      String(ans + mult),
      String(Math.max(1, ans - mult)),
      String(whole - ans),
    ]);
    return {
      id,
      topic: 'FRACTION',
      gradeTier,
      difficulty,
      prompt: `Tính nhanh: ${num}/${denom} của ${whole} là bao nhiêu?`,
      options,
      correctIndex,
      hint: `Lấy ${whole} : ${denom} = ${mult}, rồi nhân ${num} được ${ans}.`,
    };
  }

  const percents = [10, 20, 25, 50];
  const p = percents[randInt(0, percents.length - 1)];
  const base = randInt(2, 8 + difficulty) * 20;
  const ans = (p * base) / 100;
  const g = gcd(p, 100);
  const { options, correctIndex } = buildOptions(String(ans), [
    String(ans + 10),
    String(Math.max(2, ans / 2)),
    String(ans * 2),
  ]);
  return {
    id,
    topic: 'FRACTION',
    gradeTier,
    difficulty,
    prompt: `Tính nhanh: ${p}% của ${base} bằng bao nhiêu?`,
    options,
    correctIndex,
    hint: `${p}% = ${p / g}/${100 / g}, lấy ${base} × ${p} / 100 = ${ans}.`,
  };
}

export function generateMathQuestion(
  topic: MathTopic,
  gradeTier: GradeTier,
  difficulty: 1 | 2 | 3 = 1,
  customQuestions?: MathQuestion[],
): MathQuestion {
  // Check Teacher CMS custom questions first (55% chance to surface teacher-authored questions)
  if (customQuestions && customQuestions.length > 0) {
    const matches = customQuestions.filter((q) => q.topic === topic);
    if (matches.length > 0 && Math.random() < 0.55) {
      return matches[Math.floor(Math.random() * matches.length)];
    }
  } else {
    try {
      const raw = localStorage.getItem('vanlam_custom_questions_v1');
      if (raw) {
        const custom = JSON.parse(raw) as MathQuestion[];
        const matches = custom.filter((q) => q.topic === topic);
        if (matches.length > 0 && Math.random() < 0.55) {
          return matches[Math.floor(Math.random() * matches.length)];
        }
      }
    } catch {
      // ignore storage read errors
    }
  }

  switch (topic) {
    case 'ARITHMETIC':
      return genArithmetic(gradeTier, difficulty);
    case 'ALGEBRA':
      return genAlgebra(gradeTier, difficulty);
    case 'GEOMETRY':
      return genGeometry(gradeTier, difficulty);
    case 'LOGIC':
      return genLogic(gradeTier, difficulty);
    case 'FRACTION':
      return genFraction(gradeTier, difficulty);
  }
}
