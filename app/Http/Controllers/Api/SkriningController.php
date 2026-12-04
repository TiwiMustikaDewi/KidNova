<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\FuzzyServiceConnector;
use App\Services\KidneyTipsCurator;
use App\Services\RealtimeArticleService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SkriningController extends Controller
{
    public function __construct(
        protected FuzzyServiceConnector $fuzzyService,
        protected KidneyTipsCurator $tipsCurator,
        protected RealtimeArticleService $articleService,
    ) {}

    /**
     * Endpoint stateless perhitungan skrining ginjal menggunakan Fuzzy Mamdani (243 aturan)
     * yang diperkaya dengan skrining artikel real-time (MedlinePlus, Europe PMC, & Supabase cache).
     */
    public function calculate(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'tekanan_darah' => ['required', 'numeric', 'min:0', 'max:10'],
            'nyeri_pinggang' => ['required', 'numeric', 'min:0', 'max:10'],
            'keluhan_bak' => ['required', 'numeric', 'min:0', 'max:10'],
            'kondisi_tubuh' => ['required', 'numeric', 'min:0', 'max:10'],
            'riwayat_kesehatan' => ['required', 'numeric', 'min:0', 'max:10'],
            'ada_gejala_bahaya' => ['nullable', 'boolean'],
        ]);

        $validated['ada_gejala_bahaya'] = (bool) ($validated['ada_gejala_bahaya'] ?? false);

        $fuzzyResult = $this->fuzzyService->evaluate($validated);

        $skorPersentase = (float) ($fuzzyResult['skor_persentase'] ?? $fuzzyResult['skor_risiko'] ?? 0.0);
        $fuzzyResult['skor_persentase'] = $skorPersentase;
        $fuzzyResult['skor_risiko'] = (float) ($fuzzyResult['skor_risiko'] ?? $skorPersentase);

        $kategoriRisiko = (string) ($fuzzyResult['kategori_risiko'] ?? 'Rendah');
        $peringatanGejalaBerat = (bool) ($fuzzyResult['peringatan_gejala_berat'] ?? false);
        $faktorDominan = is_array($fuzzyResult['faktor_dominan'] ?? null) ? $fuzzyResult['faktor_dominan'] : [];
        $faktorDetail = is_array($fuzzyResult['faktor_dominan_detail'] ?? null) ? $fuzzyResult['faktor_dominan_detail'] : [];

        $tipsRekomendasi = $this->tipsCurator->curate(
            $kategoriRisiko,
            $peringatanGejalaBerat,
            $faktorDominan
        );

        $artikelTerkait = $this->articleService->screenAndFetchArticles(
            $kategoriRisiko,
            $peringatanGejalaBerat,
            $faktorDominan
        );

        $ringkasanAnalisis = $this->buildSummary(
            $skorPersentase,
            $kategoriRisiko,
            $peringatanGejalaBerat,
            $faktorDetail
        );

        $hasilDeteksi = array_merge($fuzzyResult, [
            'ringkasan_analisis' => $ringkasanAnalisis,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Perhitungan fuzzy logic Mamdani berhasil diselesaikan',
            'hasil_deteksi' => $hasilDeteksi,
            'artikel_terkait' => $artikelTerkait,
            'data' => array_merge($hasilDeteksi, [
                'hasil_deteksi' => $hasilDeteksi,
                'artikel_terkait' => $artikelTerkait,
                'tips_rekomendasi' => $tipsRekomendasi,
                'referensi_klinis' => $this->tipsCurator->getClinicalReferences(),
            ]),
        ]);
    }

    /**
     * Daftar artikel rujukan & tips edukasi kesehatan ginjal (stateless).
     */
    public function getEdukasi(Request $request): JsonResponse
    {
        $kategori = (string) $request->query('kategori', 'Rendah');
        if (! in_array($kategori, ['Rendah', 'Sedang', 'Tinggi'], true)) {
            $kategori = 'Rendah';
        }

        return response()->json([
            'success' => true,
            'data' => [
                'artikel_terkait' => $this->articleService->getCachedArticlesByRisk($kategori),
                'tips' => $this->tipsCurator->curate($kategori, false, []),
                'referensi_klinis' => $this->tipsCurator->getClinicalReferences(),
            ],
        ]);
    }

    /**
     * @param  array<int, array{key: string, label: string, score: float}>  $faktorDetail
     */
    protected function buildSummary(
        float $skorRisiko,
        string $kategoriRisiko,
        bool $peringatanGejalaBerat,
        array $faktorDetail
    ): string {
        $factorLabels = array_map(fn (array $item): string => $item['label'], $faktorDetail);
        $factorPhrase = count($factorLabels) > 0
            ? implode(', ', $factorLabels)
            : 'tidak ada faktor keluhan menonjol';

        if ($peringatanGejalaBerat) {
            return "Peringatan Gejala Berat (Red Flag) terdeteksi! Meskipun skor indeks risiko terhitung {$skorRisiko}%, adanya tanda bahaya klinis mewajibkan evaluasi medis segera di IGD atau dokter terdekat. Faktor menonjol: {$factorPhrase}.";
        }

        if ($kategoriRisiko === 'Tinggi') {
            return "Berdasarkan inferensi Fuzzy Mamdani, indeks indikasi risiko berada pada kategori Tinggi ({$skorRisiko}%). Faktor pendorong utama: {$factorPhrase}. Sangat disarankan segera berkonsultasi ke dokter untuk evaluasi fungsi ginjal menyeluruh.";
        }

        if ($kategoriRisiko === 'Sedang') {
            return "Hasil analisis menunjukkan tingkat risiko Sedang ({$skorRisiko}%). Faktor yang perlu diperhatikan: {$factorPhrase}. Anda disarankan mengendalikan gaya hidup serta menjadwalkan pemeriksaan darah kreatinin/eGFR dan tes urine albumin.";
        }

        return "Kondisi Anda terpantau dalam kategori risiko Rendah ({$skorRisiko}%). Pertahankan pola hidrasi seimbang, batasi asupan garam, dan lakukan pemeriksaan kesehatan secara berkala.";
    }
}
