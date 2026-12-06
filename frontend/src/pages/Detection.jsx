import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'motion/react';
import AnimatedNumber from '../components/AnimatedNumber';
import ArrowIcon from '../components/ArrowIcon';
import PrintScreeningReport from '../components/PrintScreeningReport';
import SplitWords from '../components/SplitWords';
import {
  assessKidneyRisk,
  BODY_OPTIONS,
  evaluateMamdaniLocal,
  HISTORY_OPTIONS,
  PAIN_OPTIONS,
  RED_FLAG_OPTIONS,
  systolicToFuzzyScore,
  UAS_TEST_CASES,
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

function getToneFromRisk(kategoriRisiko) {
  if (kategoriRisiko === 'Tinggi') return 'high';
  if (kategoriRisiko === 'Sedang') return 'medium';
  return 'low';
}

function getActionBadgeTone(kategoriTindakan) {
  if (kategoriTindakan === 'Penanganan' || kategoriTindakan === 'Penanganan Medis') return 'high';
  if (kategoriTindakan === 'Pengendalian') return 'medium';
  return 'low';
}

export default function Detection({
  draft,
  onDraftChange,
  assessment: propAssessment,
  onAssessmentChange,
  onOpenFuzzyDetail,
  onBackHome
}) {
  const containerRef = useRef(null);
  const resultsAnchorRef = useRef(null);
  const abortRef = useRef(null);
  const resetTimerRef = useRef(null);

  const [localDraft, setLocalDraft] = useState({
    bpValue: 120,
    bpUnknown: false,
    painScore: 0,
    selectedUrine: [],
    selectedBody: [],
    selectedHistory: [],
    selectedRedFlags: [],
    hasSubmitted: false,
    activeTestCaseId: null,
    crispOverride: null
  });
  const currentDraft = draft || localDraft;
  const updateDraft = useCallback(
    (updater) => {
      if (onDraftChange) {
        onDraftChange(updater);
      } else {
        setLocalDraft(updater);
      }
    },
    [onDraftChange]
  );

  const {
    bpValue,
    bpUnknown,
    painScore,
    selectedUrine,
    selectedBody,
    selectedHistory,
    selectedRedFlags,
    hasSubmitted,
    activeTestCaseId = null,
    crispOverride = null
  } = currentDraft;

  const setBpValue = (val) =>
    updateDraft((prev) => ({ ...prev, bpValue: val, activeTestCaseId: null, crispOverride: null }));
  const setBpUnknown = (val) =>
    updateDraft((prev) => ({ ...prev, bpUnknown: val, activeTestCaseId: null, crispOverride: null }));
  const setPainScore = (val) =>
    updateDraft((prev) => ({ ...prev, painScore: val, activeTestCaseId: null, crispOverride: null }));
  const setSelectedUrine = (val) =>
    updateDraft((prev) => ({ ...prev, selectedUrine: val, activeTestCaseId: null, crispOverride: null }));
  const setSelectedBody = (val) =>
    updateDraft((prev) => ({ ...prev, selectedBody: val, activeTestCaseId: null, crispOverride: null }));
  const setSelectedHistory = (val) =>
    updateDraft((prev) => ({ ...prev, selectedHistory: val, activeTestCaseId: null, crispOverride: null }));
  const setSelectedRedFlags = (val) =>
    updateDraft((prev) => ({ ...prev, selectedRedFlags: val, activeTestCaseId: null, crispOverride: null }));
  const setHasSubmitted = (val) => updateDraft((prev) => ({ ...prev, hasSubmitted: val }));

  const [justReset, setJustReset] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isTestBoardOpen, setIsTestBoardOpen] = useState(() => Boolean(activeTestCaseId));
  const [testCaseFilter, setTestCaseFilter] = useState('all');

  const fuzzyPayload = useMemo(() => {
    if (crispOverride) {
      return crispOverride;
    }

    const sumWeights = (options, selectedIds) =>
      Math.min(
        10,
        Math.round(
          options
            .filter((opt) => selectedIds.includes(opt.id))
            .reduce((acc, opt) => acc + opt.weight, 0) * 100
        ) / 100
      );

    return {
      tekanan_darah: systolicToFuzzyScore(bpValue, bpUnknown),
      nyeri_pinggang: painScore,
      keluhan_bak: sumWeights(URINE_OPTIONS, selectedUrine),
      kondisi_tubuh: sumWeights(BODY_OPTIONS, selectedBody),
      riwayat_kesehatan: sumWeights(HISTORY_OPTIONS, selectedHistory),
      ada_gejala_bahaya: selectedRedFlags.length > 0
    };
  }, [crispOverride, bpValue, bpUnknown, painScore, selectedUrine, selectedBody, selectedHistory, selectedRedFlags]);

  const [localAssessment, setLocalAssessment] = useState(() => evaluateMamdaniLocal(fuzzyPayload));
  const assessment = propAssessment || localAssessment;
  const setAssessment = useCallback(
    (nextVal) => {
      if (onAssessmentChange) {
        onAssessmentChange(nextVal);
      } else {
        setLocalAssessment(nextVal);
      }
    },
    [onAssessmentChange]
  );

  const runApiEvaluation = useCallback(
    async (payload) => {
      if (abortRef.current) {
        abortRef.current.abort();
      }
      const controller = new AbortController();
      abortRef.current = controller;

      setIsLoading(true);
      try {
        const result = await assessKidneyRisk(payload, '/api/skrining', controller.signal);
        setAssessment(result);
      } catch (err) {
        if (err && err.name !== 'AbortError') {
          setAssessment(evaluateMamdaniLocal(payload));
        }
      } finally {
        if (abortRef.current === controller) {
          setIsLoading(false);
        }
      }
    },
    [setAssessment]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      runApiEvaluation(fuzzyPayload);
    }, 260);

    return () => {
      clearTimeout(timer);
    };
  }, [fuzzyPayload, runApiEvaluation]);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
      if (abortRef.current) {
        abortRef.current.abort();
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

      const questionCards = root.querySelectorAll('[data-gsap-question]');
      questionCards.forEach((card) => {
        gsap.fromTo(
          card,
          { y: 34, opacity: 0, scale: 0.975 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.62,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: card,
              start: 'top 90%',
              toggleActions: 'play none none reverse'
            }
          }
        );
      });

      const staggerGrids = root.querySelectorAll('[data-gsap-stagger-grid]');
      staggerGrids.forEach((grid) => {
        const items = grid.querySelectorAll('[data-gsap-card]');
        if (!items.length) return;
        gsap.fromTo(
          items,
          { y: 26, opacity: 0, scale: 0.98 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.58,
            stagger: 0.09,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: grid,
              start: 'top 88%',
              once: true
            }
          }
        );
      });

      const soloSections = root.querySelectorAll('[data-gsap-reveal]');
      soloSections.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 24, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.62,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true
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
    updateDraft({
      bpValue: 120,
      bpUnknown: false,
      painScore: 0,
      selectedUrine: [],
      selectedBody: [],
      selectedHistory: [],
      selectedRedFlags: [],
      hasSubmitted: false,
      activeTestCaseId: null,
      crispOverride: null
    });
    setJustReset(true);
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
    }
    resetTimerRef.current = setTimeout(() => {
      setJustReset(false);
    }, 1400);
  };

  const handleApplyTestCase = (testCase) => {
    updateDraft({
      ...testCase.ui,
      hasSubmitted: true,
      activeTestCaseId: testCase.id,
      crispOverride: { ...testCase.input }
    });
  };

  const handleClearTestCase = () => {
    updateDraft((prev) => ({
      ...prev,
      activeTestCaseId: null,
      crispOverride: null
    }));
  };

  const activeTestCase = useMemo(
    () => UAS_TEST_CASES.find((item) => item.id === activeTestCaseId) || null,
    [activeTestCaseId]
  );

  const filteredTestCases = useMemo(() => {
    if (testCaseFilter === 'manual') {
      return UAS_TEST_CASES.filter((item) => item.manual_case);
    }
    if (testCaseFilter === 'low') {
      return UAS_TEST_CASES.filter((item) => item.expected_kategori === 'Rendah');
    }
    if (testCaseFilter === 'medium') {
      return UAS_TEST_CASES.filter((item) => item.expected_kategori === 'Sedang');
    }
    if (testCaseFilter === 'high') {
      return UAS_TEST_CASES.filter((item) => item.expected_kategori === 'Tinggi');
    }
    return UAS_TEST_CASES;
  }, [testCaseFilter]);

  const handleExplicitSubmit = async (e) => {
    e.preventDefault();
    setHasSubmitted(true);
    await runApiEvaluation(fuzzyPayload);
    if (resultsAnchorRef.current) {
      resultsAnchorRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const bpStatus = useMemo(() => {
    if (bpValue < 130) {
      return { text: 'Normal', tone: 'low' };
    }
    if (bpValue < 140) {
      return { text: 'Waspada', tone: 'medium' };
    }
    if (bpValue < 160) {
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
      selectedHistory.length +
      selectedRedFlags.length;

    return {
      activeCategories,
      totalSelectedItems,
      percent: Math.round((activeCategories / 5) * 100)
    };
  }, [bpValue, bpUnknown, painScore, selectedUrine, selectedBody, selectedHistory, selectedRedFlags]);

  const hasSelections = progressMetrics.totalSelectedItems > 0;
  const hasCompletedQuestionnaire = hasSelections || hasSubmitted;
  const bpProgress = ((bpValue - 90) / 110) * 100;

  useEffect(() => {
    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 360);
    return () => clearTimeout(timer);
  }, [hasCompletedQuestionnaire]);

  const handleExportPdf = () => {
    const previousTitle = document.title;
    const today = new Date().toISOString().slice(0, 10);
    document.title = `Ringkasan-Skrining-KidNova-${today}`;

    let restored = false;
    const restoreTitle = () => {
      if (!restored) {
        restored = true;
        document.title = previousTitle;
        window.removeEventListener('afterprint', restoreTitle);
      }
    };

    window.addEventListener('afterprint', restoreTitle);
    window.print();
    setTimeout(restoreTitle, 1500);
  };

  const riskTone = getToneFromRisk(assessment.kategori_risiko);
  const skorPersentase = assessment.skor_persentase ?? assessment.skor_risiko ?? 0;
  const clampedMarker = Math.max(3, Math.min(97, skorPersentase));
  const activeTestCaseRelError = activeTestCase
    ? (Math.abs(skorPersentase - activeTestCase.manual_centroid) / Math.max(activeTestCase.manual_centroid, 1e-6)) * 100
    : null;
  const dominantDetails = assessment.faktor_dominan_detail || [];
  const tipsRekomendasi = assessment.tips_rekomendasi || [];
  const artikelTerkait = useMemo(() => {
    if (Array.isArray(assessment.artikel_terkait) && assessment.artikel_terkait.length > 0) {
      return assessment.artikel_terkait;
    }
    return tipsRekomendasi.map((tip) => ({
      judul: tip.judul_tips,
      ringkasan_tips: tip.deskripsi_praktis,
      kategori_artikel: tip.kategori_tindakan === 'Penanganan Medis' ? 'Penanganan' : tip.kategori_tindakan,
      sumber_media: tip.nama_sumber,
      is_realtime: false,
      url_artikel: tip.url_sumber
    }));
  }, [assessment.artikel_terkait, tipsRekomendasi]);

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
              text="Ceritakan Kondisi & Keluhan Anda"
            />

            <motion.p
              className="detection-lead"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            >
              Jawab pertanyaan sederhana berikut sesuai kondisi Anda akhir-akhir ini.
              Sistem akan langsung menghitung tingkat risiko sekaligus menyiapkan tips
              pencegahan dan rujukan artikel medis terpercaya.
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
                Bagian Terisi: <strong>{progressMetrics.activeCategories}/5 faktor</strong>
              </span>
              <span className="progress-count-pill">
                {progressMetrics.totalSelectedItems} kondisi dipilih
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

        {/* PAPAN VALIDASI 10 KASUS UJI UAS (COLLAPSIBLE) */}
        <section className="uas-testboard-section" aria-label="Papan Validasi 10 Kasus Uji UAS">
          <div className={`uas-testboard-shell ${activeTestCase ? 'has-active-case' : ''}`}>
            <div className="uas-testboard-bar">
              <div className="uas-testboard-bar-copy">
                <span className="pill-tag pill-yellow">Validasi UAS · 10 Kasus Uji</span>
                <p className="uas-testboard-bar-title">
                  {activeTestCase
                    ? `Aktif: ${activeTestCase.nama}`
                    : 'Uji Coba 10 Skenario Klinis & 2 Kasus Perhitungan Manual (< 1% Galat)'}
                </p>
                {activeTestCase && (
                  <p className="uas-testboard-bar-meta">
                    Aplikasi: <strong>{skorPersentase}%</strong> &middot; Manual:{' '}
                    <strong>{activeTestCase.manual_centroid.toFixed(4)}%</strong> &middot; Galat:{' '}
                    <strong>{activeTestCaseRelError.toFixed(4)}%</strong> (
                    {activeTestCaseRelError < 1 ? 'Valid < 1%' : 'Perlu Cek'})
                  </p>
                )}
              </div>

              <div className="uas-testboard-bar-actions">
                {activeTestCase && (
                  <button
                    type="button"
                    className="btn-testboard-clear"
                    onClick={handleClearTestCase}
                  >
                    Keluar dari Preset
                  </button>
                )}
                <motion.button
                  type="button"
                  className="btn-testboard-toggle"
                  onClick={() => setIsTestBoardOpen((prev) => !prev)}
                  aria-expanded={isTestBoardOpen}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={INTERACTIVE_SPRING}
                >
                  <span>{isTestBoardOpen ? 'Tutup Papan Uji' : 'Buka 10 Kasus Uji'}</span>
                  <ArrowIcon
                    direction={isTestBoardOpen ? 'left' : 'right'}
                    className="ref-arrow-icon"
                  />
                </motion.button>
              </div>
            </div>

            <AnimatePresence initial={false}>
              {isTestBoardOpen && (
                <motion.div
                  key="uas-testboard-body"
                  className="uas-testboard-body"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                >
                  <div className="uas-testboard-filter-row" role="group" aria-label="Filter 10 kasus uji">
                    {[
                      { key: 'all', label: 'Semua (10)' },
                      { key: 'manual', label: 'Uji Manual (2)' },
                      { key: 'low', label: 'Risiko Rendah (3)' },
                      { key: 'medium', label: 'Risiko Sedang (3)' },
                      { key: 'high', label: 'Tinggi & Darurat (4)' }
                    ].map((tab) => (
                      <button
                        key={tab.key}
                        type="button"
                        className={`rules-filter-pill ${testCaseFilter === tab.key ? 'active' : ''}`}
                        onClick={() => setTestCaseFilter(tab.key)}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {activeTestCase && (
                    <div className="uas-verification-banner">
                      <div className="uas-verif-inputs">
                        <span className="uas-verif-label">Input Crisp Terkunci (0–10):</span>
                        <span className="uas-crisp-chip">TD: {activeTestCase.input.tekanan_darah}</span>
                        <span className="uas-crisp-chip">Nyeri: {activeTestCase.input.nyeri_pinggang}</span>
                        <span className="uas-crisp-chip">BAK: {activeTestCase.input.keluhan_bak}</span>
                        <span className="uas-crisp-chip">Tubuh: {activeTestCase.input.kondisi_tubuh}</span>
                        <span className="uas-crisp-chip">Riwayat: {activeTestCase.input.riwayat_kesehatan}</span>
                        {activeTestCase.input.ada_gejala_bahaya && (
                          <span className="uas-crisp-chip is-red-flag">Red Flag: Ya</span>
                        )}
                      </div>
                      <button
                        type="button"
                        className="btn-testboard-detail"
                        onClick={() => onOpenFuzzyDetail?.()}
                      >
                        <span>Lihat Kurva &amp; Aturan Aktif</span>
                        <ArrowIcon className="ref-arrow-icon" />
                      </button>
                    </div>
                  )}

                  <div className="uas-cases-grid">
                    {filteredTestCases.map((tc) => {
                      const isActive = activeTestCaseId === tc.id;
                      const caseTone = getToneFromRisk(tc.expected_kategori);
                      return (
                        <button
                          key={tc.id}
                          type="button"
                          className={`uas-case-card ${isActive ? 'is-active' : ''}`}
                          onClick={() => handleApplyTestCase(tc)}
                        >
                          <div className="uas-case-head">
                            <span className="uas-case-num">#{String(tc.id).padStart(2, '0')}</span>
                            <div className="uas-case-badges">
                              {tc.manual_case && (
                                <span className="uas-badge-manual">Uji Manual</span>
                              )}
                              {tc.expected_red_flag && (
                                <span className="uas-badge-redflag">Red Flag</span>
                              )}
                              <span className={`uas-badge-risk tone-${caseTone}`}>
                                {tc.expected_kategori}
                              </span>
                            </div>
                          </div>
                          <p className="uas-case-title">{tc.nama}</p>
                          <p className="uas-case-vignet">{tc.vignet}</p>
                          <div className="uas-case-foot">
                            <span>
                              Crisp: [{tc.input.tekanan_darah}, {tc.input.nyeri_pinggang},{' '}
                              {tc.input.keluhan_bak}, {tc.input.kondisi_tubuh},{' '}
                              {tc.input.riwayat_kesehatan}]
                            </span>
                            <strong>Z* Manual: {tc.manual_centroid.toFixed(2)}%</strong>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* BANNER PERINGATAN GEJALA BERAT (RED FLAG #ff0000) */}
        <AnimatePresence initial={false}>
          {assessment.peringatan_gejala_berat && (
            <motion.div
              key="red-flag-top-banner"
              className="red-flag-top-banner"
              initial={{ opacity: 0, y: -12, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.985 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              role="alert"
            >
              <div className="red-flag-banner-badge">PERINGATAN GEJALA BERAT</div>
              <div className="red-flag-banner-content">
                <p className="red-flag-banner-title">
                  Segera Periksakan Diri ke Dokter atau Unit Gawat Darurat (IGD) Terdekat
                </p>
                <p className="red-flag-banner-desc">
                  Anda menandai adanya tanda bahaya klinis (urine berdarah, tidak bisa buang air kecil sama sekali,
                  atau bengkak hebat disertai sesak napas). Kondisi ini memerlukan pemeriksaan medis langsung secepatnya.
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="detection-split">
          <form className="questions-col" onSubmit={handleExplicitSubmit}>
            {/* 01. TEKANAN DARAH */}
            <div data-gsap-question>
              <motion.div
                className="question-card"
                whileHover={CARD_HOVER}
              >
                <div className="question-top">
                  <div className="question-heading-group">
                    <motion.span
                      className="question-step-badge"
                      whileHover={{ scale: 1.12, rotate: -4 }}
                      transition={INTERACTIVE_SPRING}
                      aria-hidden="true"
                    >
                      01
                    </motion.span>
                    <SplitWords
                      as="label"
                      htmlFor="slider-bp"
                      className="question-title"
                      reveal="scroll"
                      text="Tekanan Darah Atas (Tensi Terakhir)"
                    />
                  </div>
                  <motion.span
                    key={bpStatus.text}
                    initial={{ scale: 0.9, opacity: 0.7 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={INTERACTIVE_SPRING}
                    className={`bp-badge tone-${bpStatus.tone}`}
                  >
                    {bpStatus.text}
                  </motion.span>
                </div>

                <div className="bp-readout">
                  <span className="bp-number">{bpValue} mmHg</span>
                  <span className="bp-hint">Geser sesuai hasil tensimeter terakhir</span>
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
                    Saya belum cek tensi / tidak tahu pasti (gunakan perkiraan normal 120 mmHg)
                  </span>
                </label>
              </motion.div>
            </div>

            {/* 02. NYERI PINGGANG */}
            <div data-gsap-question>
              <motion.div
                className="question-card"
                whileHover={CARD_HOVER}
              >
                <div className="question-heading-group question-heading-spaced">
                  <motion.span
                    className="question-step-badge"
                    whileHover={{ scale: 1.12, rotate: -4 }}
                    transition={INTERACTIVE_SPRING}
                    aria-hidden="true"
                  >
                    02
                  </motion.span>
                  <SplitWords
                    as="p"
                    className="question-title"
                    reveal="scroll"
                    text="Nyeri di Pinggang atau Punggung Bawah"
                  />
                </div>
                <p className="question-desc">
                  Pilih tingkat rasa nyeri di area pinggang belakang yang paling mendekati kondisi Anda.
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
            </div>

            {/* 03. KELUHAN BUANG AIR KECIL */}
            <div data-gsap-question>
              <motion.div
                className="question-card"
                whileHover={CARD_HOVER}
              >
                <div className="question-heading-group question-heading-spaced">
                  <motion.span
                    className="question-step-badge"
                    whileHover={{ scale: 1.12, rotate: -4 }}
                    transition={INTERACTIVE_SPRING}
                    aria-hidden="true"
                  >
                    03
                  </motion.span>
                  <SplitWords
                    as="p"
                    className="question-title"
                    reveal="scroll"
                    text="Keluhan Saat Buang Air Kecil"
                  />
                </div>
                <p className="question-desc">
                  Pilih semua keluhan air seni yang Anda rasakan akhir-akhir ini (boleh lebih dari satu).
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
                        whileHover={{ y: -2, scale: 1.015 }}
                        whileTap={{ scale: 0.98 }}
                        transition={INTERACTIVE_SPRING}
                      >
                        <span className={`pill-check ${isActive ? 'is-checked' : ''}`} aria-hidden="true">
                          {isActive ? '\u2713' : ''}
                        </span>
                        <span>{option.text}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            </div>

            {/* 04. KONDISI TUBUH */}
            <div data-gsap-question>
              <motion.div
                className="question-card"
                whileHover={CARD_HOVER}
              >
                <div className="question-heading-group question-heading-spaced">
                  <motion.span
                    className="question-step-badge"
                    whileHover={{ scale: 1.12, rotate: -4 }}
                    transition={INTERACTIVE_SPRING}
                    aria-hidden="true"
                  >
                    04
                  </motion.span>
                  <SplitWords
                    as="p"
                    className="question-title"
                    reveal="scroll"
                    text="Kondisi Tubuh Sehari-hari"
                  />
                </div>
                <p className="question-desc">
                  Pilih keluhan fisik yang menyertai dalam beberapa minggu terakhir, atau lewati bila tidak ada.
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
                        whileHover={{ y: -2, scale: 1.015 }}
                        whileTap={{ scale: 0.98 }}
                        transition={INTERACTIVE_SPRING}
                      >
                        <span className={`pill-check ${isActive ? 'is-checked' : ''}`} aria-hidden="true">
                          {isActive ? '\u2713' : ''}
                        </span>
                        <span>{option.text}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            </div>

            {/* 05. RIWAYAT KESEHATAN */}
            <div data-gsap-question>
              <motion.div
                className="question-card"
                whileHover={CARD_HOVER}
              >
                <div className="question-heading-group question-heading-spaced">
                  <motion.span
                    className="question-step-badge"
                    whileHover={{ scale: 1.12, rotate: -4 }}
                    transition={INTERACTIVE_SPRING}
                    aria-hidden="true"
                  >
                    05
                  </motion.span>
                  <SplitWords
                    as="p"
                    className="question-title"
                    reveal="scroll"
                    text="Riwayat Kesehatan & Kebiasaan"
                  />
                </div>
                <p className="question-desc">
                  Membantu mengenali kondisi penyerta yang sering memengaruhi kesehatan ginjal.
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
                        whileHover={{ y: -2, scale: 1.015 }}
                        whileTap={{ scale: 0.98 }}
                        transition={INTERACTIVE_SPRING}
                      >
                        <span className={`pill-check ${isActive ? 'is-checked' : ''}`} aria-hidden="true">
                          {isActive ? '\u2713' : ''}
                        </span>
                        <span>{option.text}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            </div>

            {/* 06. PERTANYAAN KHUSUS TANDA BAHAYA (RED FLAG) */}
            <div data-gsap-question>
              <motion.div
                className={`question-card red-flag-question-card ${selectedRedFlags.length > 0 ? 'has-red-flag' : ''}`}
                whileHover={CARD_HOVER}
              >
                <div className="question-heading-group question-heading-spaced">
                  <motion.span
                    className="question-step-badge badge-red-flag"
                    animate={{ scale: selectedRedFlags.length > 0 ? [1, 1.12, 1] : 1 }}
                    transition={{ duration: 1.2, repeat: selectedRedFlags.length > 0 ? Infinity : 0 }}
                    aria-hidden="true"
                  >
                    !
                  </motion.span>
                  <SplitWords
                    as="p"
                    className="question-title"
                    reveal="scroll"
                    text="Apakah Anda Mengalami Tanda Bahaya Berikut?"
                  />
                </div>
                <p className="question-desc">
                  Centang bila Anda mengalami salah satu tanda darurat berikut saat ini (biarkan kosong jika tidak ada).
                </p>

                <div className="red-flag-checklist">
                  {RED_FLAG_OPTIONS.map((option) => {
                    const isChecked = selectedRedFlags.includes(option.id);
                    return (
                      <motion.label
                        key={option.id}
                        className={`red-flag-check-item ${isChecked ? 'checked' : ''}`}
                        whileHover={{ x: 3 }}
                        whileTap={{ scale: 0.99 }}
                        transition={INTERACTIVE_SPRING}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() =>
                            toggleMultiOption(option.id, selectedRedFlags, setSelectedRedFlags)
                          }
                        />
                        <span>{option.text}</span>
                      </motion.label>
                    );
                  })}
                </div>
              </motion.div>
            </div>

            {/* SUBMIT & RESET CARD */}
            <div data-gsap-question>
              <motion.div
                className={`reset-card ${hasSelections ? 'has-changes' : ''} ${justReset ? 'is-reset' : ''}`}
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
                  <p className="reset-card-title">Analisis &amp; Atur Ulang Pilihan</p>
                  <p className="reset-card-desc">
                    {justReset
                      ? 'Semua pilihan telah dikembalikan ke kondisi awal.'
                      : hasSelections
                        ? `${progressMetrics.totalSelectedItems} kondisi sedang dihitung oleh sistem pakar.`
                        : 'Pilih keluhan di atas lalu klik Analisis untuk melihat saran lengkap.'}
                  </p>
                </div>
              </div>

              <div className="reset-card-actions form-action-buttons">
                <motion.button
                  type="button"
                  className={`btn-reset ${hasSelections ? 'has-changes' : ''} ${justReset ? 'is-reset' : ''}`}
                  onClick={handleReset}
                  disabled={!hasSelections && !justReset}
                  whileHover={hasSelections ? { y: -2, scale: 1.02 } : undefined}
                  whileTap={hasSelections ? { scale: 0.96 } : undefined}
                  transition={INTERACTIVE_SPRING}
                >
                  <span>{justReset ? 'Direset' : 'Reset'}</span>
                </motion.button>

                <motion.button
                  type="submit"
                  className="btn-submit-analysis"
                  disabled={isLoading}
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  transition={INTERACTIVE_SPRING}
                >
                  <span>{isLoading ? 'Menghitung...' : 'Analisis Risiko'}</span>
                  <ArrowIcon />
                </motion.button>
              </div>
              </motion.div>
            </div>
          </form>

          {/* RIGHT STICKY COLUMN: KARTU SKOR & STATUS RISIKO */}
          <aside className="result-col" ref={resultsAnchorRef}>
            <motion.div
              className={`result-panel theme-${riskTone}`}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              whileHover={SIDEBAR_CARD_HOVER}
            >
              <div className="result-top">
                <div>
                  <p className="result-overline">Skor Indikasi Risiko</p>
                  <motion.span
                    className="result-score"
                    initial={{ scale: 0.94, opacity: 0.85 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                  >
                    <AnimatedNumber value={skorPersentase} suffix="%" />
                  </motion.span>
                </div>
                <span className={`result-badge tone-${riskTone}`}>
                  Risiko {assessment.kategori_risiko}
                </span>
              </div>

              <div className="result-meter-block">
                <div className="result-meter-track-wrap">
                  <div className="result-meter-track" />
                  <motion.div
                    className="result-meter-marker"
                    animate={{ left: `calc(${clampedMarker}% - 8px)` }}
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
                  <p className="result-section-label">Ringkasan Hasil</p>
                  <span className={`indication-pill tone-${riskTone}`}>
                    {isLoading ? 'Memperbarui...' : '243 Aturan Mamdani'}
                  </span>
                </div>
                <p className="result-summary-text">{assessment.ringkasan_analisis}</p>
              </div>

              <div className="dominant-factors-block">
                <p className="result-section-label">Faktor Dominan Terdeteksi</p>
                {dominantDetails.length > 0 ? (
                  <div className="dominant-chips-wrap">
                    {dominantDetails.map((item) => (
                      <span key={item.key} className={`dominant-chip tone-${riskTone}`}>
                        {item.label} ({item.score}/10)
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="result-drivers-text">
                    Belum ada faktor dengan skor tinggi (&ge; 5.0). Parameter Anda saat ini cenderung terkendali.
                  </p>
                )}
              </div>

              <AnimatePresence initial={false}>
                {(assessment.peringatan_gejala_berat || assessment.kategori_risiko === 'Tinggi') && (
                  <motion.div
                    key="high-risk-alert"
                    className="high-risk-alert"
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <p className="high-risk-title">
                      {assessment.peringatan_gejala_berat
                        ? 'Tindakan Darurat Disarankan'
                        : 'Peringatan Risiko Tinggi'}
                    </p>
                    <p className="high-risk-text">
                      {assessment.peringatan_gejala_berat
                        ? 'Segera periksakan diri ke IGD rumah sakit atau dokter terdekat karena terdapat tanda bahaya.'
                        : 'Segera jadwalkan pemeriksaan ke dokter umum atau Sp.PD dalam 1–3 hari ke depan.'}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="result-pdf-actions">
                <motion.button
                  type="button"
                  className="btn-export-pdf"
                  onClick={handleExportPdf}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  transition={INTERACTIVE_SPRING}
                >
                  <svg
                    className="pdf-btn-icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M6 9V2h12v7" />
                    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                    <rect x="6" y="14" width="12" height="8" />
                  </svg>
                  <span>Simpan / Cetak Ringkasan PDF</span>
                </motion.button>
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
                Hasil ini merupakan skrining awal berbasis sistem pakar, bukan diagnosis dokter.
                Untuk kepastian kesehatan ginjal Anda, lakukan pemeriksaan langsung bersama dokter.
              </p>
            </motion.div>
          </aside>
        </div>

        {/* KARTU NAVIGASI KE HALAMAN DETAIL PERHITUNGAN FUZZY MAMDANI */}
        <section className="fuzzy-accordion-section" aria-label="Detail Perhitungan Fuzzy Mamdani" data-gsap-reveal>
          <motion.button
            type="button"
            className="fuzzy-accordion-toggle fuzzy-direct-link-card"
            onClick={() => onOpenFuzzyDetail?.()}
            whileHover={{ y: -3 }}
            whileTap={{ scale: 0.995 }}
            transition={INTERACTIVE_SPRING}
          >
            <div className="fuzzy-toggle-copy">
              <span className="fuzzy-toggle-pill">Transparansi Sistem Pakar</span>
              <span className="fuzzy-toggle-title">
                Lihat Detail Perhitungan Fuzzy Mamdani
              </span>
              <span className="fuzzy-toggle-meta">
                5 Variabel Input &middot; {assessment.total_rules || 243} Basis Aturan &middot;{' '}
                {(assessment.fired_rules || []).length} Aturan Terpicu &middot; Centroid {skorPersentase}%
              </span>
            </div>
            <span className="fuzzy-toggle-chevron fuzzy-direct-arrow" aria-hidden="true">
              <ArrowIcon className="ref-arrow-icon" />
            </span>
          </motion.button>
        </section>

        {/* BAGIAN ARTIKEL & TIPS TERKAIT HASIL PEMERIKSAAN ANDA (MUNCUL SETELAH KUESIONER DIISI) */}
        <AnimatePresence initial={false}>
          {hasCompletedQuestionnaire ? (
            <motion.section
              key="artikel-terkait-section"
              className="tips-section"
              aria-labelledby="tips-heading"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="tips-section-header">
                <div>
                  <span className="pill-tag pill-yellow">Edukasi &amp; Artikel Sumber Indonesia</span>
                  <h2 id="tips-heading" className="tips-section-title">
                    Artikel &amp; Tips Terkait Hasil Pemeriksaan Anda
                  </h2>
                  <p className="tips-section-lead">
                    Kurasi artikel medis berbahasa Indonesia (Alodokter, Halodoc, &amp; Kemenkes RI) yang disaring otomatis sesuai tingkat risiko{' '}
                    <strong>{assessment.kategori_risiko}</strong> dan keluhan dominan Anda.
                  </p>
                </div>
              </div>

              <div className="tips-grid">
                {artikelTerkait.map((article, idx) => {
                  const badgeTone = getActionBadgeTone(article.kategori_artikel);
                  return (
                    <motion.article
                      key={`${article.url_artikel || article.judul}-${idx}`}
                      className="tip-card"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, delay: idx * 0.06, ease: [0.22, 1, 0.36, 1] }}
                      whileHover={CARD_HOVER}
                      whileTap={{ scale: 0.99 }}
                    >
                      <div className="tip-card-top">
                        <div className="tip-badges-group">
                          <span className={`tip-action-badge tone-${badgeTone}`}>
                            {article.kategori_artikel}
                          </span>
                          {article.is_realtime && (
                            <span className="live-source-badge" title="Artikel diambil real-time dari API medis resmi">
                              <span className="live-source-dot" aria-hidden="true" />
                              Live Source
                            </span>
                          )}
                        </div>
                        <span className="tip-source-tag">{article.sumber_media}</span>
                      </div>

                      <h3 className="tip-card-title">{article.judul}</h3>
                      <p className="tip-card-desc">{article.ringkasan_tips}</p>

                      <div className="tip-card-footer">
                        <motion.a
                          href={article.url_artikel}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="tip-external-btn"
                          whileHover={{ x: 2 }}
                          whileTap={{ scale: 0.98 }}
                          transition={INTERACTIVE_SPRING}
                        >
                          <span>Baca Artikel Selengkapnya</span>
                          <ArrowIcon className="ref-arrow-icon" />
                        </motion.a>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            </motion.section>
          ) : (
            <motion.div
              key="artikel-terkait-placeholder"
              className="articles-placeholder-banner"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.35 }}
            >
              <span className="pill-tag pill-yellow">Rekomendasi Artikel Personal</span>
              <p className="articles-placeholder-text">
                Isi salah satu pertanyaan kuesioner di atas atau klik <strong>Analisis Risiko</strong> untuk menampilkan daftar{' '}
                <strong>Artikel &amp; Tips Terkait Hasil Pemeriksaan Anda</strong> secara real-time.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <PrintScreeningReport
        assessment={assessment}
        bpValue={bpValue}
        bpUnknown={bpUnknown}
        painScore={painScore}
        selectedUrine={selectedUrine}
        selectedBody={selectedBody}
        selectedHistory={selectedHistory}
        selectedRedFlags={selectedRedFlags}
        tips={tipsRekomendasi.length > 0 ? tipsRekomendasi : artikelTerkait}
      />
    </section>
  );
}
