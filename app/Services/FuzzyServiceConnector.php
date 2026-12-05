<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class FuzzyServiceConnector
{
    protected string $pythonServiceUrl;

    /** @var array<string, float> */
    protected const CLINICAL_WEIGHTS = [
        'td' => 1.0,
        'nyeri' => 1.0,
        'bak' => 1.3,
        'tubuh' => 1.2,
        'riwayat' => 1.3,
    ];

    /** @var array<int, array{key: string, weight_key: string, label: string, terms: array<int, string>, term_labels: array<string, string>, citation: string}> */
    protected const VARIABLE_DEFS = [
        [
            'key' => 'tekanan_darah',
            'weight_key' => 'td',
            'label' => 'Tekanan Darah',
            'terms' => ['normal', 'waspada', 'tinggi'],
            'term_labels' => ['normal' => 'Normal', 'waspada' => 'Waspada', 'tinggi' => 'Tinggi'],
            'citation' => 'KDIGO 2024 Chapter 3.4 (Rec. 3.4.1) & SCORED Table 2',
        ],
        [
            'key' => 'nyeri_pinggang',
            'weight_key' => 'nyeri',
            'label' => 'Nyeri Pinggang',
            'terms' => ['ringan', 'sedang', 'berat'],
            'term_labels' => ['ringan' => 'Ringan', 'sedang' => 'Sedang', 'berat' => 'Berat'],
            'citation' => 'KDIGO 2024 Chapter 5.2 (Fig. 49) — Evaluasi Nyeri Pinggang',
        ],
        [
            'key' => 'keluhan_bak',
            'weight_key' => 'bak',
            'label' => 'Keluhan Buang Air Kecil',
            'terms' => ['ringan', 'sedang', 'berat'],
            'term_labels' => ['ringan' => 'Ringan', 'sedang' => 'Sedang', 'berat' => 'Berat'],
            'citation' => 'KDIGO 2024 Chapter 1.3 (Albuminuria) & SCORED Table 2',
        ],
        [
            'key' => 'kondisi_tubuh',
            'weight_key' => 'tubuh',
            'label' => 'Kondisi Tubuh',
            'terms' => ['ringan', 'sedang', 'berat'],
            'term_labels' => ['ringan' => 'Ringan', 'sedang' => 'Sedang', 'berat' => 'Berat'],
            'citation' => 'KDIGO 2024 Chapter 5.2 (Fig. 49) & SCORED Table 2',
        ],
        [
            'key' => 'riwayat_kesehatan',
            'weight_key' => 'riwayat',
            'label' => 'Riwayat Kesehatan',
            'terms' => ['rendah', 'sedang', 'tinggi'],
            'term_labels' => ['rendah' => 'Rendah', 'sedang' => 'Sedang', 'tinggi' => 'Tinggi'],
            'citation' => 'KDIGO 2024 Chapter 1.1 (Table 5), Chapter 4.1.3 & SCORED Table 2',
        ],
    ];

    /** @var array<string, string> */
    protected const OUTPUT_TERM_LABELS = [
        'rendah' => 'Rendah',
        'sedang' => 'Sedang',
        'tinggi' => 'Tinggi',
    ];

    public function __construct()
    {
        $this->pythonServiceUrl = rtrim((string) config('services.fuzzy_service.url', 'http://127.0.0.1:8001'), '/');
    }

    /**
     * Kirim data input ke microservice Python Fuzzy Logic (FastAPI).
     * Jika layanan Python sedang tidak aktif, gunakan mesin Mamdani 243-rule internal di PHP.
     *
     * @param  array<string, mixed>  $inputData
     * @return array<string, mixed>
     */
    public function evaluate(array $inputData): array
    {
        $payload = [
            'tekanan_darah' => (float) ($inputData['tekanan_darah'] ?? 0.0),
            'nyeri_pinggang' => (float) ($inputData['nyeri_pinggang'] ?? 0.0),
            'keluhan_bak' => (float) ($inputData['keluhan_bak'] ?? 0.0),
            'kondisi_tubuh' => (float) ($inputData['kondisi_tubuh'] ?? 0.0),
            'riwayat_kesehatan' => (float) ($inputData['riwayat_kesehatan'] ?? 0.0),
            'ada_gejala_bahaya' => (bool) ($inputData['ada_gejala_bahaya'] ?? false),
        ];

        try {
            $response = Http::timeout(2.5)->post("{$this->pythonServiceUrl}/calculate", $payload);

            if ($response->successful()) {
                $body = $response->json();
                if (is_array($body) && isset($body['data']) && is_array($body['data'])) {
                    $data = $body['data'];
                    $data['source'] = 'python_fastapi_mamdani';
                    if (! isset($data['skor_persentase']) && isset($data['skor_risiko'])) {
                        $data['skor_persentase'] = $data['skor_risiko'];
                    }
                    if (! isset($data['skor_risiko']) && isset($data['skor_persentase'])) {
                        $data['skor_risiko'] = $data['skor_persentase'];
                    }
                    return $data;
                }
            }
        } catch (\Throwable $e) {
            Log::warning("FastAPI fuzzy-service tidak merespon: {$e->getMessage()}. Menggunakan internal Mamdani 243-rule fallback.");
        }

        return $this->fallbackMamdaniCalculation($payload);
    }

    /**
     * Fallback kalkulasi Mamdani 243-aturan (step u_out = 0.1) di PHP agar API tetap
     * mengembalikan perhitungan identik dan transparansi lengkap saat Python service offline.
     *
     * @param  array<string, mixed>  $inputs
     * @return array<string, mixed>
     */
    protected function fallbackMamdaniCalculation(array $inputs): array
    {
        $crispInputs = [
            'tekanan_darah' => round(max(0.0, min(10.0, (float) ($inputs['tekanan_darah'] ?? 0.0))), 2),
            'nyeri_pinggang' => round(max(0.0, min(10.0, (float) ($inputs['nyeri_pinggang'] ?? 0.0))), 2),
            'keluhan_bak' => round(max(0.0, min(10.0, (float) ($inputs['keluhan_bak'] ?? 0.0))), 2),
            'kondisi_tubuh' => round(max(0.0, min(10.0, (float) ($inputs['kondisi_tubuh'] ?? 0.0))), 2),
            'riwayat_kesehatan' => round(max(0.0, min(10.0, (float) ($inputs['riwayat_kesehatan'] ?? 0.0))), 2),
        ];
        $adaGejalaBahaya = (bool) ($inputs['ada_gejala_bahaya'] ?? false);

        // Tahap 1: Fuzzifikasi
        $fuzzification = [];
        foreach (self::VARIABLE_DEFS as $varDef) {
            $key = $varDef['key'];
            $x = $crispInputs[$key];
            $terms = $varDef['terms'];

            $fuzzification[$key] = [
                $terms[0] => round($this->trapmf($x, 0.0, 0.0, 2.5, 4.5), 4),
                $terms[1] => round($this->trimf($x, 3.0, 5.0, 7.0), 4),
                $terms[2] => round($this->trapmf($x, 5.5, 7.5, 10.0, 10.0), 4),
            ];
        }

        // Tahap 2: Evaluasi 243 Aturan (3^5)
        $tdTerms = self::VARIABLE_DEFS[0]['terms'];
        $nyeriTerms = self::VARIABLE_DEFS[1]['terms'];
        $bakTerms = self::VARIABLE_DEFS[2]['terms'];
        $tubuhTerms = self::VARIABLE_DEFS[3]['terms'];
        $riwayatTerms = self::VARIABLE_DEFS[4]['terms'];

        $firedRules = [];
        $maxAlphas = ['rendah' => 0.0, 'sedang' => 0.0, 'tinggi' => 0.0];
        $ruleId = 0;

        for ($iTd = 0; $iTd < 3; $iTd++) {
            $tTd = $tdTerms[$iTd];
            $muTd = $fuzzification['tekanan_darah'][$tTd];
            for ($iNyeri = 0; $iNyeri < 3; $iNyeri++) {
                $tNyeri = $nyeriTerms[$iNyeri];
                $muNyeri = $fuzzification['nyeri_pinggang'][$tNyeri];
                for ($iBak = 0; $iBak < 3; $iBak++) {
                    $tBak = $bakTerms[$iBak];
                    $muBak = $fuzzification['keluhan_bak'][$tBak];
                    for ($iTubuh = 0; $iTubuh < 3; $iTubuh++) {
                        $tTubuh = $tubuhTerms[$iTubuh];
                        $muTubuh = $fuzzification['kondisi_tubuh'][$tTubuh];
                        for ($iRiwayat = 0; $iRiwayat < 3; $iRiwayat++) {
                            $ruleId++;
                            $tRiwayat = $riwayatTerms[$iRiwayat];
                            $muRiwayat = $fuzzification['riwayat_kesehatan'][$tRiwayat];

                            $alpha = min($muTd, $muNyeri, $muBak, $muTubuh, $muRiwayat);
                            if ($alpha <= 0.0) {
                                continue;
                            }

                            $totalBobot = round(
                                $iTd * self::CLINICAL_WEIGHTS['td']
                                + $iNyeri * self::CLINICAL_WEIGHTS['nyeri']
                                + $iBak * self::CLINICAL_WEIGHTS['bak']
                                + $iTubuh * self::CLINICAL_WEIGHTS['tubuh']
                                + $iRiwayat * self::CLINICAL_WEIGHTS['riwayat'],
                                2
                            );

                            if (($iBak === 2 && ($iTubuh === 2 || $iRiwayat === 2)) || $totalBobot >= 6.8) {
                                $consequent = 'tinggi';
                            } elseif ($totalBobot >= 3.2) {
                                $consequent = 'sedang';
                            } else {
                                $consequent = 'rendah';
                            }

                            if ($alpha > $maxAlphas[$consequent]) {
                                $maxAlphas[$consequent] = $alpha;
                            }

                            $ruleText = sprintf(
                                'IF Tekanan Darah = %s AND Nyeri Pinggang = %s AND Keluhan BAK = %s AND Kondisi Tubuh = %s AND Riwayat Kesehatan = %s THEN Tingkat Risiko = %s',
                                self::VARIABLE_DEFS[0]['term_labels'][$tTd],
                                self::VARIABLE_DEFS[1]['term_labels'][$tNyeri],
                                self::VARIABLE_DEFS[2]['term_labels'][$tBak],
                                self::VARIABLE_DEFS[3]['term_labels'][$tTubuh],
                                self::VARIABLE_DEFS[4]['term_labels'][$tRiwayat],
                                self::OUTPUT_TERM_LABELS[$consequent]
                            );

                            $firedRules[] = [
                                'rule_id' => $ruleId,
                                'rule_text' => $ruleText,
                                'consequent' => self::OUTPUT_TERM_LABELS[$consequent],
                                'consequent_key' => $consequent,
                                'alpha_predikat' => round($alpha, 4),
                                'total_bobot' => $totalBobot,
                            ];
                        }
                    }
                }
            }
        }

        usort($firedRules, function (array $a, array $b): int {
            if ($b['alpha_predikat'] === $a['alpha_predikat']) {
                return $a['rule_id'] <=> $b['rule_id'];
            }
            return $b['alpha_predikat'] <=> $a['alpha_predikat'];
        });

        // Tahap 3: Defuzzifikasi Centroid dengan step 0.1
        $numerator = 0.0;
        $denominator = 0.0;
        for ($idx = 0; $idx <= 1000; $idx++) {
            $z = $idx / 10.0;
            $muRendah = min($maxAlphas['rendah'], $this->trapmf($z, 0.0, 0.0, 25.0, 45.0));
            $muSedang = min($maxAlphas['sedang'], $this->trimf($z, 35.0, 55.0, 75.0));
            $muTinggi = min($maxAlphas['tinggi'], $this->trapmf($z, 65.0, 80.0, 100.0, 100.0));
            $muAgg = max($muRendah, $muSedang, $muTinggi);

            $numerator += $z * $muAgg;
            $denominator += $muAgg;
        }

        $skorRisiko = $denominator > 0.0 ? round($numerator / $denominator, 2) : 20.0;

        if ($adaGejalaBahaya) {
            $peringatanGejalaBerat = true;
            $kategoriRisiko = 'Tinggi';
        } else {
            $peringatanGejalaBerat = false;
            if ($skorRisiko >= 70.0) {
                $kategoriRisiko = 'Tinggi';
            } elseif ($skorRisiko >= 40.0) {
                $kategoriRisiko = 'Sedang';
            } else {
                $kategoriRisiko = 'Rendah';
            }
        }

        // Faktor Dominan (skor >= 5.0)
        $faktorDetail = [];
        foreach (self::VARIABLE_DEFS as $varDef) {
            $key = $varDef['key'];
            $score = $crispInputs[$key];
            if ($score >= 5.0) {
                $faktorDetail[] = [
                    'key' => $key,
                    'label' => $varDef['label'],
                    'score' => $score,
                ];
            }
        }
        usort($faktorDetail, fn (array $a, array $b): int => $b['score'] <=> $a['score']);
        $faktorDominan = array_map(fn (array $item): string => $item['key'], $faktorDetail);

        $curveData = $this->buildCurveData($maxAlphas, $skorRisiko);

        return [
            'source' => 'internal_php_mamdani_fallback',
            'skor_persentase' => $skorRisiko,
            'skor_risiko' => $skorRisiko,
            'kategori_risiko' => $kategoriRisiko,
            'peringatan_gejala_berat' => $peringatanGejalaBerat,
            'ada_gejala_bahaya' => $adaGejalaBahaya,
            'total_rules' => 243,
            'crisp_inputs' => $crispInputs,
            'fuzzification' => $fuzzification,
            'fired_rules' => $firedRules,
            'faktor_dominan' => $faktorDominan,
            'faktor_dominan_detail' => $faktorDetail,
            'curve_data' => $curveData,
        ];
    }

    /**
     * @param  array<string, float>  $maxAlphas
     * @return array<string, mixed>
     */
    protected function buildCurveData(array $maxAlphas, float $centroid): array
    {
        $xIn = [];
        $setLow = [];
        $setMid = [];
        $setHigh = [];

        for ($i = 0; $i <= 100; $i++) {
            $x = round($i / 10.0, 1);
            $xIn[] = $x;
            $setLow[] = round($this->trapmf($x, 0.0, 0.0, 2.5, 4.5), 4);
            $setMid[] = round($this->trimf($x, 3.0, 5.0, 7.0), 4);
            $setHigh[] = round($this->trapmf($x, 5.5, 7.5, 10.0, 10.0), 4);
        }

        $inputVariables = [];
        foreach (self::VARIABLE_DEFS as $varDef) {
            $terms = $varDef['terms'];
            $inputVariables[$varDef['key']] = [
                'label' => $varDef['label'],
                'citation' => $varDef['citation'],
                'terms' => $terms,
                'term_labels' => $varDef['term_labels'],
                'sets' => [
                    $terms[0] => $setLow,
                    $terms[1] => $setMid,
                    $terms[2] => $setHigh,
                ],
            ];
        }

        $xOut = [];
        $outRendah = [];
        $outSedang = [];
        $outTinggi = [];
        $outAggregated = [];

        for ($j = 0; $j <= 500; $j++) {
            $z = round($j * 0.2, 1);
            $xOut[] = $z;

            $r = $this->trapmf($z, 0.0, 0.0, 25.0, 45.0);
            $s = $this->trimf($z, 35.0, 55.0, 75.0);
            $t = $this->trapmf($z, 65.0, 80.0, 100.0, 100.0);

            $outRendah[] = round($r, 4);
            $outSedang[] = round($s, 4);
            $outTinggi[] = round($t, 4);
            $outAggregated[] = round(max(
                min($maxAlphas['rendah'], $r),
                min($maxAlphas['sedang'], $s),
                min($maxAlphas['tinggi'], $t)
            ), 4);
        }

        return [
            'input' => [
                'x' => $xIn,
                'variables' => $inputVariables,
            ],
            'output' => [
                'x' => $xOut,
                'rendah' => $outRendah,
                'sedang' => $outSedang,
                'tinggi' => $outTinggi,
                'aggregated' => $outAggregated,
                'centroid' => $centroid,
                'max_alphas' => [
                    'rendah' => round($maxAlphas['rendah'], 4),
                    'sedang' => round($maxAlphas['sedang'], 4),
                    'tinggi' => round($maxAlphas['tinggi'], 4),
                ],
            ],
        ];
    }

    protected function trapmf(float $x, float $a, float $b, float $c, float $d): float
    {
        if ($x <= $a && $a < $b) {
            return 0.0;
        }
        if ($x >= $d && $c < $d) {
            return 0.0;
        }
        if ($x >= $b && $x <= $c) {
            return 1.0;
        }
        if ($x > $a && $x < $b) {
            return ($x - $a) / ($b - $a);
        }
        if ($x > $c && $x < $d) {
            return ($d - $x) / ($d - $c);
        }
        return 0.0;
    }

    protected function trimf(float $x, float $a, float $b, float $c): float
    {
        if ($x <= $a || $x >= $c) {
            return 0.0;
        }
        if ($x === $b) {
            return 1.0;
        }
        if ($x > $a && $x < $b) {
            return ($x - $a) / ($b - $a);
        }
        return ($c - $x) / ($c - $b);
    }
}
