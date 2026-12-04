import os
import json
import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from fuzzy_engine import KidneyFuzzyEngine

app = FastAPI(
    title="KidNova Fuzzy Logic Expert Service",
    description="Microservice Sistem Pakar Logika Fuzzy Mamdani (243 Aturan) untuk Skrining Dini Risiko Ginjal",
    version="2.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

engine = KidneyFuzzyEngine()


class ScreeningInput(BaseModel):
    tekanan_darah: float = Field(..., ge=0, le=10, description="Skor tekanan darah (0 - 10)")
    nyeri_pinggang: float = Field(..., ge=0, le=10, description="Skor nyeri pinggang (0 - 10)")
    keluhan_bak: float = Field(..., ge=0, le=10, description="Skor keluhan buang air kecil (0 - 10)")
    kondisi_tubuh: float = Field(..., ge=0, le=10, description="Skor kondisi tubuh (0 - 10)")
    riwayat_kesehatan: float = Field(..., ge=0, le=10, description="Skor riwayat kesehatan (0 - 10)")
    ada_gejala_bahaya: bool = Field(False, description="Indikator gejala darurat / Red Flag")


@app.get("/")
def read_root():
    return {
        "service": "KidNova Kidney Disease Fuzzy Logic Service",
        "method": "Fuzzy Mamdani (243 Rules, Max-Min Inference & Centroid Defuzzification step 0.1)",
        "port": 8001,
        "status": "online",
    }


@app.get("/health")
def health_check():
    return {"status": "ok", "rules_count": len(engine.rules_meta)}


@app.post("/calculate")
def calculate_fuzzy_risk(data: ScreeningInput):
    """
    Menghitung skor risiko penyakit ginjal dengan Fuzzy Mamdani (243 aturan)
    serta mengembalikan transparansi lengkap proses inferensi untuk visualisasi.
    """
    try:
        inputs_dict = data.model_dump()
        result = engine.evaluate(inputs_dict)
        return {
            "success": True,
            "data": result,
        }
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Terjadi kesalahan pada perhitungan fuzzy: {str(e)}",
        )


@app.get("/test-cases")
def get_test_cases():
    results_path = os.path.join(os.path.dirname(__file__), "test_results.json")
    if os.path.exists(results_path):
        with open(results_path, "r", encoding="utf-8") as f:
            return json.load(f)
    return {"message": "Run test_fuzzy.py to generate results"}


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8001, reload=True)
