<?php

namespace Database\Seeders;

use App\Models\Article;
use Illuminate\Database\Seeder;

class ArticleSeeder extends Seeder
{
    /**
     * Seed verified Indonesian kidney health articles (Alodokter, Halodoc, Kemenkes RI).
     */
    public function run(): void
    {
        $articles = [
            // === RENDAH (PENCEGAHAN) ===
            [
                'judul' => '7 Cara Agar Ginjal Sehat yang Mudah Dilakukan Setiap Hari',
                'ringkasan_tips' => 'Penuhi kebutuhan air putih sekitar 8 gelas per hari (sesuai aktivitas), batasi konsumsi garam dan makanan olahan, rutin berolahraga minimal 30 menit, serta hindari kebiasaan menahan buang air kecil agar kerja penyaringan ginjal tetap ringan.',
                'kategori_artikel' => 'Pencegahan',
                'target_risiko' => 'rendah',
                'target_faktor' => 'umum',
                'sumber_media' => 'Halodoc',
                'is_realtime' => false,
                'url_artikel' => 'https://www.halodoc.com/artikel/7-cara-agar-ginjal-sehat-yang-mudah-dilakukan-setiap-hari',
            ],
            [
                'judul' => 'Cegah dan Kendalikan Penyakit Ginjal dengan CERDIK dan PATUH',
                'ringkasan_tips' => 'Terapkan pola hidup CERDIK dari Kemenkes RI: Cek kesehatan secara berkala, Enyahkan asap rokok, Rajin aktivitas fisik, Diet seimbang rendah garam dan gula, Istirahat cukup, serta Kelola stres untuk mencegah penyakit ginjal kronis.',
                'kategori_artikel' => 'Pencegahan',
                'target_risiko' => 'rendah',
                'target_faktor' => 'umum',
                'sumber_media' => 'Kemenkes RI',
                'is_realtime' => false,
                'url_artikel' => 'https://kemkes.go.id/id/%20cegah-dan-kendalikan-penyakit-ginjal-cerdik-dan-patuh',
            ],
            [
                'judul' => 'Mengenal Penyakit Ginjal: Gejala Awal, Penyebab, dan Langkah Pencegahannya',
                'ringkasan_tips' => 'Kenali faktor pemicu gangguan ginjal sejak dini serta hindari pemakaian obat pereda nyeri bebas (NSAID) atau jamu tanpa pengawasan medis agar pembuluh darah halus ginjal tetap terlindungi.',
                'kategori_artikel' => 'Pencegahan',
                'target_risiko' => 'rendah',
                'target_faktor' => 'umum',
                'sumber_media' => 'Alodokter',
                'is_realtime' => false,
                'url_artikel' => 'https://www.alodokter.com/penyakit-ginjal',
            ],
            [
                'judul' => 'Apa Itu Hipertensi? Kenali Cara Menjaga Tekanan Darah Tetap Ideal',
                'ringkasan_tips' => 'Pantau tekanan darah secara rutin dengan target normal di bawah 120/80 mmHg, kurangi asupan garam dapur, jaga berat badan ideal, dan kelola stres guna menjaga pembuluh darah ginjal tetap sehat.',
                'kategori_artikel' => 'Pencegahan',
                'target_risiko' => 'rendah',
                'target_faktor' => 'tekanan_darah',
                'sumber_media' => 'Halodoc',
                'is_realtime' => false,
                'url_artikel' => 'https://www.halodoc.com/kesehatan/hipertensi',
            ],

            // === SEDANG (PENGENDALIAN) ===
            [
                'judul' => 'Pentingnya Melakukan Pemeriksaan Fungsi Ginjal Secara Rutin (Ureum, Kreatinin, & Urinalisis)',
                'ringkasan_tips' => 'Pada tingkat risiko sedang, jadwalkan pemeriksaan laboratorium dasar berupa cek darah ureum, kreatinin (eGFR), dan tes urine lengkap untuk mendeteksi gangguan fungsi ginjal secara objektif sebelum muncul keluhan berat.',
                'kategori_artikel' => 'Pengendalian',
                'target_risiko' => 'sedang',
                'target_faktor' => 'umum',
                'sumber_media' => 'Halodoc',
                'is_realtime' => false,
                'url_artikel' => 'https://www.halodoc.com/artikel/pentingnya-melakukan-pemeriksaan-fungsi-ginjal-secara-rutin',
            ],
            [
                'judul' => 'Penyakit Ginjal: Jenis Keluhan, Tes Diagnostik, dan Perawatan Mandiri',
                'ringkasan_tips' => 'Pelajari tanda awal gangguan ginjal, kapan perlu melakukan pemeriksaan urine dan USG ginjal, serta perubahan pola makan rendah natrium untuk menjaga fungsi penyaringan ginjal.',
                'kategori_artikel' => 'Pengendalian',
                'target_risiko' => 'sedang',
                'target_faktor' => 'umum',
                'sumber_media' => 'Halodoc',
                'is_realtime' => false,
                'url_artikel' => 'https://www.halodoc.com/kesehatan/penyakit-ginjal',
            ],
            [
                'judul' => 'Hipertensi Penyebab Utama Penyakit Jantung, Gagal Ginjal, dan Stroke',
                'ringkasan_tips' => 'Tekanan darah tinggi yang dibiarkan tanpa kontrol mempercepat penyempitan dan kerusakan pembuluh darah ginjal. Catat tensi harian Anda, batasi garam (<1 sendok teh/hari), dan konsultasikan pengobatan hipertensi.',
                'kategori_artikel' => 'Pengendalian',
                'target_risiko' => 'sedang',
                'target_faktor' => 'tekanan_darah',
                'sumber_media' => 'Kemenkes RI',
                'is_realtime' => false,
                'url_artikel' => 'https://kemkes.go.id/id/hipertensi-penyebab-utama-penyakit-jantung-gagal-ginjal-dan-stroke',
            ],
            [
                'judul' => 'Hipertensi: Gejala, Target Kontrol Tensi, dan Pencegahan Komplikasi Ginjal',
                'ringkasan_tips' => 'Ukur tekanan darah di rumah pada jam yang sama setiap hari, batasi makanan asin/instan, hentikan kebiasaan merokok, dan patuhi terapi dokter bila tekanan darah menetap di atas 130/80 mmHg.',
                'kategori_artikel' => 'Pengendalian',
                'target_risiko' => 'sedang',
                'target_faktor' => 'tekanan_darah',
                'sumber_media' => 'Alodokter',
                'is_realtime' => false,
                'url_artikel' => 'https://www.alodokter.com/hipertensi',
            ],
            [
                'judul' => 'Batu Ginjal: Gejala Nyeri Pinggang Khas, Penyebab, dan Penanganannya',
                'ringkasan_tips' => 'Nyeri pinggang tajam yang menjalar ke perut bawah atau selangkangan dapat menjadi tanda batu ginjal. Cukupi minum air putih, hindari menahan kencing, dan periksa urinalisis atau USG bila nyeri berulang.',
                'kategori_artikel' => 'Pengendalian',
                'target_risiko' => 'sedang',
                'target_faktor' => 'nyeri_pinggang',
                'sumber_media' => 'Alodokter',
                'is_realtime' => false,
                'url_artikel' => 'https://www.alodokter.com/batu-ginjal',
            ],
            [
                'judul' => 'Sakit Pinggang: Membedakan Nyeri Otot Biasa dengan Gangguan Ginjal',
                'ringkasan_tips' => 'Amati lokasi nyeri di bawah tulang rusuk belakang serta gejala penyerta seperti demam, mual, atau perih saat berkemih agar Anda tahu kapan harus segera berkonsultasi ke dokter.',
                'kategori_artikel' => 'Pengendalian',
                'target_risiko' => 'sedang',
                'target_faktor' => 'nyeri_pinggang',
                'sumber_media' => 'Alodokter',
                'is_realtime' => false,
                'url_artikel' => 'https://www.alodokter.com/sakit-pinggang',
            ],
            [
                'judul' => 'Kencing Berbusa: Penyebab Medis, Risiko Proteinuria, dan Kapan Harus Periksa',
                'ringkasan_tips' => 'Urine berbusa pekat yang tidak cepat hilang bisa menandakan kebocoran protein (proteinuria) pada saringan ginjal. Segera lakukan tes urine di fasilitas kesehatan bila keluhan berlangsung terus-menerus.',
                'kategori_artikel' => 'Pengendalian',
                'target_risiko' => 'sedang',
                'target_faktor' => 'keluhan_bak',
                'sumber_media' => 'Alodokter',
                'is_realtime' => false,
                'url_artikel' => 'https://www.alodokter.com/kencing-berbusa',
            ],
            [
                'judul' => 'Penyebab Foamy Urine (Urine Berbusa) dan Cara Menjaga Kesehatan Ginjal',
                'ringkasan_tips' => 'Evaluasi hidrasi harian, pantau frekuensi buang air kecil malam hari (nokturia), serta kontrol tekanan darah dan gula darah agar fungsi filtrasi ginjal tidak terganggu.',
                'kategori_artikel' => 'Pengendalian',
                'target_risiko' => 'sedang',
                'target_faktor' => 'keluhan_bak',
                'sumber_media' => 'Halodoc',
                'is_realtime' => false,
                'url_artikel' => 'https://www.halodoc.com/artikel/penyebab-foamy-urine-dan-cara-menjaga-kesehatan-ginjal',
            ],
            [
                'judul' => 'Edema (Pembengkakan pada Kaki & Wajah): Penyebab Retensi Cairan dan Solusinya',
                'ringkasan_tips' => 'Pembengkakan di pergelangan kaki, tungkai, atau kelopak mata disertai tubuh mudah lelah dapat menjadi sinyal penumpukan cairan akibat penurunan fungsi ginjal. Kurangi asupan garam dan periksakan diri ke dokter.',
                'kategori_artikel' => 'Pengendalian',
                'target_risiko' => 'sedang',
                'target_faktor' => 'kondisi_tubuh',
                'sumber_media' => 'Alodokter',
                'is_realtime' => false,
                'url_artikel' => 'https://www.alodokter.com/edema',
            ],
            [
                'judul' => 'Infeksi Ginjal (Pielonefritis): Kenali Faktor Risiko dan Gejala Sistemiknya',
                'ringkasan_tips' => 'Riwayat infeksi saluran kemih, batu ginjal, diabetes, atau kebiasaan menahan kencing meningkatkan risiko infeksi naik ke ginjal. Segera konsultasi bila muncul demam, menggigil, atau mual.',
                'kategori_artikel' => 'Pengendalian',
                'target_risiko' => 'sedang',
                'target_faktor' => 'riwayat_kesehatan',
                'sumber_media' => 'Alodokter',
                'is_realtime' => false,
                'url_artikel' => 'https://www.alodokter.com/infeksi-ginjal',
            ],

            // === TINGGI (PENANGANAN) ===
            [
                'judul' => 'Gagal Ginjal Kronis: Gejala Lanjut, Diagnosis Dokter, dan Tata Laksana Medis',
                'ringkasan_tips' => 'Segera jadwalkan konsultasi ke dokter umum atau Spesialis Penyakit Dalam (Sp.PD) untuk pemeriksaan darah ureum, kreatinin/eGFR, elektrolit, serta urinalisis lengkap guna menentukan penanganan tepat.',
                'kategori_artikel' => 'Penanganan',
                'target_risiko' => 'tinggi',
                'target_faktor' => 'umum',
                'sumber_media' => 'Alodokter',
                'is_realtime' => false,
                'url_artikel' => 'https://www.alodokter.com/gagal-ginjal-kronis',
            ],
            [
                'judul' => 'Panduan Penanganan Gagal Ginjal Kronis dan Pencegahan Komplikasi Lanjut',
                'ringkasan_tips' => 'Siapkan daftar lengkap obat, suplemen, atau jamu yang dikonsumsi, batasi garam serta makanan tinggi kalium/fosfat sesuai arahan dokter, dan hindari obat antinyeri bebas.',
                'kategori_artikel' => 'Penanganan',
                'target_risiko' => 'tinggi',
                'target_faktor' => 'umum',
                'sumber_media' => 'Halodoc',
                'is_realtime' => false,
                'url_artikel' => 'https://www.halodoc.com/kesehatan/gagal-ginjal-kronis',
            ],
            [
                'judul' => 'Gagal Ginjal Akut: Penurunan Volume Urine Drastis dan Penanganan Segera',
                'ringkasan_tips' => 'Volume urine yang berkurang drastis atau keluhan berkemih berat perlu segera diperiksa dokter untuk mencegah penumpukan racun metabolisme dan gangguan elektrolit berbahaya.',
                'kategori_artikel' => 'Penanganan',
                'target_risiko' => 'tinggi',
                'target_faktor' => 'keluhan_bak',
                'sumber_media' => 'Alodokter',
                'is_realtime' => false,
                'url_artikel' => 'https://www.alodokter.com/gagal-ginjal-akut',
            ],
            [
                'judul' => 'Infeksi Ginjal Berat: Gejala, Pemeriksaan Medis, dan Pengobatan Tepat',
                'ringkasan_tips' => 'Infeksi ginjal membutuhkan evaluasi medis langsung dan terapi antibiotik yang tepat dari dokter agar tidak menyebar ke aliran darah atau menimbulkan kerusakan jaringan ginjal.',
                'kategori_artikel' => 'Penanganan',
                'target_risiko' => 'tinggi',
                'target_faktor' => 'nyeri_pinggang',
                'sumber_media' => 'Halodoc',
                'is_realtime' => false,
                'url_artikel' => 'https://www.halodoc.com/kesehatan/infeksi-ginjal',
            ],
            [
                'judul' => 'Nefropati Diabetik: Komplikasi Ginjal Akibat Diabetes dan Cara Mengendalikannya',
                'ringkasan_tips' => 'Penderita diabetes atau hipertensi lama dengan risiko ginjal tinggi perlu kontrol ketat HbA1c, tekanan darah, dan penyesuaian obat bersama dokter untuk memperlambat kerusakan nefron.',
                'kategori_artikel' => 'Penanganan',
                'target_risiko' => 'tinggi',
                'target_faktor' => 'riwayat_kesehatan',
                'sumber_media' => 'Alodokter',
                'is_realtime' => false,
                'url_artikel' => 'https://www.alodokter.com/nefropati-diabetik',
            ],

            // === GEJALA BERAT / RED FLAG (PENANGANAN DARURAT) ===
            [
                'judul' => 'Hematuria (Kencing Berdarah): Penyebab Darurat dan Kapan Harus Segera ke IGD',
                'ringkasan_tips' => 'Urine berwarna merah segar atau berdarah, tidak bisa buang air kecil sama sekali, atau bengkak hebat disertai sesak napas adalah tanda bahaya klinis. Segera menuju IGD rumah sakit terdekat untuk penanganan darurat.',
                'kategori_artikel' => 'Penanganan',
                'target_risiko' => 'gejala_berat',
                'target_faktor' => 'umum',
                'sumber_media' => 'Alodokter',
                'is_realtime' => false,
                'url_artikel' => 'https://www.alodokter.com/hematuria',
            ],
            [
                'judul' => 'Mengenal Hematuria dan Tanda Bahaya Saluran Kemih yang Memerlukan Evaluasi Medis Segera',
                'ringkasan_tips' => 'Jangan menunda pemeriksaan dokter atau IGD apabila perdarahan saat berkemih disertai nyeri hebat, demam menggigil, pembengkakan parah, atau kesulitan buang air kecil total.',
                'kategori_artikel' => 'Penanganan',
                'target_risiko' => 'gejala_berat',
                'target_faktor' => 'umum',
                'sumber_media' => 'Halodoc',
                'is_realtime' => false,
                'url_artikel' => 'https://www.halodoc.com/kesehatan/hematuria',
            ],
        ];

        foreach ($articles as $article) {
            Article::updateOrCreate(
                ['url_artikel' => $article['url_artikel']],
                $article
            );
        }
    }
}
