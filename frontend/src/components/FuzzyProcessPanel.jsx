import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import ArrowIcon from './ArrowIcon';

const TERM_COLORS = [
  { stroke: '#2000dd', fill: 'rgba(32, 0, 221, 0.14)' },
  { stroke: '#d99b00', fill: 'rgba(255, 214, 0, 0.22)' },
  { stroke: '#ff0000', fill: 'rgba(255, 0, 0, 0.14)' }
];

const STAGE_TABS = [
  { id: 'fuzzifikasi', label: '01 · Fuzzifikasi' },
  { id: 'aturan', label: '02 · Evaluasi Aturan' },
  { id: 'agregasi', label: '03 · Agregasi & Centroid' },
  { id: 'semua', label: 'Semua Tahap' }
];

const UCI_VALIDATION = {
  datasetName: 'UCI Chronic Kidney Disease (ID: 336 · Rubini et al., 2015)',
  sampleNote: '224 data pasien bersih (91 CKD, 133 Non-CKD)',
  doiUrl: 'https://doi.org/10.24432/C5G020',
  kpis: [
    {
      label: 'Akurasi KidNova',
      value: '94,20%',
      sub: 'vs SCORED baseline 81,70%',
      tone: 'blue'
    },
    {
      label: 'Spesifisitas',
      value: '100,0%',
      sub: '0 False Positive (133/133 TN)',
      tone: 'blue'
    },
    {
      label: 'Sensitivitas & F1',
      value: '85,71%',
      sub: 'F1-Score 92,31% (78/91 TP)',
      tone: 'yellow'
    },
    {
      label: 'Selaras SCORED 2007',
      value: '83,93%',
      sub: '188 / 224 pasien searah',
      tone: 'yellow'
    }
  ],
  comparison: [
    { label: 'KidNova Fuzzy Mamdani (243 Aturan)', pct: 94.2, tone: 'kidnova' },
    { label: 'SCORED Baseline (Bang et al., 2007)', pct: 81.7, tone: 'scored' }
  ]
};

const INTERACTIVE_SPRING = {
  type: 'spring',
  stiffness: 400,
  damping: 26
};

function buildPolylinePoints(xArr, yArr, width, height, pad, xMax) {
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  return xArr
    .map((x, idx) => {
      const px = pad.left + (x / xMax) * plotW;
      const py = pad.top + (1 - yArr[idx]) * plotH;
      return `${px.toFixed(1)},${py.toFixed(1)}`;
    })
    .join(' ');
}

function buildAreaPath(xArr, yArr, width, height, pad, xMax) {
  if (!xArr.length) return '';
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const baseY = pad.top + plotH;
  const startX = pad.left + (xArr[0] / xMax) * plotW;
  const endX = pad.left + (xArr[xArr.length - 1] / xMax) * plotW;

  const points = xArr
    .map((x, idx) => {
      const px = pad.left + (x / xMax) * plotW;
      const py = pad.top + (1 - yArr[idx]) * plotH;
      return `L ${px.toFixed(1)} ${py.toFixed(1)}`;
    })
    .join(' ');

  return `M ${startX.toFixed(1)} ${baseY.toFixed(1)} ${points} L ${endX.toFixed(1)} ${baseY.toFixed(1)} Z`;
}

function findNearestIndex(arr, target) {
  let nearestIdx = 0;
  let minDiff = Infinity;
  for (let i = 0; i < arr.length; i += 1) {
    const diff = Math.abs(arr[i] - target);
    if (diff < minDiff) {
      minDiff = diff;
      nearestIdx = i;
    }
  }
  return nearestIdx;
}

function InputCurveCard({ varData, crispVal, fuzzRow }) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const width = 340;
  const height = 168;
  const pad = { top: 18, right: 16, bottom: 28, left: 34 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const xArr = varData.x || [];
  const crispX = pad.left + (crispVal / 10) * plotW;

  const handleMouseMove = (event) => {
    if (!xArr.length) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const svgX = ((event.clientX - rect.left) / rect.width) * width;
    const clampedX = Math.max(pad.left, Math.min(width - pad.right, svgX));
    const targetVal = ((clampedX - pad.left) / plotW) * 10;
    setHoverIdx(findNearestIndex(xArr, targetVal));
  };

  const hoverXVal = hoverIdx !== null ? xArr[hoverIdx] : null;
  const hoverPx = hoverXVal !== null ? pad.left + (hoverXVal / 10) * plotW : null;
  const hoverLeftPct = hoverPx !== null ? Math.max(18, Math.min(82, (hoverPx / width) * 100)) : 50;

  return (
    <motion.div
      className="fuzzy-curve-card"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
    >
      <div className="fuzzy-curve-head">
        <span className="fuzzy-curve-title">{varData.label}</span>
        <span className="fuzzy-curve-crisp-pill">Input: {crispVal.toFixed(1)} / 10</span>
      </div>

      <div className="fuzzy-svg-wrap">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="fuzzy-svg"
          role="img"
          aria-label={`Kurva keanggotaan ${varData.label}`}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverIdx(null)}
        >
          {[0, 0.5, 1].map((tick) => {
            const y = pad.top + (1 - tick) * plotH;
            return (
              <g key={tick}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  className="svg-grid-line"
                />
                <text x={pad.left - 6} y={y + 3} textAnchor="end" className="svg-axis-text">
                  {tick}
                </text>
              </g>
            );
          })}

          {[0, 2.5, 5, 7.5, 10].map((tick) => {
            const x = pad.left + (tick / 10) * plotW;
            return (
              <text key={tick} x={x} y={height - 8} textAnchor="middle" className="svg-axis-text">
                {tick}
              </text>
            );
          })}

          {varData.terms.map((term, idx) => {
            const yArr = varData.sets[term] || [];
            const palette = TERM_COLORS[idx] || TERM_COLORS[0];
            const points = buildPolylinePoints(xArr, yArr, width, height, pad, 10);
            const mu = fuzzRow[term] || 0;
            const dotY = pad.top + (1 - mu) * plotH;
            const hoverMu = hoverIdx !== null ? (yArr[hoverIdx] ?? 0) : null;
            const hoverDotY = hoverMu !== null ? pad.top + (1 - hoverMu) * plotH : null;

            return (
              <g key={term}>
                <polyline
                  fill="none"
                  stroke={palette.stroke}
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                  points={points}
                />
                {mu > 0 && (
                  <circle
                    cx={crispX}
                    cy={dotY}
                    r="4.5"
                    fill={palette.stroke}
                    stroke="#ffffff"
                    strokeWidth="1.6"
                  />
                )}
                {hoverPx !== null && hoverDotY !== null && hoverMu > 0 && (
                  <circle
                    cx={hoverPx}
                    cy={hoverDotY}
                    r="3.6"
                    fill="#ffffff"
                    stroke={palette.stroke}
                    strokeWidth="2"
                  />
                )}
              </g>
            );
          })}

          {hoverPx !== null && (
            <line
              x1={hoverPx}
              y1={pad.top}
              x2={hoverPx}
              y2={pad.top + plotH}
              className="svg-hover-line"
            />
          )}

          <line
            x1={crispX}
            y1={pad.top - 2}
            x2={crispX}
            y2={pad.top + plotH}
            className="svg-crisp-line"
          />
        </svg>

        {hoverIdx !== null && hoverXVal !== null && (
          <div className="svg-hover-tooltip" style={{ left: `${hoverLeftPct}%` }}>
            <div className="svg-tooltip-head">x = {Number(hoverXVal).toFixed(1)}</div>
            <div className="svg-tooltip-rows">
              {varData.terms.map((term, idx) => {
                const palette = TERM_COLORS[idx] || TERM_COLORS[0];
                const muVal = varData.sets[term]?.[hoverIdx] ?? 0;
                return (
                  <span key={term} className="svg-tooltip-row">
                    <span className="curve-legend-dot" style={{ backgroundColor: palette.stroke }} />
                    <span>
                      {varData.term_labels[term]}: <strong>{Number(muVal).toFixed(2)}</strong>
                    </span>
                  </span>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="fuzzy-curve-legend">
        {varData.terms.map((term, idx) => {
          const palette = TERM_COLORS[idx] || TERM_COLORS[0];
          const mu = fuzzRow[term] || 0;
          return (
            <span
              key={term}
              className={`curve-legend-item ${mu > 0 ? 'is-active' : 'is-zero'}`}
            >
              <span
                className="curve-legend-dot"
                style={{ backgroundColor: palette.stroke }}
              />
              <span>
                {varData.term_labels[term]}: <strong>{mu.toFixed(2)}</strong>
              </span>
            </span>
          );
        })}
      </div>
    </motion.div>
  );
}

function OutputAggregationChart({ outputCurve, skorRisiko, kategoriRisiko }) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const width = 760;
  const height = 270;
  const pad = { top: 28, right: 24, bottom: 34, left: 44 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const { x, rendah, sedang, tinggi, aggregated, centroid, max_alphas: maxAlphas } = outputCurve;

  const rendahPts = useMemo(
    () => buildPolylinePoints(x, rendah, width, height, pad, 100),
    [x, rendah]
  );
  const sedangPts = useMemo(
    () => buildPolylinePoints(x, sedang, width, height, pad, 100),
    [x, sedang]
  );
  const tinggiPts = useMemo(
    () => buildPolylinePoints(x, tinggi, width, height, pad, 100),
    [x, tinggi]
  );
  const aggAreaPath = useMemo(
    () => buildAreaPath(x, aggregated, width, height, pad, 100),
    [x, aggregated]
  );
  const aggLinePts = useMemo(
    () => buildPolylinePoints(x, aggregated, width, height, pad, 100),
    [x, aggregated]
  );

  const centroidMath = useMemo(() => {
    let numerator = 0;
    let denominator = 0;
    for (let i = 0; i < x.length; i += 1) {
      const mu = aggregated[i] || 0;
      numerator += x[i] * mu;
      denominator += mu;
    }
    return { numerator, denominator };
  }, [x, aggregated]);

  const centroidX = pad.left + (centroid / 100) * plotW;
  const labelAnchorX = Math.max(pad.left + 68, Math.min(width - pad.right - 68, centroidX));

  const handleMouseMove = (event) => {
    if (!x.length) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const svgX = ((event.clientX - rect.left) / rect.width) * width;
    const clampedX = Math.max(pad.left, Math.min(width - pad.right, svgX));
    const targetZ = ((clampedX - pad.left) / plotW) * 100;
    setHoverIdx(findNearestIndex(x, targetZ));
  };

  const hoverZ = hoverIdx !== null ? x[hoverIdx] : null;
  const hoverMu = hoverIdx !== null ? (aggregated[hoverIdx] ?? 0) : null;
  const hoverPx = hoverZ !== null ? pad.left + (hoverZ / 100) * plotW : null;
  const hoverPy = hoverMu !== null ? pad.top + (1 - hoverMu) * plotH : null;
  const hoverLeftPct = hoverPx !== null ? Math.max(14, Math.min(86, (hoverPx / width) * 100)) : 50;

  return (
    <div className="output-curve-card">
      <div className="output-curve-head">
        <div>
          <p className="output-curve-eyebrow">Kurva Agregasi MAX &amp; Titik Berat (Centroid)</p>
          <h4 className="output-curve-title">
            Hasil Akhir {skorRisiko}% &middot; Risiko {kategoriRisiko}
          </h4>
        </div>
        <div className="output-alpha-pills">
          <span className="alpha-pill alpha-low">
            &alpha;-Maks Rendah: {(maxAlphas?.rendah ?? 0).toFixed(2)}
          </span>
          <span className="alpha-pill alpha-med">
            &alpha;-Maks Sedang: {(maxAlphas?.sedang ?? 0).toFixed(2)}
          </span>
          <span className="alpha-pill alpha-high">
            &alpha;-Maks Tinggi: {(maxAlphas?.tinggi ?? 0).toFixed(2)}
          </span>
        </div>
      </div>

      <div className="fuzzy-svg-wrap">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="fuzzy-output-svg"
          role="img"
          aria-label={`Grafik agregasi output fuzzy dengan nilai Centroid ${skorRisiko} persen`}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id="kidnovaAggGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2000dd" stopOpacity="0.34" />
              <stop offset="50%" stopColor="#ffd600" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#ff0000" stopOpacity="0.36" />
            </linearGradient>
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
            const y = pad.top + (1 - tick) * plotH;
            return (
              <g key={tick}>
                <line x1={pad.left} y1={y} x2={width - pad.right} y2={y} className="svg-grid-line" />
                <text x={pad.left - 8} y={y + 4} textAnchor="end" className="svg-axis-text">
                  {tick.toFixed(2)}
                </text>
              </g>
            );
          })}

          {[0, 20, 40, 60, 80, 100].map((tick) => {
            const px = pad.left + (tick / 100) * plotW;
            return (
              <g key={tick}>
                <line x1={px} y1={pad.top} x2={px} y2={pad.top + plotH} className="svg-grid-line-v" />
                <text x={px} y={height - 10} textAnchor="middle" className="svg-axis-text">
                  {tick}%
                </text>
              </g>
            );
          })}

          {/* Kurva referensi dasar (putus-putus) */}
          <polyline fill="none" stroke="#2000dd" strokeWidth="1.6" strokeDasharray="5 4" opacity="0.55" points={rendahPts} />
          <polyline fill="none" stroke="#d99b00" strokeWidth="1.6" strokeDasharray="5 4" opacity="0.65" points={sedangPts} />
          <polyline fill="none" stroke="#ff0000" strokeWidth="1.6" strokeDasharray="5 4" opacity="0.55" points={tinggiPts} />

          {/* Area terpotong alpha-predikat hasil agregasi MAX */}
          <path d={aggAreaPath} fill="url(#kidnovaAggGrad)" />
          <polyline
            fill="none"
            stroke="#02113e"
            strokeWidth="2.6"
            strokeLinejoin="round"
            className="svg-agg-outline"
            points={aggLinePts}
          />

          {/* Hover crosshair & marker */}
          {hoverPx !== null && hoverPy !== null && (
            <>
              <line
                x1={hoverPx}
                y1={pad.top}
                x2={hoverPx}
                y2={pad.top + plotH}
                className="svg-hover-line"
              />
              <circle
                cx={hoverPx}
                cy={hoverPy}
                r="4.5"
                fill="#02113e"
                stroke="#ffea00"
                strokeWidth="2"
              />
            </>
          )}

          {/* Garis posisi hasil akhir Centroid */}
          <line
            x1={centroidX}
            y1={pad.top - 4}
            x2={centroidX}
            y2={pad.top + plotH}
            stroke="#ff0000"
            strokeWidth="2.5"
            strokeDasharray="6 3"
          />
          <circle cx={centroidX} cy={pad.top + plotH} r="5" fill="#ff0000" stroke="#ffffff" strokeWidth="2" />

          <rect
            x={labelAnchorX - 66}
            y={2}
            width="132"
            height="22"
            rx="11"
            fill="#02113e"
          />
          <text
            x={labelAnchorX}
            y={16.5}
            textAnchor="middle"
            fill="#ffea00"
            fontSize="11"
            fontWeight="700"
          >
            Centroid: {centroid}%
          </text>
        </svg>

        {hoverIdx !== null && hoverZ !== null && hoverMu !== null && (
          <div className="svg-hover-tooltip svg-hover-tooltip-wide" style={{ left: `${hoverLeftPct}%` }}>
            <div className="svg-tooltip-head">
              z = {Number(hoverZ).toFixed(0)}% &middot; &mu;<sub>agregasi</sub> = <strong>{Number(hoverMu).toFixed(4)}</strong>
            </div>
          </div>
        )}
      </div>

      {/* KOTAK RUMUS NUMERIK CENTROID REAL-TIME */}
      <div className="centroid-formula-box">
        <p className="formula-eyebrow">Perhitungan Numerik Defuzzifikasi Centroid</p>
        <div className="formula-equation-row">
          <span className="formula-lhs">
            Z<sup>*</sup> =
          </span>
          <span className="formula-fraction">
            <span className="formula-num">&Sigma; z &middot; &mu;<sub>agregasi</sub>(z)</span>
            <span className="formula-den">&Sigma; &mu;<sub>agregasi</sub>(z)</span>
          </span>
          <span className="formula-eq">=</span>
          <span className="formula-fraction">
            <span className="formula-num">{centroidMath.numerator.toFixed(2)}</span>
            <span className="formula-den">
              {centroidMath.denominator > 0 ? centroidMath.denominator.toFixed(2) : '0.00'}
            </span>
          </span>
          <span className="formula-eq">=</span>
          <span className="formula-result-pill">{skorRisiko}%</span>
        </div>
        <p className="formula-note">
          Evaluasi titik sampel kurva agregasi pada domain risiko z &isin; [0, 100]% (titik pusat massa pada mesin dihitung dengan resolusi &Delta;z = 0.1).
        </p>
      </div>

      <p className="output-curve-caption">
        Area berwarna menunjukkan gabungan seluruh aturan aktif yang terpotong oleh nilai derajat aturan (&alpha;-predikat).
        Garis merah putus-putus menandai <strong>titik keseimbangan (Centroid)</strong> dari area tersebut, yang menghasilkan skor akhir <strong>{skorRisiko}%</strong>.
      </p>
    </div>
  );
}

export default function FuzzyProcessPanel({ result }) {
  const [activeTab, setActiveTab] = useState('fuzzifikasi');
  const [ruleFilter, setRuleFilter] = useState('all');
  const [showAllRules, setShowAllRules] = useState(false);

  const {
    crisp_inputs: crispInputs = {},
    fuzzification = {},
    fired_rules: firedRules = [],
    curve_data: curveData,
    skor_persentase: skorPersentase,
    skor_risiko: skorRisikoLegacy,
    kategori_risiko: kategoriRisiko,
    total_rules: totalRules = 243,
    referensi_klinis: referensiKlinis = []
  } = result || {};

  const ruleCounts = useMemo(() => {
    const counts = { all: firedRules.length, tinggi: 0, sedang: 0, rendah: 0 };
    firedRules.forEach((rule) => {
      if (counts[rule.consequent_key] !== undefined) {
        counts[rule.consequent_key] += 1;
      }
    });
    return counts;
  }, [firedRules]);

  const filteredRules = useMemo(() => {
    if (ruleFilter === 'all') return firedRules;
    return firedRules.filter((rule) => rule.consequent_key === ruleFilter);
  }, [firedRules, ruleFilter]);

  if (!result || !curveData) {
    return null;
  }

  const skorRisiko = skorPersentase ?? skorRisikoLegacy;
  const inputVarKeys = Object.keys(curveData.input?.variables || {});
  const visibleRules = showAllRules ? filteredRules : filteredRules.slice(0, 6);

  const showStage1 = activeTab === 'fuzzifikasi' || activeTab === 'semua';
  const showStage2 = activeTab === 'aturan' || activeTab === 'semua';
  const showStage3 = activeTab === 'agregasi' || activeTab === 'semua';

  const handleSelectRuleFilter = (filterKey) => {
    setRuleFilter(filterKey);
    setShowAllRules(false);
  };

  return (
    <div className="fuzzy-process-body">
      {/* FLOATING PILL STAGE NAVIGATION */}
      <div className="fuzzy-stage-nav-wrap">
        <div className="fuzzy-stage-nav" role="tablist" aria-label="Tahapan Perhitungan Fuzzy Mamdani">
          {STAGE_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`fuzzy-stage-tab ${isActive ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          className="fuzzy-stages-stack"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* TAHAP 1: CRISP INPUT, FUZZIFIKASI & GRAFIK INPUT */}
          {showStage1 && (
            <>
              <section className="fuzzy-stage-card">
                <div className="fuzzy-stage-head">
                  <span className="question-step-badge" aria-hidden="true">01</span>
                  <div>
                    <h4 className="fuzzy-stage-title">Input Crisp (0–10) &amp; Fuzzifikasi</h4>
                    <p className="fuzzy-stage-desc">
                      Setiap jawaban kuesioner dikonversi ke skala 0–10 lalu dihitung derajat keanggotaannya (&mu;) pada tiga himpunan fuzzy.
                    </p>
                  </div>
                </div>

                <div className="fuzzy-table-wrap">
                  <table className="fuzzy-table">
                    <thead>
                      <tr>
                        <th>Variabel Input</th>
                        <th>Skor Crisp</th>
                        <th>Himpunan Rendah / Normal / Ringan</th>
                        <th>Himpunan Sedang / Waspada</th>
                        <th>Himpunan Tinggi / Berat</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inputVarKeys.map((key) => {
                        const varMeta = curveData.input.variables[key];
                        const [t0, t1, t2] = varMeta.terms;
                        const row = fuzzification[key] || {};
                        const crisp = crispInputs[key] ?? 0;
                        const v0 = row[t0] ?? 0;
                        const v1 = row[t1] ?? 0;
                        const v2 = row[t2] ?? 0;

                        return (
                          <tr key={key}>
                            <td className="fuzzy-var-cell">
                              <strong>{varMeta.label}</strong>
                              <span className="fuzzy-var-cite">{varMeta.citation}</span>
                            </td>
                            <td>
                              <span className="crisp-chip">{Number(crisp).toFixed(2)}</span>
                            </td>
                            <td>
                              <span className={`mu-pill ${v0 > 0 ? 'mu-active-low' : 'is-zero'}`}>
                                {varMeta.term_labels[t0]}: {v0.toFixed(4)}
                              </span>
                            </td>
                            <td>
                              <span className={`mu-pill ${v1 > 0 ? 'mu-active-med' : 'is-zero'}`}>
                                {varMeta.term_labels[t1]}: {v1.toFixed(4)}
                              </span>
                            </td>
                            <td>
                              <span className={`mu-pill ${v2 > 0 ? 'mu-active-high' : 'is-zero'}`}>
                                {varMeta.term_labels[t2]}: {v2.toFixed(4)}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="fuzzy-stage-card">
                <div className="fuzzy-stage-head">
                  <span className="fuzzy-stage-num">Visualisasi Input</span>
                  <div>
                    <h4 className="fuzzy-stage-title">Grafik Kurva Keanggotaan 5 Variabel Input</h4>
                    <p className="fuzzy-stage-desc">
                      Arahkan kursor ke grafik untuk membaca nilai (&mu;) pada tiap titik, atau lihat garis putus-putus posisi skor Anda saat ini.
                    </p>
                  </div>
                </div>

                <div className="input-curves-grid">
                  {inputVarKeys.map((key) => (
                    <InputCurveCard
                      key={key}
                      varData={{
                        ...curveData.input.variables[key],
                        x: curveData.input.x
                      }}
                      crispVal={Number(crispInputs[key] ?? 0)}
                      fuzzRow={fuzzification[key] || {}}
                    />
                  ))}
                </div>
              </section>
            </>
          )}

          {/* TAHAP 2: EVALUASI ATURAN (FIRED RULES) */}
          {showStage2 && (
            <section className="fuzzy-stage-card">
              <div className="fuzzy-stage-head">
                <span className="question-step-badge" aria-hidden="true">02</span>
                <div>
                  <h4 className="fuzzy-stage-title">
                    Evaluasi Aturan Aktif ({firedRules.length} dari {totalRules} Aturan)
                  </h4>
                  <p className="fuzzy-stage-desc">
                    Dari 243 kombinasi aturan (3<sup>5</sup>), hanya aturan dengan &alpha;-predikat &gt; 0 (operasi MIN) yang aktif, diurutkan dari pengaruh terbesar.
                  </p>
                </div>
              </div>

              <div className="rules-filter-bar" role="group" aria-label="Filter kategori aturan">
                {[
                  { key: 'all', label: 'Semua Aturan', count: ruleCounts.all },
                  { key: 'tinggi', label: 'Risiko Tinggi', count: ruleCounts.tinggi },
                  { key: 'sedang', label: 'Risiko Sedang', count: ruleCounts.sedang },
                  { key: 'rendah', label: 'Risiko Rendah', count: ruleCounts.rendah }
                ].map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    className={`rules-filter-pill ${ruleFilter === item.key ? 'active' : ''}`}
                    onClick={() => handleSelectRuleFilter(item.key)}
                  >
                    <span>{item.label}</span>
                    <span className="rules-filter-count">{item.count}</span>
                  </button>
                ))}
              </div>

              {visibleRules.length > 0 ? (
                <>
                  <div className="fired-rules-list">
                    {visibleRules.map((rule) => (
                      <div key={rule.rule_id} className="fired-rule-item">
                        <div className="fired-rule-top">
                          <span className="rule-id-badge">Rule #{rule.rule_id}</span>
                          <span className={`rule-consequent-badge tone-${rule.consequent_key}`}>
                            Risiko {rule.consequent}
                          </span>
                          <span className="rule-alpha-value">
                            &alpha; = <strong>{Number(rule.alpha_predikat).toFixed(4)}</strong>
                          </span>
                        </div>
                        <p className="fired-rule-text">{rule.rule_text}</p>
                        <div className="rule-alpha-bar-track" aria-hidden="true">
                          <motion.div
                            className={`rule-alpha-bar-fill tone-${rule.consequent_key}`}
                            initial={{ width: '0%' }}
                            animate={{ width: `${Math.min(100, Math.max(2, rule.alpha_predikat * 100))}%` }}
                            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  {filteredRules.length > 6 && (
                    <div className="rules-expand-row">
                      <motion.button
                        type="button"
                        className="btn-show-more-rules"
                        onClick={() => setShowAllRules((prev) => !prev)}
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.98 }}
                        transition={INTERACTIVE_SPRING}
                      >
                        {showAllRules
                          ? 'Tampilkan Lebih Ringkas (6 Teratas)'
                          : `Tampilkan Semua (${filteredRules.length} Aturan)`}
                      </motion.button>
                    </div>
                  )}
                </>
              ) : (
                <p className="rules-empty-note">
                  Tidak ada aturan aktif pada kategori ini untuk kombinasi input Anda saat ini.
                </p>
              )}
            </section>
          )}

          {/* TAHAP 3: AGREGASI OUTPUT CENTROID, VALIDASI UCI CKD & PEDOMAN KLINIS */}
          {showStage3 && (
            <>
              <section className="fuzzy-stage-card">
                <div className="fuzzy-stage-head">
                  <span className="question-step-badge" aria-hidden="true">03</span>
                  <div>
                    <h4 className="fuzzy-stage-title">
                      Agregasi MAX &amp; Defuzzifikasi Centroid
                    </h4>
                    <p className="fuzzy-stage-desc">
                      Seluruh aturan aktif digabungkan dengan operasi MAX lalu dihitung titik keseimbangan (Center of Gravity) sebagai persentase risiko akhir.
                    </p>
                  </div>
                </div>

                <OutputAggregationChart
                  outputCurve={curveData.output}
                  skorRisiko={skorRisiko}
                  kategoriRisiko={kategoriRisiko}
                />
              </section>

              {/* VALIDASI EMPIRIS UCI CKD (N=224) & KESELARASAN SCORED */}
              <section className="fuzzy-stage-card fuzzy-validation-card">
                <div className="validation-head">
                  <div>
                    <p className="citations-overline">Validasi Empiris Model</p>
                    <h4 className="citations-title">
                      Evaluasi Dataset Klinis UCI CKD (n = 224 Pasien)
                    </h4>
                    <p className="fuzzy-stage-desc">
                      {UCI_VALIDATION.datasetName} &middot; {UCI_VALIDATION.sampleNote}.
                    </p>
                  </div>
                  <a
                    href={UCI_VALIDATION.doiUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="validation-dataset-link"
                  >
                    <span>DOI Dataset</span>
                    <ArrowIcon className="ref-arrow-icon" />
                  </a>
                </div>

                <div className="validation-kpi-grid">
                  {UCI_VALIDATION.kpis.map((kpi) => (
                    <div key={kpi.label} className={`validation-kpi-tile tone-${kpi.tone}`}>
                      <span className="validation-kpi-label">{kpi.label}</span>
                      <strong className="validation-kpi-value">{kpi.value}</strong>
                      <span className="validation-kpi-sub">{kpi.sub}</span>
                    </div>
                  ))}
                </div>

                <div className="validation-compare-wrap">
                  <p className="validation-compare-title">
                    Perbandingan Akurasi Uji pada 224 Pasien UCI CKD
                  </p>
                  <div className="validation-bars-list">
                    {UCI_VALIDATION.comparison.map((row) => (
                      <div key={row.label} className="validation-bar-row">
                        <div className="validation-bar-meta">
                          <span>{row.label}</span>
                          <strong>{row.pct.toFixed(2).replace('.', ',')}%</strong>
                        </div>
                        <div className="validation-bar-track" aria-hidden="true">
                          <motion.div
                            className={`validation-bar-fill tone-${row.tone}`}
                            initial={{ width: '0%' }}
                            whileInView={{ width: `${row.pct}%` }}
                            viewport={{ once: true, amount: 0.4 }}
                            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {Array.isArray(referensiKlinis) && referensiKlinis.length > 0 && (
                <section className="fuzzy-stage-card fuzzy-citations-card">
                  <div className="citations-header">
                    <p className="citations-overline">Landasan Matematis &amp; Klinis</p>
                    <h4 className="citations-title">Pedoman Rujukan Sistem Pakar</h4>
                  </div>
                  <div className="citations-grid">
                    {referensiKlinis.map((ref) => (
                      <motion.a
                        key={ref.kode}
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="citation-card"
                        whileHover={{ y: -3 }}
                        transition={INTERACTIVE_SPRING}
                      >
                        <div className="citation-card-head">
                          <span className="citation-code-badge">{ref.kode}</span>
                          <ArrowIcon className="ref-arrow-icon" />
                        </div>
                        <p className="citation-doc-title">{ref.judul}</p>
                        <p className="citation-publisher">{ref.penerbit}</p>
                        <p className="citation-role">{ref.peran}</p>
                      </motion.a>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* STEPPER NAVIGASI ANTAR TAHAP */}
      {activeTab !== 'semua' && (
        <div className="fuzzy-stage-stepper">
          <div>
            {activeTab === 'aturan' && (
              <motion.button
                type="button"
                className="btn-back-home"
                onClick={() => setActiveTab('fuzzifikasi')}
                whileHover={{ x: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={INTERACTIVE_SPRING}
              >
                <ArrowIcon direction="left" className="back-arrow-icon" />
                <span>Tahap 01: Fuzzifikasi</span>
              </motion.button>
            )}
            {activeTab === 'agregasi' && (
              <motion.button
                type="button"
                className="btn-back-home"
                onClick={() => setActiveTab('aturan')}
                whileHover={{ x: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={INTERACTIVE_SPRING}
              >
                <ArrowIcon direction="left" className="back-arrow-icon" />
                <span>Tahap 02: Evaluasi Aturan</span>
              </motion.button>
            )}
          </div>

          <div className="fuzzy-stepper-right">
            {activeTab === 'fuzzifikasi' && (
              <motion.button
                type="button"
                className="btn-stage-next"
                onClick={() => setActiveTab('aturan')}
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.98 }}
                transition={INTERACTIVE_SPRING}
              >
                <span>Lanjut ke Tahap 02: Evaluasi Aturan</span>
                <ArrowIcon className="ref-arrow-icon" />
              </motion.button>
            )}
            {activeTab === 'aturan' && (
              <motion.button
                type="button"
                className="btn-stage-next"
                onClick={() => setActiveTab('agregasi')}
                whileHover={{ x: 2 }}
                whileTap={{ scale: 0.98 }}
                transition={INTERACTIVE_SPRING}
              >
                <span>Lanjut ke Tahap 03: Agregasi &amp; Centroid</span>
                <ArrowIcon className="ref-arrow-icon" />
              </motion.button>
            )}
            {activeTab === 'agregasi' && (
              <motion.button
                type="button"
                className="btn-stage-next"
                onClick={() => setActiveTab('semua')}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                transition={INTERACTIVE_SPRING}
              >
                <span>Tampilkan Semua Tahap Sekaligus</span>
                <ArrowIcon className="ref-arrow-icon" />
              </motion.button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
