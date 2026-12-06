import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'motion/react';
import ArrowIcon from '../components/ArrowIcon';
import HydrationUrineWidget from '../components/HydrationUrineWidget';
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

const DISEASE_CARDS = [
  {
    id: 'pgk',
    badge: 'Berkembang Perlahan',
    badgeClass: 'badge-blue',
    title: 'Penyakit Ginjal Kronis (PGK)',
    description:
      'Penurunan fungsi ginjal bertahap jangka panjang, sering dipicu hipertensi atau diabetes.',
    labelType: 'blue',
    chips: ['Mudah Lelah', 'Kaki / Wajah Bengkak', 'Urine Berbusa', 'Tensi Tinggi']
  },
  {
    id: 'isk',
    badge: 'Perlu Penanganan Cepat',
    badgeClass: 'badge-yellow',
    title: 'Infeksi Saluran Kemih (ISK)',
    description:
      'Infeksi bakteri pada saluran kemih yang dapat naik ke ginjal bila tidak segera ditangani.',
    labelType: 'yellow',
    chips: ['Perih Saat BAK', 'Anyang-Anyangan', 'Urine Keruh', 'Demam Menggigil']
  },
  {
    id: 'batu',
    badge: 'Nyeri Tajam Mendadak',
    badgeClass: 'badge-red',
    title: 'Batu Ginjal (Nefrolitiasis)',
    description:
      'Endapan mineral mengeras di saluran kemih akibat kurang cairan dan menghambat aliran urine.',
    labelType: 'red',
    chips: ['Nyeri Pinggang Tajam', 'Urine Kemerahan', 'Mual & Muntah']
  }
];

const HOW_IT_WORKS_STEPS = [
  {
    num: '1',
    code: '01',
    tone: 'blue',
    badge: 'Langkah 01 · Input Keluhan',
    title: 'Isi Keluhan Harian',
    description:
      'Pilih kondisi tensi, nyeri pinggang, keluhan BAK, fisik tubuh, dan riwayat kesehatan Anda.',
    guide: [
      'Geser slider tekanan darah atau centang jika belum mengetahui angka pastinya.',
      'Pilih tingkat nyeri pinggang serta keluhan buang air kecil dan kondisi tubuh.',
      'Tandai tanda bahaya darurat bila mengalami gejala berat mendadak.'
    ],
    tag: '5 Faktor + Tanda Bahaya'
  },
  {
    num: '2',
    code: '02',
    tone: 'yellow',
    badge: 'Langkah 02 · Penalaran AI',
    title: 'Analisis Fuzzy Mamdani',
    description:
      'Mesin pakar mengevaluasi 243 kombinasi aturan dan menghitung titik berat risiko (0–100%).',
    guide: [
      'Setiap input diubah menjadi derajat keanggotaan ringan, sedang, dan berat.',
      'Sistem menjalankan inferensi aturan klinis Min–Max secara transparan.',
      'Defuzzifikasi Centroid menghasilkan skor risiko yang presisi dan terukur.'
    ],
    tag: 'Transparan & Visual'
  },
  {
    num: '3',
    code: '03',
    tone: 'red',
    badge: 'Langkah 03 · Tindak Lanjut',
    title: 'Tips & Rujukan Klinis',
    description:
      'Dapatkan status risiko, langkah pencegahan atau penanganan praktis, dan tautan artikel resmi.',
    guide: [
      'Lihat ringkasan status risiko (Rendah, Sedang, Tinggi, atau Darurat).',
      'Ikuti saran pemeriksaan medis yang relevan untuk dibawa saat konsultasi dokter.',
      'Pelajari dasar klinis dari KDIGO 2024 dan SCORED (Bang et al., 2007) beserta artikel edukasi terkait.'
    ],
    tag: 'KDIGO 2024 & SCORED 2007'
  }
];

export default function Home({ onStartCheck, onNavigateSection }) {
  const containerRef = useRef(null);
  const carouselViewportRef = useRef(null);
  const firstSlideRef = useRef(null);
  const lastStepScrollProgressRef = useRef(-1);
  const hasInitializedCarouselRef = useRef(false);
  const isProgrammaticScrollRef = useRef(false);
  const programmaticScrollTimerRef = useRef(null);
  const isDraggingCarouselRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollLeftRef = useRef(0);
  const didDragCarouselRef = useRef(false);
  const dragCleanupRef = useRef(null);
  const [isDraggingCarousel, setIsDraggingCarousel] = useState(false);
  const [activeDisease, setActiveDisease] = useState(1);
  const activeDiseaseRef = useRef(1);
  const [activeWorkStep, setActiveWorkStep] = useState(0);
  const [carouselMetrics, setCarouselMetrics] = useState({
    viewportWidth: 1000,
    cardWidth: 410,
    gap: 24
  });

  useEffect(() => {
    activeDiseaseRef.current = activeDisease;
  }, [activeDisease]);

  const measureCarousel = useCallback(() => {
    const viewportEl = carouselViewportRef.current;
    const slideEl = firstSlideRef.current;
    if (!viewportEl || !slideEl) return;

    const trackEl = slideEl.parentElement;
    const computedGap = trackEl
      ? parseFloat(window.getComputedStyle(trackEl).columnGap || window.getComputedStyle(trackEl).gap || '24')
      : 24;
    const nextGap = Number.isNaN(computedGap) ? 24 : computedGap;
    const nextCardWidth = slideEl.offsetWidth;
    const nextViewportWidth = viewportEl.clientWidth;

    setCarouselMetrics({
      viewportWidth: nextViewportWidth,
      cardWidth: nextCardWidth,
      gap: nextGap
    });

    const nextStep = nextCardWidth + nextGap;
    if (nextStep > 0) {
      if (!hasInitializedCarouselRef.current) {
        hasInitializedCarouselRef.current = true;
        requestAnimationFrame(() => {
          viewportEl.scrollTo({ left: activeDiseaseRef.current * nextStep, behavior: 'auto' });
        });
      } else if (!isDraggingCarouselRef.current && !isProgrammaticScrollRef.current) {
        viewportEl.scrollTo({ left: activeDiseaseRef.current * nextStep, behavior: 'auto' });
      }
    }
  }, []);

  useEffect(() => {
    measureCarousel();
    const viewportEl = carouselViewportRef.current;
    let observer;
    if (viewportEl && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(measureCarousel);
      observer.observe(viewportEl);
    }
    window.addEventListener('resize', measureCarousel);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measureCarousel);
      if (programmaticScrollTimerRef.current) {
        clearTimeout(programmaticScrollTimerRef.current);
      }
      dragCleanupRef.current?.();
    };
  }, [measureCarousel]);

  const stepSize = carouselMetrics.cardWidth + carouselMetrics.gap;
  const centerOffset = Math.max(0, (carouselMetrics.viewportWidth - carouselMetrics.cardWidth) / 2);

  const scrollToDisease = useCallback(
    (index) => {
      const clampedIndex = Math.max(0, Math.min(DISEASE_CARDS.length - 1, index));
      setActiveDisease(clampedIndex);

      const viewportEl = carouselViewportRef.current;
      if (!viewportEl || stepSize <= 0) return;

      isProgrammaticScrollRef.current = true;
      if (programmaticScrollTimerRef.current) {
        clearTimeout(programmaticScrollTimerRef.current);
      }
      viewportEl.scrollTo({
        left: clampedIndex * stepSize,
        behavior: 'smooth'
      });
      programmaticScrollTimerRef.current = setTimeout(() => {
        isProgrammaticScrollRef.current = false;
      }, 480);
    },
    [stepSize]
  );

  const handlePrevDisease = () => {
    scrollToDisease(activeDisease > 0 ? activeDisease - 1 : DISEASE_CARDS.length - 1);
  };

  const handleNextDisease = () => {
    scrollToDisease(activeDisease < DISEASE_CARDS.length - 1 ? activeDisease + 1 : 0);
  };

  const handleCarouselScroll = () => {
    if (isProgrammaticScrollRef.current || stepSize <= 0) return;
    const viewportEl = carouselViewportRef.current;
    if (!viewportEl) return;
    const closestIndex = Math.max(
      0,
      Math.min(DISEASE_CARDS.length - 1, Math.round(viewportEl.scrollLeft / stepSize))
    );
    if (closestIndex !== activeDiseaseRef.current) {
      setActiveDisease(closestIndex);
    }
  };

  const handleCarouselMouseDown = (event) => {
    if (event.button !== 0) return;
    const viewportEl = carouselViewportRef.current;
    if (!viewportEl) return;

    isDraggingCarouselRef.current = true;
    didDragCarouselRef.current = false;
    dragStartXRef.current = event.clientX;
    dragStartScrollLeftRef.current = viewportEl.scrollLeft;
    setIsDraggingCarousel(true);

    const handleWindowMouseMove = (moveEvent) => {
      if (!isDraggingCarouselRef.current) return;
      const deltaX = moveEvent.clientX - dragStartXRef.current;
      if (Math.abs(deltaX) > 6) {
        didDragCarouselRef.current = true;
      }
      viewportEl.scrollLeft = dragStartScrollLeftRef.current - deltaX;
    };

    const cleanupListeners = () => {
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('mouseup', handleWindowMouseUp);
      dragCleanupRef.current = null;
    };

    const handleWindowMouseUp = () => {
      isDraggingCarouselRef.current = false;
      setIsDraggingCarousel(false);
      cleanupListeners();

      if (stepSize > 0) {
        const snapIndex = Math.max(
          0,
          Math.min(DISEASE_CARDS.length - 1, Math.round(viewportEl.scrollLeft / stepSize))
        );
        scrollToDisease(snapIndex);
      }

      setTimeout(() => {
        didDragCarouselRef.current = false;
      }, 40);
    };

    dragCleanupRef.current = cleanupListeners;
    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('mouseup', handleWindowMouseUp);
  };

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

      // 9. Interactive Cara Kerja ScrollTrigger Progression (Starts at Step 1 on enter, advances 1 -> 2 -> 3)
      const caraKerjaSection = root.querySelector('#cara-kerja');
      if (caraKerjaSection) {
        ScrollTrigger.create({
          trigger: caraKerjaSection,
          start: 'top 20%',
          end: 'bottom 35%',
          onEnter: () => {
            lastStepScrollProgressRef.current = 0;
            setActiveWorkStep(0);
          },
          onUpdate: (self) => {
            if (Math.abs(self.progress - lastStepScrollProgressRef.current) < 0.015) {
              return;
            }
            lastStepScrollProgressRef.current = self.progress;
            const nextIdx =
              self.progress < 0.38 ? 0 : self.progress < 0.72 ? 1 : 2;
            setActiveWorkStep((prev) => (prev !== nextIdx ? nextIdx : prev));
          }
        });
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
        <div className="hero-structured-bg" aria-hidden="true">
          <span className="hero-grid-lines" />
          <span className="hero-arc hero-arc-left" />
          <span className="hero-arc hero-arc-right" />
          <span className="hero-arc hero-arc-inner-left" />
          <span className="hero-arc hero-arc-inner-right" />
        </div>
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
                <span className="hero-accent">
                  <span className="split-word-mask" aria-hidden="true">
                    <span className="split-word-inner">Ginjal</span>
                  </span>{' '}
                  <span className="split-word-mask" aria-hidden="true">
                    <span className="split-word-inner">Anda</span>
                  </span>
                </span>
                <span className="hero-title-tail">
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
          <div className="section-header section-header-center">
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

          <div className="edu-carousel-shell" data-gsap-reveal>
            <div
              className={`edu-carousel-viewport ${isDraggingCarousel ? 'is-dragging' : ''}`}
              ref={carouselViewportRef}
              onScroll={handleCarouselScroll}
              onMouseDown={handleCarouselMouseDown}
            >
              <div
                className="edu-carousel-track"
                style={{
                  paddingLeft: `${centerOffset}px`,
                  paddingRight: `${centerOffset}px`
                }}
              >
                {DISEASE_CARDS.map((card, index) => {
                  const isActive = index === activeDisease;
                  return (
                    <motion.div
                      key={card.id}
                      ref={index === 0 ? firstSlideRef : null}
                      className={`edu-carousel-slide ${isActive ? 'is-active' : 'is-side'}`}
                      animate={{
                        scale: isActive ? 1 : 0.91,
                        opacity: isActive ? 1 : 0.56
                      }}
                      transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                      onClick={() => {
                        if (!didDragCarouselRef.current && !isActive) {
                          scrollToDisease(index);
                        }
                      }}
                    >
                      <motion.article
                        className="edu-card"
                        whileHover={isActive ? CARD_HOVER : undefined}
                        whileTap={{ scale: 0.99 }}
                      >
                        <div className={`edu-visual-stage tone-${card.labelType}`} aria-hidden="true">
                          {card.id === 'pgk' && (
                            <div className="edu-stage-mirror">
                              <div className="edu-stage-ticks">
                                <span>F 01</span>
                                <span>F 02</span>
                                <span>F 03</span>
                                <span>F 04</span>
                                <span>F 05</span>
                              </div>
                              <div className="edu-mock-pill edu-mock-pill-top">
                                <span className="edu-mock-tag is-blue">
                                  <span className="edu-mock-dot" />
                                  Tensi &amp; Gula
                                </span>
                                <span className="edu-mock-metric">Pantau</span>
                                <span className="edu-mock-chevron">&rsaquo;</span>
                              </div>
                              <div className="edu-mock-pill edu-mock-pill-bottom">
                                <span className="edu-mock-tag is-blue">
                                  <span className="edu-mock-dot" />
                                  Fungsi eGFR
                                </span>
                                <span className="edu-mock-metric">Bertahap</span>
                                <span className="edu-mock-chevron">&rsaquo;</span>
                              </div>
                            </div>
                          )}

                          {card.id === 'isk' && (
                            <div className="edu-stage-orbit">
                              <div className="edu-orbit-ring">
                                <span className="edu-orbit-node node-n">BAK</span>
                                <span className="edu-orbit-node node-ne">Suhu</span>
                                <span className="edu-orbit-node node-se">Keruh</span>
                                <span className="edu-orbit-node node-s">Nyeri</span>
                                <span className="edu-orbit-node node-sw">Infeksi</span>
                                <span className="edu-orbit-node node-nw">Cepat</span>
                              </div>
                              <div className="edu-orbit-hub">
                                <span>ISK</span>
                              </div>
                            </div>
                          )}

                          {card.id === 'batu' && (
                            <div className="edu-stage-chart">
                              <div className="edu-chart-head">
                                <span className="edu-chart-title">Indeks Risiko Kolik</span>
                                <span className="edu-chart-badge">Akut</span>
                              </div>
                              <svg viewBox="0 0 260 66" className="edu-chart-svg" fill="none">
                                <defs>
                                  <linearGradient id="stoneAreaGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#ef4444" stopOpacity="0.22" />
                                    <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
                                  </linearGradient>
                                </defs>
                                <line x1="8" y1="54" x2="252" y2="54" stroke="currentColor" strokeOpacity="0.12" />
                                <line x1="8" y1="30" x2="252" y2="30" stroke="currentColor" strokeOpacity="0.08" strokeDasharray="3 3" />
                                <path
                                  d="M12 50 C52 49, 86 42, 126 36 C164 30, 196 18, 246 11 L246 58 L12 58 Z"
                                  fill="url(#stoneAreaGrad)"
                                />
                                <path
                                  d="M12 50 C52 49, 86 42, 126 36 C164 30, 196 18, 246 11"
                                  stroke="#2000dd"
                                  strokeWidth="2.4"
                                  strokeLinecap="round"
                                />
                                <circle cx="126" cy="36" r="3.5" fill="#ffffff" stroke="#2000dd" strokeWidth="2" />
                                <circle cx="246" cy="11" r="4" fill="#ef4444" stroke="#ffffff" strokeWidth="2" />
                              </svg>
                            </div>
                          )}
                        </div>

                        <div className="edu-card-content">
                          <div>
                            <p className={`edu-card-eyebrow label-${card.labelType}`}>
                              {card.badge}
                            </p>
                            <SplitWords
                              as="h3"
                              className="card-title"
                              reveal="scroll"
                              text={card.title}
                            />
                            <p className="card-body">{card.description}</p>
                          </div>
                          <div className="edu-footer">
                            <p className={`edu-symptom-label label-${card.labelType}`}>
                              Sinyal Umum
                            </p>
                            <div className="edu-symptom-chips" data-gsap-chips>
                              {card.chips.map((chip) => (
                                <motion.span key={chip} whileHover={CHIP_HOVER}>
                                  {chip}
                                </motion.span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </motion.article>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            <div className="edu-carousel-controls">
              <motion.button
                type="button"
                className="edu-carousel-nav-btn"
                onClick={handlePrevDisease}
                aria-label="Penyakit sebelumnya"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M15 18l-6-6 6-6" />
                </svg>
              </motion.button>

              <div className="edu-carousel-dots" role="tablist" aria-label="Pilih gangguan ginjal">
                {DISEASE_CARDS.map((card, index) => (
                  <button
                    key={card.id}
                    type="button"
                    role="tab"
                    aria-selected={index === activeDisease}
                    aria-label={card.title}
                    className={`edu-carousel-dot ${index === activeDisease ? 'active' : ''}`}
                    onClick={() => scrollToDisease(index)}
                  />
                ))}
              </div>

              <motion.button
                type="button"
                className="edu-carousel-nav-btn"
                onClick={handleNextDisease}
                aria-label="Penyakit berikutnya"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 18l6-6-6-6" />
                </svg>
              </motion.button>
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

      {/* 2B. SECTION: PANDUAN WARNA URINE & TARGET HIDRASI INTERAKTIF */}
      <HydrationUrineWidget onStartCheck={onStartCheck} />

      {/* 3. SECTION: CARA KERJA KIDNOVA */}
      <div id="cara-kerja" className="section-block section-border">
        <div className="container">
          <div className="section-header section-header-center">
            <span className="section-pill pill-soft-blue">Alur Sederhana</span>
            <h2
              className="section-title"
              data-split-reveal="scroll"
              aria-label="Cara Kerja KidNova"
            >
              <span className="split-word-mask" aria-hidden="true">
                <span className="split-word-inner">Cara</span>
              </span>{' '}
              <span className="split-word-mask" aria-hidden="true">
                <span className="split-word-inner">Kerja</span>
              </span>{' '}
              <span className="split-word-mask" aria-hidden="true">
                <span className="split-word-inner">
                  KidNova
                </span>
              </span>
            </h2>
            <p className="section-lead">
              Tiga langkah praktis dari pengisian keluhan hingga hasil analisis dan panduan medis.
            </p>
          </div>

          <div className="ck-stage" data-gsap-reveal>
            {/* Kiri: Nomor 1, 2, 3 Vertikal */}
            <div className="ck-steps-col" role="tablist" aria-label="Urutan cara kerja">
              <div className="ck-steps-rail" aria-hidden="true" />
              {HOW_IT_WORKS_STEPS.map((step, index) => {
                const isActive = index === activeWorkStep;
                return (
                  <motion.button
                    key={step.code}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Langkah ${step.num}: ${step.title}`}
                    className={`ck-num-btn tone-${step.tone} ${isActive ? 'is-active' : ''}`}
                    onClick={() => setActiveWorkStep(index)}
                    whileHover={{ scale: 1.08 }}
                    whileTap={{ scale: 0.94 }}
                    transition={BTN_SPRING}
                  >
                    <span className="ck-num-circle">{step.num}</span>
                  </motion.button>
                );
              })}
            </div>

            {/* Kanan: Kotak Tata Cara Penggunaan Sesuai Urutan */}
            <div className="ck-detail-col">
              <AnimatePresence mode="wait">
                {(() => {
                  const currentStep = HOW_IT_WORKS_STEPS[activeWorkStep];
                  return (
                    <motion.div
                      key={currentStep.code}
                      className={`ck-detail-card tone-${currentStep.tone}`}
                      initial={{ opacity: 0, y: 16, scale: 0.985 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -14, scale: 0.985 }}
                      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <div className="ck-detail-top">
                        <span className={`ck-detail-badge tone-${currentStep.tone}`}>
                          {currentStep.badge}
                        </span>
                        <span className="ck-detail-counter">
                          {currentStep.code} / 0{HOW_IT_WORKS_STEPS.length}
                        </span>
                      </div>

                      <h3 className="ck-detail-title">{currentStep.title}</h3>
                      <p className="ck-detail-desc">{currentStep.description}</p>

                      <ul className="ck-guide-list">
                        {currentStep.guide.map((item, idx) => (
                          <li key={idx}>
                            <span className="ck-guide-dot" aria-hidden="true" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="ck-detail-footer">
                        <span className="step-tag">{currentStep.tag}</span>
                        {activeWorkStep < HOW_IT_WORKS_STEPS.length - 1 ? (
                          <motion.button
                            type="button"
                            className="ck-next-btn"
                            onClick={() => setActiveWorkStep(activeWorkStep + 1)}
                            whileHover={{ x: 3 }}
                            whileTap={{ scale: 0.96 }}
                            transition={BTN_SPRING}
                          >
                            <span>Lanjut ke Langkah {activeWorkStep + 2}</span>
                            <ArrowIcon />
                          </motion.button>
                        ) : (
                          <motion.button
                            type="button"
                            className="ck-next-btn is-cta"
                            onClick={onStartCheck}
                            whileHover={{ x: 3 }}
                            whileTap={{ scale: 0.96 }}
                            transition={BTN_SPRING}
                          >
                            <span>Mulai Cek Sekarang</span>
                            <ArrowIcon />
                          </motion.button>
                        )}
                      </div>
                    </motion.div>
                  );
                })()}
              </AnimatePresence>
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
              aria-label="Mengenal Lebih Dekat KidNova"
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
                  KidNova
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
                        <span className="authority-code">KDIGO 2024</span>
                        <span className="authority-sub">Global CKD Guideline</span>
                      </motion.div>
                      <motion.div className="authority-chip" whileHover={CHIP_HOVER}>
                        <span className="authority-code">SCORED 2007</span>
                        <span className="authority-sub">Bang et al. (Arch Intern Med)</span>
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
