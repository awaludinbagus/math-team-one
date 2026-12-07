import { useMemo, useState } from 'react';
import {
  solveLinear, solveAbsolute, verifySolution, computeRange,
  formatInequality, intervalsToString, PRESETS, formatOp,
} from './solver.js';
import GraphChart from './components/GraphChart.jsx';
import NumberLine from './components/NumberLine.jsx';

const OPS = [
  { value: '<', label: '<' },
  { value: '<=', label: '≤' },
  { value: '>', label: '>' },
  { value: '>=', label: '≥' },
];

export default function App() {
  const [mode, setMode] = useState('absolute');
  const [a, setA] = useState(1);
  const [b, setB] = useState(-2);
  const [op, setOp] = useState('<');
  const [c, setC] = useState(3);
  const [showTests, setShowTests] = useState(false);

  const result = useMemo(() => {
    const input = { a: Number(a) || 0, b: Number(b) || 0, op, c: Number(c) || 0 };
    return mode === 'linear' ? solveLinear(input) : solveAbsolute(input);
  }, [mode, a, b, op, c]);

  const verification = useMemo(
    () => verifySolution({ mode, a: Number(a) || 0, b: Number(b) || 0, op, c: Number(c) || 0, intervals: result.intervals, isEmpty: result.isEmpty, isAllReal: result.isAllReal }),
    [mode, a, b, op, c, result]
  );

  const range = useMemo(
    () => computeRange({ mode, a: Number(a) || 0, b: Number(b) || 0, c: Number(c) || 0, intervals: result.intervals, vertex: result.vertex || null }),
    [mode, a, b, c, result]
  );

  const hpString = intervalsToString(result.intervals, result.isEmpty, result.isAllReal);
  const ineqString = formatInequality(Number(a) || 0, Number(b) || 0, op, Number(c) || 0, mode === 'absolute');
  const allPass = verification.every((t) => t.pass);

  const applyPreset = (p) => {
    setMode(p.mode); setA(p.a); setB(p.b); setOp(p.op); setC(p.c);
  };

  return (
    <div className="page">
      <header className="hero">
        <div className="hero-inner">
          <div className="badge">QUIZ 3 · MATEMATIKA DASAR (RL118) · KASUS B</div>
          <h1>Pertidaksamaan &amp; Harga Mutlak</h1>
          <p className="hero-sub">
            Aplikasi interaktif menyelesaikan pertidaksamaan linear <code>ax + b (tanda) c</code> dan
            pertidaksamaan harga mutlak <code>|ax + b| (tanda) c</code> — lengkap dengan langkah,
            himpunan penyelesaian, grafik, dan garis bilangan.
          </p>
          <div className="hero-meta">
            <span>⚛️ Vite + React (JavaScript)</span>
            <span>·</span>
            <span>Hitungan pecahan eksak</span>
            <span>·</span>
            <span>Input dapat diubah bebas</span>
          </div>
        </div>
      </header>

      <main className="layout">
        {/* ============ PANEL INPUT ============ */}
        <aside className="panel input-panel">
          <h2>⚙️ Input Pertidaksamaan</h2>

          <div className="field">
            <label>Jenis pertidaksamaan</label>
            <div className="segmented">
              <button type="button" className={mode === 'linear' ? 'active' : ''} onClick={() => setMode('linear')}>Linear</button>
              <button type="button" className={mode === 'absolute' ? 'active' : ''} onClick={() => setMode('absolute')}>Harga Mutlak</button>
            </div>
          </div>

          <div className="preview-eq" aria-live="polite">
            <span className="preview-label">Soal saat ini:</span>
            <span className="preview-value">{ineqString}</span>
          </div>

          <div className="inputs-grid">
            <div className="field">
              <label htmlFor="a">a (koefisien x)</label>
              <input id="a" type="number" step="1" value={a} onChange={(e) => setA(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="b">b (konstanta)</label>
              <input id="b" type="number" step="1" value={b} onChange={(e) => setB(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="c">c (ruas kanan)</label>
              <input id="c" type="number" step="1" value={c} onChange={(e) => setC(e.target.value)} />
            </div>
          </div>

          <div className="field">
            <label>Tanda pertidaksamaan</label>
            <div className="op-row">
              {OPS.map((o) => (
                <button key={o.value} type="button" className={op === o.value ? 'op-btn active' : 'op-btn'} onClick={() => setOp(o.value)}>
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <label>Contoh dari panduan (klik untuk mencoba)</label>
            <div className="preset-list">
              {PRESETS.map((p) => (
                <button key={p.label} type="button" className="preset-btn" onClick={() => applyPreset(p)} title={p.desc}>
                  <span className="preset-label">{p.label}</span>
                  <span className="preset-desc">{p.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="tip-box">
            <strong>Tips:</strong> Coba ubah <code>a</code> menjadi bilangan negatif (misal <code>a = −2</code>) untuk melihat tanda berbalik,
            atau <code>c</code> menjadi negatif untuk melihat kasus <code>∅</code> dan <code>ℝ</code>.
          </div>
        </aside>

        {/* ============ PANEL HASIL ============ */}
        <section className="results">
          {/* HP Banner */}
          <div className={`hp-banner ${result.isEmpty ? 'hp-empty' : result.isAllReal ? 'hp-all' : 'hp-normal'}`}>
            <div className="hp-label">Himpunan Penyelesaian (HP)</div>
            <div className="hp-value">{hpString}</div>
            <div className="hp-sub">
              {result.isEmpty && 'Tidak ada bilangan real yang memenuhi pertidaksamaan ini.'}
              {result.isAllReal && 'Seluruh bilangan real memenuhi pertidaksamaan ini.'}
              {!result.isEmpty && !result.isAllReal && `Semua x pada interval di atas memenuhi ${ineqString}.`}
            </div>
          </div>

          {/* Langkah */}
          <div className="card">
            <h3>📝 Langkah Penyelesaian</h3>
            <ol className="steps">
              {result.steps.map((s, i) => (
                <li key={i} className={`step ${s.highlight === 'flip' ? 'step-flip' : ''} ${s.highlight === 'empty' ? 'step-empty' : ''} ${s.highlight === 'all' ? 'step-all' : ''}`}>
                  <div className="step-title">{s.title}</div>
                  <pre className="step-body">{s.body}</pre>
                  {s.note && <div className="step-note">{s.note}</div>}
                </li>
              ))}
            </ol>
          </div>

          {/* Grafik */}
          <div className="card">
            <h3>📈 Grafik</h3>
            <p className="card-desc">
              {mode === 'absolute'
                ? 'Garis y = |ax + b| (bentuk V) dan garis y = c. Daerah x yang memenuhi pertidaksamaan ditandai dengan arsiran.'
                : 'Garis y = ax + b dan garis y = c. Daerah x yang memenuhi pertidaksamaan ditandai dengan arsiran.'}
            </p>
            <GraphChart mode={mode} a={Number(a) || 0} b={Number(b) || 0} c={Number(c) || 0}
              intervals={result.intervals} isEmpty={result.isEmpty} isAllReal={result.isAllReal}
              xmin={range.xmin} xmax={range.xmax} />
          </div>

          {/* Garis bilangan */}
          <div className="card">
            <h3>📏 Garis Bilangan</h3>
            <p className="card-desc">Bulatan <strong>penuh</strong> untuk ≤ dan ≥, bulatan <strong>kosong</strong> untuk &lt; dan &gt;. Daerah penyelesaian diarsir.</p>
            <NumberLine intervals={result.intervals} isEmpty={result.isEmpty} isAllReal={result.isAllReal} xmin={range.xmin} xmax={range.xmax} />
          </div>

          {/* Verifikasi */}
          <div className="card">
            <h3>✅ Verifikasi dengan Substitusi</h3>
            <p className="card-desc">Uji titik di dalam dan di luar HP dengan memasukkannya kembali ke pertidaksamaan awal.</p>
            <div className="table-wrap">
              <table className="verify-table">
                <thead>
                  <tr><th>x uji</th><th>Posisi</th><th>Ruas kiri</th><th>Pertaksamaan</th><th>Seharusnya</th><th>Hasil</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {verification.map((t, i) => (
                    <tr key={i}>
                      <td><strong>{t.x}</strong></td>
                      <td>{t.label}</td>
                      <td>{t.lhs}</td>
                      <td>{t.lhs} {formatOp(op)} {c}</td>
                      <td>{t.expected ? 'Benar' : 'Salah'}</td>
                      <td>{t.actual ? 'Benar' : 'Salah'}</td>
                      <td><span className={t.pass ? 'pill pill-pass' : 'pill pill-fail'}>{t.pass ? '✓ Lolos' : '✗ Gagal'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className={allPass ? 'verify-ok' : 'verify-fail'}>
              {allPass ? '✓ Semua titik uji konsisten dengan HP. Aplikasi menghitung dengan benar.' : '✗ Ada titik uji yang tidak konsisten — periksa kembali.'}
            </div>
          </div>

          {/* Kasus uji wajib */}
          <div className="card">
            <button type="button" className="collapse-btn" onClick={() => setShowTests(!showTests)}>
              <h3 style={{ margin: 0 }}>🧪 Kasus Uji Wajib dari Panduan {showTests ? '▾' : '▸'}</h3>
            </button>
            {showTests && (
              <div className="table-wrap" style={{ marginTop: 12 }}>
                <table className="verify-table">
                  <thead><tr><th>Input</th><th>HP yang diharapkan</th><th>Cara mencoba</th></tr></thead>
                  <tbody>
                    <tr><td>|x + 1| &lt; −2</td><td>∅</td><td>Klik preset “|x + 1| &lt; −2”</td></tr>
                    <tr><td>|x + 1| ≥ −2</td><td>ℝ = (−∞, ∞)</td><td>Klik preset “|x + 1| ≥ −2”</td></tr>
                    <tr><td>−2x + 4 &gt; 0</td><td>(−∞, 2)</td><td>Klik preset “−2x + 4 &gt; 0”</td></tr>
                    <tr><td>3x − 2 ≥ 4</td><td>[2, ∞)</td><td>Klik preset “3x − 2 ≥ 4”</td></tr>
                    <tr><td>|x − 2| &lt; 3</td><td>(−1, 5)</td><td>Klik preset “|x − 2| &lt; 3”</td></tr>
                    <tr><td>|2x + 1| ≥ 5</td><td>(−∞, −3] ∪ [2, ∞)</td><td>Klik preset “|2x + 1| ≥ 5”</td></tr>
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>Kasus B · Pertidaksamaan dan Harga Mutlak — Quiz 3 Matematika Dasar (RL118) · Dibuat dengan Vite + React (JavaScript) · Perhitungan menggunakan pecahan eksak</p>
      </footer>
    </div>
  );
}
