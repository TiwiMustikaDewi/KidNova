<?php

namespace Tests\Feature;

use App\Models\Article;
use Database\Seeders\ArticleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class SkriningApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_api_health_check(): void
    {
        $response = $this->getJson('/api/health');

        $response->assertStatus(200)
            ->assertJsonPath('status', 'ok');
    }

    public function test_skrining_validates_input_ranges(): void
    {
        $response = $this->postJson('/api/skrining', [
            'tekanan_darah' => 12,
            'nyeri_pinggang' => -1,
            'keluhan_bak' => 'invalid',
        ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors([
                'tekanan_darah',
                'nyeri_pinggang',
                'keluhan_bak',
                'kondisi_tubuh',
                'riwayat_kesehatan',
            ]);
    }

    public function test_skrining_low_risk_returns_articles_fallback_and_transparency(): void
    {
        $this->seed(ArticleSeeder::class);

        Http::fake([
            '*' => Http::response(null, 503),
        ]);

        $payload = [
            'tekanan_darah' => 1.5,
            'nyeri_pinggang' => 0.0,
            'keluhan_bak' => 0.0,
            'kondisi_tubuh' => 0.0,
            'riwayat_kesehatan' => 1.0,
            'ada_gejala_bahaya' => false,
        ];

        $response = $this->postJson('/api/skrining', $payload);

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonPath('hasil_deteksi.kategori_risiko', 'Rendah')
            ->assertJsonPath('hasil_deteksi.peringatan_gejala_berat', false)
            ->assertJsonPath('hasil_deteksi.total_rules', 243)
            ->assertJsonStructure([
                'success',
                'message',
                'hasil_deteksi' => [
                    'skor_persentase',
                    'skor_risiko',
                    'kategori_risiko',
                    'peringatan_gejala_berat',
                    'crisp_inputs',
                    'fuzzification',
                    'fired_rules',
                    'faktor_dominan',
                    'curve_data' => [
                        'input' => ['x', 'variables'],
                        'output' => ['x', 'rendah', 'sedang', 'tinggi', 'aggregated', 'centroid'],
                    ],
                    'ringkasan_analisis',
                ],
                'artikel_terkait' => [
                    '*' => [
                        'judul',
                        'ringkasan_tips',
                        'kategori_artikel',
                        'target_risiko',
                        'target_faktor',
                        'sumber_media',
                        'is_realtime',
                        'url_artikel',
                    ],
                ],
                'data' => [
                    'skor_persentase',
                    'skor_risiko',
                    'kategori_risiko',
                    'peringatan_gejala_berat',
                    'crisp_inputs',
                    'fuzzification',
                    'fired_rules',
                    'faktor_dominan',
                    'curve_data',
                    'ringkasan_analisis',
                    'tips_rekomendasi',
                    'referensi_klinis',
                ],
            ]);

        $skor = (float) $response->json('hasil_deteksi.skor_persentase');
        $this->assertEqualsWithDelta(17.95, $skor, 0.2);

        $articles = $response->json('artikel_terkait');
        $this->assertGreaterThanOrEqual(4, count($articles));
        foreach ($articles as $article) {
            $this->assertFalse($article['is_realtime']);
            $this->assertContains($article['sumber_media'], ['Alodokter', 'Halodoc', 'Kemenkes RI']);
        }
    }

    public function test_skrining_fetches_realtime_medlineplus_and_europepmc_when_international_scope_enabled(): void
    {
        config(['services.articles.scope' => 'all']);
        $this->seed(ArticleSeeder::class);

        $medlineXml = <<<'XML'
<?xml version="1.0" encoding="UTF-8"?>
<nlmSearchResult>
  <list num="1" start="0" per="4">
    <document rank="0" url="https://medlineplus.gov/highbloodpressure.html">
      <content name="title">High Blood Pressure and Kidney Health</content>
      <content name="FullSummary">Controlling blood pressure protects kidney blood vessels and slows chronic kidney disease progression.</content>
    </document>
  </list>
</nlmSearchResult>
XML;

        $europePmcJson = [
            'resultList' => [
                'result' => [
                    [
                        'id' => '12345678',
                        'source' => 'MED',
                        'pmid' => '12345678',
                        'title' => 'Hypertension Control in Early Chronic Kidney Disease',
                        'abstractText' => 'Blood pressure management reduces proteinuria and preserves eGFR.',
                        'pubYear' => '2024',
                        'journalInfo' => [
                            'journal' => ['title' => 'Nephrology Clinical Journal'],
                        ],
                    ],
                ],
            ],
        ];

        Http::fake([
            '127.0.0.1:8001/*' => Http::response(null, 503),
            'wsearch.nlm.nih.gov/*' => Http::response($medlineXml, 200, ['Content-Type' => 'application/xml']),
            'www.ebi.ac.uk/*' => Http::response($europePmcJson, 200),
        ]);

        $payload = [
            'tekanan_darah' => 6.0,
            'nyeri_pinggang' => 2.0,
            'keluhan_bak' => 5.5,
            'kondisi_tubuh' => 3.5,
            'riwayat_kesehatan' => 5.0,
            'ada_gejala_bahaya' => false,
        ];

        $response = $this->postJson('/api/skrining', $payload);

        $response->assertStatus(200)
            ->assertJsonPath('hasil_deteksi.kategori_risiko', 'Sedang');

        $this->assertDatabaseHas('articles', [
            'url_artikel' => 'https://medlineplus.gov/highbloodpressure.html',
            'sumber_media' => 'NIH MedlinePlus',
            'is_realtime' => true,
            'target_faktor' => 'tekanan_darah',
        ]);

        $this->assertDatabaseHas('articles', [
            'url_artikel' => 'https://europepmc.org/article/MED/12345678',
            'is_realtime' => true,
            'target_faktor' => 'tekanan_darah',
        ]);

        $articles = $response->json('artikel_terkait');
        $urls = array_column($articles, 'url_artikel');
        $this->assertContains('https://medlineplus.gov/highbloodpressure.html', $urls);
        $this->assertContains('https://europepmc.org/article/MED/12345678', $urls);
        $this->assertGreaterThanOrEqual(4, count($articles));
        $this->assertLessThanOrEqual(6, count($articles));
    }

    public function test_skrining_red_flag_forces_high_risk_warning(): void
    {
        $this->seed(ArticleSeeder::class);

        Http::fake([
            '*' => Http::response(null, 503),
        ]);

        $payload = [
            'tekanan_darah' => 1.5,
            'nyeri_pinggang' => 2.0,
            'keluhan_bak' => 1.0,
            'kondisi_tubuh' => 1.0,
            'riwayat_kesehatan' => 1.0,
            'ada_gejala_bahaya' => true,
        ];

        $response = $this->postJson('/api/skrining', $payload);

        $response->assertStatus(200)
            ->assertJsonPath('hasil_deteksi.kategori_risiko', 'Tinggi')
            ->assertJsonPath('hasil_deteksi.peringatan_gejala_berat', true);
    }

    public function test_get_education_articles_stateless(): void
    {
        $this->seed(ArticleSeeder::class);

        $response = $this->getJson('/api/edukasi?kategori=Sedang');

        $response->assertStatus(200)
            ->assertJsonPath('success', true)
            ->assertJsonStructure([
                'success',
                'data' => ['artikel_terkait', 'tips', 'referensi_klinis'],
            ]);

        $this->assertGreaterThanOrEqual(13, Article::count());
    }
}
