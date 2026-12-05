import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import AnimatedNumber from '../components/AnimatedNumber';
import ArrowIcon from '../components/ArrowIcon';
import FuzzyProcessPanel from '../components/FuzzyProcessPanel';
import SplitWords from '../components/SplitWords';
import './Detection.css';

gsap.registerPlugin(ScrollTrigger);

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

export default function FuzzyDetail({ assessment, onBackToDetection }) {
  const containerRef = useRef(null);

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
    });

    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(rafId);
      mm.revert();
    };
  }, []);

  if (!assessment || !assessment.curve_data) {
    return (
      <section className="detection-view" ref={containerRef}>
        <div className="container detection-container">
          <div className="fuzzy-detail-empty">
            <p>Data perhitungan Fuzzy Mamdani belum tersedia.</p>
            <button type="button" className="btn-back-home" onClick={onBackToDetection}>
              <ArrowIcon direction="left" className="back-arrow-icon" />
              <span>Kembali ke Halaman Deteksi</span>
            </button>
          </div>
        </div>
      </section>
    );
  }

  const skorPersentase = assessment.skor_persentase ?? assessment.skor_risiko ?? 0;
  const riskTone = getToneFromRisk(assessment.kategori_risiko);
  const firedCount = (assessment.fired_rules || []).length;
  const totalRules = assessment.total_rules || 243;

  return (
    <section className="detection-view" ref={containerRef}>
      <div className="container detection-container">
        <div className="detection-header fuzzy-detail-header">
          <div className="detection-header-copy">
            <div className="detection-topbar">
              <motion.button
                type="button"
                className="btn-back-home"
                onClick={onBackToDetection}
                whileHover={{ x: -3 }}
                whileTap={{ scale: 0.97 }}
                transition={INTERACTIVE_SPRING}
              >
                <ArrowIcon direction="left" className="back-arrow-icon" />
                <span>Kembali ke Hasil Deteksi</span>
              </motion.button>
              <span className="pill-tag pill-yellow">Transparansi Sistem Pakar</span>
            </div>

            <SplitWords
              as="h1"
              className="detection-title"
              reveal="hero"
              text="Detail Perhitungan Fuzzy Mamdani"
            />

            <motion.p
              className="detection-lead"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            >
              Rincian lengkap proses inferensi sistem pakar mulai dari derajat keanggotaan (&mu;),
              evaluasi aturan aktif (&alpha;-predikat), hingga kurva agregasi &amp; defuzzifikasi Centroid.
            </motion.p>
          </div>

          <motion.div
            className="fuzzy-detail-summary-card"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="fuzzy-detail-stat">
              <span className="fuzzy-detail-stat-label">Skor Centroid</span>
              <strong className="fuzzy-detail-stat-value">
                <AnimatedNumber value={skorPersentase} suffix="%" />
              </strong>
            </div>
            <div className="fuzzy-detail-stat">
              <span className="fuzzy-detail-stat-label">Kategori</span>
              <span className={`result-badge tone-${riskTone}`}>
                Risiko {assessment.kategori_risiko}
              </span>
            </div>
            <div className="fuzzy-detail-stat">
              <span className="fuzzy-detail-stat-label">Aturan Terpicu</span>
              <strong className="fuzzy-detail-stat-sub">
                {firedCount} / {totalRules} Aturan
              </strong>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
        >
          <FuzzyProcessPanel result={assessment} />
        </motion.div>

        <div className="fuzzy-detail-bottom-actions">
          <motion.button
            type="button"
            className="btn-back-home"
            onClick={onBackToDetection}
            whileHover={{ x: -3 }}
            whileTap={{ scale: 0.97 }}
            transition={INTERACTIVE_SPRING}
          >
            <ArrowIcon direction="left" className="back-arrow-icon" />
            <span>Kembali ke Hasil Deteksi</span>
          </motion.button>
        </div>
      </div>
    </section>
  );
}
