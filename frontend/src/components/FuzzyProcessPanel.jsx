import React, { useMemo } from 'react';
import { motion } from 'motion/react';

const TERM_COLORS = [
  { stroke: '#2000dd', fill: 'rgba(32, 0, 221, 0.14)' },
  { stroke: '#d99b00', fill: 'rgba(255, 214, 0, 0.22)' },
  { stroke: '#ff0000', fill: 'rgba(255, 0, 0, 0.14)' }
];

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

function InputCurveCard({ varKey, varData, crispVal, fuzzRow }) {
  const width = 320;
  const height = 156;
  const pad = { top: 16, right: 14, bottom: 26, left: 32 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const xArr = varData.x;
  const crispX = pad.left + (crispVal / 10) * plotW;

  return (
    <motion.div
      className="fuzzy-curve-card"
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
    >
      <div className="fuzzy-curve-head">
        <span className="fuzzy-curve-title">{varData.label}</span>
        <span className="fuzzy-curve-crisp-pill">Input: {crispVal.toFixed(1)} / 10</span>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="fuzzy-svg"
        role="img"
        aria-label={`Kurva keanggotaan ${varData.label}`}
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
            <text key={tick} x={x} y={height - 7} textAnchor="middle" className="svg-axis-text">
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
                  r="4.2"
                  fill={palette.stroke}
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
              )}
            </g>
          );
        })}

        <line
          x1={crispX}
          y1={pad.top - 2}
          x2={crispX}
          y2={pad.top + plotH}
          className="svg-crisp-line"
        />
      </svg>

      <div className="fuzzy-curve-legend">
        {varData.terms.map((term, idx) => {
          const palette = TERM_COLORS[idx] || TERM_COLORS[0];
          const mu = fuzzRow[term] || 0;
          return (
            <span
              key={term}
              className={`curve-legend-item ${mu > 0 ? 'is-active' : ''}`}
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
  const width = 760;
  const height = 260;
  const pad = { top: 26, right: 24, bottom: 34, left: 44 };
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

  const centroidX = pad.left + (centroid / 100) * plotW;
  const labelAnchorX = Math.max(pad.left + 68, Math.min(width - pad.right - 68, centroidX));

  return (
    <div className="output-curve-card">
      <div className="output-curve-head">
        <div>
          <p className="output-curve-eyebrow">Kurva Agregasi MAX &amp; Titik Berat (Centroid)</p>
          <h4 className="output-curve-title">
            Area Risiko Terbentuk &rarr; Hasil Akhir {skorRisiko}% ({kategoriRisiko})
          </h4>
        </div>
        <div className="output-alpha-pills">
          <span className="alpha-pill alpha-low">α Rendah: {(maxAlphas?.rendah ?? 0).toFixed(2)}</span>
          <span className="alpha-pill alpha-med">α Sedang: {(maxAlphas?.sedang ?? 0).toFixed(2)}</span>
          <span className="alpha-pill alpha-high">α Tinggi: {(maxAlphas?.tinggi ?? 0).toFixed(2)}</span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="fuzzy-output-svg"
        role="img"
        aria-label={`Grafik agregasi output fuzzy dengan nilai Centroid ${skorRisiko} persen`}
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

      <p className="output-curve-caption">
        Area berwarna menunjukkan gabungan seluruh aturan aktif yang terpotong oleh nilai derajat aturan (&alpha;-predikat).
        Garis merah putus-putus menandai <strong>titik keseimbangan (Centroid)</strong> dari area tersebut, yang menghasilkan skor akhir <strong>{skorRisiko}%</strong>.
      </p>
    </div>
  );
}

export default function FuzzyProcessPanel({ result }) {
  if (!result || !result.curve_data) {
    return null;
  }

  const {
    crisp_inputs: crispInputs = {},
    fuzzification = {},
    fired_rules: firedRules = [],
    curve_data: curveData,
    skor_persentase: skorPersentase,
    skor_risiko: skorRisikoLegacy,
    kategori_risiko: kategoriRisiko,
    total_rules: totalRules = 243
  } = result;

  const skorRisiko = skorPersentase ?? skorRisikoLegacy;

  const inputVarKeys = Object.keys(curveData.input?.variables || {});

  return (
    <div className="fuzzy-process-body">
      {/* TAHAP 1: CRISP INPUT & FUZZIFIKASI */}
      <div className="fuzzy-stage-block">
        <div className="fuzzy-stage-head">
          <span className="fuzzy-stage-num">Tahap 1</span>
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
                      <span className={`mu-pill ${(row[t0] ?? 0) > 0 ? 'mu-active-low' : ''}`}>
                        {varMeta.term_labels[t0]}: {(row[t0] ?? 0).toFixed(4)}
                      </span>
                    </td>
                    <td>
                      <span className={`mu-pill ${(row[t1] ?? 0) > 0 ? 'mu-active-med' : ''}`}>
                        {varMeta.term_labels[t1]}: {(row[t1] ?? 0).toFixed(4)}
                      </span>
                    </td>
                    <td>
                      <span className={`mu-pill ${(row[t2] ?? 0) > 0 ? 'mu-active-high' : ''}`}>
                        {varMeta.term_labels[t2]}: {(row[t2] ?? 0).toFixed(4)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* TAHAP 2: EVALUASI ATURAN (FIRED RULES) */}
      <div className="fuzzy-stage-block">
        <div className="fuzzy-stage-head">
          <span className="fuzzy-stage-num">Tahap 2</span>
          <div>
            <h4 className="fuzzy-stage-title">
              Evaluasi Aturan Aktif (Fired Rules: {firedRules.length} dari {totalRules} Aturan)
            </h4>
            <p className="fuzzy-stage-desc">
              Dari 243 kombinasi aturan (3<sup>5</sup>), hanya aturan dengan &alpha;-predikat &gt; 0 (operasi MIN) yang aktif, diurutkan dari pengaruh terbesar.
            </p>
          </div>
        </div>

        <div className="fired-rules-list">
          {firedRules.map((rule) => (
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
      </div>

      {/* TAHAP 3: VISUALISASI KURVA KEANGGOTAAN & AGREGASI OUTPUT */}
      <div className="fuzzy-stage-block">
        <div className="fuzzy-stage-head">
          <span className="fuzzy-stage-num">Tahap 3</span>
          <div>
            <h4 className="fuzzy-stage-title">
              Visualisasi Kurva Keanggotaan Input &amp; Agregasi Output Centroid
            </h4>
            <p className="fuzzy-stage-desc">
              Garis vertikal putus-putus pada grafik input menunjukkan posisi nilai Anda saat ini; grafik output menampilkan area gabungan aturan dan titik Centroid.
            </p>
          </div>
        </div>

        <div className="input-curves-grid">
          {inputVarKeys.map((key) => (
            <InputCurveCard
              key={key}
              varKey={key}
              varData={{
                ...curveData.input.variables[key],
                x: curveData.input.x
              }}
              crispVal={Number(crispInputs[key] ?? 0)}
              fuzzRow={fuzzification[key] || {}}
            />
          ))}
        </div>

        <OutputAggregationChart
          outputCurve={curveData.output}
          skorRisiko={skorRisiko}
          kategoriRisiko={kategoriRisiko}
        />
      </div>
    </div>
  );
}
