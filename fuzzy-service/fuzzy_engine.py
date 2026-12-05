import itertools
from typing import Any, Dict, List
import numpy as np
import skfuzzy as fuzz


class KidneyFuzzyEngine:
    """
    Sistem Inferensi Fuzzy Mamdani (243 Aturan) untuk Skrining Dini Risiko Penyakit Ginjal.
    Menghasilkan skor risiko Centroid (step 0.1) beserta transparansi penuh setiap tahap:
    fuzzifikasi, evaluasi aturan aktif (MIN), agregasi kurva output (MAX), dan defuzzifikasi.
    """

    CLINICAL_WEIGHTS: Dict[str, float] = {
        "td": 1.0,
        "nyeri": 1.0,
        "bak": 1.3,
        "tubuh": 1.2,
        "riwayat": 1.3,
    }

    VARIABLE_DEFS: List[Dict[str, Any]] = [
        {
            "key": "tekanan_darah",
            "weight_key": "td",
            "label": "Tekanan Darah",
            "terms": ["normal", "waspada", "tinggi"],
            "term_labels": {"normal": "Normal", "waspada": "Waspada", "tinggi": "Tinggi"},
            "citation": "KDIGO 2024 Chapter 3.4 (Rec. 3.4.1) & SCORED Table 2",
        },
        {
            "key": "nyeri_pinggang",
            "weight_key": "nyeri",
            "label": "Nyeri Pinggang",
            "terms": ["ringan", "sedang", "berat"],
            "term_labels": {"ringan": "Ringan", "sedang": "Sedang", "berat": "Berat"},
            "citation": "KDIGO 2024 Chapter 5.2 (Fig. 49) — Evaluasi Nyeri Pinggang",
        },
        {
            "key": "keluhan_bak",
            "weight_key": "bak",
            "label": "Keluhan Buang Air Kecil",
            "terms": ["ringan", "sedang", "berat"],
            "term_labels": {"ringan": "Ringan", "sedang": "Sedang", "berat": "Berat"},
            "citation": "KDIGO 2024 Chapter 1.3 (Albuminuria) & SCORED Table 2",
        },
        {
            "key": "kondisi_tubuh",
            "weight_key": "tubuh",
            "label": "Kondisi Tubuh",
            "terms": ["ringan", "sedang", "berat"],
            "term_labels": {"ringan": "Ringan", "sedang": "Sedang", "berat": "Berat"},
            "citation": "KDIGO 2024 Chapter 5.2 (Fig. 49) & SCORED Table 2",
        },
        {
            "key": "riwayat_kesehatan",
            "weight_key": "riwayat",
            "label": "Riwayat Kesehatan",
            "terms": ["rendah", "sedang", "tinggi"],
            "term_labels": {"rendah": "Rendah", "sedang": "Sedang", "tinggi": "Tinggi"},
            "citation": "KDIGO 2024 Chapter 1.1 (Table 5), Chapter 4.1.3 & SCORED Table 2",
        },
    ]

    OUTPUT_TERM_LABELS: Dict[str, str] = {
        "rendah": "Rendah",
        "sedang": "Sedang",
        "tinggi": "Tinggi",
    }

    def __init__(self) -> None:
        self.u_in = np.round(np.arange(0, 10.1, 0.1), 1)
        self.u_out = np.round(np.arange(0, 100.1, 0.1), 1)
        self._init_fuzzy_system()

    def _init_fuzzy_system(self) -> None:
        # 1. Definisi kurva keanggotaan input (0 - 10) menggunakan scikit-fuzzy
        self.input_mfs: Dict[str, Dict[str, np.ndarray]] = {}

        for var_def in self.VARIABLE_DEFS:
            key = var_def["key"]
            terms = var_def["terms"]
            self.input_mfs[key] = {
                terms[0]: fuzz.trapmf(self.u_in, [0.0, 0.0, 2.5, 4.5]),
                terms[1]: fuzz.trimf(self.u_in, [3.0, 5.0, 7.0]),
                terms[2]: fuzz.trapmf(self.u_in, [5.5, 7.5, 10.0, 10.0]),
            }

        # 2. Definisi kurva keanggotaan output tingkat_risiko (0 - 100%, step 0.1)
        self.output_mfs: Dict[str, np.ndarray] = {
            "rendah": fuzz.trapmf(self.u_out, [0.0, 0.0, 25.0, 45.0]),
            "sedang": fuzz.trimf(self.u_out, [35.0, 55.0, 75.0]),
            "tinggi": fuzz.trapmf(self.u_out, [65.0, 80.0, 100.0, 100.0]),
        }

        # 3. Basis Aturan Lengkap: 243 Rules (3^5 kombinasi via itertools.product)
        self.rules_meta: List[Dict[str, Any]] = []

        td_terms = self.VARIABLE_DEFS[0]["terms"]
        nyeri_terms = self.VARIABLE_DEFS[1]["terms"]
        bak_terms = self.VARIABLE_DEFS[2]["terms"]
        tubuh_terms = self.VARIABLE_DEFS[3]["terms"]
        riwayat_terms = self.VARIABLE_DEFS[4]["terms"]

        w = self.CLINICAL_WEIGHTS

        for rule_id, (i_td, i_nyeri, i_bak, i_tubuh, i_riwayat) in enumerate(
            itertools.product([0, 1, 2], repeat=5), start=1
        ):
            total_bobot = round(
                i_td * w["td"]
                + i_nyeri * w["nyeri"]
                + i_bak * w["bak"]
                + i_tubuh * w["tubuh"]
                + i_riwayat * w["riwayat"],
                2,
            )

            if (i_bak == 2 and (i_tubuh == 2 or i_riwayat == 2)) or total_bobot >= 6.8:
                consequent = "tinggi"
            elif total_bobot >= 3.2:
                consequent = "sedang"
            else:
                consequent = "rendah"

            t_td = td_terms[i_td]
            t_nyeri = nyeri_terms[i_nyeri]
            t_bak = bak_terms[i_bak]
            t_tubuh = tubuh_terms[i_tubuh]
            t_riwayat = riwayat_terms[i_riwayat]

            rule_text = (
                f"IF Tekanan Darah = {self.VARIABLE_DEFS[0]['term_labels'][t_td]} "
                f"AND Nyeri Pinggang = {self.VARIABLE_DEFS[1]['term_labels'][t_nyeri]} "
                f"AND Keluhan BAK = {self.VARIABLE_DEFS[2]['term_labels'][t_bak]} "
                f"AND Kondisi Tubuh = {self.VARIABLE_DEFS[3]['term_labels'][t_tubuh]} "
                f"AND Riwayat Kesehatan = {self.VARIABLE_DEFS[4]['term_labels'][t_riwayat]} "
                f"THEN Tingkat Risiko = {self.OUTPUT_TERM_LABELS[consequent]}"
            )

            self.rules_meta.append(
                {
                    "rule_id": rule_id,
                    "terms": {
                        "tekanan_darah": t_td,
                        "nyeri_pinggang": t_nyeri,
                        "keluhan_bak": t_bak,
                        "kondisi_tubuh": t_tubuh,
                        "riwayat_kesehatan": t_riwayat,
                    },
                    "consequent": consequent,
                    "total_bobot": total_bobot,
                    "rule_text": rule_text,
                }
            )

        # Precompute input curve payload (statis untuk 5 variabel)
        x_in_list = [round(float(x), 1) for x in self.u_in]
        self._base_input_curves = {
            "x": x_in_list,
            "variables": {
                var_def["key"]: {
                    "label": var_def["label"],
                    "citation": var_def["citation"],
                    "terms": var_def["terms"],
                    "term_labels": var_def["term_labels"],
                    "sets": {
                        term: [round(float(val), 4) for val in self.input_mfs[var_def["key"]][term]]
                        for term in var_def["terms"]
                    },
                }
                for var_def in self.VARIABLE_DEFS
            },
        }

        # Sampling step 0.2 (501 titik) untuk visualisasi SVG output agar ringan namun akurat
        self._out_sample_idx = slice(None, None, 2)
        self._base_output_x = [round(float(x), 1) for x in self.u_out[self._out_sample_idx]]
        self._base_output_sets = {
            term: [round(float(val), 4) for val in mf[self._out_sample_idx]]
            for term, mf in self.output_mfs.items()
        }

    def evaluate(self, inputs: Dict[str, Any]) -> Dict[str, Any]:
        """
        Menjalankan inferensi Fuzzy Mamdani 243 aturan dan mengembalikan hasil beserta
        transparansi lengkap tiap tahap perhitungan.
        """
        crisp_inputs = {
            "tekanan_darah": round(float(np.clip(inputs.get("tekanan_darah", 0.0), 0.0, 10.0)), 2),
            "nyeri_pinggang": round(float(np.clip(inputs.get("nyeri_pinggang", 0.0), 0.0, 10.0)), 2),
            "keluhan_bak": round(float(np.clip(inputs.get("keluhan_bak", 0.0), 0.0, 10.0)), 2),
            "kondisi_tubuh": round(float(np.clip(inputs.get("kondisi_tubuh", 0.0), 0.0, 10.0)), 2),
            "riwayat_kesehatan": round(float(np.clip(inputs.get("riwayat_kesehatan", 0.0), 0.0, 10.0)), 2),
        }
        ada_gejala_bahaya = bool(inputs.get("ada_gejala_bahaya", False))

        # Tahap 1: Fuzzifikasi via skfuzzy.interp_membership
        fuzzification: Dict[str, Dict[str, float]] = {}
        raw_mu: Dict[str, Dict[str, float]] = {}
        for var_def in self.VARIABLE_DEFS:
            key = var_def["key"]
            x_val = crisp_inputs[key]
            fuzzification[key] = {}
            raw_mu[key] = {}
            for term in var_def["terms"]:
                mu_val = float(fuzz.interp_membership(self.u_in, self.input_mfs[key][term], x_val))
                raw_mu[key][term] = mu_val
                fuzzification[key][term] = round(mu_val, 4)

        # Tahap 2: Evaluasi 243 Aturan (Operasi AND = MIN)
        fired_rules: List[Dict[str, Any]] = []
        max_alphas: Dict[str, float] = {"rendah": 0.0, "sedang": 0.0, "tinggi": 0.0}

        for meta in self.rules_meta:
            terms = meta["terms"]
            alpha = min(
                raw_mu["tekanan_darah"][terms["tekanan_darah"]],
                raw_mu["nyeri_pinggang"][terms["nyeri_pinggang"]],
                raw_mu["keluhan_bak"][terms["keluhan_bak"]],
                raw_mu["kondisi_tubuh"][terms["kondisi_tubuh"]],
                raw_mu["riwayat_kesehatan"][terms["riwayat_kesehatan"]],
            )
            if alpha > 0.0:
                consequent = meta["consequent"]
                if alpha > max_alphas[consequent]:
                    max_alphas[consequent] = alpha
                fired_rules.append(
                    {
                        "rule_id": meta["rule_id"],
                        "rule_text": meta["rule_text"],
                        "consequent": self.OUTPUT_TERM_LABELS[consequent],
                        "consequent_key": consequent,
                        "alpha_predikat": round(alpha, 4),
                        "total_bobot": meta["total_bobot"],
                    }
                )

        fired_rules.sort(key=lambda item: (-item["alpha_predikat"], item["rule_id"]))

        # Tahap 3: Implikasi MIN + Agregasi MAX + Defuzzifikasi Centroid via scikit-fuzzy
        agg_rendah = np.fmin(max_alphas["rendah"], self.output_mfs["rendah"])
        agg_sedang = np.fmin(max_alphas["sedang"], self.output_mfs["sedang"])
        agg_tinggi = np.fmin(max_alphas["tinggi"], self.output_mfs["tinggi"])
        aggregated = np.fmax(agg_rendah, np.fmax(agg_sedang, agg_tinggi))

        if float(np.sum(aggregated)) > 0.0:
            skor_skfuzzy = float(fuzz.defuzz(self.u_out, aggregated, "centroid"))
        else:
            skor_skfuzzy = 20.0

        skor_risiko = round(skor_skfuzzy, 2)

        # Klasifikasi Kategori Risiko & Red Flag
        if ada_gejala_bahaya:
            peringatan_gejala_berat = True
            kategori_risiko = "Tinggi"
        else:
            peringatan_gejala_berat = False
            if skor_risiko >= 70.0:
                kategori_risiko = "Tinggi"
            elif skor_risiko >= 40.0:
                kategori_risiko = "Sedang"
            else:
                kategori_risiko = "Rendah"

        # Identifikasi Faktor Dominan (skor crisp >= 5.0), diurutkan dari skor tertinggi
        faktor_pairs = [
            (var_def["key"], var_def["label"], crisp_inputs[var_def["key"]])
            for var_def in self.VARIABLE_DEFS
            if crisp_inputs[var_def["key"]] >= 5.0
        ]
        faktor_pairs.sort(key=lambda x: -x[2])

        faktor_dominan = [item[0] for item in faktor_pairs]
        faktor_dominan_detail = [
            {"key": item[0], "label": item[1], "score": item[2]}
            for item in faktor_pairs
        ]

        curve_data = {
            "input": self._base_input_curves,
            "output": {
                "x": self._base_output_x,
                "rendah": self._base_output_sets["rendah"],
                "sedang": self._base_output_sets["sedang"],
                "tinggi": self._base_output_sets["tinggi"],
                "aggregated": [round(float(val), 4) for val in aggregated[self._out_sample_idx]],
                "centroid": skor_risiko,
                "max_alphas": {k: round(v, 4) for k, v in max_alphas.items()},
            },
        }

        return {
            "skor_persentase": skor_risiko,
            "skor_risiko": skor_risiko,
            "kategori_risiko": kategori_risiko,
            "peringatan_gejala_berat": peringatan_gejala_berat,
            "ada_gejala_bahaya": ada_gejala_bahaya,
            "total_rules": len(self.rules_meta),
            "crisp_inputs": crisp_inputs,
            "fuzzification": fuzzification,
            "fired_rules": fired_rules,
            "faktor_dominan": faktor_dominan,
            "faktor_dominan_detail": faktor_dominan_detail,
            "curve_data": curve_data,
        }
