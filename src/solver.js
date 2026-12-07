// ============================================================
// solver.js — Logika matematika Kasus B
// Pertidaksamaan linear ax + b (op) c  dan  |ax + b| (op) c
// Menggunakan pecahan eksak (Fraction) agar tidak ada pembulatan.
// ============================================================

function gcd(a, b) {
  a = Math.abs(a); b = Math.abs(b);
  while (b) { [a, b] = [b, a % b]; }
  return a || 1;
}

export class Fraction {
  constructor(num, den = 1) {
    if (den === 0) throw new Error('Penyebut nol');
    let n = Math.round(num);
    let d = Math.round(den);
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d);
    this.num = n / g;
    this.den = d / g;
  }
  static fromNumber(x) {
    if (!Number.isFinite(x)) return new Fraction(0, 1);
    // Konversi desimal via string agar 0.5 -> 1/2, 1.25 -> 5/4
    const s = String(x);
    if (s.includes('.') || s.includes('e') || s.includes('E')) {
      const [intPart, decPart = ''] = s.split(/[eE]/)[0].split('.');
      const sign = s.startsWith('-') ? -1 : 1;
      const digits = decPart.length;
      const numerator = sign * Number((intPart.replace('-', '') || '0') + decPart);
      const denominator = Math.pow(10, digits);
      return new Fraction(numerator, denominator);
    }
    return new Fraction(Math.round(x), 1);
  }
  add(o) { return new Fraction(this.num * o.den + o.num * this.den, this.den * o.den); }
  sub(o) { return new Fraction(this.num * o.den - o.num * this.den, this.den * o.den); }
  mul(o) { return new Fraction(this.num * o.num, this.den * o.den); }
  div(o) { return new Fraction(this.num * o.den, this.den * o.num); }
  neg() { return new Fraction(-this.num, this.den); }
  cmp(o) {
    const left = this.num * o.den;
    const right = o.num * this.den;
    return left < right ? -1 : left > right ? 1 : 0;
  }
  isZero() { return this.num === 0; }
  isPositive() { return this.num > 0; }
  isNegative() { return this.num < 0; }
  toFloat() { return this.num / this.den; }
  toString() {
    if (this.den === 1) return String(this.num);
    return `${this.num}/${this.den}`;
  }
  // Teks untuk perbandingan/normalisasi (minus ASCII)
  toKey() {
    return this.den === 1 ? String(this.num) : `${this.num}/${this.den}`;
  }
  // Tampilan campuran untuk bilangan besar, tetap pecahan untuk kejelasan
  toDisplay() {
    if (this.den === 1) return fmtNum(this.num);
    // Tetap tampilkan pecahan tak wajar (lebih eksak untuk perkuliahan)
    return `${this.den === 1 ? fmtNum(this.num) : `${fmtNum(this.num)}/${this.den}`}`;
  }
}

export const F = (n) => Fraction.fromNumber(n);

export function flipOp(op) {
  return { '<': '>', '<=': '>=', '>': '<', '>=': '<=' }[op];
}

export function evalOp(left, op, right) {
  // left/right adalah number (float) untuk verifikasi
  switch (op) {
    case '<': return left < right;
    case '<=': return left <= right;
    case '>': return left > right;
    case '>=': return left >= right;
    default: return false;
  }
}

export function formatExpr(a, b) {
  // a,b adalah number
  const parts = [];
  if (a === 0) {
    parts.push(String(b));
  } else {
    if (a === 1) parts.push('x');
    else if (a === -1) parts.push('-x');
    else parts.push(`${a}x`);
    if (b !== 0) {
      parts.push(b > 0 ? `+ ${b}` : `- ${Math.abs(b)}`);
    }
  }
  return parts.join(' ').replace(' -', ' −').replace('+', '+');
}

// Angka dengan minus unicode untuk tampilan langkah
export function fmtNum(n) {
  return String(n).replace('-', '−');
}

export function formatExprClean(a, b) {
  // Versi dengan tanda minus unicode untuk tampilan
  if (a === 0) return String(b);
  let s = '';
  if (a === 1) s = 'x';
  else if (a === -1) s = '−x';
  else s = `${fmtNum(a)}x`;
  if (b > 0) s += ` + ${b}`;
  else if (b < 0) s += ` − ${Math.abs(b)}`;
  return s;
}

export function formatNegExpr(a, b) {
  // -(ax + b) = -ax - b
  return formatExprClean(-a, -b);
}

export function formatInequality(a, b, op, c, absolute = false) {
  const expr = formatExprClean(a, b);
  const opDisplay = op === '<=' ? '≤' : op === '>=' ? '≥' : op;
  if (absolute) return `|${expr}| ${opDisplay} ${fmtNum(c)}`;
  return `${expr} ${opDisplay} ${fmtNum(c)}`;
}

export function formatOp(op) {
  return op === '<=' ? '≤' : op === '>=' ? '≥' : op;
}

// Interval: { left: Fraction|null (-inf), leftClosed, right: Fraction|null (+inf), rightClosed }
export function intervalToString(iv) {
  const left = iv.left === null ? '−∞' : iv.left.toDisplay();
  const right = iv.right === null ? '∞' : iv.right.toDisplay();
  const lBracket = iv.left === null ? '(' : iv.leftClosed ? '[' : '(';
  const rBracket = iv.right === null ? ')' : iv.rightClosed ? ']' : ')';
  return `${lBracket}${left}, ${right}${rBracket}`;
}

export function intervalsToString(intervals, isEmpty, isAllReal) {
  if (isEmpty) return '∅';
  if (isAllReal) return 'ℝ = (−∞, ∞)';
  if (!intervals || intervals.length === 0) return '∅';
  return intervals.map(intervalToString).join(' ∪ ');
}

export function solutionToString(effectiveOp, threshold) {
  if (threshold === null) return '';
  return `x ${formatOp(effectiveOp)} ${threshold.toDisplay()}`;
}

// ------------------------------------------------------------
// Selesaikan ax + b (op) c
// ------------------------------------------------------------
export function solveLinear({ a, b, op, c }) {
  const aF = F(a), bF = F(b), cF = F(c);
  const steps = [];
  let intervals = [];
  let isEmpty = false;
  let isAllReal = false;
  let threshold = null;
  let effectiveOp = op;
  let flipped = false;

  steps.push({
    title: 'Pertidaksamaan awal',
    body: `${formatInequality(a, b, op, c, false)}`,
    note: 'Kita akan mengisolasi x dengan memindahkan konstanta, lalu membagi dengan koefisien a.',
  });

  if (aF.isZero()) {
    steps.push({
      title: 'Koefisien x adalah nol (a = 0)',
      body: `Karena a = 0, pertidaksamaan menjadi ${fmtNum(b)} ${formatOp(op)} ${fmtNum(c)} (tidak mengandung x).`,
      note: 'Cek apakah pernyataan numerik ini benar atau salah.',
    });
    let holds;
    if (bF.cmp(cF) === 0) {
      // b = c: 0 (op) 0 hanya benar untuk ≤ dan ≥
      holds = op === '<=' || op === '>=';
    } else {
      holds = evalOp(b, op, c);
    }
    if (holds) {
      isAllReal = true;
      intervals = [{ left: null, leftClosed: false, right: null, rightClosed: false }];
      steps.push({
        title: 'Kesimpulan',
        body: `${fmtNum(b)} ${formatOp(op)} ${fmtNum(c)} adalah BENAR untuk semua x.`,
        note: 'Maka setiap bilangan real memenuhi pertidaksamaan ini.',
      });
    } else {
      isEmpty = true;
      intervals = [];
      steps.push({
        title: 'Kesimpulan',
        body: `${fmtNum(b)} ${formatOp(op)} ${fmtNum(c)} adalah SALAH untuk semua x.`,
        note: 'Maka tidak ada bilangan real yang memenuhi pertidaksamaan ini.',
      });
    }
    return { steps, intervals, isEmpty, isAllReal, threshold, effectiveOp, flipped, aF, bF, cF };
  }

  // Langkah 1: ax (op) c - b
  const rhs = cF.sub(bF);
  steps.push({
    title: 'Langkah 1 — Pindahkan b ke ruas kanan',
    body: `${formatExprClean(a, 0)} ${formatOp(op)} ${fmtNum(c)} ${b >= 0 ? '−' : '+'} ${fmtNum(Math.abs(b))}   ⟹   ${formatExprClean(a, 0)} ${formatOp(op)} ${rhs.toDisplay()}`,
    note: `Hitung c − b = ${fmtNum(c)} − (${fmtNum(b)}) = ${rhs.toDisplay()}.`,
  });

  // Langkah 2: bagi dengan a
  threshold = rhs.div(aF);
  flipped = aF.isNegative();
  effectiveOp = flipped ? flipOp(op) : op;

  if (flipped) {
    steps.push({
      title: 'Langkah 2 — Bagi dengan a (negatif!)',
      body: `Bagi kedua ruas dengan a = ${fmtNum(a)} (negatif), maka tanda pertidaksamaan BERBALIK.\n${formatExprClean(a, 0)} ${formatOp(op)} ${rhs.toDisplay()}   ⟹   x ${formatOp(effectiveOp)} ${threshold.toDisplay()}`,
      note: `x = ${rhs.toDisplay()} ÷ (${fmtNum(a)}) = ${threshold.toDisplay()}. Karena a < 0, tanda ${formatOp(op)} berubah menjadi ${formatOp(effectiveOp)}.`,
      highlight: 'flip',
    });
  } else {
    steps.push({
      title: 'Langkah 2 — Bagi dengan a (positif)',
      body: `Bagi kedua ruas dengan a = ${fmtNum(a)} (positif), tanda pertidaksamaan TETAP.\n${formatExprClean(a, 0)} ${formatOp(op)} ${rhs.toDisplay()}   ⟹   x ${formatOp(effectiveOp)} ${threshold.toDisplay()}`,
      note: `x = ${rhs.toDisplay()} ÷ ${fmtNum(a)} = ${threshold.toDisplay()}.`,
    });
  }

  // Ubah ke interval
  if (effectiveOp === '<') intervals = [{ left: null, leftClosed: false, right: threshold, rightClosed: false }];
  else if (effectiveOp === '<=') intervals = [{ left: null, leftClosed: false, right: threshold, rightClosed: true }];
  else if (effectiveOp === '>') intervals = [{ left: threshold, leftClosed: false, right: null, rightClosed: false }];
  else if (effectiveOp === '>=') intervals = [{ left: threshold, leftClosed: true, right: null, rightClosed: false }];

  steps.push({
    title: 'Langkah 3 — Tulis sebagai interval',
    body: `x ${formatOp(effectiveOp)} ${threshold.toDisplay()}   ⟹   ${intervalToString(intervals[0])}`,
    note: effectiveOp === '<=' || effectiveOp === '>=' ? 'Bulatan pada garis bilangan PENUH karena tanda ≤ / ≥ (titik batas termasuk).' : 'Bulatan pada garis bilangan KOSONG karena tanda < / > (titik batas tidak termasuk).',
  });

  return { steps, intervals, isEmpty, isAllReal, threshold, effectiveOp, flipped, aF, bF, cF };
}

// Helper: selesaikan ax + b (op) k  (k bisa Fraction)
function solveAxB(a, b, op, kFrac) {
  const aF = F(a), bF = F(b);
  if (aF.isZero()) {
    const cmpB = bF.cmp(kFrac);
    let holds;
    if (cmpB === 0) holds = op === '<=' || op === '>=';
    else holds = evalOp(b, op, kFrac.toFloat());
    return { isAllReal: holds, isEmpty: !holds, threshold: null, effectiveOp: op, flipped: false, intervals: holds ? [{ left: null, leftClosed: false, right: null, rightClosed: false }] : [] };
  }
  const rhs = kFrac.sub(bF);
  const threshold = rhs.div(aF);
  const flipped = aF.isNegative();
  const effectiveOp = flipped ? flipOp(op) : op;
  let intervals;
  if (effectiveOp === '<') intervals = [{ left: null, leftClosed: false, right: threshold, rightClosed: false }];
  else if (effectiveOp === '<=') intervals = [{ left: null, leftClosed: false, right: threshold, rightClosed: true }];
  else if (effectiveOp === '>') intervals = [{ left: threshold, leftClosed: false, right: null, rightClosed: false }];
  else intervals = [{ left: threshold, leftClosed: true, right: null, rightClosed: false }];
  return { isAllReal: false, isEmpty: false, threshold, effectiveOp, flipped, intervals };
}

function intersectTwoIntervals(iv1, iv2) {
  // Masing-masing adalah satu interval (bisa half-line). Irisan:
  let left, leftClosed, right, rightClosed;
  // left = max(left1, left2)
  if (iv1.left === null && iv2.left === null) { left = null; leftClosed = false; }
  else if (iv1.left === null) { left = iv2.left; leftClosed = iv2.leftClosed; }
  else if (iv2.left === null) { left = iv1.left; leftClosed = iv1.leftClosed; }
  else {
    const cmp = iv1.left.cmp(iv2.left);
    if (cmp > 0) { left = iv1.left; leftClosed = iv1.leftClosed; }
    else if (cmp < 0) { left = iv2.left; leftClosed = iv2.leftClosed; }
    else { left = iv1.left; leftClosed = iv1.leftClosed && iv2.leftClosed; }
  }
  // right = min(right1, right2)
  if (iv1.right === null && iv2.right === null) { right = null; rightClosed = false; }
  else if (iv1.right === null) { right = iv2.right; rightClosed = iv2.rightClosed; }
  else if (iv2.right === null) { right = iv1.right; rightClosed = iv1.rightClosed; }
  else {
    const cmp = iv1.right.cmp(iv2.right);
    if (cmp < 0) { right = iv1.right; rightClosed = iv1.rightClosed; }
    else if (cmp > 0) { right = iv2.right; rightClosed = iv2.rightClosed; }
    else { right = iv1.right; rightClosed = iv1.rightClosed && iv2.rightClosed; }
  }
  // Cek kosong
  if (left !== null && right !== null) {
    const cmp = left.cmp(right);
    if (cmp > 0) return null;
    if (cmp === 0 && !(leftClosed && rightClosed)) return null;
  }
  return { left, leftClosed, right, rightClosed };
}

// ------------------------------------------------------------
// Selesaikan |ax + b| (op) c
// ------------------------------------------------------------
export function solveAbsolute({ a, b, op, c }) {
  const aF = F(a), bF = F(b), cF = F(c);
  const steps = [];
  let intervals = [];
  let isEmpty = false;
  let isAllReal = false;
  let case1 = null, case2 = null;
  let vertex = null;
  if (!aF.isZero()) vertex = bF.neg().div(aF);

  steps.push({
    title: 'Pertidaksamaan awal',
    body: `${formatInequality(a, b, op, c, true)}`,
    note: 'Harga mutlak |ax + b| selalu ≥ 0. Kita selesaikan dengan memecah menjadi dua kasus: (1) ax + b dan (2) −(ax + b).',
  });

  // Kasus khusus a = 0
  if (aF.isZero()) {
    const val = Math.abs(b);
    steps.push({
      title: 'Koefisien x adalah nol (a = 0)',
      body: `Karena a = 0, |ax + b| = |${fmtNum(b)}| = ${val}. Pertidaksamaan menjadi ${val} ${formatOp(op)} ${fmtNum(c)}.`,
      note: 'Tidak mengandung x, jadi hasilnya hanya ℝ atau ∅.',
    });
    const holds = evalOp(val, op, c);
    if (holds) {
      isAllReal = true;
      intervals = [{ left: null, leftClosed: false, right: null, rightClosed: false }];
      steps.push({ title: 'Kesimpulan', body: `${val} ${formatOp(op)} ${fmtNum(c)} BENAR untuk semua x  ⟹  ℝ`, note: 'Seluruh bilangan real adalah himpunan penyelesaian.' });
    } else {
      isEmpty = true;
      intervals = [];
      steps.push({ title: 'Kesimpulan', body: `${val} ${formatOp(op)} ${fmtNum(c)} SALAH untuk semua x  ⟹  ∅`, note: 'Tidak ada bilangan real yang memenuhi.' });
    }
    return { steps, intervals, isEmpty, isAllReal, case1, case2, vertex, aF, bF, cF };
  }

  const isLess = op === '<' || op === '<=';
  const isStrict = op === '<' || op === '>';

  // --- Kasus khusus c negatif / nol untuk <,<= dan >,>= ---
  if (isLess) {
    if (c < 0) {
      steps.push({
        title: 'Kasus khusus — c negatif',
        body: `|ax + b| ≥ 0 selalu, tetapi c = ${fmtNum(c)} < 0.\nMaka |ax + b| ${formatOp(op)} ${fmtNum(c)} tidak mungkin terpenuhi.`,
        note: 'Harga mutlak tidak pernah negatif, jadi tidak ada x yang memenuhi.',
        highlight: 'empty',
      });
      isEmpty = true; intervals = [];
      steps.push({ title: 'Himpunan Penyelesaian', body: '∅  (himpunan kosong)', note: 'Tidak ada bilangan real yang memenuhi pertidaksamaan ini.' });
      return { steps, intervals, isEmpty, isAllReal, case1, case2, vertex, aF, bF, cF };
    }
    if (c === 0 && op === '<') {
      steps.push({
        title: 'Kasus khusus — c = 0 dan tanda <',
        body: `|ax + b| < 0 tidak mungkin karena |ax + b| ≥ 0.`,
        note: 'Maka himpunan penyelesaian kosong.',
        highlight: 'empty',
      });
      isEmpty = true; intervals = [];
      steps.push({ title: 'Himpunan Penyelesaian', body: '∅  (himpunan kosong)', note: '' });
      return { steps, intervals, isEmpty, isAllReal, case1, case2, vertex, aF, bF, cF };
    }
  } else {
    // > atau >=
    if (c < 0 || (c === 0 && op === '>=')) {
      steps.push({
        title: 'Kasus khusus — c ≤ 0',
        body: `|ax + b| ≥ 0 dan c = ${fmtNum(c)}.\nMaka |ax + b| ${formatOp(op)} ${fmtNum(c)} selalu BENAR untuk semua x.`,
        note: 'Karena nilai mutlak selalu lebih besar atau sama dengan bilangan negatif / nol.',
        highlight: 'all',
      });
      isAllReal = true;
      intervals = [{ left: null, leftClosed: false, right: null, rightClosed: false }];
      steps.push({ title: 'Himpunan Penyelesaian', body: 'ℝ = (−∞, ∞)  (seluruh bilangan real)', note: 'Semua x memenuhi pertidaksamaan ini.' });
      return { steps, intervals, isEmpty, isAllReal, case1, case2, vertex, aF, bF, cF };
    }
  }

  // --- Kasus umum ---
  if (isLess) {
    // |u| < c  <=> -c < u < c   (atau <=)
    const innerOp1 = isStrict ? '<' : '<=';
    const innerOp2 = isStrict ? '>' : '>=';
    steps.push({
      title: 'Langkah 1 — Pecah harga mutlak (dua kasus)',
      body: `|${formatExprClean(a, b)}| ${formatOp(op)} ${fmtNum(c)}   ⟺   ${fmtNum(-c)} ${formatOp(innerOp1)} ${formatExprClean(a, b)} ${formatOp(innerOp1)} ${fmtNum(c)}\n\nKasus 1 (ax + b):  ${formatExprClean(a, b)} ${formatOp(innerOp1)} ${fmtNum(c)}\nKasus 2 (−(ax + b)):  ${formatNegExpr(a, b)} ${formatOp(innerOp1)} ${fmtNum(c)}   ⟺   ${formatExprClean(a, b)} ${formatOp(innerOp2)} ${fmtNum(-c)}`,
      note: 'Dua kasus ini harus dipenuhi BERSAMAAN (irisan), karena keduanya berasal dari definisi |u| < c.',
    });

    case1 = solveAxB(a, b, innerOp1, cF);
    case2 = solveAxB(a, b, innerOp2, F(-c));

    const sol1 = case1.threshold ? `x ${formatOp(case1.effectiveOp)} ${case1.threshold.toDisplay()}` : (case1.isAllReal ? 'semua x' : 'tidak ada x');
    const sol2 = case2.threshold ? `x ${formatOp(case2.effectiveOp)} ${case2.threshold.toDisplay()}` : (case2.isAllReal ? 'semua x' : 'tidak ada x');

    steps.push({
      title: 'Langkah 2 — Selesaikan Kasus 1: ax + b',
      body: `${formatExprClean(a, b)} ${formatOp(innerOp1)} ${fmtNum(c)}\n⟹  ${sol1}   ⟹   ${case1.intervals.length ? intervalToString(case1.intervals[0]) : '∅'}`,
      note: `Threshold untuk Kasus 1 = (${fmtNum(c)} − (${fmtNum(b)})) ÷ ${fmtNum(a)} = ${case1.threshold ? case1.threshold.toDisplay() : '-'}${case1.flipped ? ' — karena a negatif, tanda pertidaksamaan berbalik.' : ' — karena a positif, tanda pertidaksamaan tetap.'}`,
    });
    steps.push({
      title: 'Langkah 3 — Selesaikan Kasus 2: −(ax + b)',
      body: `${formatNegExpr(a, b)} ${formatOp(innerOp1)} ${fmtNum(c)}   ⟺   ${formatExprClean(a, b)} ${formatOp(innerOp2)} ${fmtNum(-c)}\n⟹  ${sol2}   ⟹   ${case2.intervals.length ? intervalToString(case2.intervals[0]) : '∅'}`,
      note: `Threshold untuk Kasus 2 = (${fmtNum(-c)} − (${fmtNum(b)})) ÷ ${fmtNum(a)} = ${case2.threshold ? case2.threshold.toDisplay() : '-'}${case2.flipped ? ' — karena a negatif, tanda pertidaksamaan berbalik.' : ' — karena a positif, tanda pertidaksamaan tetap.'}`,
    });

    // Irisan
    if (case1.isEmpty || case2.isEmpty) {
      isEmpty = true; intervals = [];
      steps.push({ title: 'Langkah 4 — Irisan dua kasus', body: 'Salah satu kasus kosong, maka irisan kosong.', note: 'HP = ∅' });
    } else if (case1.isAllReal && case2.isAllReal) {
      isAllReal = true; intervals = [{ left: null, leftClosed: false, right: null, rightClosed: false }];
      steps.push({ title: 'Langkah 4 — Irisan dua kasus', body: 'Kedua kasus ℝ, maka irisan ℝ.', note: 'HP = ℝ' });
    } else if (case1.isAllReal) {
      intervals = case2.intervals;
      steps.push({ title: 'Langkah 4 — Irisan dua kasus', body: `ℝ ∩ ${intervalToString(case2.intervals[0])} = ${intervalToString(case2.intervals[0])}`, note: 'Hasil akhir adalah irisan dari Kasus 1 dan Kasus 2.' });
    } else if (case2.isAllReal) {
      intervals = case1.intervals;
      steps.push({ title: 'Langkah 4 — Irisan dua kasus', body: `${intervalToString(case1.intervals[0])} ∩ ℝ = ${intervalToString(case1.intervals[0])}`, note: 'Hasil akhir adalah irisan dari Kasus 1 dan Kasus 2.' });
    } else {
      const inter = intersectTwoIntervals(case1.intervals[0], case2.intervals[0]);
      if (!inter) {
        isEmpty = true; intervals = [];
        steps.push({ title: 'Langkah 4 — Irisan dua kasus', body: `${intervalToString(case1.intervals[0])} ∩ ${intervalToString(case2.intervals[0])} = ∅`, note: 'Kedua interval tidak beririsan, maka HP kosong.' });
      } else {
        intervals = [inter];
        steps.push({ title: 'Langkah 4 — Irisan dua kasus', body: `${intervalToString(case1.intervals[0])} ∩ ${intervalToString(case2.intervals[0])} = ${intervalToString(inter)}`, note: 'Ambil bagian yang dipenuhi KEDUA kasus sekaligus.' });
      }
    }
  } else {
    // > atau >= : |u| > c <=> u > c ATAU u < -c
    const innerOp1 = isStrict ? '>' : '>=';
    const innerOp2 = isStrict ? '<' : '<=';
    steps.push({
      title: 'Langkah 1 — Pecah harga mutlak (dua kasus)',
      body: `|${formatExprClean(a, b)}| ${formatOp(op)} ${fmtNum(c)}   ⟺   ${formatExprClean(a, b)} ${formatOp(innerOp1)} ${fmtNum(c)}   ATAU   ${formatExprClean(a, b)} ${formatOp(innerOp2)} ${fmtNum(-c)}\n\nKasus 1 (ax + b):  ${formatExprClean(a, b)} ${formatOp(innerOp1)} ${fmtNum(c)}\nKasus 2 (−(ax + b)):  ${formatNegExpr(a, b)} ${formatOp(innerOp1)} ${fmtNum(c)}   ⟺   ${formatExprClean(a, b)} ${formatOp(innerOp2)} ${fmtNum(-c)}`,
      note: 'Dua kasus ini digabung dengan GABUNGAN (∪), karena cukup salah satu yang terpenuhi.',
    });

    case1 = solveAxB(a, b, innerOp1, cF);
    case2 = solveAxB(a, b, innerOp2, F(-c));

    const sol1 = case1.threshold ? `x ${formatOp(case1.effectiveOp)} ${case1.threshold.toDisplay()}` : (case1.isAllReal ? 'semua x' : 'tidak ada x');
    const sol2 = case2.threshold ? `x ${formatOp(case2.effectiveOp)} ${case2.threshold.toDisplay()}` : (case2.isAllReal ? 'semua x' : 'tidak ada x');

    steps.push({
      title: 'Langkah 2 — Selesaikan Kasus 1: ax + b',
      body: `${formatExprClean(a, b)} ${formatOp(innerOp1)} ${fmtNum(c)}\n⟹  ${sol1}   ⟹   ${case1.intervals.length ? intervalToString(case1.intervals[0]) : '∅'}`,
      note: `Threshold untuk Kasus 1 = (${fmtNum(c)} − (${fmtNum(b)})) ÷ ${fmtNum(a)} = ${case1.threshold ? case1.threshold.toDisplay() : '-'}${case1.flipped ? ' — karena a negatif, tanda pertidaksamaan berbalik.' : ' — karena a positif, tanda pertidaksamaan tetap.'}`,
    });
    steps.push({
      title: 'Langkah 3 — Selesaikan Kasus 2: −(ax + b)',
      body: `${formatNegExpr(a, b)} ${formatOp(innerOp1)} ${fmtNum(c)}   ⟺   ${formatExprClean(a, b)} ${formatOp(innerOp2)} ${fmtNum(-c)}\n⟹  ${sol2}   ⟹   ${case2.intervals.length ? intervalToString(case2.intervals[0]) : '∅'}`,
      note: `Threshold untuk Kasus 2 = (${fmtNum(-c)} − (${fmtNum(b)})) ÷ ${fmtNum(a)} = ${case2.threshold ? case2.threshold.toDisplay() : '-'}${case2.flipped ? ' — karena a negatif, tanda pertidaksamaan berbalik.' : ' — karena a positif, tanda pertidaksamaan tetap.'}`,
    });

    if (case1.isAllReal || case2.isAllReal) {
      isAllReal = true;
      intervals = [{ left: null, leftClosed: false, right: null, rightClosed: false }];
      steps.push({ title: 'Langkah 4 — Gabungan dua kasus', body: 'Salah satu kasus sudah ℝ, maka gabungan ℝ.', note: 'HP = ℝ' });
    } else if (case1.isEmpty && case2.isEmpty) {
      isEmpty = true; intervals = [];
      steps.push({ title: 'Langkah 4 — Gabungan dua kasus', body: 'Kedua kasus kosong, maka gabungan kosong.', note: 'HP = ∅' });
    } else if (case1.isEmpty) {
      intervals = case2.intervals;
      steps.push({ title: 'Langkah 4 — Gabungan dua kasus', body: `∅ ∪ ${intervalToString(case2.intervals[0])} = ${intervalToString(case2.intervals[0])}`, note: 'Hasil akhir adalah gabungan dari Kasus 1 dan Kasus 2.' });
    } else if (case2.isEmpty) {
      intervals = case1.intervals;
      steps.push({ title: 'Langkah 4 — Gabungan dua kasus', body: `${intervalToString(case1.intervals[0])} ∪ ∅ = ${intervalToString(case1.intervals[0])}`, note: 'Hasil akhir adalah gabungan dari Kasus 1 dan Kasus 2.' });
    } else {
      // Gabungan dua half-line: urutkan berdasarkan left
      const ivs = [case1.intervals[0], case2.intervals[0]];
      // Jika overlap atau bersentuhan dengan closed, gabung jadi satu
      // Cek overlap: max left <= min right (dengan memperhatikan closed)
      const sorted = [...ivs].sort((x, y) => {
        if (x.left === null && y.left === null) return 0;
        if (x.left === null) return -1;
        if (y.left === null) return 1;
        return x.left.cmp(y.left);
      });
      const first = sorted[0], second = sorted[1];
      let merged = false;
      if (first.right === null) merged = true; // first sudah sampai +inf
      else if (second.left === null) merged = true;
      else {
        const cmp = first.right.cmp(second.left);
        if (cmp > 0) merged = true;
        else if (cmp === 0 && (first.rightClosed || second.leftClosed)) merged = true;
      }
      if (merged) {
        // Gabungan jadi satu interval dari left terkecil ke right terbesar
        const left = first.left; const leftClosed = first.leftClosed;
        const right = second.right; const rightClosed = second.rightClosed;
        // Jika salah satu mencapai inf, hasilnya bisa ℝ
        if (left === null && right === null) {
          isAllReal = true;
          intervals = [{ left: null, leftClosed: false, right: null, rightClosed: false }];
        } else {
          intervals = [{ left, leftClosed, right, rightClosed }];
        }
        steps.push({ title: 'Langkah 4 — Gabungan dua kasus', body: `${intervalToString(case1.intervals[0])} ∪ ${intervalToString(case2.intervals[0])} = ${intervalsToString(intervals, isEmpty, isAllReal)}`, note: 'Kedua interval bertumpang tindih / bersentuhan, sehingga menyatu menjadi satu interval.' });
      } else {
        intervals = sorted;
        steps.push({ title: 'Langkah 4 — Gabungan dua kasus', body: `${intervalToString(case1.intervals[0])} ∪ ${intervalToString(case2.intervals[0])} = ${intervalsToString(intervals, isEmpty, isAllReal)}`, note: 'Kedua interval terpisah, sehingga HP ditulis sebagai gabungan dua interval.' });
      }
    }
  }

  steps.push({
    title: 'Himpunan Penyelesaian (HP)',
    body: intervalsToString(intervals, isEmpty, isAllReal),
    note: isEmpty ? 'Tidak ada bilangan real yang memenuhi.' : isAllReal ? 'Semua bilangan real memenuhi.' : 'Semua x pada interval di atas memenuhi pertidaksamaan awal.',
  });

  return { steps, intervals, isEmpty, isAllReal, case1, case2, vertex, aF, bF, cF };
}

// ------------------------------------------------------------
// Verifikasi: uji titik di dalam & di luar HP (aritmetika eksak)
// ------------------------------------------------------------
const inIntervalsExact = (x, intervals) => intervals.some((iv) => {
  if (iv.left !== null) {
    const c = x.cmp(iv.left);
    if (c < 0 || (c === 0 && !iv.leftClosed)) return false;
  }
  if (iv.right !== null) {
    const c = x.cmp(iv.right);
    if (c > 0 || (c === 0 && !iv.rightClosed)) return false;
  }
  return true;
});

export function verifySolution({ mode, a, b, op, c, intervals, isEmpty, isAllReal }) {
  const aF = F(a), bF = F(b), cF = F(c);
  const leftValue = (x) => {
    const lin = aF.mul(x).add(bF);
    return mode === 'absolute' ? (lin.isNegative() ? lin.neg() : lin) : lin;
  };
  const holds = (x) => {
    const v = leftValue(x);
    switch (op) {
      case '<': return v.cmp(cF) < 0;
      case '<=': return v.cmp(cF) <= 0;
      case '>': return v.cmp(cF) > 0;
      case '>=': return v.cmp(cF) >= 0;
      default: return false;
    }
  };
  const tests = [];
  const seen = new Set();
  const push = (xF, expected) => {
    const lhsF = leftValue(xF);
    const actual = holds(xF);
    tests.push({
      x: xF.toDisplay(),
      lhs: lhsF.toDisplay(),
      lhsNum: lhsF.toFloat(),
      threshold: c,
      expected,
      actual,
      pass: actual === expected,
      label: expected ? 'di dalam HP' : 'di luar HP',
    });
  };

  const candidates = [-5, -3, -2, -1, -0.5, 0, 0.5, 1, 2, 3, 5].map((n) => Fraction.fromNumber(n));

  if (isEmpty) {
    candidates.forEach((x) => push(x, false));
    return tests;
  }
  if (isAllReal) {
    candidates.forEach((x) => push(x, true));
    return tests;
  }

  const insidePts = [];
  const outsidePts = [];
  intervals.forEach((iv) => {
    if (iv.left !== null && iv.right !== null) {
      const cmp = iv.left.cmp(iv.right);
      if (cmp === 0) {
        insidePts.push(iv.left);
      } else {
        // titik tengah eksak
        const mid = new Fraction(
          iv.left.num * iv.right.den + iv.right.num * iv.left.den,
          iv.left.den * iv.right.den * 2
        );
        insidePts.push(mid);
        if (iv.leftClosed) insidePts.push(iv.left);
        if (iv.rightClosed) insidePts.push(iv.right);
      }
    } else if (iv.left !== null) {
      insidePts.push(iv.left.add(F(2)));
      if (iv.leftClosed) insidePts.push(iv.left);
    } else if (iv.right !== null) {
      insidePts.push(iv.right.sub(F(2)));
      if (iv.rightClosed) insidePts.push(iv.right);
    } else {
      insidePts.push(F(0));
    }
    if (iv.left !== null) outsidePts.push(iv.left.sub(F(1)));
    if (iv.right !== null) outsidePts.push(iv.right.add(F(1)));
  });

  const take = (list, expected, limit) => {
    let n = 0;
    for (const x of list) {
      if (n >= limit) break;
      const k = x.toString();
      if (seen.has(k)) continue;
      if (inIntervalsExact(x, intervals) !== expected) continue;
      seen.add(k);
      push(x, expected);
      n++;
    }
  };

  take(insidePts, true, 3);
  take(outsidePts, false, 3);

  if (!tests.some((t) => t.expected === false)) {
    take(candidates.filter((x) => !inIntervalsExact(x, intervals)), false, 2);
  }
  if (!tests.some((t) => t.expected === true)) {
    take(candidates.filter((x) => inIntervalsExact(x, intervals)), true, 2);
  }

  return tests;
}

// ------------------------------------------------------------
// Rentang untuk grafik & garis bilangan
// ------------------------------------------------------------
export function computeRange({ mode, a, b, c, intervals, vertex }) {
  const candidates = [0, 1, -1];
  if (vertex) candidates.push(vertex.toFloat());
  intervals?.forEach((iv) => {
    if (iv.left) candidates.push(iv.left.toFloat());
    if (iv.right) candidates.push(iv.right.toFloat());
  });
  // Tambahkan titik potong y=c untuk linear/abs
  if (a !== 0) {
    candidates.push((c - b) / a);
    candidates.push((-c - b) / a);
  }
  let min = Math.min(...candidates);
  let max = Math.max(...candidates);
  if (!Number.isFinite(min)) min = -5;
  if (!Number.isFinite(max)) max = 5;
  const span = Math.max(max - min, 4);
  const pad = Math.max(span * 0.35, 1.5);
  let xmin = Math.floor(min - pad);
  let xmax = Math.ceil(max + pad);
  if (xmax - xmin < 8) { const mid = (xmin + xmax) / 2; xmin = Math.floor(mid - 4); xmax = Math.ceil(mid + 4); }
  // Batasi agar tidak terlalu lebar
  if (xmax - xmin > 30) { xmin = Math.floor(min - 5); xmax = Math.ceil(max + 5); }
  return { xmin, xmax };
}

export const PRESETS = [
  { label: '3x − 2 ≥ 4', mode: 'linear', a: 3, b: -2, op: '>=', c: 4, desc: 'Linear dasar → [2, ∞)' },
  { label: '−2x + 4 > 0', mode: 'linear', a: -2, b: 4, op: '>', c: 0, desc: 'Wajib: tanda berbalik → (−∞, 2)' },
  { label: '|x − 2| < 3', mode: 'absolute', a: 1, b: -2, op: '<', c: 3, desc: 'Irisan → (−1, 5)' },
  { label: '|2x + 1| ≥ 5', mode: 'absolute', a: 2, b: 1, op: '>=', c: 5, desc: 'Gabungan → (−∞, −3] ∪ [2, ∞)' },
  { label: '|x + 1| < −2', mode: 'absolute', a: 1, b: 1, op: '<', c: -2, desc: 'Wajib: ∅' },
  { label: '|x + 1| ≥ −2', mode: 'absolute', a: 1, b: 1, op: '>=', c: -2, desc: 'Wajib: ℝ' },
  { label: '|x| ≤ 0', mode: 'absolute', a: 1, b: 0, op: '<=', c: 0, desc: 'Batas: {0}' },
  { label: 'x + 1 ≤ 3', mode: 'linear', a: 1, b: 1, op: '<=', c: 3, desc: 'Linear ≤ → (−∞, 2]' },
];
