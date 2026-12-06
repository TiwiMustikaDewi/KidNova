export const PAIN_OPTIONS = [
  { score: 0, title: 'Tidak ada nyeri', label: 'tidak ada nyeri pinggang', tone: 'low' },
  { score: 2.5, title: 'Ringan / pegal sesekali', label: 'nyeri pinggang ringan atau pegal sesekali', tone: 'low' },
  { score: 5.0, title: 'Sedang / mengganggu aktivitas', label: 'nyeri pinggang sedang dan mengganggu', tone: 'medium' },
  { score: 8.5, title: 'Berat / tajam menjalar', label: 'nyeri pinggang berat dan tajam menjalar ke perut bawah', tone: 'high' }
];

export const URINE_OPTIONS = [
  { id: 'dysuria', text: 'Perih atau panas saat buang air kecil', weight: 2.5, label: 'perih atau panas saat buang air kecil' },
  { id: 'nocturia', text: 'Sering terbangun malam hari untuk kencing', weight: 2.0, label: 'sering buang air kecil malam hari' },
  { id: 'foamy', text: 'Air seni berbusa pekat tidak cepat hilang', weight: 3.0, label: 'air seni berbusa pekat' },
  { id: 'cloudy', text: 'Air seni keruh atau berbau menyengat', weight: 2.5, label: 'air seni keruh atau berbau menyengat' },
  { id: 'incomplete', text: 'Anyang-anyangan / terasa belum tuntas', weight: 2.5, label: 'anyang-anyangan atau tidak tuntas' },
  { id: 'oliguria', text: 'Jumlah air seni terasa berkurang drastis', weight: 3.5, label: 'jumlah air seni berkurang drastis' }
];

export const BODY_OPTIONS = [
  { id: 'edema', text: 'Kaki, pergelangan, atau wajah bengkak', weight: 3.5, label: 'bengkak di kaki atau wajah' },
  { id: 'fatigue', text: 'Mudah lelah atau lemas berkepanjangan', weight: 2.5, label: 'lemas berkepanjangan' },
  { id: 'nausea', text: 'Mual, muntah, atau perut tidak nyaman', weight: 2.5, label: 'mual atau muntah' },
  { id: 'appetite', text: 'Nafsu makan turun drastis', weight: 2.0, label: 'nafsu makan turun drastis' },
  { id: 'fever', text: 'Demam atau badan menggigil', weight: 3.0, label: 'demam atau menggigil' },
  { id: 'itch_cramp', text: 'Kulit gatal terus-menerus atau sering kram', weight: 2.0, label: 'kulit gatal atau sering kram' }
];

export const HISTORY_OPTIONS = [
  { id: 'diabetes', text: 'Memiliki diabetes / gula darah tinggi', weight: 3.5, label: 'riwayat diabetes atau gula darah tinggi' },
  { id: 'hypertension', text: 'Memiliki darah tinggi (hipertensi) lama', weight: 3.5, label: 'riwayat tekanan darah tinggi lama' },
  { id: 'nsaid', text: 'Sering minum obat nyeri bebas (NSAID) / jamu', weight: 2.5, label: 'konsumsi obat pereda nyeri rutin' },
  { id: 'prev_stone_uti', text: 'Pernah batu ginjal atau infeksi saluran kemih', weight: 2.5, label: 'riwayat batu ginjal atau infeksi saluran kemih' },
  { id: 'family_ckd', text: 'Ada keluarga dekat yang pernah sakit ginjal', weight: 2.0, label: 'riwayat keluarga penyakit ginjal' },
  { id: 'age_50', text: 'Usia saat ini 50 tahun ke atas', weight: 2.0, label: 'usia 50 tahun ke atas' }
];

export const RED_FLAG_OPTIONS = [
  { id: 'hematuria', text: 'Air seni berwarna merah segar atau tampak berdarah' },
  { id: 'anuria', text: 'Tidak bisa buang air kecil sama sekali dalam 12–24 jam terakhir' },
  { id: 'edema_dyspnea', text: 'Bengkak hebat di kaki atau wajah disertai sesak napas' }
];

export const UAS_TEST_CASES = [
  {
    id: 1,
    nama: 'Kasus 1: Ekstrem Bawah — Semua Normal / Sehat',
    kategori_uji: 'Ekstrem Bawah',
    manual_case: true,
    expected_kategori: 'Rendah',
    expected_red_flag: false,
    manual_centroid: 17.9505,
    vignet: 'Pria 28 thn, TD 110 mmHg, tanpa nyeri pinggang, tanpa keluhan BAK, tubuh bugar, tanpa riwayat penyakit.',
    input: {
      tekanan_darah: 1.3,
      nyeri_pinggang: 0.0,
      keluhan_bak: 0.0,
      kondisi_tubuh: 0.0,
      riwayat_kesehatan: 0.0,
      ada_gejala_bahaya: false
    },
    ui: {
      bpValue: 110,
      bpUnknown: false,
      painScore: 0,
      selectedUrine: [],
      selectedBody: [],
      selectedHistory: [],
      selectedRedFlags: []
    }
  },
  {
    id: 2,
    nama: 'Kasus 2: Ekstrem Bawah — Keluhan Ringan Minimal',
    kategori_uji: 'Ekstrem Bawah',
    manual_case: false,
    expected_kategori: 'Rendah',
    expected_red_flag: false,
    manual_centroid: 17.9505,
    vignet: 'Pria 35 thn, TD 120 mmHg, pegal pinggang ringan, tidak ada keluhan BAK, nafsu makan turun ringan, tanpa komorbid.',
    input: {
      tekanan_darah: 2.0,
      nyeri_pinggang: 2.5,
      keluhan_bak: 0.0,
      kondisi_tubuh: 2.0,
      riwayat_kesehatan: 0.0,
      ada_gejala_bahaya: false
    },
    ui: {
      bpValue: 120,
      bpUnknown: false,
      painScore: 2.5,
      selectedUrine: [],
      selectedBody: ['appetite'],
      selectedHistory: [],
      selectedRedFlags: []
    }
  },
  {
    id: 3,
    nama: 'Kasus 3: Normal — Faktor Risiko Tunggal Terkendali',
    kategori_uji: 'Normal',
    manual_case: false,
    expected_kategori: 'Rendah',
    expected_red_flag: false,
    manual_centroid: 18.4515,
    vignet: 'Wanita 46 thn, TD 125 mmHg, tanpa nyeri, sering BAK malam hari (nokturia), fisik baik, riwayat keluarga CKD.',
    input: {
      tekanan_darah: 2.75,
      nyeri_pinggang: 0.0,
      keluhan_bak: 2.0,
      kondisi_tubuh: 0.0,
      riwayat_kesehatan: 2.0,
      ada_gejala_bahaya: false
    },
    ui: {
      bpValue: 125,
      bpUnknown: false,
      painScore: 0,
      selectedUrine: ['nocturia'],
      selectedBody: [],
      selectedHistory: ['family_ckd'],
      selectedRedFlags: []
    }
  },
  {
    id: 4,
    nama: 'Kasus 4: Transisi Rendah–Sedang (Overlap TD Waspada + BAK Berbusa)',
    kategori_uji: 'Transisi Antar-Himpunan',
    manual_case: true,
    expected_kategori: 'Sedang',
    expected_red_flag: false,
    manual_centroid: 41.0473,
    vignet: 'Wanita 54 thn, TD 133 mmHg, pegal ringan, urine berbusa + nokturia, lemas, riwayat NSAID + batu ginjal/ISK.',
    input: {
      tekanan_darah: 4.0,
      nyeri_pinggang: 2.5,
      keluhan_bak: 5.0,
      kondisi_tubuh: 2.5,
      riwayat_kesehatan: 5.0,
      ada_gejala_bahaya: false
    },
    ui: {
      bpValue: 133,
      bpUnknown: false,
      painScore: 2.5,
      selectedUrine: ['foamy', 'nocturia'],
      selectedBody: ['fatigue'],
      selectedHistory: ['nsaid', 'prev_stone_uti'],
      selectedRedFlags: []
    }
  },
  {
    id: 5,
    nama: 'Kasus 5: Transisi Multi-Himpunan (Overlap 32 Aturan Aktif)',
    kategori_uji: 'Transisi Antar-Himpunan',
    manual_case: false,
    expected_kategori: 'Sedang',
    expected_red_flag: false,
    manual_centroid: 58.6953,
    vignet: 'Pria 56 thn, TD ~135 mmHg, nyeri pinggang transisi, keluhan BAK campuran (urine berbusa), lemas/bengkak ringan, riwayat hipertensi.',
    input: {
      tekanan_darah: 4.2,
      nyeri_pinggang: 4.2,
      keluhan_bak: 6.2,
      kondisi_tubuh: 4.2,
      riwayat_kesehatan: 4.2,
      ada_gejala_bahaya: false
    },
    ui: {
      bpValue: 135,
      bpUnknown: false,
      painScore: 5.0,
      selectedUrine: ['foamy', 'cloudy'],
      selectedBody: ['edema'],
      selectedHistory: ['hypertension', 'age_50'],
      selectedRedFlags: []
    }
  },
  {
    id: 6,
    nama: 'Kasus 6: Risiko Sedang — Komorbid Metabolik + Proteinuria Awal',
    kategori_uji: 'Sedang (Komorbid)',
    manual_case: false,
    expected_kategori: 'Sedang',
    expected_red_flag: false,
    manual_centroid: 55.0,
    vignet: 'Pria 58 thn, TD 140 mmHg, pegal ringan, urine berbusa + nokturia, mudah lemas, diabetes + usia >= 50 thn.',
    input: {
      tekanan_darah: 5.0,
      nyeri_pinggang: 2.5,
      keluhan_bak: 5.0,
      kondisi_tubuh: 2.5,
      riwayat_kesehatan: 5.5,
      ada_gejala_bahaya: false
    },
    ui: {
      bpValue: 140,
      bpUnknown: false,
      painScore: 2.5,
      selectedUrine: ['foamy', 'nocturia'],
      selectedBody: ['fatigue'],
      selectedHistory: ['diabetes', 'age_50'],
      selectedRedFlags: []
    }
  },
  {
    id: 7,
    nama: 'Kasus 7: Transisi Sedang–Tinggi — Hipertensi + BAK & Tubuh Berat',
    kategori_uji: 'Transisi Sedang-Tinggi',
    manual_case: false,
    expected_kategori: 'Tinggi',
    expected_red_flag: false,
    manual_centroid: 84.3251,
    vignet: 'Wanita 62 thn, TD 155 mmHg, nyeri sedang, berbusa + oliguria, bengkak + demam, hipertensi + diabetes + usia >= 50 thn.',
    input: {
      tekanan_darah: 6.5,
      nyeri_pinggang: 5.0,
      keluhan_bak: 6.5,
      kondisi_tubuh: 6.5,
      riwayat_kesehatan: 9.0,
      ada_gejala_bahaya: false
    },
    ui: {
      bpValue: 155,
      bpUnknown: false,
      painScore: 5.0,
      selectedUrine: ['foamy', 'oliguria'],
      selectedBody: ['edema', 'fever'],
      selectedHistory: ['diabetes', 'hypertension', 'age_50'],
      selectedRedFlags: []
    }
  },
  {
    id: 8,
    nama: 'Kasus 8: Risiko Tinggi — Kombinasi Kritis BAK + Kondisi Tubuh',
    kategori_uji: 'Tinggi (Simptomatik)',
    manual_case: false,
    expected_kategori: 'Tinggi',
    expected_red_flag: false,
    manual_centroid: 85.1583,
    vignet: 'Pria 44 thn, TD 127 mmHg, pegal ringan, urine berbusa + oliguria + keruh, bengkak + lemas + mual, konsumsi NSAID/jamu.',
    input: {
      tekanan_darah: 3.0,
      nyeri_pinggang: 2.5,
      keluhan_bak: 9.0,
      kondisi_tubuh: 8.5,
      riwayat_kesehatan: 2.5,
      ada_gejala_bahaya: false
    },
    ui: {
      bpValue: 127,
      bpUnknown: false,
      painScore: 2.5,
      selectedUrine: ['foamy', 'oliguria', 'cloudy'],
      selectedBody: ['edema', 'fatigue', 'nausea'],
      selectedHistory: ['nsaid'],
      selectedRedFlags: []
    }
  },
  {
    id: 9,
    nama: 'Kasus 9: Ekstrem Atas — Multi-Faktor Berat & Komorbid Lengkap',
    kategori_uji: 'Ekstrem Atas',
    manual_case: false,
    expected_kategori: 'Tinggi',
    expected_red_flag: false,
    manual_centroid: 85.9347,
    vignet: 'Pria 72 thn, TD 190 mmHg, nyeri pinggang berat, seluruh gejala BAK & tubuh lengkap, DM + HT + NSAID + usia >= 50 thn.',
    input: {
      tekanan_darah: 9.5,
      nyeri_pinggang: 8.5,
      keluhan_bak: 10.0,
      kondisi_tubuh: 10.0,
      riwayat_kesehatan: 10.0,
      ada_gejala_bahaya: false
    },
    ui: {
      bpValue: 190,
      bpUnknown: false,
      painScore: 8.5,
      selectedUrine: ['dysuria', 'nocturia', 'foamy', 'cloudy', 'incomplete', 'oliguria'],
      selectedBody: ['edema', 'fatigue', 'nausea', 'appetite', 'fever', 'itch_cramp'],
      selectedHistory: ['diabetes', 'hypertension', 'nsaid', 'prev_stone_uti', 'family_ckd', 'age_50'],
      selectedRedFlags: []
    }
  },
  {
    id: 10,
    nama: 'Kasus 10: Red Flag Override IGD — Hematuria Akut (Skor Input Rendah)',
    kategori_uji: 'Red Flag Darurat',
    manual_case: false,
    expected_kategori: 'Tinggi',
    expected_red_flag: true,
    manual_centroid: 17.9505,
    vignet: 'Pria 32 thn, TD 118 mmHg, pegal ringan, nokturia ringan, fisik normal, riwayat batu ginjal, TAPI urine berdarah segar.',
    input: {
      tekanan_darah: 1.87,
      nyeri_pinggang: 2.5,
      keluhan_bak: 2.0,
      kondisi_tubuh: 0.0,
      riwayat_kesehatan: 2.5,
      ada_gejala_bahaya: true
    },
    ui: {
      bpValue: 118,
      bpUnknown: false,
      painScore: 2.5,
      selectedUrine: ['nocturia'],
      selectedBody: [],
      selectedHistory: ['prev_stone_uti'],
      selectedRedFlags: ['hematuria']
    }
  }
];

export function systolicToFuzzyScore(bpValue, bpUnknown = false) {
  if (bpUnknown) {
    return 2.0;
  }
  const bp = Math.max(90, Math.min(200, Number(bpValue) || 120));
  let score = 2.0;
  if (bp <= 120) {
    score = ((bp - 90) / 30) * 2.0;
  } else if (bp <= 140) {
    score = 2.0 + ((bp - 120) / 20) * 3.0;
  } else if (bp <= 180) {
    score = 5.0 + ((bp - 140) / 40) * 4.0;
  } else {
    score = 9.0 + ((bp - 180) / 20) * 1.0;
  }
  return Math.round(Math.max(0, Math.min(10, score)) * 100) / 100;
}

const CLINICAL_WEIGHTS = {
  td: 1.0,
  nyeri: 1.0,
  bak: 1.3,
  tubuh: 1.2,
  riwayat: 1.3
};

const VARIABLE_DEFS = [
  {
    key: 'tekanan_darah',
    label: 'Tekanan Darah',
    terms: ['normal', 'waspada', 'tinggi'],
    term_labels: { normal: 'Normal', waspada: 'Waspada', tinggi: 'Tinggi' },
    citation: 'KDIGO 2024 Chapter 3.4 (Rec. 3.4.1) & SCORED Table 2'
  },
  {
    key: 'nyeri_pinggang',
    label: 'Nyeri Pinggang',
    terms: ['ringan', 'sedang', 'berat'],
    term_labels: { ringan: 'Ringan', sedang: 'Sedang', berat: 'Berat' },
    citation: 'KDIGO 2024 Chapter 5.2 (Fig. 49) — Evaluasi Nyeri Pinggang'
  },
  {
    key: 'keluhan_bak',
    label: 'Keluhan Buang Air Kecil',
    terms: ['ringan', 'sedang', 'berat'],
    term_labels: { ringan: 'Ringan', sedang: 'Sedang', berat: 'Berat' },
    citation: 'KDIGO 2024 Chapter 1.3 (Albuminuria) & SCORED Table 2'
  },
  {
    key: 'kondisi_tubuh',
    label: 'Kondisi Tubuh',
    terms: ['ringan', 'sedang', 'berat'],
    term_labels: { ringan: 'Ringan', sedang: 'Sedang', berat: 'Berat' },
    citation: 'KDIGO 2024 Chapter 5.2 (Fig. 49) & SCORED Table 2'
  },
  {
    key: 'riwayat_kesehatan',
    label: 'Riwayat Kesehatan',
    terms: ['rendah', 'sedang', 'tinggi'],
    term_labels: { rendah: 'Rendah', sedang: 'Sedang', tinggi: 'Tinggi' },
    citation: 'KDIGO 2024 Chapter 1.1 (Table 5), Chapter 4.1.3 & SCORED Table 2'
  }
];

const OUTPUT_TERM_LABELS = {
  rendah: 'Rendah',
  sedang: 'Sedang',
  tinggi: 'Tinggi'
};

export function trapmf(x, a, b, c, d) {
  if (x <= a && a < b) return 0;
  if (x >= d && c < d) return 0;
  if (x >= b && x <= c) return 1;
  if (x > a && x < b) return (x - a) / (b - a);
  if (x > c && x < d) return (d - x) / (d - c);
  return 0;
}

export function trimf(x, a, b, c) {
  if (x <= a || x >= c) return 0;
  if (x === b) return 1;
  if (x > a && x < b) return (x - a) / (b - a);
  return (c - x) / (c - b);
}

const DEFAULT_REFERENCES = [
  {
    kode: 'KDIGO 2024',
    judul: 'KDIGO 2024 Clinical Practice Guideline for the Evaluation and Management of Chronic Kidney Disease',
    penerbit: 'Kidney Disease: Improving Global Outcomes (KDIGO)',
    peran: 'Rujukan klasifikasi tekanan darah (Ch. 3.4 Rec. 3.4.1), skrining albuminuria/eGFR (Ch. 1.3), gejala uremik (Ch. 5.2 Fig. 49), serta riwayat risiko & tanda bahaya (Ch. 1.1 Table 5, Ch. 4.1.3, Ch. 5.1).',
    url: 'https://kdigo.org/guidelines/ckd-evaluation-and-management/'
  },
  {
    kode: 'SCORED (Bang et al., 2007)',
    judul: 'Screening for Occult Renal Disease (SCORED): Development and Validation of a Simple Questionnaire',
    penerbit: 'Archives of Internal Medicine, 167(4): 374–381',
    peran: 'Rujukan pembobotan klinis faktor usia, hipertensi, diabetes, keluhan berkemih (proteinuria), dan gejala sistemik tubuh (Table 2).',
    url: 'https://doi.org/10.1001/archinte.167.4.374'
  }
];

function curateLocalTips(kategoriRisiko, peringatanGejalaBerat, faktorDominan) {
  let tips = [];
  if (peringatanGejalaBerat || kategoriRisiko === 'Tinggi') {
    tips = [
      {
        judul_tips: 'Gagal Ginjal Kronis: Gejala Lanjut, Diagnosis Dokter, dan Tata Laksana Medis',
        deskripsi_praktis: 'Jadwalkan pemeriksaan langsung dalam 1–3 hari ke depan untuk evaluasi laboratorium darah (ureum, kreatinin/eGFR), urinalisis lengkap, dan USG ginjal bila diperlukan.',
        kategori_tindakan: 'Penanganan',
        nama_sumber: 'Alodokter',
        judul_artikel_rujukan: 'Gagal Ginjal Kronis - Gejala, Penyebab, dan Pengobatan - Alodokter',
        url_sumber: 'https://www.alodokter.com/gagal-ginjal-kronis'
      },
      {
        judul_tips: 'Panduan Penanganan Gagal Ginjal Kronis dan Pencegahan Komplikasi Lanjut',
        deskripsi_praktis: 'Siapkan daftar lengkap obat resep, obat pereda nyeri bebas, suplemen, atau jamu beserta catatan pola berkemih dan tekanan darah terakhir sebelum bertemu dokter.',
        kategori_tindakan: 'Penanganan',
        nama_sumber: 'Halodoc',
        judul_artikel_rujukan: 'Gagal Ginjal Kronis - Gejala, Penyebab, dan Pengobatan | Halodoc',
        url_sumber: 'https://www.halodoc.com/kesehatan/gagal-ginjal-kronis'
      },
      {
        judul_tips: 'Gagal Ginjal Akut: Penurunan Volume Urine Drastis dan Penanganan Segera',
        deskripsi_praktis: 'Sambil menunggu evaluasi dokter, kurangi makanan asin/instan, hindari obat antinyeri bebas tanpa resep, dan pantau jumlah urine harian.',
        kategori_tindakan: 'Penanganan',
        nama_sumber: 'Alodokter',
        judul_artikel_rujukan: 'Gagal Ginjal Akut - Gejala, Penyebab, dan Pengobatan - Alodokter',
        url_sumber: 'https://www.alodokter.com/gagal-ginjal-akut'
      }
    ];
    if (peringatanGejalaBerat) {
      tips.unshift({
        judul_tips: 'Hematuria (Kencing Berdarah): Penyebab Darurat dan Kapan Harus Segera ke IGD',
        deskripsi_praktis: 'Segera menuju Instalasi Gawat Darurat (IGD) apabila mengalami urine berdarah, tidak bisa buang air kecil sama sekali, atau bengkak hebat disertai sesak napas.',
        kategori_tindakan: 'Penanganan',
        nama_sumber: 'Alodokter',
        judul_artikel_rujukan: 'Hematuria - Gejala, Penyebab, dan Pengobatan - Alodokter',
        url_sumber: 'https://www.alodokter.com/hematuria'
      });
    }
  } else if (kategoriRisiko === 'Sedang') {
    tips = [
      {
        judul_tips: 'Pentingnya Melakukan Pemeriksaan Fungsi Ginjal Secara Rutin',
        deskripsi_praktis: 'Kunjungi puskesmas atau laboratorium klinik untuk memeriksa kadar ureum, kreatinin serum (eGFR), dan tes urine lengkap sebagai deteksi dini objektif.',
        kategori_tindakan: 'Pengendalian',
        nama_sumber: 'Halodoc',
        judul_artikel_rujukan: 'Pentingnya Melakukan Pemeriksaan Fungsi Ginjal Secara Rutin',
        url_sumber: 'https://www.halodoc.com/artikel/pentingnya-melakukan-pemeriksaan-fungsi-ginjal-secara-rutin'
      },
      {
        judul_tips: 'Hipertensi Penyebab Utama Penyakit Jantung, Gagal Ginjal, dan Stroke',
        deskripsi_praktis: 'Lakukan pengecekan tekanan darah dan gula darah secara rutin karena keduanya merupakan pemicu utama gangguan fungsi ginjal.',
        kategori_tindakan: 'Pengendalian',
        nama_sumber: 'Kemenkes RI',
        judul_artikel_rujukan: 'Hipertensi Penyebab Utama Penyakit Jantung, Gagal Ginjal, dan Stroke',
        url_sumber: 'https://kemkes.go.id/id/hipertensi-penyebab-utama-penyakit-jantung-gagal-ginjal-dan-stroke'
      },
      {
        judul_tips: 'Penyakit Ginjal: Jenis Keluhan, Tes Diagnostik, dan Perawatan Mandiri',
        deskripsi_praktis: 'Utamakan makanan segar rendah garam (<1 sendok teh/hari), batasi minuman manis, serta rutin beraktivitas fisik ringan.',
        kategori_tindakan: 'Pengendalian',
        nama_sumber: 'Halodoc',
        judul_artikel_rujukan: 'Penyakit Ginjal - Gejala, Penyebab, dan Pengobatan | Halodoc',
        url_sumber: 'https://www.halodoc.com/kesehatan/penyakit-ginjal'
      }
    ];
  } else {
    tips = [
      {
        judul_tips: '7 Cara Agar Ginjal Sehat yang Mudah Dilakukan Setiap Hari',
        deskripsi_praktis: 'Minum air putih secara teratur sepanjang hari agar urine berwarna kuning pucat jernih dan fungsi penyaringan ginjal tetap optimal.',
        kategori_tindakan: 'Pencegahan',
        nama_sumber: 'Halodoc',
        judul_artikel_rujukan: '7 Cara Agar Ginjal Sehat yang Mudah Dilakukan Setiap Hari',
        url_sumber: 'https://www.halodoc.com/artikel/7-cara-agar-ginjal-sehat-yang-mudah-dilakukan-setiap-hari'
      },
      {
        judul_tips: 'Cegah dan Kendalikan Penyakit Ginjal dengan CERDIK dan PATUH',
        deskripsi_praktis: 'Kurangi garam dapur berlebih dan makanan olahan kemasan, rutin berolahraga, dan jaga tekanan darah tetap stabil.',
        kategori_tindakan: 'Pencegahan',
        nama_sumber: 'Kemenkes RI',
        judul_artikel_rujukan: 'Cegah dan Kendalikan Penyakit Ginjal dengan CERDIK dan PATUH',
        url_sumber: 'https://kemkes.go.id/id/%20cegah-dan-kendalikan-penyakit-ginjal-cerdik-dan-patuh'
      },
      {
        judul_tips: 'Mengenal Penyakit Ginjal: Gejala Awal, Penyebab, dan Langkah Pencegahannya',
        deskripsi_praktis: 'Hindari minum obat antinyeri bebas (NSAID) atau jamu pegal linu secara rutin tanpa pengawasan dokter.',
        kategori_tindakan: 'Pencegahan',
        nama_sumber: 'Alodokter',
        judul_artikel_rujukan: 'Penyakit Ginjal - Gejala, Penyebab, dan Pengobatan - Alodokter',
        url_sumber: 'https://www.alodokter.com/penyakit-ginjal'
      }
    ];
  }

  const factorTips = {
    tekanan_darah: {
      judul_tips: 'Hipertensi: Gejala, Target Kontrol Tensi, dan Pencegahan Komplikasi Ginjal',
      deskripsi_praktis: 'Pantau tensi di waktu yang sama setiap hari, batasi garam, kelola stres, dan patuhi terapi dokter bila diresepkan.',
      kategori_tindakan: 'Pengendalian',
      nama_sumber: 'Alodokter',
      judul_artikel_rujukan: 'Hipertensi - Gejala, Penyebab, dan Pengobatan - Alodokter',
      url_sumber: 'https://www.alodokter.com/hipertensi',
      pemicu: 'tekanan_darah'
    },
    nyeri_pinggang: {
      judul_tips: 'Batu Ginjal: Gejala Nyeri Pinggang Khas, Penyebab, dan Penanganannya',
      deskripsi_praktis: 'Catat waktu muncul dan penjalaran nyeri, hindari menahan BAK, dan periksakan ke dokter bila menetap.',
      kategori_tindakan: 'Pengendalian',
      nama_sumber: 'Alodokter',
      judul_artikel_rujukan: 'Batu Ginjal - Gejala, Penyebab, dan Pengobatan - Alodokter',
      url_sumber: 'https://www.alodokter.com/batu-ginjal',
      pemicu: 'nyeri_pinggang'
    },
    keluhan_bak: {
      judul_tips: 'Kencing Berbusa: Penyebab Medis, Risiko Proteinuria, dan Kapan Harus Periksa',
      deskripsi_praktis: 'Catat bila urine berbusa pekat, keruh, atau sering terbangun malam hari untuk dilaporkan saat tes urinalisis.',
      kategori_tindakan: 'Pengendalian',
      nama_sumber: 'Alodokter',
      judul_artikel_rujukan: 'Kencing Berbusa - Gejala, Penyebab, dan Pengobatan - Alodokter',
      url_sumber: 'https://www.alodokter.com/kencing-berbusa',
      pemicu: 'keluhan_bak'
    },
    kondisi_tubuh: {
      judul_tips: 'Edema (Pembengkakan pada Kaki & Wajah): Penyebab Retensi Cairan dan Solusinya',
      deskripsi_praktis: 'Bengkak kaki/wajah, lemas berkepanjangan, atau mual perlu segera dikonfirmasi lewat cek darah ureum & kreatinin.',
      kategori_tindakan: 'Pengendalian',
      nama_sumber: 'Alodokter',
      judul_artikel_rujukan: 'Edema - Gejala, Penyebab, dan Pengobatan - Alodokter',
      url_sumber: 'https://www.alodokter.com/edema',
      pemicu: 'kondisi_tubuh'
    },
    riwayat_kesehatan: {
      judul_tips: 'Nefropati Diabetik: Komplikasi Ginjal Akibat Diabetes dan Cara Mengendalikannya',
      deskripsi_praktis: 'Kontrol rutin gula darah dan tensi serta lakukan pemeriksaan fungsi ginjal minimal setahun sekali.',
      kategori_tindakan: 'Penanganan',
      nama_sumber: 'Alodokter',
      judul_artikel_rujukan: 'Nefropati Diabetik - Gejala, Penyebab, dan Pengobatan - Alodokter',
      url_sumber: 'https://www.alodokter.com/nefropati-diabetik',
      pemicu: 'riwayat_kesehatan'
    }
  };

  faktorDominan.forEach((key) => {
    if (factorTips[key]) {
      tips.push(factorTips[key]);
    }
  });

  return tips;
}

export function evaluateMamdaniLocal(inputs) {
  const crispInputs = {
    tekanan_darah: Math.round(Math.max(0, Math.min(10, Number(inputs.tekanan_darah) || 0)) * 100) / 100,
    nyeri_pinggang: Math.round(Math.max(0, Math.min(10, Number(inputs.nyeri_pinggang) || 0)) * 100) / 100,
    keluhan_bak: Math.round(Math.max(0, Math.min(10, Number(inputs.keluhan_bak) || 0)) * 100) / 100,
    kondisi_tubuh: Math.round(Math.max(0, Math.min(10, Number(inputs.kondisi_tubuh) || 0)) * 100) / 100,
    riwayat_kesehatan: Math.round(Math.max(0, Math.min(10, Number(inputs.riwayat_kesehatan) || 0)) * 100) / 100
  };
  const adaGejalaBahaya = Boolean(inputs.ada_gejala_bahaya);

  const fuzzification = {};
  VARIABLE_DEFS.forEach((varDef) => {
    const x = crispInputs[varDef.key];
    const [t0, t1, t2] = varDef.terms;
    fuzzification[varDef.key] = {
      [t0]: Math.round(trapmf(x, 0, 0, 2.5, 4.5) * 10000) / 10000,
      [t1]: Math.round(trimf(x, 3.0, 5.0, 7.0) * 10000) / 10000,
      [t2]: Math.round(trapmf(x, 5.5, 7.5, 10.0, 10.0) * 10000) / 10000
    };
  });

  const firedRules = [];
  const maxAlphas = { rendah: 0, sedang: 0, tinggi: 0 };
  let ruleId = 0;

  for (let iTd = 0; iTd < 3; iTd += 1) {
    const tTd = VARIABLE_DEFS[0].terms[iTd];
    const muTd = fuzzification.tekanan_darah[tTd];
    for (let iNyeri = 0; iNyeri < 3; iNyeri += 1) {
      const tNyeri = VARIABLE_DEFS[1].terms[iNyeri];
      const muNyeri = fuzzification.nyeri_pinggang[tNyeri];
      for (let iBak = 0; iBak < 3; iBak += 1) {
        const tBak = VARIABLE_DEFS[2].terms[iBak];
        const muBak = fuzzification.keluhan_bak[tBak];
        for (let iTubuh = 0; iTubuh < 3; iTubuh += 1) {
          const tTubuh = VARIABLE_DEFS[3].terms[iTubuh];
          const muTubuh = fuzzification.kondisi_tubuh[tTubuh];
          for (let iRiwayat = 0; iRiwayat < 3; iRiwayat += 1) {
            ruleId += 1;
            const tRiwayat = VARIABLE_DEFS[4].terms[iRiwayat];
            const muRiwayat = fuzzification.riwayat_kesehatan[tRiwayat];

            const alpha = Math.min(muTd, muNyeri, muBak, muTubuh, muRiwayat);
            if (alpha <= 0) continue;

            const totalBobot =
              Math.round(
                (iTd * CLINICAL_WEIGHTS.td +
                  iNyeri * CLINICAL_WEIGHTS.nyeri +
                  iBak * CLINICAL_WEIGHTS.bak +
                  iTubuh * CLINICAL_WEIGHTS.tubuh +
                  iRiwayat * CLINICAL_WEIGHTS.riwayat) *
                  100
              ) / 100;

            let consequent = 'rendah';
            if ((iBak === 2 && (iTubuh === 2 || iRiwayat === 2)) || totalBobot >= 6.8) {
              consequent = 'tinggi';
            } else if (totalBobot >= 3.2) {
              consequent = 'sedang';
            }

            if (alpha > maxAlphas[consequent]) {
              maxAlphas[consequent] = alpha;
            }

            firedRules.push({
              rule_id: ruleId,
              rule_text: `IF Tekanan Darah = ${VARIABLE_DEFS[0].term_labels[tTd]} AND Nyeri Pinggang = ${VARIABLE_DEFS[1].term_labels[tNyeri]} AND Keluhan BAK = ${VARIABLE_DEFS[2].term_labels[tBak]} AND Kondisi Tubuh = ${VARIABLE_DEFS[3].term_labels[tTubuh]} AND Riwayat Kesehatan = ${VARIABLE_DEFS[4].term_labels[tRiwayat]} THEN Tingkat Risiko = ${OUTPUT_TERM_LABELS[consequent]}`,
              consequent: OUTPUT_TERM_LABELS[consequent],
              consequent_key: consequent,
              alpha_predikat: Math.round(alpha * 10000) / 10000,
              total_bobot: totalBobot
            });
          }
        }
      }
    }
  }

  firedRules.sort((a, b) => b.alpha_predikat - a.alpha_predikat || a.rule_id - b.rule_id);

  let numerator = 0;
  let denominator = 0;
  for (let idx = 0; idx <= 1000; idx += 1) {
    const z = idx / 10;
    const muAgg = Math.max(
      Math.min(maxAlphas.rendah, trapmf(z, 0, 0, 25, 45)),
      Math.min(maxAlphas.sedang, trimf(z, 35, 55, 75)),
      Math.min(maxAlphas.tinggi, trapmf(z, 65, 80, 100, 100))
    );
    numerator += z * muAgg;
    denominator += muAgg;
  }

  const skorRisiko = denominator > 0 ? Math.round((numerator / denominator) * 100) / 100 : 20;
  const peringatanGejalaBerat = adaGejalaBahaya;
  let kategoriRisiko = 'Rendah';
  if (adaGejalaBahaya || skorRisiko >= 70) {
    kategoriRisiko = 'Tinggi';
  } else if (skorRisiko >= 40) {
    kategoriRisiko = 'Sedang';
  }

  const faktorDetail = VARIABLE_DEFS.filter((v) => crispInputs[v.key] >= 5.0)
    .map((v) => ({ key: v.key, label: v.label, score: crispInputs[v.key] }))
    .sort((a, b) => b.score - a.score);
  const faktorDominan = faktorDetail.map((item) => item.key);

  const xIn = [];
  const lowCurve = [];
  const midCurve = [];
  const highCurve = [];
  for (let i = 0; i <= 100; i += 1) {
    const x = Math.round((i / 10) * 10) / 10;
    xIn.push(x);
    lowCurve.push(Math.round(trapmf(x, 0, 0, 2.5, 4.5) * 10000) / 10000);
    midCurve.push(Math.round(trimf(x, 3.0, 5.0, 7.0) * 10000) / 10000);
    highCurve.push(Math.round(trapmf(x, 5.5, 7.5, 10.0, 10.0) * 10000) / 10000);
  }

  const inputVariables = {};
  VARIABLE_DEFS.forEach((v) => {
    inputVariables[v.key] = {
      label: v.label,
      citation: v.citation,
      terms: v.terms,
      term_labels: v.term_labels,
      sets: {
        [v.terms[0]]: lowCurve,
        [v.terms[1]]: midCurve,
        [v.terms[2]]: highCurve
      }
    };
  });

  const xOut = [];
  const outRendah = [];
  const outSedang = [];
  const outTinggi = [];
  const outAgg = [];
  for (let j = 0; j <= 500; j += 1) {
    const z = Math.round(j * 0.2 * 10) / 10;
    xOut.push(z);
    const r = trapmf(z, 0, 0, 25, 45);
    const s = trimf(z, 35, 55, 75);
    const t = trapmf(z, 65, 80, 100, 100);
    outRendah.push(Math.round(r * 10000) / 10000);
    outSedang.push(Math.round(s * 10000) / 10000);
    outTinggi.push(Math.round(t * 10000) / 10000);
    outAgg.push(
      Math.round(
        Math.max(
          Math.min(maxAlphas.rendah, r),
          Math.min(maxAlphas.sedang, s),
          Math.min(maxAlphas.tinggi, t)
        ) * 10000
      ) / 10000
    );
  }

  const factorPhrase =
    faktorDetail.length > 0
      ? faktorDetail.map((f) => f.label).join(', ')
      : 'tidak ada faktor keluhan menonjol';

  let ringkasanAnalisis = `Kondisi Anda terpantau dalam kategori risiko Rendah (${skorRisiko}%). Pertahankan pola hidrasi seimbang dan batasi garam harian.`;
  if (peringatanGejalaBerat) {
    ringkasanAnalisis = `Peringatan Gejala Berat (Red Flag) terdeteksi! Meskipun skor indeks risiko terhitung ${skorRisiko}%, adanya tanda bahaya klinis mewajibkan evaluasi medis segera di IGD. Faktor menonjol: ${factorPhrase}.`;
  } else if (kategoriRisiko === 'Tinggi') {
    ringkasanAnalisis = `Indeks indikasi risiko berada pada kategori Tinggi (${skorRisiko}%). Faktor pendorong utama: ${factorPhrase}. Disarankan segera berkonsultasi ke dokter untuk evaluasi fungsi ginjal menyeluruh.`;
  } else if (kategoriRisiko === 'Sedang') {
    ringkasanAnalisis = `Hasil analisis menunjukkan tingkat risiko Sedang (${skorRisiko}%). Faktor yang perlu diperhatikan: ${factorPhrase}. Jadwalkan pemeriksaan darah kreatinin/eGFR dan tes urine albumin.`;
  }

  return {
    source: 'local_mamdani_fallback',
    skor_persentase: skorRisiko,
    skor_risiko: skorRisiko,
    kategori_risiko: kategoriRisiko,
    peringatan_gejala_berat: peringatanGejalaBerat,
    ada_gejala_bahaya: adaGejalaBahaya,
    total_rules: 243,
    crisp_inputs: crispInputs,
    fuzzification,
    fired_rules: firedRules,
    faktor_dominan: faktorDominan,
    faktor_dominan_detail: faktorDetail,
    ringkasan_analisis: ringkasanAnalisis,
    tips_rekomendasi: curateLocalTips(kategoriRisiko, peringatanGejalaBerat, faktorDominan),
    artikel_terkait: curateLocalTips(kategoriRisiko, peringatanGejalaBerat, faktorDominan).map((tip) => ({
      judul: tip.judul_tips,
      ringkasan_tips: tip.deskripsi_praktis,
      kategori_artikel: tip.kategori_tindakan === 'Penanganan Medis' ? 'Penanganan' : tip.kategori_tindakan,
      target_risiko: peringatanGejalaBerat ? 'gejala_berat' : kategoriRisiko.toLowerCase(),
      target_faktor: tip.pemicu || 'umum',
      sumber_media: tip.nama_sumber,
      is_realtime: false,
      url_artikel: tip.url_sumber
    })),
    referensi_klinis: DEFAULT_REFERENCES,
    curve_data: {
      input: { x: xIn, variables: inputVariables },
      output: {
        x: xOut,
        rendah: outRendah,
        sedang: outSedang,
        tinggi: outTinggi,
        aggregated: outAgg,
        centroid: skorRisiko,
        max_alphas: {
          rendah: Math.round(maxAlphas.rendah * 10000) / 10000,
          sedang: Math.round(maxAlphas.sedang * 10000) / 10000,
          tinggi: Math.round(maxAlphas.tinggi * 10000) / 10000
        }
      }
    }
  };
}

export async function assessKidneyRisk(payload, apiEndpoint = '/api/skrining', signal = undefined) {
  try {
    const response = await fetch(apiEndpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(payload),
      signal
    });
    if (response.ok) {
      const json = await response.json();
      if (json && (json.data || json.hasil_deteksi)) {
        const base = json.data || json.hasil_deteksi;
        const skor = base.skor_persentase ?? base.skor_risiko ?? 0;
        return {
          ...base,
          skor_persentase: skor,
          skor_risiko: base.skor_risiko ?? skor,
          artikel_terkait: json.artikel_terkait || base.artikel_terkait || []
        };
      }
    }
  } catch (err) {
    if (err && err.name === 'AbortError') {
      throw err;
    }
  }
  return evaluateMamdaniLocal(payload);
}
