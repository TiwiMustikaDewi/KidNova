import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import ArrowIcon from '../components/ArrowIcon';
import KidNovaBot from '../components/KidNovaBot';
import SplitWords from '../components/SplitWords';
import './Home.css';

gsap.registerPlugin(ScrollTrigger);

const CARD_HOVER = {
  y: -8,
  scale: 1.01,
  transition: { type: 'spring', stiffness: 360, damping: 22 }
};

const BANNER_HOVER = {
  y: -5,
  transition: { type: 'spring', stiffness: 320, damping: 24 }
};

const CHIP_HOVER = {
  y: -3,
  scale: 1.06,
  transition: { type: 'spring', stiffness: 450, damping: 20 }
};

const BTN_SPRING = {
  type: 'spring',
  stiffness: 420,
  damping: 26
};

export default function Home({ onStartCheck, onNavigateSection }) {
  const containerRef = useRef(null);

  useLayoutEffect(() => {
    const root = containerRef.current;
    if (!root) return undefined;

    const mm = gsap.matchMedia();

    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // 1. Hero & Section Titles (SplitWords)
      const heroTitles = root.querySelectorAll('[data-split-reveal="hero"]');
      heroTitles.forEach((el) => {
        const words = el.querySelectorAll('.split-word-inner');
        if (!words.length) return;
        gsap.fromTo(
          words,
          { yPercent: 120, opacity: 0, rotateZ: 2.5 },
          {
            yPercent: 0,
            opacity: 1,
            rotateZ: 0,
            duration: 0.78,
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
          { yPercent: 120, opacity: 0, rotateZ: 2 },
          {
            yPercent: 0,
            opacity: 1,
            rotateZ: 0,
            duration: 0.65,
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

      // 2. Hero Meta Tags Stagger
      const heroMetaItems = root.querySelectorAll('.hero-meta span');
      if (heroMetaItems.length) {
        gsap.fromTo(
          heroMetaItems,
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.1,
            delay: 0.35,
            ease: 'power2.out',
            clearProps: 'transform'
          }
        );
      }

      // 3. Section Headers (Pill + Lead)
      const sectionHeaders = root.querySelectorAll('.section-header');
      sectionHeaders.forEach((header) => {
        const pill = header.querySelector('.section-pill');
        const lead = header.querySelector('.section-lead');
        const targets = [pill, lead].filter(Boolean);
        if (!targets.length) return;

        gsap.fromTo(
          targets,
          { y: 20, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.12,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: header,
              start: 'top 88%',
              toggleActions: 'play none none reverse'
            }
          }
        );
      });

      // 4. Staggered Grid Cards Entrance via GSAP ScrollTrigger
      const grids = root.querySelectorAll('[data-gsap-stagger-grid]');
      grids.forEach((grid) => {
        const items = grid.querySelectorAll('[data-gsap-card]');
        if (!items.length) return;

        gsap.fromTo(
          items,
          { y: 44, opacity: 0, scale: 0.94 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.72,
            stagger: 0.13,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: grid,
              start: 'top 86%',
              toggleActions: 'play none none reverse'
            }
          }
        );
      });

      // 5. Staggered Chips / Pills inside Cards
      const chipGroups = root.querySelectorAll('[data-gsap-chips]');
      chipGroups.forEach((group) => {
        const chips = group.children;
        if (!chips.length) return;
        gsap.fromTo(
          chips,
          { y: 12, scale: 0.86, opacity: 0 },
          {
            y: 0,
            scale: 1,
            opacity: 1,
            duration: 0.45,
            stagger: 0.06,
            ease: 'back.out(1.7)',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: group,
              start: 'top 90%',
              toggleActions: 'play none none reverse'
            }
          }
        );
      });

      // 6. Single Element Reveals (Banners, Highlight Cards)
      const soloReveals = root.querySelectorAll('[data-gsap-reveal]');
      soloReveals.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 34, opacity: 0, scale: 0.97 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.72,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              toggleActions: 'play none none reverse'
            }
          }
        );
      });

      // 7. Animated Count-Up for Key Statistics (243, 1, 100%)
      const counters = root.querySelectorAll('[data-gsap-count]');
      counters.forEach((el) => {
        const target = Number(el.getAttribute('data-gsap-count')) || 0;
        const suffix = el.getAttribute('data-gsap-suffix') || '';
        const counterObj = { val: 0 };

        gsap.to(counterObj, {
          val: target,
          duration: 1.3,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 90%',
            once: true
          },
          onUpdate: () => {
            el.textContent = `${Math.round(counterObj.val)}${suffix}`;
          }
        });
      });

      // 8. Mini SVG Fuzzy Curve Stroke Draw-In
      const svgPaths = root.querySelectorAll('[data-gsap-svg-draw]');
      svgPaths.forEach((pathEl, idx) => {
        const length = typeof pathEl.getTotalLength === 'function' ? pathEl.getTotalLength() : 160;
        gsap.set(pathEl, { strokeDasharray: length, strokeDashoffset: length });
        gsap.to(pathEl, {
          strokeDashoffset: 0,
          duration: 1.05,
          delay: idx * 0.16,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: pathEl.closest('svg') || pathEl,
            start: 'top 88%',
            once: true
          }
        });
      });

      // 9. Connector Line Draw-In for Cara Kerja Steps
      const connector = root.querySelector('.steps-connector-line');
      if (connector) {
        gsap.fromTo(
          connector,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1.0,
            ease: 'power2.out',
            transformOrigin: 'left center',
            scrollTrigger: {
              trigger: connector,
              start: 'top 85%',
              toggleActions: 'play none none reverse'
            }
          }
        );
      }

      // 10. Subtle Scroll Parallax for Decorative Orbs
      const parallaxOrbs = root.querySelectorAll('[data-gsap-parallax]');
      parallaxOrbs.forEach((orb) => {
        gsap.to(orb, {
          y: -32,
          ease: 'none',
          scrollTrigger: {
            trigger: orb.parentElement || orb,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.65
          }
        });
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

  return (
    <section className="home-view" ref={containerRef}>
      {/* 1. HERO SECTION */}
      <div className="hero-section">
        <div className="container hero-container">
          <div className="hero-grid">
            <div className="hero-content">
              <motion.span
                className="pill-tag pill-yellow"
                initial={{ opacity: 0, y: 12, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ scale: 1.04 }}
              >
                Cek Risiko Dini &amp; Edukasi Ginjal
              </motion.span>

              <h1
                className="hero-title"
                data-split-reveal="hero"
                aria-label="Kenali Kondisi Ginjal Anda Lebih Awal."
              >
                <span className="split-word-mask" aria-hidden="true">
                  <span className="split-word-inner">Kenali</span>
                </span>{' '}
                <span className="split-word-mask" aria-hidden="true">
                  <span className="split-word-inner">Kondisi</span>
                </span>{' '}
                <span className="split-word-mask split-word-mask-pill" aria-hidden="true">
                  <span className="split-word-inner">
                    <span className="hero-highlight">
                      <span className="hero-highlight-base">Ginjal Anda</span>
                      <motion.span
                        className="hero-highlight-wipe"
                        aria-hidden="true"
                        initial={{ width: '0%' }}
                        animate={{ width: '100%' }}
                        transition={{ duration: 0.95, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <span className="hero-highlight-wipe-inner">Ginjal Anda</span>
                      </motion.span>
                    </span>
                  </span>
                </span>
                <span className="hero-accent">
                  <span className="split-word-mask" aria-hidden="true">
                    <span className="split-word-inner">Lebih</span>
                  </span>{' '}
                  <span className="split-word-mask" aria-hidden="true">
                    <span className="split-word-inner">Awal.</span>
                  </span>
                </span>
              </h1>

              <motion.p
                className="hero-subtitle"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              >
                Masalah ginjal sering datang tanpa terasa di awal. Jawab kuesioner singkat dua menit,
                lihat skor risiko berbasis logika fuzzy, dan pahami kapan waktu tepat ke dokter.
              </motion.p>
            </div>

            <KidNovaBot />
          </div>
        </div>
      </div>

      {/* 2. SECTION: MENGENAL PENYAKIT GINJAL */}
      <div id="mengenal-ginjal" className="section-block section-surface section-border">
        <div className="container">
          <div className="section-header">
            <span className="section-pill pill-white-blue">Edukasi Dasar</span>
            <SplitWords
              as="h2"
              className="section-title"
              reveal="scroll"
              text="Mengenal Penyakit Ginjal"
            />
            <p className="section-lead">
              Kenali tiga gangguan ginjal utama berikut agar Anda lebih peka terhadap sinyal awal tubuh.
            </p>
          </div>

          <div className="edu-grid" data-gsap-stagger-grid>
            <div data-gsap-card>
              <motion.article
                className="edu-card"
                whileHover={CARD_HOVER}
                whileTap={{ scale: 0.99 }}
              >
                <div>
                  <motion.span className="edu-badge badge-blue" whileHover={{ scale: 1.05 }}>
                    Berkembang Perlahan
                  </motion.span>
                  <SplitWords
                    as="h3"
                    className="card-title"
                    reveal="scroll"
                    text="Penyakit Ginjal Kronis (PGK)"
                  />
                  <p className="card-body">
                    Penurunan fungsi ginjal bertahap jangka panjang, sering dipicu hipertensi atau diabetes.
                  </p>
                </div>
                <div className="edu-footer">
                  <p className="edu-symptom-label label-blue">Sinyal Umum</p>
                  <div className="edu-symptom-chips" data-gsap-chips>
                    <motion.span whileHover={CHIP_HOVER}>Mudah Lelah</motion.span>
                    <motion.span whileHover={CHIP_HOVER}>Kaki / Wajah Bengkak</motion.span>
                    <motion.span whileHover={CHIP_HOVER}>Urine Berbusa</motion.span>
                    <motion.span whileHover={CHIP_HOVER}>Tensi Tinggi</motion.span>
                  </div>
                </div>
              </motion.article>
            </div>

            <div data-gsap-card>
              <motion.article
                className="edu-card"
                whileHover={CARD_HOVER}
                whileTap={{ scale: 0.99 }}
              >
                <div>
                  <motion.span className="edu-badge badge-yellow" whileHover={{ scale: 1.05 }}>
                    Perlu Penanganan Cepat
                  </motion.span>
                  <SplitWords
                    as="h3"
                    className="card-title"
                    reveal="scroll"
                    text="Infeksi Saluran Kemih (ISK)"
                  />
                  <p className="card-body">
                    Infeksi bakteri pada saluran kemih yang dapat naik ke ginjal bila tidak segera ditangani.
                  </p>
                </div>
                <div className="edu-footer">
                  <p className="edu-symptom-label">
                    <span className="label-yellow-highlight">Sinyal Umum</span>
                  </p>
                  <div className="edu-symptom-chips" data-gsap-chips>
                    <motion.span whileHover={CHIP_HOVER}>Perih Saat BAK</motion.span>
                    <motion.span whileHover={CHIP_HOVER}>Anyang-Anyangan</motion.span>
                    <motion.span whileHover={CHIP_HOVER}>Urine Keruh</motion.span>
                    <motion.span whileHover={CHIP_HOVER}>Demam Menggigil</motion.span>
                  </div>
                </div>
              </motion.article>
            </div>

            <div data-gsap-card>
              <motion.article
                className="edu-card"
                whileHover={CARD_HOVER}
                whileTap={{ scale: 0.99 }}
              >
                <div>
                  <motion.span className="edu-badge badge-red" whileHover={{ scale: 1.05 }}>
                    Nyeri Tajam Mendadak
                  </motion.span>
                  <SplitWords
                    as="h3"
                    className="card-title"
                    reveal="scroll"
                    text="Batu Ginjal (Nefrolitiasis)"
                  />
                  <p className="card-body">
                    Endapan mineral mengeras di saluran kemih akibat kurang cairan dan menghambat aliran urine.
                  </p>
                </div>
                <div className="edu-footer">
                  <p className="edu-symptom-label label-red">Sinyal Umum</p>
                  <div className="edu-symptom-chips" data-gsap-chips>
                    <motion.span whileHover={CHIP_HOVER}>Nyeri Pinggang Tajam</motion.span>
                    <motion.span whileHover={CHIP_HOVER}>Urine Kemerahan</motion.span>
                    <motion.span whileHover={CHIP_HOVER}>Mual &amp; Muntah</motion.span>
                  </div>
                </div>
              </motion.article>
            </div>
          </div>

          <div data-gsap-reveal>
            <motion.div
              className="danger-banner"
              whileHover={BANNER_HOVER}
            >
              <div className="danger-banner-left">
                <span className="edu-badge badge-red">Perhatian Medis</span>
                <SplitWords
                  as="h3"
                  className="danger-banner-title"
                  reveal="scroll"
                  text="Kapan Harus Segera ke IGD?"
                />
              </div>
              <div className="danger-banner-right">
                <div className="danger-list-grid" data-gsap-chips>
                  <motion.div className="danger-list-item" whileHover={{ x: 3 }} transition={BTN_SPRING}>
                    <span className="danger-item-num" aria-hidden="true">01</span>
                    <span className="danger-item-text">Tidak Bisa BAK Total (Anuria)</span>
                  </motion.div>
                  <motion.div className="danger-list-item" whileHover={{ x: 3 }} transition={BTN_SPRING}>
                    <span className="danger-item-num" aria-hidden="true">02</span>
                    <span className="danger-item-text">Urine Berdarah Segar</span>
                  </motion.div>
                  <motion.div className="danger-list-item" whileHover={{ x: 3 }} transition={BTN_SPRING}>
                    <span className="danger-item-num" aria-hidden="true">03</span>
                    <span className="danger-item-text">Bengkak Hebat + Sesak Napas</span>
                  </motion.div>
                  <motion.div className="danger-list-item" whileHover={{ x: 3 }} transition={BTN_SPRING}>
                    <span className="danger-item-num" aria-hidden="true">04</span>
                    <span className="danger-item-text">Nyeri Pinggang Hebat + Demam</span>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* 3. SECTION: CARA KERJA KIDNOVA */}
      <div id="cara-kerja" className="section-block section-border">
        <div className="container">
          <div className="section-header">
            <span className="section-pill pill-soft-blue">Alur Sederhana</span>
            <h2
              className="section-title"
              data-split-reveal="scroll"
              aria-label="Cara Kerja KidNova."
            >
              <span className="split-word-mask" aria-hidden="true">
                <span className="split-word-inner">Cara</span>
              </span>{' '}
              <span className="split-word-mask" aria-hidden="true">
                <span className="split-word-inner">Kerja</span>
              </span>{' '}
              <span className="split-word-mask" aria-hidden="true">
                <span className="split-word-inner">
                  KidNova<span className="logo-dot">.</span>
                </span>
              </span>
            </h2>
            <p className="section-lead">
              Skrining dini terstruktur dalam 3 langkah ringkas dan transparan:
            </p>
          </div>

          <div className="steps-timeline-wrap">
            <div className="steps-connector-line" aria-hidden="true" />
            <div className="steps-grid" data-gsap-stagger-grid>
              <div data-gsap-card>
                <motion.div
                  className="step-card"
                  whileHover={CARD_HOVER}
                  whileTap={{ scale: 0.99 }}
                >
                  <motion.p className="step-number step-blue" whileHover={{ scale: 1.08, originX: 0 }}>
                    01
                  </motion.p>
                  <SplitWords
                    as="h3"
                    className="card-title"
                    reveal="scroll"
                    text="Isi Keluhan Harian"
                  />
                  <p className="card-body">
                    Pilih kondisi tensi, nyeri pinggang, keluhan BAK, fisik tubuh, dan riwayat kesehatan Anda.
                  </p>
                  <motion.span className="step-tag" whileHover={CHIP_HOVER}>
                    5 Faktor + Tanda Bahaya
                  </motion.span>
                </motion.div>
              </div>

              <div data-gsap-card>
                <motion.div
                  className="step-card"
                  whileHover={CARD_HOVER}
                  whileTap={{ scale: 0.99 }}
                >
                  <div className="step-badge-wrap">
                    <motion.span className="step-number-yellow" whileHover={{ scale: 1.08 }}>
                      02
                    </motion.span>
                  </div>
                  <SplitWords
                    as="h3"
                    className="card-title"
                    reveal="scroll"
                    text="Analisis Fuzzy Mamdani"
                  />
                  <p className="card-body">
                    Mesin pakar mengevaluasi 243 kombinasi aturan dan menghitung titik berat risiko (0–100%).
                  </p>
                  <motion.span className="step-tag" whileHover={CHIP_HOVER}>
                    Transparan &amp; Visual
                  </motion.span>
                </motion.div>
              </div>

              <div data-gsap-card>
                <motion.div
                  className="step-card"
                  whileHover={CARD_HOVER}
                  whileTap={{ scale: 0.99 }}
                >
                  <motion.p className="step-number step-red" whileHover={{ scale: 1.08, originX: 0 }}>
                    03
                  </motion.p>
                  <SplitWords
                    as="h3"
                    className="card-title"
                    reveal="scroll"
                    text="Tips & Rujukan Klinis"
                  />
                  <p className="card-body">
                    Dapatkan status risiko, langkah pencegahan atau penanganan praktis, dan tautan artikel resmi.
                  </p>
                  <motion.span className="step-tag" whileHover={CHIP_HOVER}>
                    KDIGO &amp; Kemenkes RI
                  </motion.span>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. SECTION: TENTANG KIDNOVA */}
      <div id="tentang-kidnova" className="section-block section-surface section-border">
        <div className="container">
          <div className="section-header">
            <span className="section-pill pill-white-blue">Tentang Platform</span>
            <h2
              className="section-title"
              data-split-reveal="scroll"
              aria-label="Mengenal Lebih Dekat KidNova."
            >
              <span className="split-word-mask" aria-hidden="true">
                <span className="split-word-inner">Mengenal</span>
              </span>{' '}
              <span className="split-word-mask" aria-hidden="true">
                <span className="split-word-inner">Lebih</span>
              </span>{' '}
              <span className="split-word-mask" aria-hidden="true">
                <span className="split-word-inner">Dekat</span>
              </span>{' '}
              <span className="split-word-mask" aria-hidden="true">
                <span className="split-word-inner">
                  KidNova<span className="logo-dot">.</span>
                </span>
              </span>
            </h2>
            <p className="section-lead">
              Skrining risiko ginjal berbasis sistem pakar yang transparan, cepat, dan ramah masyarakat awam.
            </p>
          </div>

          <div className="about-grid">
            <div className="about-highlight-wrapper" data-gsap-reveal>
              <motion.div
                className="about-card about-card-highlight"
                whileHover={BANNER_HOVER}
              >
                <span className="about-highlight-orb" data-gsap-parallax aria-hidden="true" />
                <span className="about-highlight-orb-secondary" data-gsap-parallax aria-hidden="true" />
                <div className="about-highlight-top">
                  <div className="about-highlight-copy">
                    <div className="about-card-badge">Tujuan Utama</div>
                    <SplitWords
                      as="h3"
                      className="about-card-title"
                      reveal="scroll"
                      text="Mengapa KidNova Dibuat?"
                    />
                    <p className="about-card-desc">
                      Gangguan ginjal sering muncul tanpa gejala awal (<em>silent disease</em>).{' '}
                      KidNova membantu deteksi dini dalam hitungan detik agar Anda tahu kapan harus periksa ke dokter.
                    </p>
                  </div>
                  <div className="about-stats-row">
                    <motion.div className="about-stat" whileHover={CHIP_HOVER}>
                      <span className="about-stat-num" data-gsap-count="243" data-gsap-suffix="">
                        243
                      </span>
                      <span className="about-stat-label">Aturan Fuzzy Mamdani</span>
                    </motion.div>
                    <motion.div className="about-stat" whileHover={CHIP_HOVER}>
                      <span className="about-stat-num" data-gsap-count="1" data-gsap-suffix="">
                        1
                      </span>
                      <span className="about-stat-label">Deteksi Darurat IGD</span>
                    </motion.div>
                    <motion.div className="about-stat" whileHover={CHIP_HOVER}>
                      <span className="about-stat-num" data-gsap-count="100" data-gsap-suffix="%">
                        100%
                      </span>
                      <span className="about-stat-label">Rujukan Medis Resmi</span>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            </div>

            <div className="about-trio-row" data-gsap-stagger-grid>
              {/* LEFT CARD: FUZZY MAMDANI VISUAL */}
              <div data-gsap-card>
                <motion.div
                  className="about-card about-card-fuzzy"
                  whileHover={CARD_HOVER}
                  whileTap={{ scale: 0.99 }}
                >
                  <div>
                    <div className="about-card-top-row">
                      <div className="about-card-badge badge-blue-outline">Teknologi Cerdas</div>
                      <span className="about-pulse-bars" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </span>
                    </div>
                    <SplitWords
                      as="h3"
                      className="about-card-title"
                      reveal="scroll"
                      text="Logika Fuzzy Mamdani"
                    />
                    <p className="about-card-desc">
                      Gejala dinilai bertingkat (ringan, sedang, berat), bukan sekadar &ldquo;ya&rdquo; atau &ldquo;tidak&rdquo;.
                    </p>

                    <div className="about-visual-box about-fuzzy-visual" aria-hidden="true">
                      <svg viewBox="0 0 260 88" className="about-mini-svg">
                        <defs>
                          <linearGradient id="miniBlueArea" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#2000dd" stopOpacity="0.28" />
                            <stop offset="100%" stopColor="#2000dd" stopOpacity="0.02" />
                          </linearGradient>
                          <linearGradient id="miniYellowArea" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#ffd600" stopOpacity="0.38" />
                            <stop offset="100%" stopColor="#ffd600" stopOpacity="0.04" />
                          </linearGradient>
                          <linearGradient id="miniRedArea" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#ff0000" stopOpacity="0.24" />
                            <stop offset="100%" stopColor="#ff0000" stopOpacity="0.02" />
                          </linearGradient>
                        </defs>
                        <line x1="12" y1="74" x2="248" y2="74" className="mini-svg-base" />
                        <polygon points="16,74 16,20 72,20 116,74" fill="url(#miniBlueArea)" />
                        <polyline
                          data-gsap-svg-draw
                          points="16,20 72,20 116,74"
                          fill="none"
                          stroke="#2000dd"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />

                        <polygon points="82,74 130,18 178,74" fill="url(#miniYellowArea)" />
                        <polyline
                          data-gsap-svg-draw
                          points="82,74 130,18 178,74"
                          fill="none"
                          stroke="#e0a800"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />

                        <polygon points="144,74 188,20 244,20 244,74" fill="url(#miniRedArea)" />
                        <polyline
                          data-gsap-svg-draw
                          points="144,74 188,20 244,20"
                          fill="none"
                          stroke="#ff0000"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />

                        <line x1="130" y1="10" x2="130" y2="74" className="mini-svg-scan" />
                        <circle cx="130" cy="18" r="4.5" fill="#2000dd" stroke="#ffffff" strokeWidth="1.8" className="mini-svg-pulse-dot" />
                      </svg>
                    </div>
                  </div>

                  <div className="about-card-mini-pills" data-gsap-chips>
                    <motion.span whileHover={CHIP_HOVER}>Fuzzifikasi</motion.span>
                    <motion.span whileHover={CHIP_HOVER}>243 Aturan</motion.span>
                    <motion.span whileHover={CHIP_HOVER}>Centroid %</motion.span>
                  </div>
                </motion.div>
              </div>

              {/* CENTER CARD: EYE-CATCHING ANIMATED GRADIENT HUB */}
              <div data-gsap-card>
                <motion.div
                  className="about-card about-card-center-gradient"
                  whileHover={CARD_HOVER}
                  whileTap={{ scale: 0.99 }}
                >
                  <motion.span
                    className="about-center-glow"
                    animate={{ scale: [1, 1.15, 1], opacity: [0.75, 1, 0.75] }}
                    transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                    aria-hidden="true"
                  />
                  <span className="about-center-ring" aria-hidden="true" />
                  <div className="about-center-content">
                    <div className="about-card-top-row">
                      <div className="about-card-badge badge-center-yellow">Rujukan Ilmiah</div>
                      <span className="about-sparkle-dot" aria-hidden="true" />
                    </div>
                    <SplitWords
                      as="h3"
                      className="about-card-title"
                      reveal="scroll"
                      text="Pedoman Medis Terpercaya"
                    />
                    <p className="about-card-desc">
                      Parameter dan edukasi mengacu pada standar klinis resmi:
                    </p>

                    <div className="about-authority-grid" data-gsap-chips>
                      <motion.div className="authority-chip" whileHover={CHIP_HOVER}>
                        <span className="authority-code">Kemenkes RI</span>
                        <span className="authority-sub">PNPK PGK &amp; P2PTM</span>
                      </motion.div>
                      <motion.div className="authority-chip" whileHover={CHIP_HOVER}>
                        <span className="authority-code">KDIGO 2024</span>
                        <span className="authority-sub">Global CKD Guideline</span>
                      </motion.div>
                      <motion.div className="authority-chip" whileHover={CHIP_HOVER}>
                        <span className="authority-code">PERNEFRI &amp; IAUI</span>
                        <span className="authority-sub">Konsensus Nefrologi</span>
                      </motion.div>
                      <motion.div className="authority-chip" whileHover={CHIP_HOVER}>
                        <span className="authority-code">WHO &amp; NKF</span>
                        <span className="authority-sub">Kidney Risk &amp; SCORED</span>
                      </motion.div>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* RIGHT CARD: PRIVACY VISUAL */}
              <div data-gsap-card>
                <motion.div
                  className="about-card about-card-privacy"
                  whileHover={CARD_HOVER}
                  whileTap={{ scale: 0.99 }}
                >
                  <div>
                    <div className="about-card-top-row">
                      <div className="about-card-badge badge-yellow-outline">Privasi &amp; Keamanan</div>
                      <span className="about-shield-pill" aria-hidden="true">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                          <path d="m9 12 2 2 4-4" />
                        </svg>
                      </span>
                    </div>
                    <SplitWords
                      as="h3"
                      className="about-card-title"
                      reveal="scroll"
                      text="Privasi 100% Terjaga"
                    />
                    <p className="about-card-desc">
                      Cek langsung tanpa daftar akun atau menyimpan data sensitif.
                    </p>

                    <div className="about-privacy-visual" aria-hidden="true">
                      <div className="privacy-pulse-ring" />
                      <motion.div
                        className="privacy-core-icon"
                        animate={{ y: [0, -3, 0] }}
                        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                      >
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="5" y="11" width="14" height="10" rx="2.5" />
                          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                        </svg>
                      </motion.div>
                    </div>
                  </div>

                  <ul className="about-privacy-list" data-gsap-chips>
                    <motion.li whileHover={CHIP_HOVER}>Tanpa Login / Email</motion.li>
                    <motion.li whileHover={CHIP_HOVER}>Arsitektur Stateless</motion.li>
                    <motion.li whileHover={CHIP_HOVER}>Hasil Langsung Instan</motion.li>
                  </ul>
                </motion.div>
              </div>
            </div>
          </div>

          <div data-gsap-reveal>
            <motion.div
              className="cta-banner"
              whileHover={BANNER_HOVER}
            >
              <div className="cta-banner-content">
                <span className="bento-badge badge-navy-sun">Mulai Skrining Mandiri</span>
                <SplitWords
                  as="h2"
                  className="cta-banner-title"
                  reveal="scroll"
                  text="Cek kondisi ginjal Anda sekarang, cukup dua menit."
                />
              </div>
              <motion.button
                type="button"
                className="btn-cta-yellow"
                onClick={onStartCheck}
                whileHover={{ y: -3, scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                transition={BTN_SPRING}
              >
                <span>Mulai Cek Sekarang</span>
                <ArrowIcon />
              </motion.button>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
