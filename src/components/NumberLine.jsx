import { useMemo } from 'react';

// Garis bilangan: bulatan penuh untuk ≤/≥, kosong untuk </>, daerah diarsir
export default function NumberLine({ intervals, isEmpty, isAllReal, xmin, xmax }) {
  const W = 720, H = 150, padL = 48, padR = 48;
  const y = 78;
  const plotW = W - padL - padR;
  const xToPx = (x) => padL + ((x - xmin) / (xmax - xmin)) * plotW;

  const ticks = useMemo(() => {
    const t = [];
    for (let x = xmin; x <= xmax; x++) t.push(x);
    return t;
  }, [xmin, xmax]);

  const shadeRects = useMemo(() => {
    if (isEmpty) return [];
    if (isAllReal) return [{ x1: padL, x2: padL + plotW }];
    return (intervals || []).map((iv) => {
      const x1 = iv.left === null ? padL : xToPx(iv.left.toFloat());
      const x2 = iv.right === null ? padL + plotW : xToPx(iv.right.toFloat());
      return { x1: Math.max(padL, x1), x2: Math.min(padL + plotW, x2) };
    });
  }, [intervals, isEmpty, isAllReal]);

  const boundaryPoints = useMemo(() => {
    const pts = [];
    (intervals || []).forEach((iv) => {
      if (iv.left !== null) pts.push({ x: iv.left.toFloat(), closed: iv.leftClosed, label: iv.left.toDisplay() });
      if (iv.right !== null) pts.push({ x: iv.right.toFloat(), closed: iv.rightClosed, label: iv.right.toDisplay() });
    });
    const seen = new Set();
    return pts.filter((p) => { if (seen.has(p.x)) return false; seen.add(p.x); return true; });
  }, [intervals]);

  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${W} ${H}`} className="chart-svg" role="img" aria-label="Garis bilangan himpunan penyelesaian">
        <defs>
          <pattern id="hatch2" width="8" height="8" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
            <rect width="8" height="8" fill="rgba(16,185,129,0.14)" />
            <line x1="0" y1="0" x2="0" y2="8" stroke="rgba(16,185,129,0.45)" strokeWidth="1.5" />
          </pattern>
        </defs>

        {/* Daerah arsir */}
        {shadeRects.map((r, i) => (
          <rect key={i} x={r.x1} y={y - 10} width={Math.max(0, r.x2 - r.x1)} height={20} fill="url(#hatch2)" />
        ))}

        {/* Garis utama */}
        <line x1={padL - 12} x2={padL + plotW + 12} y1={y} y2={y} stroke="#374151" strokeWidth="2.5" />
        <polygon points={`${padL + plotW + 12},${y} ${padL + plotW + 2},${y - 5} ${padL + plotW + 2},${y + 5}`} fill="#374151" />

        {/* Ticks */}
        {ticks.map((x) => (
          <g key={x}>
            <line x1={xToPx(x)} x2={xToPx(x)} y1={y - 6} y2={y + 6} stroke="#374151" strokeWidth="1.5" />
            <text x={xToPx(x)} y={y + 26} textAnchor="middle" className="tick-label">{x}</text>
          </g>
        ))}

        {/* Bulatan batas */}
        {boundaryPoints.map((p, i) => (
          <g key={i}>
            <circle cx={xToPx(p.x)} cy={y} r="8" fill={p.closed ? '#059669' : '#ffffff'} stroke="#059669" strokeWidth="2.5" />
            <text x={xToPx(p.x)} y={y - 18} textAnchor="middle" className="boundary-label-green">{p.label}</text>
          </g>
        ))}

        {isEmpty && <text x={W / 2} y={y - 22} textAnchor="middle" className="chart-empty">∅ — tidak ada x yang memenuhi</text>}
        {isAllReal && <text x={W / 2} y={y - 22} textAnchor="middle" className="chart-all">ℝ — semua x diarsir</text>}
      </svg>
      <div className="chart-caption">
        <span className="dot dot-green" /> bulatan penuh = ≤ / ≥ (termasuk)
        <span className="dot dot-white" /> bulatan kosong = &lt; / &gt; (tidak termasuk)
        <span className="hatch-sample-green" /> daerah penyelesaian
      </div>
    </div>
  );
}
