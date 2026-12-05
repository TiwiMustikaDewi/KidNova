import React from 'react';
import {
  BODY_OPTIONS,
  HISTORY_OPTIONS,
  PAIN_OPTIONS,
  RED_FLAG_OPTIONS,
  URINE_OPTIONS
} from '../utils/fuzzyMamdani';

function formatSelectedLabels(options, selectedIds, emptyText = 'Tidak ada keluhan dipilih') {
  const matched = options
    .filter((opt) => selectedIds.includes(opt.id))
    .map((opt) => opt.text);
  return matched.length > 0 ? matched.join('; ') : emptyText;
}

function formatMuSummary(fuzzRow = {}, termLabels = {}) {
  const active = Object.entries(fuzzRow)
    .filter(([, val]) => Number(val) > 0)
    .map(([key, val]) => `${termLabels[key] || key}: ${Number(val).toFixed(2)}`);
  return active.length > 0 ? active.join(' · ') : '-';
}

export default function PrintScreeningReport({
  assessment,
  bpValue,
  bpUnknown,
  painScore,
  selectedUrine,
  selectedBody,
  selectedHistory,
  selectedRedFlags,
  tips = []
}) {
  if (!assessment) return null;

  const skorPersentase = assessment.skor_persentase ?? assessment.skor_risiko ?? 0;
  const kategori = assessment.kategori_risiko || 'Rendah';
  const riskTone = kategori === 'Tinggi' ? 'high' : kategori === 'Sedang' ? 'medium' : 'low';
  const crispInputs = assessment.crisp_inputs || {};
  const fuzzification = assessment.fuzzification || {};
  const inputVars = assessment.curve_data?.input?.variables || {};
  const maxAlphas = assessment.curve_data?.output?.max_alphas || {};
  const firedRules = assessment.fired_rules || [];
  const topRules = firedRules.slice(0, 3);
  const dominantDetails = assessment.faktor_dominan_detail || [];
  const references = assessment.referensi_klinis || [
    {
      kode: 'KDIGO 2024',
      judul: 'KDIGO 2024 Clinical Practice Guideline for the Evaluation and Management of Chronic Kidney Disease',
      penerbit: 'Kidney Disease: Improving Global Outcomes (KDIGO)'
    },
    {
      kode: 'SCORED (Bang et al., 2007)',
      judul: 'Screening for Occult Renal Disease (SCORED): Development and Validation of a Simple Questionnaire',
      penerbit: 'Archives of Internal Medicine, 167(4): 374–381'
    }
  ];

  const painOption = PAIN_OPTIONS.find((item) => item.score === painScore);
  const redFlagTexts = RED_FLAG_OPTIONS
    .filter((opt) => selectedRedFlags.includes(opt.id))
    .map((opt) => opt.text);

  const printedAt = new Date().toLocaleString('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const rows = [
    {
      key: 'tekanan_darah',
      label: 'Tekanan Darah Sistolik',
      answer: bpUnknown
        ? 'Tidak diketahui (perkiraan normal 120 mmHg)'
        : `${bpValue} mmHg`,
      crisp: crispInputs.tekanan_darah ?? 0
    },
    {
      key: 'nyeri_pinggang',
      label: 'Nyeri Pinggang / Punggung Bawah',
      answer: painOption ? painOption.title : `Skor ${painScore}`,
      crisp: crispInputs.nyeri_pinggang ?? 0
    },
    {
      key: 'keluhan_bak',
      label: 'Keluhan Buang Air Kecil',
      answer: formatSelectedLabels(URINE_OPTIONS, selectedUrine),
      crisp: crispInputs.keluhan_bak ?? 0
    },
    {
      key: 'kondisi_tubuh',
      label: 'Kondisi Tubuh Sehari-hari',
      answer: formatSelectedLabels(BODY_OPTIONS, selectedBody),
      crisp: crispInputs.kondisi_tubuh ?? 0
    },
    {
      key: 'riwayat_kesehatan',
      label: 'Riwayat Kesehatan & Kebiasaan',
      answer: formatSelectedLabels(HISTORY_OPTIONS, selectedHistory, 'Tidak ada riwayat dipilih'),
      crisp: crispInputs.riwayat_kesehatan ?? 0
    }
  ];

  return (
    <div className="print-report-sheet" aria-hidden="true">
      {/* 1. KOP LAPORAN */}
      <header className="print-header">
        <div>
          <p className="print-brand">
            KidNova<span className="print-brand-dot">.</span>
          </p>
          <p className="print-subtitle">
            Ringkasan Skrining Dini Risiko Penyakit Ginjal &middot; Sistem Pakar Fuzzy Logic Mamdani
          </p>
        </div>
        <div className="print-meta">
          <span className="print-meta-label">Tanggal Pemeriksaan</span>
          <strong className="print-meta-value">{printedAt} WIB</strong>
        </div>
      </header>

      {/* 2. RINGKASAN SKOR & KATEGORI */}
      <section className={`print-score-card tone-${riskTone}`}>
        <div className="print-score-left">
          <span className="print-overline">Skor Indikasi Risiko (Centroid)</span>
          <div className="print-score-row">
            <strong className="print-score-num">{skorPersentase}%</strong>
            <span className={`print-risk-badge tone-${riskTone}`}>Risiko {kategori}</span>
          </div>
        </div>
        <div className="print-score-right">
          <p className="print-summary-text">{assessment.ringkasan_analisis}</p>
          {dominantDetails.length > 0 && (
            <p className="print-dominant-text">
              <strong>Faktor Dominan (&ge; 5.0):</strong>{' '}
              {dominantDetails.map((d) => `${d.label} (${d.score}/10)`).join(', ')}
            </p>
          )}
        </div>
      </section>

      {(assessment.peringatan_gejala_berat || kategori === 'Tinggi') && (
        <section className="print-alert-box">
          <strong>
            {assessment.peringatan_gejala_berat
              ? 'PERINGATAN DARURAT MEDIS (RED FLAG)'
              : 'PERINGATAN RISIKO TINGGI'}
          </strong>
          <p>
            {assessment.peringatan_gejala_berat
              ? `Terdeteksi tanda bahaya darurat (${redFlagTexts.join('; ')}). Segera periksakan diri ke Instalasi Gawat Darurat (IGD) rumah sakit terdekat.`
              : 'Disarankan menjadwalkan konsultasi dan pemeriksaan fungsi ginjal (ureum, kreatinin/eGFR, urinalisis) ke dokter umum atau Sp.PD dalam 1–3 hari ke depan.'}
          </p>
        </section>
      )}

      {/* 3. TABEL INPUT & DERAJAT FUZZIFIKASI */}
      <section className="print-section">
        <h2 className="print-section-title">1. Data Keluhan &amp; Derajat Keanggotaan Fuzzy (&mu;)</h2>
        <table className="print-table">
          <thead>
            <tr>
              <th>Variabel Input</th>
              <th>Jawaban Pengguna</th>
              <th>Skor Crisp</th>
              <th>Derajat Keanggotaan (&mu;)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const varMeta = inputVars[row.key] || {};
              return (
                <tr key={row.key}>
                  <td><strong>{row.label}</strong></td>
                  <td>{row.answer}</td>
                  <td className="print-num-cell">{Number(row.crisp).toFixed(2)} / 10</td>
                  <td>{formatMuSummary(fuzzification[row.key], varMeta.term_labels)}</td>
                </tr>
              );
            })}
            <tr>
              <td><strong>Tanda Bahaya (Red Flag)</strong></td>
              <td colSpan={3}>
                {redFlagTexts.length > 0
                  ? redFlagTexts.join('; ')
                  : 'Tidak ada tanda bahaya darurat yang dipilih'}
              </td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* 4. RINGKASAN INFERENSI FUZZY MAMDANI */}
      <section className="print-section">
        <h2 className="print-section-title">2. Ringkasan Inferensi Fuzzy Mamdani (243 Aturan)</h2>
        <div className="print-inference-meta">
          <span>Aturan Aktif: <strong>{firedRules.length} / {assessment.total_rules || 243}</strong></span>
          <span>&alpha;-Maks Rendah: <strong>{Number(maxAlphas.rendah ?? 0).toFixed(2)}</strong></span>
          <span>&alpha;-Maks Sedang: <strong>{Number(maxAlphas.sedang ?? 0).toFixed(2)}</strong></span>
          <span>&alpha;-Maks Tinggi: <strong>{Number(maxAlphas.tinggi ?? 0).toFixed(2)}</strong></span>
        </div>

        {topRules.length > 0 && (
          <div className="print-rules-list">
            {topRules.map((rule) => (
              <div key={rule.rule_id} className="print-rule-row">
                <strong>
                  Rule #{rule.rule_id} (Risiko {rule.consequent}, &alpha; = {Number(rule.alpha_predikat).toFixed(4)}):
                </strong>{' '}
                <span>{rule.rule_text}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 5. SARAN TINDAK LANJUT */}
      {tips.length > 0 && (
        <section className="print-section">
          <h2 className="print-section-title">3. Saran Langkah Lanjut &amp; Edukasi Terkait</h2>
          <ul className="print-tips-list">
            {tips.slice(0, 4).map((tip, idx) => (
              <li key={idx}>
                <strong>{tip.judul_tips || tip.judul}</strong> — {tip.deskripsi_praktis || tip.ringkasan_tips}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 6. REFERENSI & CATATAN MEDIS */}
      <footer className="print-footer">
        <div className="print-refs">
          <strong>Referensi Pedoman Klinis:</strong>{' '}
          {references.map((r) => `${r.kode} (${r.penerbit})`).join(' · ')}
        </div>
        <p className="print-disclaimer">
          <strong>Catatan Medis:</strong> Hasil ini merupakan skrining awal berbasis sistem pakar, bukan diagnosis dokter. Bawa ringkasan ini saat berkonsultasi dengan tenaga medis untuk pemeriksaan penunjang yang tepat.
        </p>
      </footer>
    </div>
  );
}
