import { useMemo } from 'react';
import { formatExprClean } from '../solver.js';

// Grafik y = ax+b (linear) atau y = |ax+b| (absolute) dan y = c
// Daerah x yang memenuhi diarsir / ditandai
export default function GraphChart({ mode, a, b, c, intervals, isEmpty, isAllReal, xmin, xmax }) {
  const W = 720, H = 380, padL = 52, padR = 20, padT = 24, padB = 42;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const { ymin, ymax, xToPx, yToPx, linePath, absPath, cY, vertexX } = useMemo(() => {
    const f = (x) => (mode === 'absolute' ? Math.abs(a * x + b) : a * x + b);
    const xs = [];
    for (let x = xmin; x <= xmax; x += 0.25) xs.push(x);
    const ys = xs.map(f);
    let yMin = Math.min(...ys, c, 0);
    let yMax = Math.max(...ys, c, 0);
    if (yMax - yMin < 4) { yMin -= 2; yMax += 2; }
    const yPad = (yMax - yMin) * 0.18;
    yMin -= yPad; yMax += yPad;
    // Jangan terlalu jauh di bawah 0 untuk absolute (tapi tetap tampilkan sumbu)
    const xToPx = (x) => padL + ((x - xmin) / (xmax - xmin)) * plotW;
    const yToPx = (y) => padT + ((yMax - y) / (yMax - yMin)) * plotH;

    const linePath = xs.map((x, i) => `${i === 0 ? 'M' : 'L'}${xToPx(x).toFixed(1)},${yToPx(f(x)).toFixed(1)}`).join(' ');
    // Untuk absolute, path V terpisah agar tidak ada garis vertikal di vertex
    let absPath = '';
    if (mode === 'absolute' && a !== 0) {
      const vx = -b / a;
      const left = xs.filter((x) => x <= vx);
      const right = xs.filter((x) => x >= vx);
      const mk = (arr) => arr.map((x, i) => `${i === 0 ? 'M' : 'L'}${xToPx(x).toFixed(1)},${yToPx(f(x)).toFixed(1)}`).join(' ');
      absPath = `${mk(left)} ${mk(right)}`;
    } else {
      absPath = linePath;
    }
    return { ymin: yMin, ymax: yMax, xToPx, yToPx, linePath, absPath, cY: yToPx(c), vertexX: a !== 0 ? -b / a : null };
  }, [mode, a, b, c, xmin, xmax]);

  const yTicks = useMemo(() => {
    const ticks = [];
    const start = Math.ceil(ymin);
    const end = Math.floor(ymax);
    for (let y = start; y <= end; y++) ticks.push(y);
    return ticks;
  }, [ymin, ymax]);

  const xTicks = useMemo(() => {
    const ticks = [];
    for (let x = xmin; x <= xmax; x++) ticks.push(x);
    return ticks;
  }, [xmin, xmax]);

  const zeroY = yToPx(0);
  const zeroX = xToPx(0);

  // Daerah arsir: untuk setiap interval, buat rect dari x interval ke x interval pada plot
  const shadeRects = useMemo(() => {
    if (isEmpty) return [];
    if (isAllReal) return [{ x1: padL, x2: padL + plotW }];
    return (intervals || []).map((iv) => {
      const x1 = iv.left === null ? padL : xToPx(iv.left.toFloat());
      const x2 = iv.right === null ? padL + plotW : xToPx(iv.right.toFloat());
      return { x1: Math.max(padL, x1), x2: Math.min(padL + plotW, x2), iv };
    });
  }, [intervals, isEmpty, isAllReal, xToPx]);

  const boundaryPoints = useMemo(() => {
    const pts = [];
    (intervals || []).forEach((iv) => {
      if (iv.left !== null) pts.push({ x: iv.left.toFloat(), closed: iv.leftClosed, label: iv.left.toDisplay() });
      if (iv.right !== null) pts.push({ x: iv.right.toFloat(), closed: iv.rightClosed, label: iv.right.toDisplay() });
    });
    // Hapus duplikat x
    const seen = new Set();
    return pts.filter((p) => { const k = p.x; if (seen.has(k)) return false; seen.add(k); return true; });
  }, [intervals]);

  const exprLabel = mode === 'absolute' ? `y = |${formatExprClean(a, b)}|` : `y = ${formatExprClean(a, b)}`;

  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${W} ${H}`} className="chart-svg" role="img" aria-label={`Grafik ${exprLabel} dan y sama dengan ${c}`}>
        <defs>
          <pattern id="hatch" width="8" height="8" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
            <rect width="8" height="8" fill="rgba(99,102,241,0.10)" />
            <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(99,102,241,0.35)" strokeWidth="1.5" />
          </pattern>
        </defs>

        {/* Grid */}
        {yTicks.map((y) => (
          <line key={`gy-${y}`} x1={padL} x2={padL + plotW} y1={yToPx(y)} y2={yToPx(y)} stroke="#e5e7eb" strokeWidth="1" />
        ))}
        {xTicks.map((x) => (
          <line key={`gx-${x}`} x1={xToPx(x)} x2={xToPx(x)} y1={padT} y2={padT + plotH} stroke="#f3f4f6" strokeWidth="1" />
        ))}

        {/* Daerah penyelesaian */}
        {shadeRects.map((r, i) => (
          <rect key={i} x={r.x1} y={padT} width={Math.max(0, r.x2 - r.x1)} height={plotH} fill="url(#hatch)" stroke="rgba(99,102,241,0.25)" strokeDasharray="4 3" />
        ))}
        {isEmpty && (
          <text x={padL + plotW / 2} y={padT + plotH / 2} textAnchor="middle" className="chart-empty">∅ — tidak ada daerah yang memenuhi</text>
        )}

        {/* Sumbu */}
        <line x1={padL} x2={padL + plotW} y1={zeroY} y2={zeroY} stroke="#374151" strokeWidth="1.5" />
        <line x1={zeroX} x2={zeroX} y1={padT} y2={padT + plotH} stroke="#374151" strokeWidth="1.5" />
        <polygon points={`${padL + plotW},${zeroY} ${padL + plotW - 8},${zeroY - 4} ${padL + plotW - 8},${zeroY + 4}`} fill="#374151" />
        <polygon points={`${zeroX},${padT} ${zeroX - 4},${padT + 8} ${zeroX + 4},${padT + 8}`} fill="#374151" />
        <text x={padL + plotW + 2} y={zeroY + 14} className="axis-label">x</text>
        <text x={zeroX + 8} y={padT + 4} className="axis-label">y</text>

        {/* Tick labels */}
        {xTicks.map((x) => (
          <text key={`tx-${x}`} x={xToPx(x)} y={zeroY + 16} textAnchor="middle" className="tick-label">{x}</text>
        ))}
        {yTicks.map((y) => (
          <text key={`ty-${y}`} x={zeroX - 8} y={yToPx(y) + 4} textAnchor="end" className="tick-label">{y}</text>
        ))}

        {/* Garis y = c */}
        <line x1={padL} x2={padL + plotW} y1={cY} y2={cY} stroke="#f59e0b" strokeWidth="2" strokeDasharray="7 4" />
        <text x={padL + plotW - 4} y={cY - 8} textAnchor="end" className="legend-c">y = {c}</text>

        {/* Garis fungsi */}
        <path d={mode === 'absolute' ? absPath : linePath} fill="none" stroke="#4f46e5" strokeWidth="2.5" strokeLinejoin="round" />
        <text x={padL + 8} y={padT + 16} className="legend-f">{exprLabel}</text>

        {/* Vertex untuk absolute */}
        {mode === 'absolute' && vertexX !== null && vertexX >= xmin && vertexX <= xmax && (
          <g>
            <circle cx={xToPx(vertexX)} cy={yToPx(0)} r="5" fill="#4f46e5" stroke="#fff" strokeWidth="2" />
            <text x={xToPx(vertexX)} y={yToPx(0) - 12} textAnchor="middle" className="vertex-label">titik balik ({vertexX.toFixed(2).replace(/\.?0+$/, '') || '0'}, 0)</text>
          </g>
        )}

        {/* Titik batas */}
        {boundaryPoints.map((p, i) => {
          const yOnCurve = mode === 'absolute' ? Math.abs(a * p.x + b) : a * p.x + b;
          return (
            <g key={i}>
              <circle cx={xToPx(p.x)} cy={zeroY} r="6" fill={p.closed ? '#4f46e5' : '#ffffff'} stroke="#4f46e5" strokeWidth="2.5" />
              <circle cx={xToPx(p.x)} cy={yToPx(yOnCurve)} r="4" fill="#f59e0b" stroke="#fff" strokeWidth="1.5" />
              <text x={xToPx(p.x)} y={zeroY - 14} textAnchor="middle" className="boundary-label">x = {p.label}</text>
            </g>
          );
        })}

        {/* Frame */}
        <rect x={padL} y={padT} width={plotW} height={plotH} fill="none" stroke="#d1d5db" strokeWidth="1" />
      </svg>
      <div className="chart-caption">
        <span className="dot dot-indigo" /> {exprLabel}
        <span className="dot dot-amber" /> y = {c}
        <span className="hatch-sample" /> daerah x yang memenuhi pertidaksamaan
        {boundaryPoints.length > 0 && <span> · bulatan penuh = termasuk (≤/≥), bulatan kosong = tidak termasuk (&lt;/&gt;)</span>}
      </div>
    </div>
  );
}
