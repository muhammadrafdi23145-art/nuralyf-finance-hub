# 💼 Nuralyf Group — AI Finance Hub

> **Model the numbers before you spend.**  
> Platform pemodelan keuangan *full-stack* berbasis arsitektur **Hybrid Deterministic Engine (Python/FastAPI) + Generative AI (Gemini)** untuk analisis valuasi, proyeksi laporan keuangan, dan penyusunan *pitch deck* investor.

🌐 **Live Demo:** https://nuralyf-finance-hub.vercel.app

---

## ✨ Fitur Utama (6 Modul Aktif)

| Modul | Route | Engine Deterministik (Python) | AI Strategic Insights (Gemini) |
| :--- | :--- | :--- | :--- |
| **DCF Model** | `/dcf` | Proyeksi FCF, Present Value, Terminal Value, Enterprise/Equity Value, Implied Share Price, & **Export Excel (`.xlsx`)** | Verdict investasi & analisis risiko asumsi |
| **3-Statements** | `/statements` | Income Statement, Balance Sheet (`Check: OK (0)`), & Cash Flow 5 tahun | AI CFO Financial Health Memo & badge kesehatan keuangan |
| **LBO Model** | `/lbo` | Struktur utang, *debt paydown*, MOIC, dan IRR | Evaluasi kelayakan *leveraged buyout* & risiko *leverage* |
| **Comps Analysis** | `/comps` | Perbandingan valuasi relatif (*EV/EBITDA*, *P/E*, *EV/Revenue*) | Positioning perusahaan vs *peer group* |
| **Pricing Strategy** | `/pricing` | Analisis margin, *break-even*, dan simulasi *tier pricing* | Rekomendasi paket harga & strategi monetisasi |
| **Pitch Deck** | `/pitch` | Burn rate, Runway, LTV:CAC Ratio, Pre/Post-Money Valuation | Elevator Pitch, 7 Slide siap presentasi, speaker notes, & pertanyaan kritis investor |

---

## 🏗️ Arsitektur & Tech Stack

Proyek ini menggunakan pendekatan **Vercel Services** (monorepo *multi-service*) sehingga frontend dan backend berjalan dalam **1 proyek dan 1 domain** tanpa kendala CORS.

* **Frontend:** Next.js (App Router), React, TypeScript, Tailwind CSS, Recharts, Lucide Icons
* **Backend:** Python, FastAPI, Pydantic, OpenPyXL
* **AI Orchestrator:** Google GenAI SDK (`gemini-3.5-flash-lite`) dengan *Structured JSON Output*, *Retry Exponential Backoff*, dan *Rule-Based Graceful Fallback*
* **Deployment:** Vercel Multi-Service (`vercel.json` dengan routing `/api/(.*)` → FastAPI & `/(.*)` → Next.js)

```text
nuralyf-finance-hub/
├── backend/
│   └── app/
│       ├── main.py          # FastAPI entrypoint & endpoint routing
│       ├── engines/         # Kalkulasi keuangan deterministik
│       ├── agents/          # Integrasi Gemini AI + fallback logic
│       └── schemas/         # Validasi request/response Pydantic
├── frontend/
│   └── src/app/             # Next.js pages (dcf, statements, lbo, comps, pricing, pitch)
├── requirements.txt         # Dependensi Python
└── vercel.json              # Konfigurasi Vercel Multi-Service & rewrites
```

---

## 🚀 Menjalankan Secara Lokal

### 1. Clone Repository
```bash
git clone [https://github.com/muhammadrafdi23145-art/nuralyf-finance-hub.git](https://github.com/muhammadrafdi23145-art/nuralyf-finance-hub.git)
cd nuralyf-finance-hub
```

### 2. Setup Backend (FastAPI)
```bash
cd backend
python -m venv venv
# Windows:
venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate

pip install -r ../requirements.txt
```
Buat file `.env` di dalam folder `backend/`:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```
Jalankan server backend:
```bash
uvicorn app.main:app --reload
```
Swagger UI tersedia di `http://127.0.0.1:8000/docs`.

### 3. Setup Frontend (Next.js)
Buka terminal baru:
```bash
cd frontend
npm install
npm run dev
```
Aplikasi tersedia di `http://localhost:3000`.

### 4. Alternatif: Jalankan Bersamaan via Vercel CLI
```bash
vercel dev
```

---

## 📄 Lisensi

Dikembangkan sebagai bagian dari portofolio **Nuralyf Group**. Silakan gunakan atau modifikasi sesuai kebutuhan pembelajaran dan pengembangan.
