import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'motion/react';
import ArrowIcon from '../components/ArrowIcon';
import SplitWords from '../components/SplitWords';
import './Home.css';

gsap.registerPlugin(ScrollTrigger);

const CARD_VIEWPORT = { once: true, amount: 0.14 };

const CARD_HOVER = {
  y: -6,
  transition: { type: 'spring', stiffness: 320, damping: 24 }
};

const BANNER_HOVER = {
  y: -4,
  transition: { type: 'spring', stiffness: 300, damping: 24 }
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

  return (
    <section className="home-view" ref={containerRef}>
      {/* 1. HERO SECTION */}
      <div className="hero-section">
        <div className="container hero-container">
          <div className="hero-grid">
            <div className="hero-content">
              <motion.span
                className="pill-tag pill-yellow"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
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
                    <span className="hero-highlight">Ginjal Anda</span>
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
                Masalah ginjal sering datang tanpa terasa di awal. Luangkan dua menit
                untuk menjawab keluhan harian Anda, dapatkan gambaran tingkat risiko
                secara langsung dengan logika fuzzy, dan ketahui kapan waktu tepat berkonsultasi ke dokter.
              </motion.p>

              <motion.div
                className="hero-actions"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                <motion.button
                  type="button"
                  className="btn-primary"
                  onClick={onStartCheck}
                  whileHover={{ y: -2, scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  transition={BTN_SPRING}
                >
                  <span>Mulai Cek Sekarang</span>
                  <ArrowIcon />
                </motion.button>
                <motion.a
                  href="#cara-kerja"
                  className="btn-secondary"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateSection?.('cara-kerja');
                  }}
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  transition={BTN_SPRING}
                >
                  Pelajari Cara Kerja
                </motion.a>
              </motion.div>

              <motion.div
                className="hero-meta"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
              >
                <span>Gratis &amp; Tanpa Akun</span>
                <span>Analisis Logika Fuzzy Cepat</span>
                <span>Merujuk Panduan Kemenkes &amp; KDIGO</span>
              </motion.div>
            </div>

            <div className="bento-grid">
              <div className="bento-col">
                <motion.div
                  className="bento-card bento-blue"
                  initial={{ opacity: 0, y: 26, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.55, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={CARD_HOVER}
                >
                  <span className="bento-badge badge-translucent">
                    Indikator Risiko
                  </span>
                  <p className="bento-heading">Rendah &ndash; Tinggi</p>
                  <p className="bento-desc">
                    Skor persentase langsung terbaca lengkap dengan saran langkah lanjut ke dokter spesialis.
                  </p>
                </motion.div>

                <motion.div
                  className="bento-card bento-yellow"
                  initial={{ opacity: 0, y: 26, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.55, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={CARD_HOVER}
                >
                  <span className="bento-badge badge-solid-yellow">
                    Tanpa Login
                  </span>
                  <p className="bento-heading">Langsung Cek</p>
                  <p className="bento-desc">
                    Privasi Anda terjaga tanpa perlu mendaftar akun atau menyimpan data identitas sensitif.
                  </p>
                </motion.div>
              </div>

              <div className="bento-col bento-col-offset">
                <motion.div
                  className="bento-card bento-yellow"
                  initial={{ opacity: 0, y: 26, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.55, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={CARD_HOVER}
                >
                  <span className="bento-badge badge-solid-yellow">
                    Menyeluruh
                  </span>
                  <p className="bento-heading">3 Kondisi Utama</p>
                  <p className="bento-desc">
                    Pengecekan Ginjal Kronis, Batu Ginjal, dan Infeksi Saluran Kemih sekaligus dalam 1 form.
                  </p>
                </motion.div>

                <motion.div
                  className="bento-card bento-blue"
                  initial={{ opacity: 0, y: 26, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.55, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={CARD_HOVER}
                >
                  <span className="bento-badge badge-translucent">
                    Tanda Bahaya
                  </span>
                  <p className="bento-heading">Peringatan IGD</p>
                  <p className="bento-desc">
                    Deteksi cepat gejala darurat (anuria, nyeri luar biasa) untuk segera ditangani di IGD rumah sakit.
                  </p>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. SECTION: MENGENAL PENYAKIT GINJAL */}
      <div id="mengenal-ginjal" className="section-block section-border">
        <div className="container">
          <div className="section-header">
            <span className="section-pill pill-soft-blue">Edukasi Dasar</span>
            <SplitWords
              as="h2"
              className="section-title"
              reveal="scroll"
              text="Mengenal Penyakit Ginjal"
            />
            <p className="section-lead">
              Ginjal bekerja menyaring limbah dan menjaga keseimbangan cairan tubuh
              setiap hari. Pahami tiga kondisi utama berikut agar Anda lebih peka
              terhadap sinyal tubuh.
            </p>
          </div>

          <div className="edu-grid">
            <motion.article
              className="edu-card"
              initial={{ opacity: 0, y: 28, scale: 0.985 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={CARD_VIEWPORT}
              transition={{ duration: 0.52, delay: 0, ease: [0.22, 1, 0.36, 1] }}
              whileHover={CARD_HOVER}
            >
              <div>
                <span className="edu-badge badge-blue">Berkembang Perlahan</span>
                <SplitWords
                  as="h3"
                  className="card-title"
                  reveal="scroll"
                  text="Penyakit Ginjal Kronis (PGK)"
                />
                <p className="card-body">
                  Penurunan fungsi ginjal secara bertahap dalam jangka panjang, sering
                  dipicu tekanan darah tinggi (hipertensi) atau diabetes yang kurang terkontrol.
                </p>
              </div>
              <div className="edu-footer">
                <p className="edu-symptom-label label-blue">Gejala Umum</p>
                <p className="edu-symptom-text">
                  Mudah lelah berkepanjangan, bengkak di kaki atau wajah, urin berbusa
                  pekat, serta tekanan darah tinggi.
                </p>
              </div>
            </motion.article>

            <motion.article
              className="edu-card"
              initial={{ opacity: 0, y: 28, scale: 0.985 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={CARD_VIEWPORT}
              transition={{ duration: 0.52, delay: 0.09, ease: [0.22, 1, 0.36, 1] }}
              whileHover={CARD_HOVER}
            >
              <div>
                <span className="edu-badge badge-yellow">Perlu Penanganan Cepat</span>
                <SplitWords
                  as="h3"
                  className="card-title"
                  reveal="scroll"
                  text="Infeksi Ginjal & Saluran Kemih (ISK)"
                />
                <p className="card-body">
                  Infeksi bakteri pada saluran kemih yang dapat naik ke ginjal bila
                  dibiarkan tanpa penanganan antibiotik yang tepat dari dokter.
                </p>
              </div>
              <div className="edu-footer">
                <p className="edu-symptom-label">
                  <span className="label-yellow-highlight">Gejala Umum</span>
                </p>
                <p className="edu-symptom-text">
                  Terasa perih atau panas saat buang air kecil, urin keruh/berbau
                  menyengat, anyang-anyangan, serta demam menggigil.
                </p>
              </div>
            </motion.article>

            <motion.article
              className="edu-card"
              initial={{ opacity: 0, y: 28, scale: 0.985 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={CARD_VIEWPORT}
              transition={{ duration: 0.52, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              whileHover={CARD_HOVER}
            >
              <div>
                <span className="edu-badge badge-red">Nyeri Tajam Mendadak</span>
                <SplitWords
                  as="h3"
                  className="card-title"
                  reveal="scroll"
                  text="Batu Ginjal (Nefrolitiasis)"
                />
                <p className="card-body">
                  Endapan mineral dan garam yang mengeras di ginjal atau saluran kemih
                  karena kurang minum air putih, menghambat aliran urin.
                </p>
              </div>
              <div className="edu-footer">
                <p className="edu-symptom-label label-red">Gejala Umum</p>
                <p className="edu-symptom-text">
                  Nyeri tajam mendadak di pinggang/punggung bawah menjalar ke perut depan, urin
                  kemerahan, disertai mual muntah.
                </p>
              </div>
            </motion.article>
          </div>

          <motion.div
            className="danger-banner"
            initial={{ opacity: 0, y: 26, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={CARD_VIEWPORT}
            transition={{ duration: 0.52, ease: [0.22, 1, 0.36, 1] }}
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
              <p className="card-body">
                Jangan menunda pemeriksaan ke Instalasi Gawat Darurat (IGD) bila Anda
                mengalami <strong>tidak bisa buang air kecil sama sekali (anuria)</strong>,{' '}
                <strong>nyeri pinggang hebat tak tertahankan</strong>,{' '}
                <strong>demam tinggi disertai muntah-muntah</strong>, atau{' '}
                <strong>urin bercampur darah segar</strong>.
              </p>
            </div>
          </motion.div>
        </div>
      </div>

      {/* 3. SECTION: CARA KERJA KIDNOVA */}
      <div id="cara-kerja" className="section-block section-surface section-border">
        <div className="container">
          <div className="section-header">
            <span className="section-pill pill-white-blue">Alur Sederhana</span>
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
              Bagaimana sistem pakar KidNova membantu Anda mendeteksi risiko gangguan ginjal dalam 3 langkah mudah:
            </p>
          </div>

          <div className="steps-grid">
            <motion.div
              className="step-card"
              initial={{ opacity: 0, y: 28, scale: 0.985 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={CARD_VIEWPORT}
              transition={{ duration: 0.52, delay: 0, ease: [0.22, 1, 0.36, 1] }}
              whileHover={CARD_HOVER}
            >
              <p className="step-number step-blue">01</p>
              <SplitWords
                as="h3"
                className="card-title"
                reveal="scroll"
                text="Ceritakan Keluhan & Riwayat"
              />
              <p className="card-body">
                Isi kuesioner ringkas seputar usia, riwayat tekanan darah/gula, nyeri pinggang,
                kondisi fisik, dan keluhan saat buang air kecil.
              </p>
            </motion.div>

            <motion.div
              className="step-card"
              initial={{ opacity: 0, y: 28, scale: 0.985 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={CARD_VIEWPORT}
              transition={{ duration: 0.52, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              whileHover={CARD_HOVER}
            >
              <div className="step-badge-wrap">
                <span className="step-number-yellow">02</span>
              </div>
              <SplitWords
                as="h3"
                className="card-title"
                reveal="scroll"
                text="Perhitungan Logika Fuzzy"
              />
              <p className="card-body">
                Mesin penalaran Fuzzy Mamdani membaca derajat gejala bertingkat (ringan, sedang, berat)
                dan menghitung skor persentase risiko (0–100%).
              </p>
            </motion.div>

            <motion.div
              className="step-card"
              initial={{ opacity: 0, y: 28, scale: 0.985 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={CARD_VIEWPORT}
              transition={{ duration: 0.52, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              whileHover={CARD_HOVER}
            >
              <p className="step-number step-red">03</p>
              <SplitWords
                as="h3"
                className="card-title"
                reveal="scroll"
                text="Hasil, Saran & Artikel Resmi"
              />
              <p className="card-body">
                Terima ringkasan status (Hijau/Kuning/Merah), saran pemeriksaan dokter (eGFR, USG, Urinalisis),
                serta kartu bacaan dari lembaga kesehatan resmi.
              </p>
            </motion.div>
          </div>
        </div>
      </div>

      {/* 4. SECTION: TENTANG KIDNOVA */}
      <div id="tentang-kidnova" className="section-block section-border">
        <div className="container">
          <div className="section-header">
            <span className="section-pill pill-soft-blue">Tentang Platform</span>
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
              KidNova adalah sistem pakar berbasis web yang dirancang untuk melakukan skrining risiko dini
              dan memberikan edukasi kesehatan ginjal secara transparan, akurat, dan mudah dipahami masyarakat.
            </p>
          </div>

          <div className="about-grid">
            <motion.div
              className="about-card about-card-highlight"
              initial={{ opacity: 0, y: 28, scale: 0.985 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={CARD_VIEWPORT}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              whileHover={BANNER_HOVER}
            >
              <div className="about-card-badge">Tujuan Utama</div>
              <SplitWords
                as="h3"
                className="about-card-title"
                reveal="scroll"
                text="Mengapa KidNova Dibuat?"
              />
              <p className="about-card-desc">
                Sebagian besar penyakit ginjal tidak menunjukkan gejala mencolok pada tahap awal (sering disebut <em>silent disease</em>).{' '}
                KidNova hadir sebagai jembatan pencegahan agar masyarakat dapat menyadari gejala sejak dini sebelum terjadi komplikasi berat,{' '}
                sekaligus membekali pengguna dengan pertanyaan yang tepat saat berkonsultasi ke dokter.
              </p>
              <div className="about-stats-row">
                <div className="about-stat">
                  <span className="about-stat-num">3</span>
                  <span className="about-stat-label">Jenis Gangguan Ginjal</span>
                </div>
                <div className="about-stat">
                  <span className="about-stat-num">1</span>
                  <span className="about-stat-label">Deteksi Tanda Darurat</span>
                </div>
                <div className="about-stat">
                  <span className="about-stat-num">100%</span>
                  <span className="about-stat-label">Sumber Resmi Terpercaya</span>
                </div>
              </div>
            </motion.div>

            <motion.div
              className="about-card"
              initial={{ opacity: 0, y: 28, scale: 0.985 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={CARD_VIEWPORT}
              transition={{ duration: 0.52, delay: 0, ease: [0.22, 1, 0.36, 1] }}
              whileHover={CARD_HOVER}
            >
              <div className="about-card-badge badge-blue-outline">Teknologi Cerdas</div>
              <SplitWords
                as="h3"
                className="about-card-title"
                reveal="scroll"
                text="Kecerdasan Buatan Fuzzy Mamdani"
              />
              <p className="about-card-desc">
                Di dunia medis, gejala jarang sekali bersifat hitam-putih ("ya" atau "tidak").{' '}
                Dengan metode <strong>Fuzzy Mamdani</strong>, KidNova mengevaluasi tingkat keparahan gejala{' '}
                (ringan, sedang, berat) melalui fungsi keanggotaan dan defuzzifikasi titik berat (centroid){' '}
                sehingga hasil persentase risiko (0–100%) menjadi jauh lebih realistis dan humanis.
              </p>
            </motion.div>

            <motion.div
              className="about-card"
              initial={{ opacity: 0, y: 28, scale: 0.985 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={CARD_VIEWPORT}
              transition={{ duration: 0.52, delay: 0.09, ease: [0.22, 1, 0.36, 1] }}
              whileHover={CARD_HOVER}
            >
              <div className="about-card-badge badge-yellow-outline">Rujukan Ilmiah</div>
              <SplitWords
                as="h3"
                className="about-card-title"
                reveal="scroll"
                text="Pedoman Medis Terpercaya"
              />
              <p className="about-card-desc">
                Seluruh materi edukasi, batasan skala pertanyaan, dan rekomendasi pemeriksaan yang disajikan{' '}
                merujuk pada pedoman klinis resmi:
              </p>
              <ul className="about-check-list">
                <li>Kemenkes RI / Ayo Sehat (GERMAS Ginjal Sehat)</li>
                <li>PERNEFRI (Perhimpunan Nefrologi Indonesia)</li>
                <li>IAUI (Ikatan Ahli Urologi Indonesia)</li>
                <li>KDIGO (Kidney Disease: Improving Global Outcomes)</li>
                <li>WHO &amp; National Kidney Foundation (NKF)</li>
              </ul>
            </motion.div>

            <motion.div
              className="about-card"
              initial={{ opacity: 0, y: 28, scale: 0.985 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={CARD_VIEWPORT}
              transition={{ duration: 0.52, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
              whileHover={CARD_HOVER}
            >
              <div className="about-card-badge badge-navy-outline">Privasi &amp; Keamanan</div>
              <SplitWords
                as="h3"
                className="about-card-title"
                reveal="scroll"
                text="Privasi 100% Terjaga"
              />
              <p className="about-card-desc">
                Anda tidak diwajibkan mendaftarkan akun, email, ataupun nomor telepon untuk melakukan skrining.{' '}
                Data yang Anda masukkan digunakan murni untuk keperluan perhitungan fuzzy risiko secara langsung.
              </p>
            </motion.div>
          </div>

          <motion.div
            className="cta-banner"
            initial={{ opacity: 0, y: 28, scale: 0.985 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={CARD_VIEWPORT}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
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
              whileHover={{ y: -2, scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={BTN_SPRING}
            >
              <span>Mulai Cek Sekarang</span>
              <ArrowIcon />
            </motion.button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
