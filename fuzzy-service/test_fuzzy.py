import json
import os
import time
import numpy as np
import skfuzzy as fuzz
from fuzzy_engine import KidneyFuzzyEngine
from main import ScreeningInput, calculate_fuzzy_risk, health_check


def manual_centroid_reference(engine: KidneyFuzzyEngine, crisp_inputs: dict) -> float:
    """Perhitungan manual Mamdani Max-Min + Centroid step 0.1 sebagai pembanding presisi."""
    u_out = engine.u_out
    mu_in = {}
    for var_def in engine.VARIABLE_DEFS:
        key = var_def["key"]
        x = crisp_inputs[key]
        mu_in[key] = {
            term: float(fuzz.interp_membership(engine.u_in, engine.input_mfs[key][term], x))
            for term in var_def["terms"]
        }

    max_a = {"rendah": 0.0, "sedang": 0.0, "tinggi": 0.0}
    for meta in engine.rules_meta:
        t = meta["terms"]
        alpha = min(
            mu_in["tekanan_darah"][t["tekanan_darah"]],
            mu_in["nyeri_pinggang"][t["nyeri_pinggang"]],
            mu_in["keluhan_bak"][t["keluhan_bak"]],
            mu_in["kondisi_tubuh"][t["kondisi_tubuh"]],
            mu_in["riwayat_kesehatan"][t["riwayat_kesehatan"]],
        )
        if alpha > max_a[meta["consequent"]]:
            max_a[meta["consequent"]] = alpha

    agg = np.fmax(
        np.fmin(max_a["rendah"], engine.output_mfs["rendah"]),
        np.fmax(
            np.fmin(max_a["sedang"], engine.output_mfs["sedang"]),
            np.fmin(max_a["tinggi"], engine.output_mfs["tinggi"]),
        ),
    )
    return float(np.sum(u_out * agg) / np.sum(agg))


def run_tests() -> bool:
    t0 = time.perf_counter()
    engine = KidneyFuzzyEngine()
    init_ms = (time.perf_counter() - t0) * 1000.0
    print(f"Engine initialized in {init_ms:.1f} ms | Total rules: {len(engine.rules_meta)}")
    assert len(engine.rules_meta) == 243, f"Expected 243 rules, got {len(engine.rules_meta)}"

    test_cases = [
        {
            "id": 1,
            "nama": "Kasus 1: Ekstrem Bawah — Semua Normal / Sehat (Manual Uji 1)",
            "kategori_uji": "Ekstrem Bawah",
            "manual_case": True,
            "expected_kategori": "Rendah",
            "expected_red_flag": False,
            "vignet": "Pria 28 thn, TD 110 mmHg, tanpa nyeri pinggang, tanpa keluhan BAK, tubuh bugar, tanpa riwayat penyakit",
            "scored_detail": {"usia": "<50 (0)", "poin_lain": "Tidak ada (0)", "total": 0},
            "input": {
                "tekanan_darah": 1.3,
                "nyeri_pinggang": 0.0,
                "keluhan_bak": 0.0,
                "kondisi_tubuh": 0.0,
                "riwayat_kesehatan": 0.0,
                "ada_gejala_bahaya": False,
            },
        },
        {
            "id": 2,
            "nama": "Kasus 2: Ekstrem Bawah — Keluhan Ringan Minimal",
            "kategori_uji": "Ekstrem Bawah",
            "manual_case": False,
            "expected_kategori": "Rendah",
            "expected_red_flag": False,
            "vignet": "Pria 35 thn, TD 120 mmHg, pegal pinggang ringan, tidak ada keluhan BAK, mual/nafsu makan turun ringan, tanpa komorbid",
            "scored_detail": {"usia": "<50 (0)", "poin_lain": "Tidak ada (0)", "total": 0},
            "input": {
                "tekanan_darah": 2.0,
                "nyeri_pinggang": 2.5,
                "keluhan_bak": 0.0,
                "kondisi_tubuh": 2.0,
                "riwayat_kesehatan": 0.0,
                "ada_gejala_bahaya": False,
            },
        },
        {
            "id": 3,
            "nama": "Kasus 3: Normal — Faktor Risiko Tunggal Terkendali",
            "kategori_uji": "Normal",
            "manual_case": False,
            "expected_kategori": "Rendah",
            "expected_red_flag": False,
            "vignet": "Wanita 46 thn, TD 125 mmHg, tanpa nyeri, sering BAK malam hari (nokturia), fisik baik, riwayat keluarga CKD",
            "scored_detail": {"usia": "<50 (0)", "poin_lain": "Wanita (+1)", "total": 1},
            "input": {
                "tekanan_darah": 2.75,
                "nyeri_pinggang": 0.0,
                "keluhan_bak": 2.0,
                "kondisi_tubuh": 0.0,
                "riwayat_kesehatan": 2.0,
                "ada_gejala_bahaya": False,
            },
        },
        {
            "id": 4,
            "nama": "Kasus 4: Transisi Rendah-Sedang — Overlap TD Waspada + BAK Berbusa (Manual Uji 2)",
            "kategori_uji": "Transisi Antar-Himpunan",
            "manual_case": True,
            "expected_kategori": "Sedang",
            "expected_red_flag": False,
            "vignet": "Wanita 54 thn, TD 133 mmHg, pegal ringan, urine berbusa + nokturia, lemas, riwayat NSAID + batu ginjal/ISK",
            "scored_detail": {"usia": "50-59 (+2)", "poin_lain": "Wanita (+1), Proteinuria/berbusa (+1)", "total": 4},
            "input": {
                "tekanan_darah": 4.0,
                "nyeri_pinggang": 2.5,
                "keluhan_bak": 5.0,
                "kondisi_tubuh": 2.5,
                "riwayat_kesehatan": 5.0,
                "ada_gejala_bahaya": False,
            },
        },
        {
            "id": 5,
            "nama": "Kasus 5: Transisi Multi-Himpunan (Overlap 32 Aturan Aktif)",
            "kategori_uji": "Transisi Antar-Himpunan",
            "manual_case": False,
            "expected_kategori": "Sedang",
            "expected_red_flag": False,
            "vignet": "Pria 56 thn, TD ~135 mmHg, nyeri pinggang transisi, keluhan BAK campuran (termasuk urine berbusa), lemas/bengkak ringan, riwayat hipertensi",
            "scored_detail": {"usia": "50-59 (+2)", "poin_lain": "Hipertensi (+1), Proteinuria/berbusa (+1)", "total": 4},
            "input": {
                "tekanan_darah": 4.2,
                "nyeri_pinggang": 4.2,
                "keluhan_bak": 6.2,
                "kondisi_tubuh": 4.2,
                "riwayat_kesehatan": 4.2,
                "ada_gejala_bahaya": False,
            },
        },
        {
            "id": 6,
            "nama": "Kasus 6: Risiko Sedang — Komorbid Metabolik + Proteinuria Awal",
            "kategori_uji": "Sedang (Komorbid)",
            "manual_case": False,
            "expected_kategori": "Sedang",
            "expected_red_flag": False,
            "vignet": "Pria 58 thn, TD 140 mmHg, pegal ringan, urine berbusa + nokturia, mudah lemas, diabetes + usia >=50",
            "scored_detail": {"usia": "50-59 (+2)", "poin_lain": "Diabetes (+1), Proteinuria/berbusa (+1)", "total": 4},
            "input": {
                "tekanan_darah": 5.0,
                "nyeri_pinggang": 2.5,
                "keluhan_bak": 5.0,
                "kondisi_tubuh": 2.5,
                "riwayat_kesehatan": 5.5,
                "ada_gejala_bahaya": False,
            },
        },
        {
            "id": 7,
            "nama": "Kasus 7: Transisi Sedang-Tinggi — Hipertensi + BAK & Tubuh Overlap Berat",
            "kategori_uji": "Transisi Sedang-Tinggi",
            "manual_case": False,
            "expected_kategori": "Tinggi",
            "expected_red_flag": False,
            "vignet": "Wanita 62 thn, TD 155 mmHg, nyeri sedang, berbusa + oliguria, bengkak + demam, hipertensi + diabetes + usia >=50",
            "scored_detail": {"usia": "60-69 (+3)", "poin_lain": "Wanita (+1), Hipertensi (+1), Diabetes (+1), Proteinuria (+1)", "total": 7},
            "input": {
                "tekanan_darah": 6.5,
                "nyeri_pinggang": 5.0,
                "keluhan_bak": 6.5,
                "kondisi_tubuh": 6.5,
                "riwayat_kesehatan": 9.0,
                "ada_gejala_bahaya": False,
            },
        },
        {
            "id": 8,
            "nama": "Kasus 8: Risiko Tinggi — Kombinasi Kritis BAK + Kondisi Tubuh (Usia Produktif)",
            "kategori_uji": "Tinggi (Simptomatik)",
            "manual_case": False,
            "expected_kategori": "Tinggi",
            "expected_red_flag": False,
            "vignet": "Pria 44 thn, TD 127 mmHg, pegal ringan, urine berbusa + oliguria + keruh, bengkak + lemas + mual, konsumsi NSAID/jamu",
            "scored_detail": {"usia": "<50 (0)", "poin_lain": "Proteinuria/berbusa (+1)", "total": 1},
            "input": {
                "tekanan_darah": 3.0,
                "nyeri_pinggang": 2.5,
                "keluhan_bak": 9.0,
                "kondisi_tubuh": 8.5,
                "riwayat_kesehatan": 2.5,
                "ada_gejala_bahaya": False,
            },
        },
        {
            "id": 9,
            "nama": "Kasus 9: Ekstrem Atas — Multi-Faktor Berat & Komorbiditas Lengkap",
            "kategori_uji": "Ekstrem Atas",
            "manual_case": False,
            "expected_kategori": "Tinggi",
            "expected_red_flag": False,
            "vignet": "Pria 72 thn, TD 190 mmHg, nyeri pinggang berat, seluruh gejala BAK berat, bengkak+lemas+demam+gatal, DM+HT+NSAID+usia>=50",
            "scored_detail": {"usia": ">=70 (+4)", "poin_lain": "Hipertensi (+1), Diabetes (+1), Proteinuria (+1), Anemia (+1)", "total": 8},
            "input": {
                "tekanan_darah": 9.5,
                "nyeri_pinggang": 8.5,
                "keluhan_bak": 10.0,
                "kondisi_tubuh": 10.0,
                "riwayat_kesehatan": 10.0,
                "ada_gejala_bahaya": False,
            },
        },
        {
            "id": 10,
            "nama": "Kasus 10: Red Flag Override IGD — Hematuria Akut Meski Skor Input Rendah",
            "kategori_uji": "Red Flag Darurat",
            "manual_case": False,
            "expected_kategori": "Tinggi",
            "expected_red_flag": True,
            "vignet": "Pria 32 thn, TD 118 mmHg, pegal ringan, nokturia ringan, fisik normal, riwayat batu ginjal, TAPI urine berdarah segar (hematuria)",
            "scored_detail": {"usia": "<50 (0)", "poin_lain": "Tidak tercakup di SCORED (hematuria tidak dinilai)", "total": 0},
            "input": {
                "tekanan_darah": 1.87,
                "nyeri_pinggang": 2.5,
                "keluhan_bak": 2.0,
                "kondisi_tubuh": 0.0,
                "riwayat_kesehatan": 2.5,
                "ada_gejala_bahaya": True,
            },
        },
    ]

    results = []
    assert health_check()["rules_count"] == 243

    for case in test_cases:
        t_start = time.perf_counter()
        res = engine.evaluate(case["input"])
        eval_ms = (time.perf_counter() - t_start) * 1000.0

        manual = manual_centroid_reference(engine, res["crisp_inputs"])
        rel_err_pct = abs(res["skor_risiko"] - manual) / max(manual, 1e-6) * 100.0

        assert res["kategori_risiko"] == case["expected_kategori"], (
            f"Case {case['id']} expected {case['expected_kategori']}, got {res['kategori_risiko']} (score={res['skor_risiko']})"
        )
        assert res["peringatan_gejala_berat"] == case["expected_red_flag"], (
            f"Case {case['id']} expected red_flag={case['expected_red_flag']}"
        )
        assert rel_err_pct < 1.0, f"Case {case['id']} error {rel_err_pct:.4f}% >= 1%"
        assert len(res["fired_rules"]) > 0, f"Case {case['id']} had 0 fired rules"
        alphas = [r["alpha_predikat"] for r in res["fired_rules"]]
        assert alphas == sorted(alphas, reverse=True), "fired_rules not sorted descending"
        assert set(res["crisp_inputs"].keys()) == {
            "tekanan_darah",
            "nyeri_pinggang",
            "keluhan_bak",
            "kondisi_tubuh",
            "riwayat_kesehatan",
        }
        assert len(res["curve_data"]["input"]["x"]) == 101
        assert len(res["curve_data"]["output"]["x"]) == 501

        # Verify FastAPI route handler + Pydantic validation
        payload = ScreeningInput(**case["input"])
        body = calculate_fuzzy_risk(payload)
        assert body["success"] is True
        assert body["data"]["skor_risiko"] == res["skor_risiko"]
        assert body["data"]["skor_persentase"] == res["skor_risiko"]

        scored_total = case["scored_detail"]["total"]
        scored_status = "Positif (>=4)" if scored_total >= 4 else "Negatif (0-3)"
        kidnova_pos = res["kategori_risiko"] in ("Sedang", "Tinggi")
        scored_pos = scored_total >= 4
        searah = kidnova_pos == scored_pos

        print(
            f"[OK] Kasus {case['id']:02d} ({case['kategori_uji']}): skor={res['skor_risiko']}% "
            f"(manual={manual:.4f}%, err={rel_err_pct:.4f}%) | kategori={res['kategori_risiko']} | "
            f"fired={len(res['fired_rules'])} rules | SCORED={scored_total} ({scored_status}) | "
            f"searah={searah} | {eval_ms:.1f}ms"
        )

        results.append(
            {
                "id": case["id"],
                "nama": case["nama"],
                "kategori_uji": case["kategori_uji"],
                "manual_case": case["manual_case"],
                "vignet": case["vignet"],
                "crisp_inputs": res["crisp_inputs"],
                "ada_gejala_bahaya": case["input"]["ada_gejala_bahaya"],
                "skor_risiko": res["skor_risiko"],
                "manual_centroid": round(manual, 4),
                "galat_persen": round(rel_err_pct, 4),
                "kategori_risiko": res["kategori_risiko"],
                "peringatan_gejala_berat": res["peringatan_gejala_berat"],
                "fired_rules_count": len(res["fired_rules"]),
                "faktor_dominan": res["faktor_dominan"],
                "scored_total": scored_total,
                "scored_status": scored_status,
                "scored_detail": case["scored_detail"],
                "searah_scored": searah,
            }
        )

    out_path = os.path.join(os.path.dirname(__file__), "test_results.json")
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(results, f, indent=2, ensure_ascii=False)

    aligned_count = sum(1 for r in results if r["searah_scored"])
    print(f"All {len(results)} fuzzy + FastAPI tests PASSED! | SCORED alignment: {aligned_count}/{len(results)}")
    return True


if __name__ == "__main__":
    run_tests()
