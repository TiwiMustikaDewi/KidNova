import React, { useState, useEffect, useRef } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionConfig } from 'motion/react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Detection from './pages/Detection';
import FuzzyDetail from './pages/FuzzyDetail';
import { evaluateMamdaniLocal } from './utils/fuzzyMamdani';

gsap.registerPlugin(ScrollTrigger);

const INITIAL_DRAFT = {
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
};

export default function App() {
  const [currentView, setCurrentView] = useState('home');
  const [activeSection, setActiveSection] = useState('beranda');
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('kidnova-theme') || 'light';
  });
  const [detectionDraft, setDetectionDraft] = useState(INITIAL_DRAFT);
  const [fuzzyAssessment, setFuzzyAssessment] = useState(() =>
    evaluateMamdaniLocal({
      tekanan_darah: 2.0,
      nyeri_pinggang: 0,
      keluhan_bak: 0,
      kondisi_tubuh: 0,
      riwayat_kesehatan: 0,
      ada_gejala_bahaya: false
    })
  );

  const isNavigatingRef = useRef(false);
  const lenisRef = useRef(null);
  const scrollProgressRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('kidnova-theme', theme);
  }, [theme]);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });

    lenisRef.current = lenis;
    lenis.on('scroll', ({ progress }) => {
      ScrollTrigger.update();
      if (scrollProgressRef.current) {
        scrollProgressRef.current.style.transform = `scaleX(${Math.max(0, Math.min(1, progress || 0))})`;
      }
    });

    const updateLenis = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (scrollProgressRef.current) {
      scrollProgressRef.current.style.transform = 'scaleX(0)';
    }
    const rafId = requestAnimationFrame(() => {
      lenisRef.current?.resize();
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(rafId);
  }, [currentView]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleNavigate = (view, sectionId = 'top') => {
    setCurrentView(view);
    if (view === 'home') {
      if (sectionId && sectionId !== 'top') {
        setActiveSection(sectionId);
        isNavigatingRef.current = true;
        setTimeout(() => {
          const el = document.getElementById(sectionId);
          if (el) {
            if (lenisRef.current) {
              lenisRef.current.scrollTo(el, { offset: -85, duration: 1.0 });
            } else {
              const yOffset = -85;
              const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
              window.scrollTo({ top: y, behavior: 'smooth' });
            }
          }
          setTimeout(() => {
            isNavigatingRef.current = false;
          }, 1050);
        }, 50);
      } else {
        setActiveSection('beranda');
        isNavigatingRef.current = true;
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0, { duration: 1.0 });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        setTimeout(() => {
          isNavigatingRef.current = false;
        }, 1050);
      }
    } else {
      setActiveSection(view);
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo(0, 0);
      }
    }
  };

  // Scrollspy to auto-highlight active section in navbar pill
  useEffect(() => {
    if (currentView !== 'home') return;

    const handleScroll = () => {
      if (isNavigatingRef.current) return;
      const scrollPos = window.scrollY + 120;
      const caraKerjaEl = document.getElementById('cara-kerja');
      const tentangEl = document.getElementById('tentang-kidnova');

      if (tentangEl && scrollPos >= tentangEl.offsetTop) {
        setActiveSection('tentang-kidnova');
      } else if (caraKerjaEl && scrollPos >= caraKerjaEl.offsetTop) {
        setActiveSection('cara-kerja');
      } else {
        setActiveSection('beranda');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentView]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="app-shell">
        <Navbar
          currentView={currentView}
          activeSection={activeSection}
          onNavigate={handleNavigate}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        <div className="scroll-progress-track" aria-hidden="true">
          <div ref={scrollProgressRef} className="scroll-progress-fill" />
        </div>

        <main className="main-content">
          {currentView === 'home' && (
            <Home
              onStartCheck={() => handleNavigate('detection')}
              onNavigateSection={(sec) => handleNavigate('home', sec)}
            />
          )}

          {currentView === 'detection' && (
            <Detection
              draft={detectionDraft}
              onDraftChange={setDetectionDraft}
              assessment={fuzzyAssessment}
              onAssessmentChange={setFuzzyAssessment}
              onOpenFuzzyDetail={() => handleNavigate('fuzzy-detail')}
              onBackHome={() => handleNavigate('home', 'top')}
            />
          )}

          {currentView === 'fuzzy-detail' && (
            <FuzzyDetail
              assessment={fuzzyAssessment}
              onBackToDetection={() => handleNavigate('detection')}
            />
          )}
        </main>

        <Footer onNavigate={handleNavigate} />
      </div>
    </MotionConfig>
  );
}
