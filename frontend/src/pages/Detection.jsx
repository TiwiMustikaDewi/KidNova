import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'motion/react';
import ArrowIcon from '../components/ArrowIcon';
import SplitWords from '../components/SplitWords';
import {
  BODY_OPTIONS,
  evaluateMamdani,
  HISTORY_OPTIONS,
  PAIN_OPTIONS,
  URINE_OPTIONS
} from '../utils/fuzzyMamdani';
import './Detection.css';

gsap.registerPlugin(ScrollTrigger);

const CARD_ENTRANCE = {
  initial: { opacity: 0, y: 28, scale: 0.985 },
  whileInView: { opacity: 1, y: 0, scale: 1 },
  viewport: { once: true, amount: 0.12 },
  transition: { duration: 0.52, ease: [0.22, 1, 0.36, 1] }
};

const CARD_HOVER = {
  y: -5,
  transition: { type: 'spring', stiffness: 320, damping: 24 }
};

const SIDEBAR_CARD_HOVER = {
  y: -4,
  transition: { type: 'spring', stiffness: 300, damping: 24 }
};

const INTERACTIVE_SPRING = {
  type: 'spring',
  stiffness: 420,
  damping: 26
};

export default function Detection({ onBackHome }) {
  const containerRef = useRef(null);
  const [bpValue, setBpValue] = useState(120);
  const [bpUnknown, setBpUnknown] = useState(false);
  const [painScore, setPainScore] = useState(0);
  const [selectedUrine, setSelectedUrine] = useState([]);
  const [selectedBody, setSelectedBody] = useState([]);
  const [selectedHistory, setSelectedHistory] = useState([]);
  const [justReset, setJustReset] = useState(false);
  const resetTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  useLayoutEffect(() => {
    const root = containerRef.current;
    if (!root) return undefined;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const heroTitles = root.querySelectorAll('[data-split-reveal="hero"]');
      heroTitles.forEach((el) => {
        const words = el.querySelectorAll('.split-word-inner');
        if (!words.length) return;
        gsap.fromTo(
          words,
          { yPercent: 115, opacity: 0, rotateZ: 2 },
          {
            yPercent: 0,
            opacity: 1,
            rotateZ: 0,
            duration: 0.72,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 96%',
              once: true
            }
          }
        );
      });

      const scrollTitles = root.querySelectorAll('[data-split-reveal="scroll"]');
      scrollTitles.forEach((el) => {
        const words = el.querySelectorAll('.split-word-inner');
        if (!words.length) return;
        gsap.fromTo(
          words,
          { yPercent: 115, opacity: 0, rotateZ: 1.5 },
          {
            yPercent: 0,
            opacity: 1,
            rotateZ: 0,
            duration: 0.62,
            stagger: 0.055,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              toggleActions: 'play none none reverse'
            }
          }
        );
      });
    }, root);

    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(rafId);
      mm.revert();
    };
  }, []);

  const handleToggleUnknownBp = (event) => {
    const checked = event.target.checked;
    setBpUnknown(checked);
    if (checked) {
      setBpValue(120);
    }
  };

  const toggleMultiOption = (id, selectedList, setSelectedList) => {
    if (selectedList.includes(id)) {
      setSelectedList(selectedList.filter((item) => item !== id));
    } else {
      setSelectedList([...selectedList, id]);
    }
  };

  const handleReset = () => {
    setBpValue(120);
    setBpUnknown(false);
    setPainScore(0);
    setSelectedUrine([]);
    setSelectedBody([]);
    setSelectedHistory([]);
    setJustReset(true);
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = setTimeout(() => {
      setJustReset(false);
    }, 1400);
  };

  const bpStatus = useMemo(() => {
    if (bpValue < 130) {
      return { text: 'Normal', tone: 'low' };
    }
    if (bpValue < 155) {
      return { text: 'Tinggi', tone: 'medium' };
    }
    return { text: 'Sangat Tinggi', tone: 'high' };
  }, [bpValue]);

  const progressMetrics = useMemo(() => {
    const bpActive = bpValue !== 120 || bpUnknown;
    const activeCategories =
      1 +
      (painScore > 0 ? 1 : 0) +
      (selectedUrine.length > 0 ? 1 : 0) +
      (selectedBody.length > 0 ? 1 : 0) +
      (selectedHistory.length > 0 ? 1 : 0);

    const totalSelectedItems =
      (bpActive ? 1 : 0) +
      (painScore > 0 ? 1 : 0) +
      selectedUrine.length +
      selectedBody.length +
      selectedHistory.length;

    return {
      activeCategories,
      totalSelectedItems,
      percent: Math.round((activeCategories / 5) * 100)
    };
  }, [bpValue, bpUnknown, painScore, selectedUrine, selectedBody, selectedHistory]);

  const hasSelections = progressMetrics.totalSelectedItems > 0;

  const assessment = useMemo(() => {
    const sumWeights = (options, selectedIds) =>
      Math.min(
        10,
        options
          .filter((opt) => selectedIds.includes(opt.id))
          .reduce((acc, opt) => acc + opt.weight, 0)
      );

    const gb = sumWeights(URINE_OPTIONS, selectedUrine);
    const gs = sumWeights(BODY_OPTIONS, selectedBody);
    const fr = sumWeights(HISTORY_OPTIONS, selectedHistory);

    const selectedLabels = [];
    if (bpValue >= 140) {
      selectedLabels.push(`tekanan darah ${bpValue} mmHg`);
    }

    const activePain = PAIN_OPTIONS.find((item) => item.score === painScore);
    if (painScore >= 5 && activePain) {
      selectedLabels.push(activePain.label);
    }

    URINE_OPTIONS.forEach((opt) => {
      if (selectedUrine.includes(opt.id)) selectedLabels.push(opt.label);
    });
    BODY_OPTIONS.forEach((opt) => {
      if (selectedBody.includes(opt.id)) selectedLabels.push(opt.label);
    });
    HISTORY_OPTIONS.forEach((opt) => {
      if (selectedHistory.includes(opt.id)) selectedLabels.push(opt.label);
    });

    const result = evaluateMamdani({
      td: bpValue,
      np: painScore,
      gb,
      gs,
      fr
    });

    let driversText =
      'Faktor utama: Tekanan darah berada di kisaran normal dan tidak ada keluhan menonjol.';
    if (selectedLabels.length > 0) {
      const preview = selectedLabels.slice(0, 3).join(', ');
      const suffix = selectedLabels.length > 3 ? ', dan keluhan lainnya' : '';
      driversText = `Faktor yang memengaruhi: ${preview}${suffix}.`;
    }

    return {
      ...result,
      driversText,
      clampedMarker: Math.max(3, Math.min(97, result.score))
    };
  }, [bpValue, painScore, selectedUrine, selectedBody, selectedHistory]);

  const bpProgress = ((bpValue - 90) / 110) * 100;

  return (
    <section className="detection-view" ref={containerRef}>
      <div className="container detection-container">
        <div className="detection-header">
          <div className="detection-header-copy">
            <div className="detection-topbar">
              {onBackHome && (
                <motion.button
                  type="button"
                  className="btn-back-home"
                  onClick={onBackHome}
                  whileHover={{ x: -3 }}
                  whileTap={{ scale: 0.97 }}
                  transition={INTERACTIVE_SPRING}
                >
                  <ArrowIcon direction="left" className="back-arrow-icon" />
                  <span>Kembali ke Beranda</span>
                </motion.button>
              )}
              <span className="pill-tag pill-yellow">Cek Dini Kesehatan Ginjal</span>
            </div>

            <SplitWords
              as="h1"
              className="detection-title"
              reveal="hero"
              text="Ceritakan Keluhan Ginjal Anda"
            />

            <motion.p
              className="detection-lead"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            >
              Pilih kondisi yang paling sesuai dengan keadaan Anda akhir-akhir ini.
              Panel hasil di sisi kanan akan langsung diperbarui secara otomatis.
            </motion.p>
          </div>

          <motion.div
            className="detection-progress-strip"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="progress-meta-row">
              <span className="progress-label">
                Parameter Aktif: <strong>{progressMetrics.activeCategories}/5 bagian</strong>
              </span>
              <span className="progress-count-pill">
                {progressMetrics.totalSelectedItems} pilihan tercatat
              </span>
            </div>
            <div className="progress-track" aria-hidden="true">
              <motion.div
                className="progress-fill"
                initial={{ width: '20%' }}
                animate={{ width: `${progressMetrics.percent}%` }}
                transition={{ type: 'spring', stiffness: 190, damping: 24 }}
              />
            </div>
          </motion.div>
        </div>

        <div className="detection-split">
          <div className="questions-col">
            <motion.div
              className="question-card"
              {...CARD_ENTRANCE}
              whileHover={CARD_HOVER}
            >
              <div className="question-top">
                <div className="question-heading-group">
                  <span className="question-step-badge" aria-hidden="true">01</span>
                  <SplitWords
                    as="label"
                    htmlFor="slider-bp"
                    className="question-title"
                    reveal="scroll"
                    text="Tekanan Darah Sistolik (Angka Atas)"
                  />
                </div>
                <span className={`bp-badge tone-${bpStatus.tone}`}>
                  {bpStatus.text}
                </span>
              </div>

              <div className="bp-readout">
                <span className="bp-number">{bpValue} mmHg</span>
                <span className="bp-hint">Geser sesuai hasil cek terakhir</span>
              </div>

              <input
                type="range"
                id="slider-bp"
                className="bp-slider"
                min="90"
                max="200"
                step="1"
                value={bpValue}
                disabled={bpUnknown}
                style={{ '--bp-progress': `${bpProgress}%` }}
                onChange={(e) => setBpValue(Number(e.target.value))}
              />

              <div className="bp-scale">
                <span>90 mmHg</span>
                <span>120 (Normal)</span>
                <span>140 (Tinggi)</span>
                <span>200 mmHg</span>
              </div>

              <label className="bp-checkbox-row">
                <input
                  type="checkbox"
                  checked={bpUnknown}
                  onChange={handleToggleUnknownBp}
                />
                <span>
                  Saya tidak tahu pasti tekanan darah saya (gunakan perkiraan normal 120 mmHg)
                </span>
              </label>
            </motion.div>

            <motion.div
              className="question-card"
              {...CARD_ENTRANCE}
              whileHover={CARD_HOVER}
            >
              <div className="question-heading-group question-heading-spaced">
                <span className="question-step-badge" aria-hidden="true">02</span>
                <SplitWords
                  as="p"
                  className="question-title"
                  reveal="scroll"
                  text="Nyeri di Pinggang atau Punggung Bawah"
                />
              </div>
              <p className="question-desc">
                Pilih tingkat rasa nyeri yang paling mendekati kondisi Anda.
              </p>

              <div className="pain-grid">
                {PAIN_OPTIONS.map((option) => {
                  const isActive = painScore === option.score;
                  return (
                    <motion.button
                      key={option.score}
                      type="button"
                      className={`pain-card ${isActive ? `active tone-${option.tone}` : ''}`}
                      onClick={() => setPainScore(option.score)}
                      whileHover={{ y: -3, scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      transition={INTERACTIVE_SPRING}
                    >
                      <span className={`pain-dot tone-${option.tone}`} aria-hidden="true" />
                      <span>{option.title}</span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>

            <motion.div
              className="question-card"
              {...CARD_ENTRANCE}
              whileHover={CARD_HOVER}
            >
              <div className="question-heading-group question-heading-spaced">
                <span className="question-step-badge" aria-hidden="true">03</span>
                <SplitWords
                  as="p"
                  className="question-title"
                  reveal="scroll"
                  text="Keluhan Saat Buang Air Kecil"
                />
              </div>
              <p className="question-desc">
                Pilih semua yang Anda alami, atau lewati jika tidak ada.
              </p>

              <div className="pills-wrap">
                {URINE_OPTIONS.map((option) => {
                  const isActive = selectedUrine.includes(option.id);
                  return (
                    <motion.button
                      key={option.id}
                      type="button"
                      className={`option-pill ${isActive ? 'active' : ''}`}
                      onClick={() =>
                        toggleMultiOption(option.id, selectedUrine, setSelectedUrine)
                      }
                      whileHover={{ y: -2, scale: 1.03 }}
                      whileTap={{ scale: 0.95 }}
                      transition={INTERACTIVE_SPRING}
                    >
                      {isActive && (
                        <span className="pill-check" aria-hidden="true">✓</span>
                      )}
                      <span>{option.text}</span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>

            <motion.div
              className="question-card"
              {...CARD_ENTRANCE}
              whileHover={CARD_HOVER}
            >
              <div className="question-heading-group question-heading-spaced">
                <span className="question-step-badge" aria-hidden="true">04</span>
                <SplitWords
                  as="p"
                  className="question-title"
                  reveal="scroll"
                  text="Kondisi Tubuh Lainnya"
                />
              </div>
              <p className="question-desc">
                Pilih semua keluhan tubuh yang menyertai akhir-akhir ini.
              </p>

              <div className="pills-wrap">
                {BODY_OPTIONS.map((option) => {
                  const isActive = selectedBody.includes(option.id);
                  return (
                    <motion.button
                      key={option.id}
                      type="button"
                      className={`option-pill ${isActive ? 'active' : ''}`}
                      onClick={() =>
                        toggleMultiOption(option.id, selectedBody, setSelectedBody)
                      }
                      whileHover={{ y: -2, scale: 1.03 }}
                      whileTap={{ scale: 0.95 }}
                      transition={INTERACTIVE_SPRING}
                    >
                      {isActive && (
                        <span className="pill-check" aria-hidden="true">✓</span>
                      )}
                      <span>{option.text}</span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>

            <motion.div
              className="question-card"
              {...CARD_ENTRANCE}
              whileHover={CARD_HOVER}
            >
              <div className="question-heading-group question-heading-spaced">
                <span className="question-step-badge" aria-hidden="true">05</span>
                <SplitWords
                  as="p"
                  className="question-title"
                  reveal="scroll"
                  text="Riwayat Kesehatan"
                />
              </div>
              <p className="question-desc">
                Membantu menilai faktor kerentanan ginjal Anda.
              </p>

              <div className="pills-wrap">
                {HISTORY_OPTIONS.map((option) => {
                  const isActive = selectedHistory.includes(option.id);
                  return (
                    <motion.button
                      key={option.id}
                      type="button"
                      className={`option-pill ${isActive ? 'active' : ''}`}
                      onClick={() =>
                        toggleMultiOption(option.id, selectedHistory, setSelectedHistory)
                      }
                      whileHover={{ y: -2, scale: 1.03 }}
                      whileTap={{ scale: 0.95 }}
                      transition={INTERACTIVE_SPRING}
                    >
                      {isActive && (
                        <span className="pill-check" aria-hidden="true">✓</span>
                      )}
                      <span>{option.text}</span>
                    </motion.button>
                  );
                })}
              </div>
            </motion.div>

            <motion.div
              className={`reset-card ${hasSelections ? 'has-changes' : ''} ${justReset ? 'is-reset' : ''}`}
              {...CARD_ENTRANCE}
              whileHover={CARD_HOVER}
            >
              <div className="reset-card-info">
                <span className="reset-icon-badge" aria-hidden="true">
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                    <path d="M3 3v5h5" />
                  </svg>
                </span>
                <div className="reset-card-copy">
                  <p className="reset-card-title">Atur Ulang Pilihan</p>
                  <p className="reset-card-desc">
                    {justReset
                      ? 'Semua pilihan telah dikembalikan ke kondisi awal.'
                      : hasSelections
                        ? `${progressMetrics.totalSelectedItems} pilihan sedang aktif dihitung di panel hasil.`
                        : 'Semua parameter masih pada kondisi awal (default).'}
                  </p>
                </div>
              </div>

              <div className="reset-card-actions">
                <motion.button
                  type="button"
                  className={`btn-reset ${hasSelections ? 'has-changes' : ''} ${justReset ? 'is-reset' : ''}`}
                  onClick={handleReset}
                  disabled={!hasSelections && !justReset}
                  whileHover={hasSelections ? { y: -2, scale: 1.02 } : undefined}
                  whileTap={hasSelections ? { scale: 0.96 } : undefined}
                  transition={INTERACTIVE_SPRING}
                >
                  {justReset ? (
                    <svg
                      className="reset-btn-icon"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    <svg
                      className="reset-btn-icon"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                      <path d="M3 3v5h5" />
                    </svg>
                  )}
                  <span>{justReset ? 'Pilihan Direset' : 'Reset Pilihan'}</span>
                </motion.button>
              </div>
            </motion.div>
          </div>

          <aside className="result-col">
            <motion.div
              className={`result-panel theme-${assessment.level}`}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              whileHover={SIDEBAR_CARD_HOVER}
            >
              <div className="result-top">
                <div>
                  <p className="result-overline">Skor Indikasi Risiko</p>
                  <motion.span
                    key={assessment.score}
                    className="result-score"
                    initial={{ scale: 0.92, opacity: 0.7 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 22 }}
                  >
                    {assessment.score}%
                  </motion.span>
                </div>
                <span className={`result-badge tone-${assessment.level}`}>
                  {assessment.badgeText}
                </span>
              </div>

              <div className="result-meter-block">
                <div className="result-meter-track-wrap">
                  <div className="result-meter-track" />
                  <motion.div
                    className="result-meter-marker"
                    animate={{ left: `calc(${assessment.clampedMarker}% - 8px)` }}
                    transition={{ type: 'spring', stiffness: 180, damping: 22 }}
                  />
                </div>
                <div className="result-meter-labels">
                  <span className="meter-low">Rendah</span>
                  <span className="meter-medium">Sedang</span>
                  <span className="meter-high">Tinggi</span>
                </div>
              </div>

              <div className="result-summary-block">
                <div className="result-summary-head">
                  <p className="result-section-label">Ringkasan Kondisi</p>
                  <span className={`indication-pill tone-${assessment.level}`}>
                    {assessment.dominantIndication}
                  </span>
                </div>
                <p className="result-summary-text">{assessment.summary}</p>
                <p className="result-drivers-text">{assessment.driversText}</p>
              </div>

              <AnimatePresence initial={false}>
                {assessment.level === 'high' && (
                  <motion.div
                    key="high-risk-alert"
                    className="high-risk-alert"
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <p className="high-risk-title">Peringatan Risiko Tinggi</p>
                    <p className="high-risk-text">
                      Segera jadwalkan pemeriksaan ke dokter. Jika disertai demam tinggi,
                      nyeri pinggang hebat, atau urin berdarah, kunjungi layanan gawat darurat.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="result-steps-block">
                <p className={`result-steps-title tone-text-${assessment.level}`}>
                  Saran Langkah Lanjut
                </p>
                <ul className="result-steps-list">
                  {assessment.steps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ul>
              </div>
            </motion.div>

            <motion.div
              className="medical-note-card"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              whileHover={SIDEBAR_CARD_HOVER}
            >
              <SplitWords
                as="p"
                className="medical-note-title"
                reveal="scroll"
                text="Catatan Medis"
              />
              <p className="medical-note-text">
                Hasil ini merupakan skrining awal, bukan diagnosis dokter. Untuk
                kepastian kesehatan ginjal Anda, lakukan pemeriksaan langsung bersama dokter.
              </p>
            </motion.div>

            <motion.div
              className="references-card"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
              whileHover={SIDEBAR_CARD_HOVER}
            >
              <SplitWords
                as="p"
                className="references-title"
                reveal="scroll"
                text="Referensi Medis Resmi"
              />
              <div className="references-list">
                <motion.a
                  href="https://kdigo.org/guidelines/ckd-evaluation-and-management/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="reference-link"
                  whileHover={{ x: 4 }}
                  transition={INTERACTIVE_SPRING}
                >
                  <span>KDIGO 2024 CKD Guideline</span>
                  <span className="reference-open">
                    <span>Buka</span>
                    <ArrowIcon className="ref-arrow-icon" />
                  </span>
                </motion.a>
                <motion.a
                  href="https://uroweb.org/guidelines/urological-infections"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="reference-link"
                  whileHover={{ x: 4 }}
                  transition={INTERACTIVE_SPRING}
                >
                  <span>EAU Guidelines on Urological Infections 2024</span>
                  <span className="reference-open">
                    <span>Buka</span>
                    <ArrowIcon className="ref-arrow-icon" />
                  </span>
                </motion.a>
                <motion.a
                  href="https://uroweb.org/guidelines/urolithiasis"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="reference-link"
                  whileHover={{ x: 4 }}
                  transition={INTERACTIVE_SPRING}
                >
                  <span>EAU Guidelines on Urolithiasis 2025</span>
                  <span className="reference-open">
                    <span>Buka</span>
                    <ArrowIcon className="ref-arrow-icon" />
                  </span>
                </motion.a>
              </div>
            </motion.div>
          </aside>
        </div>
      </div>
    </section>
  );
}
