<?php

namespace App\Services;

class KidneyTipsCurator
{
    /**
     * Menyusun rekomendasi tips & trik pencegahan maupun penanganan berbasis artikel resmi
     * secara dinamis berdasarkan kategori risiko, status gejala berat, dan faktor dominan.
     *
     * @param  array<int, string>  $faktorDominan
     * @return array<int, array{
     *     judul_tips: string,
     *     deskripsi_praktis: string,
     *     kategori_tindakan: string,
     *     nama_sumber: string,
     *     judul_artikel_rujukan: string,
     *     url_sumber: string,
     *     pemicu?: string
     * }>
     */
    public function curate(string $kategoriRisiko, bool $peringatanGejalaBerat, array $faktorDominan = []): array
    {
        $tips = [];

        if ($peringatanGejalaBerat || $kategoriRisiko === 'Tinggi') {
            $tips = $this->getHighRiskTips($peringatanGejalaBerat);
        } elseif ($kategoriRisiko === 'Sedang') {
            $tips = $this->getMediumRiskTips();
        } else {
            $tips = $this->getLowRiskTips();
        }

        $factorMap = $this->getDominantFactorTips();
        foreach ($faktorDominan as $factorKey) {
            if (isset($factorMap[$factorKey])) {
                $tips[] = $factorMap[$factorKey];
            }
        }

        return $tips;
    }

    /**
     * Daftar lengkap sitasi pedoman klinis resmi untuk footer referensi.
     *
     * @return array<int, array{
     *     kode: string,
     *     judul: string,
     *     penerbit: string,
     *     peran: string,
     *     url: string
     * }>
     */
    public function getClinicalReferences(): array
    {
        return [
            [
                'kode' => 'KDIGO 2024',
                'judul' => 'KDIGO 2024 Clinical Practice Guideline for the Evaluation and Management of Chronic Kidney Disease',
                'penerbit' => 'Kidney Disease: Improving Global Outcomes (KDIGO)',
                'peran' => 'Rujukan evaluasi gejala klinis, klasifikasi tekanan darah (Ch. 3.1), skrining albuminuria/eGFR (Ch. 1.1–1.2), dan tanda bahaya medis (Ch. 5.1).',
                'url' => 'https://kdigo.org/guidelines/ckd-evaluation-and-management/',
            ],
            [
                'kode' => 'Kemenkes RI (PNPK PGK & P2PTM)',
                'judul' => 'PNPK Tata Laksana Penyakit Ginjal Kronik (2023) & Pedoman Pengendalian Hipertensi P2PTM',
                'penerbit' => 'Kementerian Kesehatan Republik Indonesia',
                'peran' => 'Rujukan klasifikasi hipertensi, faktor risiko metabolik, pembatasan natrium harian (<2 g natrium / ±1 sdt garam), dan edukasi GERMAS.',
                'url' => 'https://p2ptm.kemkes.go.id',
            ],
            [
                'kode' => 'SCORED (Bang et al., 2007)',
                'judul' => 'Screening for Occult Renal Disease (SCORED): Development and Validation of a Simple Questionnaire',
                'penerbit' => 'Archives of Internal Medicine, 167(4): 374–381',
                'peran' => 'Rujukan pembobotan klinis faktor usia, hipertensi, diabetes, keluhan berkemih, dan gejala sistemik tubuh (Table 2).',
                'url' => 'https://doi.org/10.1001/archinte.167.4.374',
            ],
            [
                'kode' => 'National Kidney Foundation',
                'judul' => 'Kidney Risk Quiz & Patient Kidney Health Prevention Guide',
                'penerbit' => 'National Kidney Foundation (NKF)',
                'peran' => 'Rujukan skrining mandiri riwayat kesehatan keluarga, penggunaan NSAID, dan langkah pencegahan penyakit ginjal.',
                'url' => 'https://www.kidney.org/kidney-quiz',
            ],
        ];
    }

    /**
     * @return array<int, array<string, string>>
     */
    protected function getLowRiskTips(): array
    {
        return [
            [
                'judul_tips' => 'Jaga Hidrasi Tubuh Secara Seimbang',
                'deskripsi_praktis' => 'Minum air putih secara teratur sepanjang hari (umumnya sekitar 6–8 gelas atau disesuaikan aktivitas dan cuaca) agar urine tetap berwarna kuning pucat dan ginjal tidak bekerja terlalu berat menyaring sisa metabolisme.',
                'kategori_tindakan' => 'Pencegahan',
                'nama_sumber' => 'Kemenkes RI',
                'judul_artikel_rujukan' => 'Cegah dan Kendalikan Penyakit Ginjal dengan CERDIK dan PATUH',
                'url_sumber' => 'https://kemkes.go.id/id/%20cegah-dan-kendalikan-penyakit-ginjal-cerdik-dan-patuh',
            ],
            [
                'judul_tips' => 'Batasi Asupan Garam (<2 Gram Natrium / ±1 Sendok Teh Per Hari)',
                'deskripsi_praktis' => 'Kurangi penggunaan garam dapur berlebih, penyedap rasa tinggi natrium, makanan kaleng, serta camilan asin kemasan untuk menjaga tekanan darah stabil dan melindungi pembuluh darah halus ginjal.',
                'kategori_tindakan' => 'Pencegahan',
                'nama_sumber' => 'Halodoc',
                'judul_artikel_rujukan' => '7 Cara Agar Ginjal Sehat yang Mudah Dilakukan Setiap Hari',
                'url_sumber' => 'https://www.halodoc.com/artikel/7-cara-agar-ginjal-sehat-yang-mudah-dilakukan-setiap-hari',
            ],
            [
                'judul_tips' => 'Hindari Konsumsi Obat Pereda Nyeri (NSAID) Sembarangan',
                'deskripsi_praktis' => 'Jangan mengonsumsi obat antinyeri bebas (seperti ibuprofen, asam mefenamat, natrium diklofenak) atau jamu pegal linu secara rutin tanpa pengawasan dokter karena dapat mengganggu aliran darah ke ginjal.',
                'kategori_tindakan' => 'Pencegahan',
                'nama_sumber' => 'Alodokter',
                'judul_artikel_rujukan' => 'Penyakit Ginjal - Gejala, Penyebab, dan Pengobatan - Alodokter',
                'url_sumber' => 'https://www.alodokter.com/penyakit-ginjal',
            ],
        ];
    }

    /**
     * @return array<int, array<string, string>>
     */
    protected function getMediumRiskTips(): array
    {
        return [
            [
                'judul_tips' => 'Jadwalkan Pemeriksaan Fungsi Ginjal Dasar (eGFR & Tes Urine ACR)',
                'deskripsi_praktis' => 'Kunjungi puskesmas atau laboratorium klinik untuk melakukan pemeriksaan darah kreatinin serum (menghitung nilai eGFR) serta tes urine albumin/rasio albumin-kreatinin (UACR) guna mendeteksi gangguan ginjal secara objektif.',
                'kategori_tindakan' => 'Pengendalian',
                'nama_sumber' => 'Halodoc',
                'judul_artikel_rujukan' => 'Pentingnya Melakukan Pemeriksaan Fungsi Ginjal Secara Rutin',
                'url_sumber' => 'https://www.halodoc.com/artikel/pentingnya-melakukan-pemeriksaan-fungsi-ginjal-secara-rutin',
            ],
            [
                'judul_tips' => 'Pantau Tekanan Darah dan Gula Darah Secara Berkala',
                'deskripsi_praktis' => 'Catat hasil pemeriksaan tekanan darah (target sehat umumnya <120–130/80 mmHg sesuai arahan dokter) dan kadar gula darah puasa minimal sebulan sekali, karena hipertensi dan diabetes merupakan pemicu tersering gangguan ginjal.',
                'kategori_tindakan' => 'Pengendalian',
                'nama_sumber' => 'Kemenkes RI',
                'judul_artikel_rujukan' => 'Hipertensi Penyebab Utama Penyakit Jantung, Gagal Ginjal, dan Stroke',
                'url_sumber' => 'https://kemkes.go.id/id/hipertensi-penyebab-utama-penyakit-jantung-gagal-ginjal-dan-stroke',
            ],
            [
                'judul_tips' => 'Terapkan Pola Makan Ramah Ginjal & Kurangi Makanan Olahan',
                'deskripsi_praktis' => 'Prioritaskan makanan segar rumahan dengan garam rendah (<1 sendok teh/hari), batasi minuman berpemanis dan daging olahan, serta jaga aktivitas fisik ringan seperti jalan kaki 30 menit sehari.',
                'kategori_tindakan' => 'Pencegahan',
                'nama_sumber' => 'Halodoc',
                'judul_artikel_rujukan' => 'Penyakit Ginjal - Gejala, Penyebab, dan Pengobatan | Halodoc',
                'url_sumber' => 'https://www.halodoc.com/kesehatan/penyakit-ginjal',
            ],
        ];
    }

    /**
     * @return array<int, array<string, string>>
     */
    protected function getHighRiskTips(bool $peringatanGejalaBerat): array
    {
        $tips = [
            [
                'judul_tips' => 'Segera Konsultasi ke Dokter Umum atau Spesialis Penyakit Dalam (Sp.PD)',
                'deskripsi_praktis' => 'Jangan menunda pemeriksaan langsung dalam 1–3 hari ke depan (atau hari ini bila keluhan terasa berat). Dokter akan mengevaluasi kebutuhan pemeriksaan darah (ureum, kreatinin/eGFR), urinalisis lengkap, dan USG ginjal.',
                'kategori_tindakan' => 'Penanganan Medis',
                'nama_sumber' => 'Alodokter',
                'judul_artikel_rujukan' => 'Gagal Ginjal Kronis - Gejala, Penyebab, dan Pengobatan - Alodokter',
                'url_sumber' => 'https://www.alodokter.com/gagal-ginjal-kronis',
            ],
            [
                'judul_tips' => 'Catat Riwayat Gejala Harian & Seluruh Obat/Suplemen yang Dikonsumsi',
                'deskripsi_praktis' => 'Bawa daftar lengkap obat resep, obat warung pereda nyeri, suplemen, atau jamu yang Anda minum dalam beberapa bulan terakhir beserta catatan frekuensi buang air kecil dan hasil tensi terakhir saat menemui dokter.',
                'kategori_tindakan' => 'Penanganan Medis',
                'nama_sumber' => 'Halodoc',
                'judul_artikel_rujukan' => 'Gagal Ginjal Kronis - Gejala, Penyebab, dan Pengobatan | Halodoc',
                'url_sumber' => 'https://www.halodoc.com/kesehatan/gagal-ginjal-kronis',
            ],
            [
                'judul_tips' => 'Batasi Sementara Makanan Tinggi Natrium, Asin & Olahan',
                'deskripsi_praktis' => 'Sambil menunggu evaluasi dokter, hentikan makanan cepat saji, makanan instan tinggi garam, serta jangan menambah obat pereda nyeri atau suplemen apa pun tanpa izin tenaga medis.',
                'kategori_tindakan' => 'Pengendalian',
                'nama_sumber' => 'Alodokter',
                'judul_artikel_rujukan' => 'Gagal Ginjal Akut - Gejala, Penyebab, dan Pengobatan - Alodokter',
                'url_sumber' => 'https://www.alodokter.com/gagal-ginjal-akut',
            ],
        ];

        $redFlagTip = [
            'judul_tips' => 'Kenali Tanda Bahaya Darurat yang Memerlukan Penanganan UGD Segera',
            'deskripsi_praktis' => 'Segera menuju Instalasi Gawat Darurat (IGD) rumah sakit terdekat apabila mengalami urine berdarah segar, tidak bisa buang air kecil sama sekali, bengkak hebat disertai sesak napas, atau nyeri pinggang luar biasa disertai demam tinggi.',
            'kategori_tindakan' => 'Penanganan Medis',
            'nama_sumber' => 'Alodokter',
            'judul_artikel_rujukan' => 'Hematuria (Kencing Berdarah) - Gejala, Penyebab, dan Pengobatan - Alodokter',
            'url_sumber' => 'https://www.alodokter.com/hematuria',
        ];

        if ($peringatanGejalaBerat) {
            array_unshift($tips, $redFlagTip);
        } else {
            $tips[] = $redFlagTip;
        }

        return $tips;
    }

    /**
     * @return array<string, array<string, string>>
     */
    protected function getDominantFactorTips(): array
    {
        return [
            'tekanan_darah' => [
                'judul_tips' => 'Kendalikan Tekanan Darah Tinggi Secara Konsisten',
                'deskripsi_praktis' => 'Tekanan darah Anda berada di kategori waspada atau tinggi. Lakukan pengukuran tensi di jam yang sama setiap hari, batasi garam, kelola stres serta tidur cukup, dan patuhi jadwal obat antihipertensi bila sudah diresepkan dokter.',
                'kategori_tindakan' => 'Pengendalian',
                'nama_sumber' => 'Alodokter',
                'judul_artikel_rujukan' => 'Hipertensi - Gejala, Penyebab, dan Pengobatan - Alodokter',
                'url_sumber' => 'https://www.alodokter.com/hipertensi',
                'pemicu' => 'tekanan_darah',
            ],
            'nyeri_pinggang' => [
                'judul_tips' => 'Observasi Pola Nyeri Pinggang & Evaluasi Kemungkinan Batu atau Infeksi',
                'deskripsi_praktis' => 'Catat kapan nyeri pinggang muncul, apakah terasa tumpul atau tajam menjalar ke perut bawah, serta periksa apakah disertai demam atau perubahan warna urine. Hindari menahan buang air kecil dan konsultasikan untuk evaluasi USG saluran kemih bila menetap.',
                'kategori_tindakan' => 'Pengendalian',
                'nama_sumber' => 'Alodokter',
                'judul_artikel_rujukan' => 'Batu Ginjal - Gejala, Penyebab, dan Pengobatan - Alodokter',
                'url_sumber' => 'https://www.alodokter.com/batu-ginjal',
                'pemicu' => 'nyeri_pinggang',
            ],
            'keluhan_bak' => [
                'judul_tips' => 'Pantau Pola, Warna, dan Busa Urine Setiap Hari',
                'deskripsi_praktis' => 'Keluhan buang air kecil Anda cukup menonjol. Perhatikan apakah urine berbusa pekat yang sulit hilang (tanda awal protein bocor), keruh, berbau menyengat, atau membuat Anda sering terbangun malam hari, lalu sampaikan detail ini saat tes urinalisis di klinik.',
                'kategori_tindakan' => 'Pengendalian',
                'nama_sumber' => 'Alodokter',
                'judul_artikel_rujukan' => 'Kencing Berbusa - Gejala, Penyebab, dan Pengobatan - Alodokter',
                'url_sumber' => 'https://www.alodokter.com/kencing-berbusa',
                'pemicu' => 'keluhan_bak',
            ],
            'kondisi_tubuh' => [
                'judul_tips' => 'Waspadai Bengkak Tubuh & Kelelahan Berkepanjangan',
                'deskripsi_praktis' => 'Bengkak pada kaki/pergelangan/kelopak mata, rasa lemas terus-menerus, mual, atau penurunan nafsu makan dapat menandakan penumpukan cairan maupun sisa metabolisme. Segera konsultasikan ke dokter untuk cek darah lengkap, ureum, dan kreatinin.',
                'kategori_tindakan' => 'Penanganan Medis',
                'nama_sumber' => 'Alodokter',
                'judul_artikel_rujukan' => 'Edema - Gejala, Penyebab, dan Pengobatan - Alodokter',
                'url_sumber' => 'https://www.alodokter.com/edema',
                'pemicu' => 'kondisi_tubuh',
            ],
            'riwayat_kesehatan' => [
                'judul_tips' => 'Cegah Komplikasi Diabetes, Hipertensi Lama & Obat Antinyeri',
                'deskripsi_praktis' => 'Adanya riwayat gula darah tinggi, darah tinggi jangka panjang, riwayat batu/ISK, atau kebiasaan minum obat nyeri meningkatkan kerentanan ginjal. Lakukan kontrol penyakit penyerta secara disiplin dan skrining fungsi ginjal rutin minimal setahun sekali.',
                'kategori_tindakan' => 'Pengendalian',
                'nama_sumber' => 'Alodokter',
                'judul_artikel_rujukan' => 'Nefropati Diabetik - Gejala, Penyebab, dan Pengobatan - Alodokter',
                'url_sumber' => 'https://www.alodokter.com/nefropati-diabetik',
                'pemicu' => 'riwayat_kesehatan',
            ],
        ];
    }
}
