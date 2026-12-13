# KidNova — Sistem Pakar Deteksi Dini Risiko Penyakit Ginjal (Fuzzy Logic Mamdani)

> **Tugas UAS – Proyek Sistem Pakar (`COM620305`)**  
> Implementasi Sistem Inferensi **Fuzzy Logic Metode Mamdani (243 Aturan)** berbasis pedoman klinis **KDIGO 2024** dan **SCORED (Bang et al., 2007)** untuk skrining awal risiko gangguan ginjal beserta deteksi tanda bahaya darurat medis (*Red Flag*).

---

## 1. Gambaran Umum & Arsitektur Sistem

KidNova dibangun menggunakan arsitektur **4-container microservices** yang terorkestrasi melalui Docker Compose dengan koherensi penuh antar-layer:

1. **Frontend (`frontend/`, service `frontend`)**: React 18 + Vite (Port **5173**)
   - Antarmuka ramah pengguna dengan alur **Input – Proses Perhitungan Fuzzy – Output**.
   - **Papan Validasi 10 Kasus Uji (UAS)** terintegrasi di halaman Deteksi (termasuk 2 skenario verifikasi perhitungan manual dengan kontrol galat `< 1%`).
   - Halaman **Detail Perhitungan Fuzzy Mamdani** (`FuzzyDetail`) yang menampilkan tabel derajat keanggotaan ($\mu$), grafik kurva input interaktif (hover tooltip), daftar aturan terpicu (`fired_rules` dengan $\alpha$-predikat), kurva agregasi MAX + titik Centroid, serta ringkasan validasi empiris UCI CKD.
   - Fitur **Simpan / Cetak Ringkasan PDF** (`PrintScreeningReport`) lengkap dengan disclaimer medis.
2. **Backend API (`app/`, `routes/api.php`, service `backend`)**: Laravel 13 / PHP 8.3 (Port **8000**)
   - API stateless: `GET /api/health`, `POST /api/skrining`, dan `GET /api/edukasi`.
   - Menghubungkan input ke microservice Python (`FuzzyServiceConnector` via `http://fuzzy-service:8001`), lengkap dengan *internal PHP Mamdani 243-rule fallback* yang identik secara matematis bila layanan Python offline.
   - Mengkurasi tips pencegahan/penanganan (`KidneyTipsCurator`) dan artikel medis terpercaya (`RealtimeArticleService`) dari tabel `articles` di PostgreSQL (Kemenkes RI, Alodokter, Halodoc, serta opsi integrasi real-time NIH MedlinePlus & Europe PMC saat `ARTICLE_SOURCE_SCOPE=all`).
3. **Fuzzy Service (`fuzzy-service/`, service `fuzzy-service`)**: Python FastAPI + `scikit-fuzzy` (Port **8001**)
   - Endpoint: `GET /`, `GET /health`, `POST /calculate`, `GET /test-cases`, serta dokumentasi interaktif Swagger UI di `http://localhost:8001/docs`.
   - Menjalankan fuzzifikasi trapesium & segitiga, evaluasi 243 aturan ($3^5$) dengan operator `MIN` (AND), agregasi `MAX`, dan defuzzifikasi **Centroid** ($\Delta z = 0.1$).
4. **Database (`db`)**: PostgreSQL 16 (Port **5432**)
   - Menyimpan data tabel migrasi Laravel dan daftar artikel edukasi (`articles`) secara persisten menggunakan named volume `postgres_data`.

### Daftar Port Layanan

| Service (`compose.yaml`) | Komponen | Port | URL / Akses |
| :--- | :--- | :---: | :--- |
| `frontend` | Frontend React + Vite | `5173` | `http://localhost:5173` |
| `backend` | Backend API Laravel | `8000` | `http://localhost:8000` (`GET /api/health`) |
| `fuzzy-service` | Microservice Python Fuzzy Mamdani | `8001` | `http://localhost:8001/docs` |
| `db` | Database PostgreSQL | `5432` | `localhost:5432` (internal network: `db:5432`) |

---

## 2. Pemodelan Matematis Fuzzy Mamdani

### 5 Variabel Input Crisp (Semesta Pembicaraan: `0 – 10`) + 1 Indikator Darurat
1. **Tekanan Darah (`tekanan_darah`, bobot klinis `1.0`)** — konversi tekanan darah sistolik (90–200 mmHg) ke skala `0–10`.  
   Himpunan: `Normal`, `Waspada`, `Tinggi`
2. **Nyeri Pinggang (`nyeri_pinggang`, bobot klinis `1.0`)** — tingkat nyeri pinggang/punggung bawah (`0, 2.5, 5.0, 8.5`).  
   Himpunan: `Ringan`, `Sedang`, `Berat`
3. **Keluhan Buang Air Kecil (`keluhan_bak`, bobot klinis `1.3`)** — akumulasi gejala berkemih (disuria, nokturia, urine berbusa, keruh, anyang-anyangan, oliguria), dibatasi maksimal `10`.  
   Himpunan: `Ringan`, `Sedang`, `Berat`
4. **Kondisi Tubuh (`kondisi_tubuh`, bobot klinis `1.2`)** — akumulasi gejala sistemik (edema, lemas, mual, turun nafsu makan, demam, gatal/kram), dibatasi maksimal `10`.  
   Himpunan: `Ringan`, `Sedang`, `Berat`
5. **Riwayat Kesehatan (`riwayat_kesehatan`, bobot klinis `1.3`)** — akumulasi faktor risiko (diabetes, hipertensi, konsumsi NSAID/jamu rutin, riwayat batu ginjal/ISK, riwayat keluarga CKD, usia $\ge 50$ tahun), dibatasi maksimal `10`.  
   Himpunan: `Rendah`, `Sedang`, `Tinggi`
6. **Tanda Bahaya Darurat (`ada_gejala_bahaya`, boolean)** — *Red Flag Override* (hematuria/urine berdarah segar, anuria 12–24 jam, atau bengkak hebat + sesak napas) yang langsung memicu status darurat IGD dan kategori `Tinggi`.

### Parameter Fungsi Keanggotaan Input (`0 – 10`)
- **Himpunan Bawah (`Normal` / `Ringan` / `Rendah`):** Trapesium bahu kiri `[0.0, 0.0, 2.5, 4.5]`
- **Himpunan Tengah (`Waspada` / `Sedang`):** Segitiga `[3.0, 5.0, 7.0]`
- **Himpunan Atas (`Tinggi` / `Berat`):** Trapesium bahu kanan `[5.5, 7.5, 10.0, 10.0]`

### 1 Variabel Output (`tingkat_risiko`, Semesta Pembicaraan: `0 – 100%`)
- **Rendah:** Trapesium bahu kiri `[0.0, 0.0, 25.0, 45.0]` (Kategori `0 – 39.99%`)
- **Sedang:** Segitiga `[35.0, 55.0, 75.0]` (Kategori `40.00 – 69.99%`)
- **Tinggi:** Trapesium bahu kanan `[65.0, 80.0, 100.0, 100.0]` (Kategori `>= 70.00%` atau jika `ada_gejala_bahaya = true`)

### Basis Aturan (`243 Rules = 3^5`)
Seluruh $3^5 = 243$ kombinasi himpunan input dievaluasi dengan bobot klinis terstruktur (`CLINICAL_WEIGHTS`) dan operator logika `AND (MIN)`:
- `tinggi` jika `(i_bak == 2 and (i_tubuh == 2 or i_riwayat == 2))` atau `total_bobot >= 6.8`
- `sedang` jika `total_bobot >= 3.2`
- `rendah` untuk kondisi lainnya

---

## 3. Rujukan Klinis & Validasi Empiris

* **Rujukan Klinis Utama:**
  - **KDIGO 2024** (*Clinical Practice Guideline for the Evaluation and Management of Chronic Kidney Disease*)
  - **SCORED (Bang et al., 2007)** (*Screening for Occult Renal Disease*, *Arch Intern Med* 167(4): 374–381)
* **Evaluasi Sekunder Dataset UCI Chronic Kidney Disease (ID: 336, Rubini et al., 2015):**
  - Dievaluasi pada **224 baris data bersih** (`91` CKD, `133` Non-CKD) melalui `fuzzy-service/evaluate_uci_ckd.py`:
    - **Akurasi KidNova:** `94,20%` (vs SCORED baseline `81,70%`)
    - **Spesifisitas:** `100,0%` (`133/133` TN, `0` FP)
    - **Sensitivitas & F1-Score:** `85,71%` & `92,31%` (`78/91` TP)
    - **Keselarasan terhadap SCORED:** `83,93%` (`188/224` pasien searah)

---

## 4. Cara Instalasi & Menjalankan Program

### A. Menjalankan dengan Docker Compose (Direkomendasikan)

#### Prasyarat
- **Docker** & **Docker Compose v2** (misalnya Docker Desktop di Windows/macOS atau Docker Engine + Compose plugin di Linux)
- Git (untuk clone repository)

#### Langkah Menjalankan

1. **Clone repository & siapkan file environment (opsional):**
   `compose.yaml` sudah menyediakan nilai default siap pakai untuk seluruh service. Jika ingin menyesuaikan variabel environment secara lokal, salin `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
   *(Di Windows Command Prompt gunakan `copy .env.example .env`)*

2. **Build dan jalankan seluruh container:**
   ```bash
   docker compose up -d --build
   ```

3. **Jalankan migrasi database di dalam container backend:**
   ```bash
   docker compose exec backend php artisan migrate
   ```
   *(Opsional: tambahkan `--seed` untuk mengisi data awal artikel edukasi pada tabel `articles`:)*
   ```bash
   docker compose exec backend php artisan migrate --seed
   ```

4. **Verifikasi layanan berjalan:**
   - Frontend React: `http://localhost:5173`
   - Backend Laravel API: `http://localhost:8000/api/health`
   - Microservice Fuzzy Python (Swagger UI): `http://localhost:8001/docs`

   Untuk melihat status container dan log:
   ```bash
   docker compose ps
   docker compose logs -f
   ```

5. **Menghentikan seluruh container:**
   ```bash
   docker compose down
   ```
   *(Gunakan `docker compose down -v` hanya jika ingin menghapus volume persisten `postgres_data`.)*

---

### B. Menjalankan Secara Manual (Tanpa Docker)

#### Prasyarat
- PHP `>= 8.3` & Composer
- Node.js & npm
- Python `>= 3.10` (disarankan menggunakan virtual environment `fuzzy-service/.venv`)
- PostgreSQL

#### Instalasi Pertama Kali
1. **Backend Laravel & SQLite:**
   ```bash
   composer install
   php artisan migrate --seed
   ```
2. **Microservice Python Fuzzy (`fuzzy-service/.venv`):**
   ```bash
   cd fuzzy-service
   python -m venv .venv
   .venv\Scripts\activate
   pip install -r requirements.txt
   ```
3. **Frontend React (Vite):**
   ```bash
   cd frontend
   npm install
   npm run build
   ```

#### Menjalankan Aplikasi (Sekali Klik — Windows)
Jalankan salah satu script di root direktori (otomatis memakai `fuzzy-service\.venv\Scripts\python.exe` bila tersedia):
```cmd
start_all.bat
```
atau via PowerShell:
```powershell
.\start_all.ps1
```

#### Menjalankan Secara Manual per Layanan
1. **Microservice Python (Port 8001):**
   ```bash
   cd fuzzy-service
   .venv\Scripts\python.exe main.py
   ```
2. **Backend Laravel (Port 8000):**
   ```bash
   php artisan serve --port=8000
   ```
3. **Frontend React Vite (Port 5173):**
   ```bash
   cd frontend
   npm run dev
   ```
   Buka browser di `http://localhost:5173` (atau langsung akses `http://localhost:8000` jika sudah menjalankan `npm run build` di `frontend/`).

---

## 5. Pengujian Sistem (10 Kasus Uji & Feature Test)

### A. Pengujian Mesin Fuzzy & Validasi Manual (10 Kasus Uji)
```bash
fuzzy-service\.venv\Scripts\python.exe fuzzy-service\test_fuzzy.py
```
Mencakup **10 skenario uji** (Ekstrem Bawah, Normal, Transisi Antar-Himpunan, Sedang, Tinggi, Ekstrem Atas, dan Red Flag Override) serta **2 skenario validasi perhitungan manual** (`Kasus 1` = `17.98%` vs manual `17.9505%` galat `0.1643%`; `Kasus 4` = `41.07%` vs manual `41.0473%` galat `0.0553%` — seluruh galat `< 1%`).  
Semua 10 skenario ini juga dapat langsung dicoba melalui **Papan Validasi 10 Kasus Uji** di halaman Deteksi UI.

### B. Evaluasi Dataset Klinis UCI CKD (`n = 224`)
```bash
fuzzy-service\.venv\Scripts\python.exe fuzzy-service\evaluate_uci_ckd.py
```

### C. Pengujian Backend Laravel Feature Test
```bash
php vendor\bin\phpunit tests\Feature\SkriningApiTest.php
```
*(Memverifikasi health check, validasi rentang input, perhitungan fallback Mamdani 243 aturan, integrasi artikel real-time MedlinePlus/Europe PMC, Red Flag override, dan endpoint edukasi stateless).*

---

## 6. Peringatan Medis (*Disclaimer*)
Aplikasi ini dikembangkan untuk tujuan edukasi dan skrining awal kecerdasan buatan berbasis logika fuzzy, dan **bukan merupakan alat diagnosis medis maupun pengganti konsultasi dokter**.
