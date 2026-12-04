<?php

namespace App\Services;

use App\Models\Article;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

class RealtimeArticleService
{
    /** @var array<string, string> */
    protected const FACTOR_QUERY_MAP = [
        'tekanan_darah' => 'high blood pressure hypertension kidney disease management',
        'nyeri_pinggang' => 'flank pain kidney stones pyelonephritis evaluation',
        'keluhan_bak' => 'proteinuria foamy urine kidney evaluation',
        'kondisi_tubuh' => 'edema swelling fatigue chronic kidney disease',
        'riwayat_kesehatan' => 'diabetes hypertension chronic kidney disease screening',
    ];

    /**
     * Memetakan output Fuzzy Mamdani ke query medis, mengambil artikel real-time dari
     * NIH MedlinePlus & Europe PMC, menyimpannya ke Supabase, dan menyaring 4–6 artikel relevan.
     *
     * @param  array<int, string>  $faktorDominan
     * @return array<int, array{
     *     id: int|null,
     *     judul: string,
     *     ringkasan_tips: string,
     *     kategori_artikel: string,
     *     target_risiko: string,
     *     target_faktor: string,
     *     sumber_media: string,
     *     is_realtime: bool,
     *     url_artikel: string
     * }>
     */
    public function screenAndFetchArticles(
        string $kategoriRisiko,
        bool $peringatanGejalaBerat,
        array $faktorDominan = []
    ): array {
        $targetRisiko = $this->resolveTargetRisiko($kategoriRisiko, $peringatanGejalaBerat);
        $kategoriArtikel = $this->resolveKategoriArtikel($targetRisiko);
        $searchPlan = $this->buildSearchPlan($targetRisiko, $faktorDominan);

        $hasArticlesTable = $this->hasArticlesTable();

        if ($hasArticlesTable) {
            $scope = (string) config('services.articles.scope', 'indonesia');

            if ($scope !== 'indonesia') {
                $this->fetchAndCacheFromMedlinePlus(
                    $searchPlan['query'],
                    $kategoriArtikel,
                    $targetRisiko,
                    $searchPlan['target_faktor']
                );

                $this->fetchAndCacheFromEuropePmc(
                    $searchPlan['query'],
                    $kategoriArtikel,
                    $targetRisiko,
                    $searchPlan['target_faktor']
                );
            }

            return $this->queryScreenedArticles($targetRisiko, $faktorDominan, $scope);
        }

        return [];
    }

    /**
     * Mengambil artikel terkurasi untuk endpoint edukasi stateless tanpa memanggil API eksternal.
     *
     * @return array<int, array<string, mixed>>
     */
    public function getCachedArticlesByRisk(string $kategoriRisiko): array
    {
        if (! $this->hasArticlesTable()) {
            return [];
        }

        $targetRisiko = $this->resolveTargetRisiko($kategoriRisiko, false);

        return $this->queryScreenedArticles($targetRisiko, []);
    }

    /**
     * Membangun query pencarian medis dinamis berdasarkan kategori risiko & faktor dominan.
     *
     * @param  array<int, string>  $faktorDominan
     * @return array{query: string, target_faktor: string}
     */
    public function buildSearchPlan(string $targetRisiko, array $faktorDominan): array
    {
        foreach ($faktorDominan as $factor) {
            if (isset(self::FACTOR_QUERY_MAP[$factor])) {
                return [
                    'query' => self::FACTOR_QUERY_MAP[$factor],
                    'target_faktor' => $factor,
                ];
            }
        }

        if ($targetRisiko === 'gejala_berat') {
            return [
                'query' => 'hematuria acute kidney injury emergency warning signs',
                'target_faktor' => 'umum',
            ];
        }

        if ($targetRisiko === 'tinggi') {
            return [
                'query' => 'chronic kidney disease clinical management nephrology',
                'target_faktor' => 'umum',
            ];
        }

        if ($targetRisiko === 'sedang') {
            return [
                'query' => 'chronic kidney disease early detection eGFR albuminuria',
                'target_faktor' => 'umum',
            ];
        }

        return [
            'query' => 'kidney disease prevention hydration',
            'target_faktor' => 'umum',
        ];
    }

    protected function fetchAndCacheFromMedlinePlus(
        string $query,
        string $kategoriArtikel,
        string $targetRisiko,
        string $targetFaktor
    ): void {
        try {
            $response = Http::timeout(5)
                ->accept('application/xml')
                ->get('https://wsearch.nlm.nih.gov/ws/query', [
                    'db' => 'healthTopics',
                    'term' => $query,
                    'retmax' => 4,
                ]);

            if (! $response->successful()) {
                return;
            }

            $body = trim($response->body());
            if ($body === '') {
                return;
            }

            $previousErrorState = libxml_use_internal_errors(true);
            $xml = simplexml_load_string($body);
            libxml_clear_errors();
            libxml_use_internal_errors($previousErrorState);

            if ($xml === false || ! isset($xml->list->document)) {
                return;
            }

            foreach ($xml->list->document as $doc) {
                $url = trim((string) ($doc['url'] ?? ''));
                if (! $this->isValidUrl($url)) {
                    continue;
                }

                $title = '';
                $fullSummary = '';
                $snippet = '';

                foreach ($doc->content as $content) {
                    $name = (string) ($content['name'] ?? '');
                    $value = $this->cleanText((string) $content);

                    if ($name === 'title' && $value !== '') {
                        $title = $value;
                    } elseif ($name === 'FullSummary' && $value !== '') {
                        $fullSummary = $value;
                    } elseif ($name === 'snippet' && $value !== '') {
                        $snippet = $value;
                    }
                }

                if ($title === '') {
                    continue;
                }

                $summary = $fullSummary !== '' ? $fullSummary : $snippet;
                if ($summary === '') {
                    $summary = "Informasi kesehatan resmi dari NIH MedlinePlus mengenai {$title}.";
                }

                $this->upsertArticle([
                    'judul' => Str::limit($title, 240, '...'),
                    'ringkasan_tips' => Str::limit($summary, 380, '...'),
                    'kategori_artikel' => $kategoriArtikel,
                    'target_risiko' => $targetRisiko,
                    'target_faktor' => $targetFaktor,
                    'sumber_media' => 'NIH MedlinePlus',
                    'is_realtime' => true,
                    'url_artikel' => $url,
                ]);
            }
        } catch (\Throwable $e) {
            Log::warning("NIH MedlinePlus API gagal dijangkau: {$e->getMessage()}");
        }
    }

    protected function fetchAndCacheFromEuropePmc(
        string $query,
        string $kategoriArtikel,
        string $targetRisiko,
        string $targetFaktor
    ): void {
        try {
            $response = Http::timeout(5)
                ->acceptJson()
                ->get('https://www.ebi.ac.uk/europepmc/webservices/rest/search', [
                    'query' => $query,
                    'resultType' => 'core',
                    'pageSize' => 3,
                    'format' => 'json',
                ]);

            if (! $response->successful()) {
                return;
            }

            $payload = $response->json();
            $results = $payload['resultList']['result'] ?? null;
            if (! is_array($results)) {
                return;
            }

            foreach ($results as $item) {
                if (! is_array($item)) {
                    continue;
                }

                $title = $this->cleanText((string) ($item['title'] ?? ''));
                if ($title === '') {
                    continue;
                }

                $pmid = trim((string) ($item['pmid'] ?? ''));
                $source = trim((string) ($item['source'] ?? 'MED'));
                $id = trim((string) ($item['id'] ?? ''));

                if ($pmid !== '') {
                    $url = "https://europepmc.org/article/MED/{$pmid}";
                } elseif ($source !== '' && $id !== '') {
                    $url = "https://europepmc.org/article/{$source}/{$id}";
                } else {
                    continue;
                }

                if (! $this->isValidUrl($url)) {
                    continue;
                }

                $abstract = $this->cleanText((string) ($item['abstractText'] ?? ''));
                $journalTitle = $this->cleanText(
                    (string) ($item['journalInfo']['journal']['title'] ?? '')
                );
                $pubYear = trim((string) ($item['pubYear'] ?? ''));

                if ($abstract === '') {
                    $abstract = $journalTitle !== ''
                        ? "Publikasi ilmiah peer-reviewed dari {$journalTitle}" . ($pubYear !== '' ? " ({$pubYear})" : '') . " terkait topik: {$title}."
                        : "Publikasi medis dari Europe PMC terkait topik: {$title}.";
                }

                $sumberMedia = $journalTitle !== ''
                    ? Str::limit("Europe PMC ({$journalTitle})", 240, '...')
                    : 'Europe PMC';

                $this->upsertArticle([
                    'judul' => Str::limit($title, 240, '...'),
                    'ringkasan_tips' => Str::limit($abstract, 380, '...'),
                    'kategori_artikel' => $kategoriArtikel,
                    'target_risiko' => $targetRisiko,
                    'target_faktor' => $targetFaktor,
                    'sumber_media' => $sumberMedia,
                    'is_realtime' => true,
                    'url_artikel' => $url,
                ]);
            }
        } catch (\Throwable $e) {
            Log::warning("Europe PMC API gagal dijangkau: {$e->getMessage()}");
        }
    }

    /**
     * @param  array{
     *     judul: string,
     *     ringkasan_tips: string,
     *     kategori_artikel: string,
     *     target_risiko: string,
     *     target_faktor: string,
     *     sumber_media: string,
     *     is_realtime: bool,
     *     url_artikel: string
     * }  $data
     */
    protected function upsertArticle(array $data): void
    {
        try {
            Article::updateOrCreate(
                ['url_artikel' => $data['url_artikel']],
                $data
            );
        } catch (\Throwable $e) {
            Log::warning("Gagal menyimpan cache artikel ke Supabase: {$e->getMessage()}");
        }
    }

    /**
     * Menyaring 4–6 artikel paling relevan dari tabel Supabase `articles`.
     *
     * @param  array<int, string>  $faktorDominan
     * @return array<int, array<string, mixed>>
     */
    protected function queryScreenedArticles(
        string $targetRisiko,
        array $faktorDominan,
        string $scope = 'indonesia'
    ): array {
        $riskTargets = $this->expandRiskTargets($targetRisiko);
        $factorTargets = array_values(array_unique(array_merge(['umum'], $faktorDominan)));

        $baseQuery = fn () => Article::query()
            ->when($scope === 'indonesia', fn ($q) => $q->where('is_realtime', false));

        $candidates = $baseQuery()
            ->whereIn('target_risiko', $riskTargets)
            ->whereIn('target_faktor', $factorTargets)
            ->orderByDesc('updated_at')
            ->limit(24)
            ->get();

        if ($candidates->count() < 4) {
            $fallback = $baseQuery()
                ->whereIn('target_risiko', $this->fallbackRiskTargets($targetRisiko))
                ->whereIn('target_faktor', $factorTargets)
                ->orderByDesc('updated_at')
                ->limit(12)
                ->get();

            $candidates = $candidates->merge($fallback)->unique('url_artikel');
        }

        if ($candidates->count() < 4) {
            $general = $baseQuery()
                ->where('target_faktor', 'umum')
                ->orderByDesc('updated_at')
                ->limit(8)
                ->get();

            $candidates = $candidates->merge($general)->unique('url_artikel');
        }

        $factorPriority = array_flip($faktorDominan);

        $scored = $candidates->map(function (Article $article) use ($targetRisiko, $factorPriority): array {
            $score = 0;

            if ($article->target_risiko === $targetRisiko) {
                $score += 100;
            } elseif (
                ($targetRisiko === 'gejala_berat' && $article->target_risiko === 'tinggi')
                || ($targetRisiko === 'tinggi' && $article->target_risiko === 'gejala_berat')
            ) {
                $score += 60;
            }

            if (isset($factorPriority[$article->target_faktor])) {
                $score += 50 - ($factorPriority[$article->target_faktor] * 5);
            } elseif ($article->target_faktor === 'umum') {
                $score += 20;
            }

            if ($article->is_realtime) {
                $score += 15;
            }

            return [
                'score' => $score,
                'updated_ts' => $article->updated_at?->getTimestamp() ?? 0,
                'payload' => [
                    'id' => $article->id,
                    'judul' => $article->judul,
                    'ringkasan_tips' => $article->ringkasan_tips,
                    'kategori_artikel' => $article->kategori_artikel,
                    'target_risiko' => $article->target_risiko,
                    'target_faktor' => $article->target_faktor,
                    'sumber_media' => $article->sumber_media,
                    'is_realtime' => (bool) $article->is_realtime,
                    'url_artikel' => $article->url_artikel,
                ],
            ];
        })->sort(function (array $a, array $b): int {
            if ($a['score'] !== $b['score']) {
                return $b['score'] <=> $a['score'];
            }

            return $b['updated_ts'] <=> $a['updated_ts'];
        })->values();

        // Pastikan kombinasi seimbang antara artikel live & kurasi resmi (maks 6 artikel)
        $selected = [];
        $liveCount = 0;
        $curatedCount = 0;

        foreach ($scored as $entry) {
            $item = $entry['payload'];
            if (count($selected) >= 6) {
                break;
            }
            if ($item['is_realtime'] && $liveCount >= 3 && $scored->count() > 6) {
                continue;
            }
            if (! $item['is_realtime'] && $curatedCount >= 3 && $scored->where('payload.is_realtime', true)->isNotEmpty()) {
                continue;
            }

            $selected[] = $item;
            if ($item['is_realtime']) {
                $liveCount++;
            } else {
                $curatedCount++;
            }
        }

        if (count($selected) < 4) {
            $selectedUrls = array_column($selected, 'url_artikel');
            foreach ($scored as $entry) {
                if (count($selected) >= 6) {
                    break;
                }
                if (! in_array($entry['payload']['url_artikel'], $selectedUrls, true)) {
                    $selected[] = $entry['payload'];
                    $selectedUrls[] = $entry['payload']['url_artikel'];
                }
            }
        }

        return $selected;
    }

    /**
     * @return array<int, string>
     */
    protected function fallbackRiskTargets(string $targetRisiko): array
    {
        if ($targetRisiko === 'rendah') {
            return ['rendah', 'sedang'];
        }

        if ($targetRisiko === 'sedang') {
            return ['sedang', 'rendah', 'tinggi'];
        }

        return ['tinggi', 'gejala_berat', 'sedang'];
    }

    /**
     * @return array<int, string>
     */
    protected function expandRiskTargets(string $targetRisiko): array
    {
        if ($targetRisiko === 'gejala_berat') {
            return ['gejala_berat', 'tinggi'];
        }

        if ($targetRisiko === 'tinggi') {
            return ['tinggi', 'gejala_berat'];
        }

        return [$targetRisiko];
    }

    protected function resolveTargetRisiko(string $kategoriRisiko, bool $peringatanGejalaBerat): string
    {
        if ($peringatanGejalaBerat) {
            return 'gejala_berat';
        }

        $normalized = strtolower(trim($kategoriRisiko));
        if (in_array($normalized, ['rendah', 'sedang', 'tinggi'], true)) {
            return $normalized;
        }

        return 'rendah';
    }

    protected function resolveKategoriArtikel(string $targetRisiko): string
    {
        if ($targetRisiko === 'tinggi' || $targetRisiko === 'gejala_berat') {
            return 'Penanganan';
        }

        if ($targetRisiko === 'sedang') {
            return 'Pengendalian';
        }

        return 'Pencegahan';
    }

    protected function cleanText(string $raw): string
    {
        $decoded = html_entity_decode(strip_tags($raw), ENT_QUOTES | ENT_HTML5, 'UTF-8');

        return trim((string) preg_replace('/\s+/', ' ', $decoded));
    }

    protected function isValidUrl(string $url): bool
    {
        if ($url === '' || strlen($url) > 255) {
            return false;
        }

        return filter_var($url, FILTER_VALIDATE_URL) !== false
            && (str_starts_with($url, 'https://') || str_starts_with($url, 'http://'));
    }

    protected function hasArticlesTable(): bool
    {
        try {
            return Schema::hasTable('articles');
        } catch (\Throwable) {
            return false;
        }
    }
}
