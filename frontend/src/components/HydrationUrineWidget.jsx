import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import AnimatedNumber from './AnimatedNumber';
import ArrowIcon from './ArrowIcon';
import SplitWords from './SplitWords';
import './HydrationUrineWidget.css';

const URINE_COLORS = [
  {
    id: 'jernih',
    label: 'Jernih / Sangat Pucat',
    color: '#e8f4ff',
    border: '#bfdbfe',
    tone: 'low',
    status: 'Hidrasi Sangat Baik',
    meaning:
      'Asupan cairan Anda saat ini tercukupi dengan baik. Jika terjadi terus-menerus tanpa minum banyak, tetap jaga keseimbangan elektrolit.',
    tip: 'Pertahankan pola minum air putih merata sepanjang hari tanpa berlebihan sekaligus.',
    needsCheck: false
  },
  {
    id: 'kuning-pucat',
    label: 'Kuning Pucat (Ideal)',
    color: '#fef08a',
    border: '#eab308',
    tone: 'low',
    status: 'Ideal & Sehat',
    meaning:
      'Warna kuning jerami pucat menandakan keseimbangan cairan tubuh dan fungsi filtrasi ginjal harian berjalan baik.',
    tip: 'Jadikan warna ini sebagai patokan hidrasi harian yang sehat.',
    needsCheck: false
  },
  {
    id: 'kuning-pekat',
    label: 'Kuning Pekat',
    color: '#facc15',
    border: '#ca8a04',
    tone: 'medium',
    status: 'Kurang Minum Ringan',
    meaning:
      'Urine mulai lebih pekat karena tubuh kekurangan cairan ringan atau setelah berkeringat cukup banyak.',
    tip: 'Segera minum 1–2 gelas air putih dan kurangi minuman berkafein atau terlalu manis.',
    needsCheck: false
  },
  {
    id: 'amber',
    label: 'Kuning Tua / Amber',
    color: '#d97706',
    border: '#b45309',
    tone: 'medium',
    status: 'Dehidrasi',
    meaning:
      'Konsentrasi limbah dalam urine tinggi karena tubuh kekurangan cairan. Dehidrasi berulang dapat memicu pembentukan batu ginjal.',
    tip: 'Penuhi cairan secara bertahap dan pantau apakah warna kembali pucat dalam beberapa jam.',
    needsCheck: false
  },
  {
    id: 'berbusa',
    label: 'Keruh / Berbusa Pekat',
    color: '#c27829',
    border: '#92400e',
    foamy: true,
    tone: 'high',
    status: 'Perlu Evaluasi Medis',
    meaning:
      'Urine keruh berbau menyengat dapat mengarah ke infeksi saluran kemih, sedangkan busa pekat yang menetap bisa menandakan kebocoran protein (albuminuria, KDIGO 2024 Ch. 1.3).',
    tip: 'Perhatikan bila disertai perih saat BAK atau bengkak kaki/wajah, lalu pertimbangkan tes urinalisis (UACR).',
    needsCheck: true
  },
  {
    id: 'kemerahan',
    label: 'Kemerahan / Kecokelatan',
    color: '#dc2626',
    border: '#991b1b',
    tone: 'high',
    status: 'Tanda Bahaya (Red Flag)',
    meaning:
      'Dapat menandakan adanya darah dalam urine (hematuria) akibat batu ginjal, infeksi berat, atau gangguan glomerulus (di luar pengaruh makanan/obat tertentu).',
    tip: 'Segera lakukan cek risiko lengkap dan periksakan diri ke dokter atau IGD bila disertai nyeri pinggang hebat atau demam.',
    needsCheck: true
  }
];

const ACTIVITY_LEVELS = [
  { id: 'ringan', label: 'Ringan', desc: 'Aktivitas dalam ruangan', mlPerKg: 30 },
  { id: 'sedang', label: 'Sedang', desc: 'Aktif bergerak / olahraga ringan', mlPerKg: 35 },
  { id: 'tinggi', label: 'Tinggi', desc: 'Fisik berat / cuaca panas', mlPerKg: 40 }
];

const CARD_VIEWPORT = { once: true, amount: 0.14 };

const CARD_HOVER = {
  y: -5,
  transition: { type: 'spring', stiffness: 320, damping: 24 }
};

const INTERACTIVE_SPRING = {
  type: 'spring',
  stiffness: 400,
  damping: 26
};

export default function HydrationUrineWidget({ onStartCheck }) {
  const [selectedColorId, setSelectedColorId] = useState('kuning-pucat');
  const [weight, setWeight] = useState(60);
  const [activityId, setActivityId] = useState('sedang');

  const activeColor = useMemo(
    () => URINE_COLORS.find((item) => item.id === selectedColorId) || URINE_COLORS[1],
    [selectedColorId]
  );

  const activeActivity = useMemo(
    () => ACTIVITY_LEVELS.find((item) => item.id === activityId) || ACTIVITY_LEVELS[1],
    [activityId]
  );

  const hydrationResult = useMemo(() => {
    const ml = weight * activeActivity.mlPerKg;
    const liters = Math.round((ml / 1000) * 100) / 100;
    const glasses = Math.round(ml / 250);
    return { ml, liters, glasses };
  }, [weight, activeActivity]);

  const weightProgress = ((weight - 35) / 85) * 100;
  const filledGlasses = Math.min(12, hydrationResult.glasses);

  return (
    <div id="panduan-hidrasi" className="section-block section-border hydration-section">
      <div className="container">
        <div className="section-header">
          <span className="section-pill pill-soft-blue">Alat Bantu Edukasi Interaktif</span>
          <SplitWords
            as="h2"
            className="section-title"
            reveal="scroll"
            text="Panduan Warna Urine & Target Hidrasi"
          />
          <p className="section-lead">
            Kenali sinyal awal kondisi ginjal dari warna urine harian Anda dan hitung estimasi kebutuhan air minum sesuai berat badan serta aktivitas.
          </p>
        </div>

        <div className="hydration-grid">
          {/* CARD 1: PANDUAN WARNA URINE */}
          <motion.div
            className="hydration-card"
            initial={{ opacity: 0, y: 26, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={CARD_VIEWPORT}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            whileHover={CARD_HOVER}
          >
            <div className="hydration-card-head">
              <span className="hydration-badge">Cek Visual Harian</span>
              <SplitWords
                as="h3"
                className="hydration-card-title"
                reveal="scroll"
                text="Cek Arti Warna Urine Anda"
              />
              <p className="hydration-card-desc">
                Pilih warna yang paling mendekati kondisi urine Anda hari ini:
              </p>
            </div>

            <div className="urine-swatch-grid" role="radiogroup" aria-label="Pilih warna urine">
              {URINE_COLORS.map((item) => {
                const isSelected = item.id === selectedColorId;
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    className={`urine-swatch-btn ${isSelected ? `is-selected tone-${item.tone}` : ''}`}
                    onClick={() => setSelectedColorId(item.id)}
                    whileHover={{ y: -2, scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    transition={INTERACTIVE_SPRING}
                  >
                    <span
                      className={`urine-swatch-drop ${item.foamy ? 'is-foamy' : ''}`}
                      style={{
                        backgroundColor: item.color,
                        borderColor: item.border
                      }}
                      aria-hidden="true"
                    />
                    <span className="urine-swatch-label">{item.label}</span>
                  </motion.button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeColor.id}
                className={`urine-detail-box tone-${activeColor.tone}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="urine-detail-top">
                  <div className="urine-detail-title-row">
                    <span
                      className={`urine-detail-dot ${activeColor.foamy ? 'is-foamy' : ''}`}
                      style={{
                        backgroundColor: activeColor.color,
                        borderColor: activeColor.border
                      }}
                      aria-hidden="true"
                    />
                    <strong>{activeColor.label}</strong>
                  </div>
                  <span className={`urine-status-pill tone-${activeColor.tone}`}>
                    {activeColor.status}
                  </span>
                </div>

                <p className="urine-detail-meaning">{activeColor.meaning}</p>
                <p className="urine-detail-tip">
                  <strong>Saran:</strong> {activeColor.tip}
                </p>

                {activeColor.needsCheck && onStartCheck && (
                  <motion.button
                    type="button"
                    className="urine-cta-btn"
                    onClick={onStartCheck}
                    whileHover={{ x: 2 }}
                    whileTap={{ scale: 0.98 }}
                    transition={INTERACTIVE_SPRING}
                  >
                    <span>Lanjut Cek Risiko Lengkap</span>
                    <ArrowIcon className="ref-arrow-icon" />
                  </motion.button>
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>

          {/* CARD 2: KALKULATOR TARGET HIDRASI */}
          <motion.div
            className="hydration-card"
            initial={{ opacity: 0, y: 26, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={CARD_VIEWPORT}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            whileHover={CARD_HOVER}
          >
            <div className="hydration-card-head">
              <span className="hydration-badge badge-yellow-soft">Estimasi Personal</span>
              <SplitWords
                as="h3"
                className="hydration-card-title"
                reveal="scroll"
                text="Kalkulator Target Air Harian"
              />
              <p className="hydration-card-desc">
                Geser berat badan dan pilih intensitas aktivitas Anda sehari-hari:
              </p>
            </div>

            <div className="hydration-weight-block">
              <div className="hydration-weight-top">
                <label htmlFor="hydration-weight-slider" className="hydration-weight-label">
                  Berat Badan
                </label>
                <strong className="hydration-weight-value">{weight} kg</strong>
              </div>

              <input
                id="hydration-weight-slider"
                type="range"
                className="hydration-slider"
                min="35"
                max="120"
                step="1"
                value={weight}
                style={{ '--hydration-progress': `${weightProgress}%` }}
                onChange={(e) => setWeight(Number(e.target.value))}
              />

              <div className="hydration-scale">
                <span>35 kg</span>
                <span>60 kg</span>
                <span>90 kg</span>
                <span>120 kg</span>
              </div>
            </div>

            <div className="activity-block">
              <p className="hydration-weight-label">Tingkat Aktivitas</p>
              <div className="activity-grid" role="radiogroup" aria-label="Tingkat aktivitas harian">
                {ACTIVITY_LEVELS.map((lvl) => {
                  const isActive = lvl.id === activityId;
                  return (
                    <motion.button
                      key={lvl.id}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      className={`activity-btn ${isActive ? 'active' : ''}`}
                      onClick={() => setActivityId(lvl.id)}
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      transition={INTERACTIVE_SPRING}
                    >
                      <span className="activity-btn-title">{lvl.label}</span>
                      <span className="activity-btn-meta">{lvl.mlPerKg} ml/kg</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="hydration-result-box">
              <div className="hydration-result-top">
                <div>
                  <span className="hydration-result-overline">Estimasi Kebutuhan Cairan</span>
                  <strong className="hydration-result-liters">
                    <AnimatedNumber value={hydrationResult.liters} decimals={2} suffix=" L / hari" />
                  </strong>
                </div>
                <span className="hydration-glasses-pill">
                  &plusmn; {hydrationResult.glasses} gelas (250 ml)
                </span>
              </div>

              <div className="hydration-glasses-row" aria-label={`Visualisasi ${filledGlasses} gelas air`}>
                {Array.from({ length: 12 }).map((_, idx) => {
                  const isFilled = idx < filledGlasses;
                  return (
                    <motion.span
                      key={idx}
                      className={`hydration-glass-icon ${isFilled ? 'is-filled' : ''}`}
                      initial={false}
                      animate={{
                        scale: isFilled ? 1 : 0.9,
                        opacity: isFilled ? 1 : 0.35
                      }}
                      transition={{ duration: 0.2, delay: idx * 0.015 }}
                      aria-hidden="true"
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                        <path
                          d="M5 4h14l-1.6 14.5a2 2 0 0 1-2 1.75H8.6a2 2 0 0 1-2-1.75L5 4Z"
                          fill={isFilled ? 'currentColor' : 'none'}
                          fillOpacity={isFilled ? '0.22' : '0'}
                        />
                        <path d="M6.2 10.5h11.6" strokeLinecap="round" />
                      </svg>
                    </motion.span>
                  );
                })}
              </div>
            </div>

            <p className="hydration-clinical-note">
              <strong>Catatan Medis:</strong> Perhitungan ini ditujukan untuk individu dengan fungsi ginjal normal.
              Pasien penyakit ginjal kronis (PGK) lanjut atau bengkak cairan harus mengikuti batas cairan dari dokter (KDIGO 2024).
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
