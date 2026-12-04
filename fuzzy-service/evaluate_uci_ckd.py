"""Evaluasi KidNova Fuzzy Mamdani terhadap Dataset Sekunder Klinis UCI CKD (Rubini et al., 2015)."""

import csv
import json
import os
from typing import Any, Dict, List, Tuple

from fuzzy_engine import KidneyFuzzyEngine

DATA_DIR = os.path.join(os.path.dirname(__file__), "data")
UCI_CSV_PATH = os.path.join(DATA_DIR, "uci_ckd.csv")
EVAL_JSON_PATH = os.path.join(DATA_DIR, "uci_evaluation_results.json")
EVAL_CSV_PATH = os.path.join(DATA_DIR, "uci_ckd_evaluated_224.csv")

CORE_COLS = [
    "age",
    "bp",
    "al",
    "rbc",
    "pc",
    "pcc",
    "ba",
    "htn",
    "dm",
    "cad",
    "appet",
    "pe",
    "ane",
    "class",
]


def map_uci_to_kidnova(row: Dict[str, str]) -> Dict[str, Any]:
    """Memetakan atribut klinis pasien UCI CKD ke 5 variabel input crisp KidNova."""
    # Catatan: kolom 'bp' pada UCI CKD adalah tekanan darah diastolik (50-110 mmHg).
    bp = float(row["bp"])
    if bp <= 80:
        td = max(0.0, (bp - 50.0) / 30.0 * 2.5)
    elif bp <= 90:
        td = 2.5 + (bp - 80.0) / 10.0 * 2.5
    elif bp <= 110:
        td = 5.0 + (bp - 90.0) / 20.0 * 3.5
    else:
        td = 10.0

    # Proksi keluhan BAK: albuminuria (al 0..5) + sedimen infeksi/bakteri (pc, pcc, ba).
    al = int(float(row["al"]))
    bak = (3.0 if al >= 1 else 0.0) + (min(3.0, (al - 1) * 1.0) if al > 1 else 0.0)
    if row["pc"] == "abnormal" or row["pcc"] == "present" or row["ba"] == "present":
        bak += 2.5

    # Proksi nyeri pinggang: tanda infeksi aktif saluran kemih atas (pcc/ba), karena nyeri pinggang tidak tercatat langsung.
    nyeri = 2.5 if (row["pcc"] == "present" or row["ba"] == "present") else 0.0

    # Proksi kondisi tubuh: edema tungkai (pe), anemia/lemas (ane), dan penurunan nafsu makan (appet=poor).
    tubuh = 0.0
    if row["pe"] == "yes":
        tubuh += 3.5
    if row["ane"] == "yes":
        tubuh += 2.5
    if row["appet"] == "poor":
        tubuh += 2.0

    # Riwayat kesehatan: diabetes, hipertensi, riwayat kardiovaskular (cad), dan usia >= 50 tahun.
    riwayat = 0.0
    if row["dm"] == "yes":
        riwayat += 3.5
    if row["htn"] == "yes":
        riwayat += 3.5
    if row["cad"] == "yes":
        riwayat += 2.0
    if float(row["age"]) >= 50:
        riwayat += 2.0

    return {
        "tekanan_darah": round(min(10.0, td), 2),
        "nyeri_pinggang": nyeri,
        "keluhan_bak": round(min(10.0, bak), 2),
        "kondisi_tubuh": round(min(10.0, tubuh), 2),
        "riwayat_kesehatan": round(min(10.0, riwayat), 2),
        "ada_gejala_bahaya": row["rbc"] == "abnormal",
    }


def compute_scored_points(row: Dict[str, str]) -> int:
    """Menghitung poin SCORED (Bang et al., 2007) tanpa variabel gender (tidak tersedia di UCI CKD)."""
    age = float(row["age"])
    score = 4 if age >= 70 else (3 if age >= 60 else (2 if age >= 50 else 0))
    if row["ane"] == "yes":
        score += 1
    if row["htn"] == "yes":
        score += 1
    if row["dm"] == "yes":
        score += 1
    if row["cad"] == "yes":
        score += 1
    if int(float(row["al"])) >= 1:
        score += 1
    return score


def compute_metrics(tp: int, fp: int, tn: int, fn: int) -> Dict[str, Any]:
    """Menghitung metrik klasifikasi standar dari confusion matrix."""
    total = tp + fp + tn + fn
    acc = (tp + tn) / total if total else 0.0
    sens = tp / (tp + fn) if (tp + fn) else 0.0
    spec = tn / (tn + fp) if (tn + fp) else 0.0
    ppv = tp / (tp + fp) if (tp + fp) else 0.0
    npv = tn / (tn + fn) if (tn + fn) else 0.0
    f1 = (2 * tp) / (2 * tp + fp + fn) if (2 * tp + fp + fn) else 0.0
    return {
        "total": total,
        "tp": tp,
        "fp": fp,
        "tn": tn,
        "fn": fn,
        "accuracy_pct": round(acc * 100.0, 2),
        "sensitivity_pct": round(sens * 100.0, 2),
        "specificity_pct": round(spec * 100.0, 2),
        "ppv_pct": round(ppv * 100.0, 2),
        "npv_pct": round(npv * 100.0, 2),
        "f1_pct": round(f1 * 100.0, 2),
    }


def main() -> None:
    if not os.path.exists(UCI_CSV_PATH):
        raise FileNotFoundError(f"Dataset tidak ditemukan di {UCI_CSV_PATH}")

    with open(UCI_CSV_PATH, "r", encoding="utf-8-sig") as f:
        rows = list(csv.DictReader(f))

    clean_rows: List[Tuple[int, Dict[str, str], str]] = []
    for idx, raw in enumerate(rows, start=1):
        if all(raw[col].strip() not in ("", "NaN", "nan", "?") for col in CORE_COLS):
            cleaned = {col: raw[col].strip().lower() for col in CORE_COLS}
            clean_rows.append((idx, cleaned, raw["sc"].strip()))

    engine = KidneyFuzzyEngine()

    k_tp = k_fp = k_tn = k_fn = 0
    s_tp = s_fp = s_tn = s_fn = 0
    agree_count = 0
    evaluated_records: List[Dict[str, Any]] = []

    for csv_row_id, row, sc_val in clean_rows:
        inp = map_uci_to_kidnova(row)
        res = engine.evaluate(inp)

        actual_ckd = row["class"] == "ckd"
        kidnova_pos = res["kategori_risiko"] in ("Sedang", "Tinggi")
        scored_pts = compute_scored_points(row)
        scored_pos = scored_pts >= 4

        if kidnova_pos and actual_ckd:
            k_tp += 1
        elif kidnova_pos and not actual_ckd:
            k_fp += 1
        elif not kidnova_pos and not actual_ckd:
            k_tn += 1
        else:
            k_fn += 1

        if scored_pos and actual_ckd:
            s_tp += 1
        elif scored_pos and not actual_ckd:
            s_fp += 1
        elif not scored_pos and not actual_ckd:
            s_tn += 1
        else:
            s_fn += 1

        if kidnova_pos == scored_pos:
            agree_count += 1

        evaluated_records.append(
            {
                "uci_row_id": csv_row_id,
                "actual_class": row["class"],
                "age": int(float(row["age"])),
                "bp_diastolic": int(float(row["bp"])),
                "albumin": int(float(row["al"])),
                "rbc": row["rbc"],
                "htn": row["htn"],
                "dm": row["dm"],
                "cad": row["cad"],
                "pe": row["pe"],
                "ane": row["ane"],
                "appet": row["appet"],
                "serum_creatinine": sc_val,
                "input_tekanan_darah": inp["tekanan_darah"],
                "input_nyeri_pinggang": inp["nyeri_pinggang"],
                "input_keluhan_bak": inp["keluhan_bak"],
                "input_kondisi_tubuh": inp["kondisi_tubuh"],
                "input_riwayat_kesehatan": inp["riwayat_kesehatan"],
                "ada_gejala_bahaya": inp["ada_gejala_bahaya"],
                "kidnova_skor": res["skor_risiko"],
                "kidnova_kategori": res["kategori_risiko"],
                "kidnova_red_flag": res["peringatan_gejala_berat"],
                "scored_points_no_gender": scored_pts,
                "scored_status": "Positif (>=4)" if scored_pos else "Negatif (0-3)",
                "searah_scored": kidnova_pos == scored_pos,
            }
        )

    kidnova_metrics = compute_metrics(k_tp, k_fp, k_tn, k_fn)
    scored_metrics = compute_metrics(s_tp, s_fp, s_tn, s_fn)
    agreement_pct = round(agree_count / len(clean_rows) * 100.0, 2)

    sample_ids = {251, 261, 400, 3, 177, 248, 4, 250, 10, 5}
    representative_10 = [rec for rec in evaluated_records if rec["uci_row_id"] in sample_ids]

    summary = {
        "dataset": {
            "name": "Chronic Kidney Disease (UCI Machine Learning Repository ID: 336)",
            "authors": "L. Rubini, P. Soundarapandian, P. Eswaran (2015) — Apollo Hospitals, India",
            "doi": "https://doi.org/10.24432/C5G020",
            "official_csv": "https://archive.ics.uci.edu/static/public/336/data.csv",
            "kaggle_mirror": "https://www.kaggle.com/datasets/mansoordaku/ckdisease",
            "total_rows_raw": len(rows),
            "clean_rows_evaluated": len(clean_rows),
            "ckd_count": sum(1 for _, r, _ in clean_rows if r["class"] == "ckd"),
            "notckd_count": sum(1 for _, r, _ in clean_rows if r["class"] == "notckd"),
        },
        "kidnova_metrics": kidnova_metrics,
        "scored_baseline_no_gender_metrics": scored_metrics,
        "kidnova_vs_scored_agreement": {
            "aligned": agree_count,
            "total": len(clean_rows),
            "agreement_pct": agreement_pct,
        },
        "representative_10_patients": representative_10,
    }

    with open(EVAL_JSON_PATH, "w", encoding="utf-8") as f:
        json.dump(summary, f, indent=2, ensure_ascii=False)

    fieldnames = list(evaluated_records[0].keys())
    with open(EVAL_CSV_PATH, "w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(evaluated_records)

    print(f"Dataset UCI CKD: {len(rows)} total baris | {len(clean_rows)} baris bersih dievaluasi")
    print(f"KidNova Fuzzy Mamdani -> {kidnova_metrics}")
    print(f"SCORED (tanpa gender) -> {scored_metrics}")
    print(f"Keselarasan KidNova vs SCORED: {agree_count}/{len(clean_rows)} ({agreement_pct}%)")
    print(f"Output tersimpan: {EVAL_JSON_PATH} & {EVAL_CSV_PATH}")


if __name__ == "__main__":
    main()
