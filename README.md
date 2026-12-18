# 📊 Nuralyf Group — AI Finance Hub

**AI Finance Hub** adalah aplikasi web full-stack untuk analisis keuangan dan strategi monetisasi yang dirancang dengan arsitektur **AI/Data Engineering** profesional. Sistem ini memisahkan **perhitungan deterministik (Python/Pandas)** dari **penalaran strategis (Gemini API Structured Output)** untuk mencegah halusinasi angka pada laporan finansial.

---

## ✨ Modul Aktif

### 1. `dcf-model` — Discounted Cash Flow Valuation
* **Deterministic Engine:** Proyeksi *Free Cash Flow* (FCF), *Present Value*, *Terminal Value*, *Enterprise Value*, *Equity Value*, *Implied Share Price*, dan *Sensitivity Matrix* (WACC vs Terminal Growth).
* **AI CFO Insights:** Analisis valuasi, *verdict*, *key drivers*, risiko sensitivitas, dan rekomendasi strategis berbasis JSON terstruktur.
* **Multi-sheet Excel Export:** Streaming file `.xlsx` langsung dari memori (`BytesIO` + `StreamingResponse`) berisi 3 sheet: `Summary & AI`, `DCF Projections`, dan `Sensitivity Matrix`.
* **Interactive Visualization:** Grafik perbandingan *Projected FCF* vs *Present Value* menggunakan Recharts.

### 2. `pricing` — Packaging & Monetization Strategist
* **Unit Economics Engine:** Kalkulasi eksak *Base Price*, *Contribution Margin*, *Break-Even Point* (jumlah user), proyeksi pendapatan, dan *Margin of Safety*.
* **AI Pricing Tiering:** Rekomendasi 3 paket harga berjenjang (**Basic / Pro / Enterprise**) beserta segmen target, fitur unggulan, tips monetisasi, dan risiko.
* **Production Resilience:** Dilengkapi mekanisme *retry* dengan *exponential backoff* untuk menangani lonjakan trafik API (`503` / `429`).

*(Modul dalam roadmap: `3-statements`, `lbo-model`, `comps-analysis`, `pitch-deck`)*

---

## 🏗️ Arsitektur & Tech Stack

```text
[Next.js Frontend] ──(REST API / JSON)──> [FastAPI Backend]
   │  Tailwind CSS                          ├── Pydantic Validation
   │  Recharts                              ├── Deterministic Engines (Python / Pandas)
   │  Lucide Icons                          ├── Openpyxl Excel Streamer
                                            └── Gemini AI Orchestrator (Structured Output)
```

* **Frontend:** Next.js (App Router, TypeScript), Tailwind CSS, Recharts, Lucide React
* **Backend:** FastAPI, Pydantic, Pandas, Openpyxl, Uvicorn
* **AI / LLM:** Google GenAI SDK (`gemini-3.5-flash-lite`) dengan `response_schema` JSON

---

## 🚀 Cara Menjalankan Secara Lokal

### 1. Backend (FastAPI)

```bash
cd backend
python -m venv venv

# Windows:
venv\Scripts\activate
# macOS/Linux:
# source venv/bin/activate

pip install -r requirements.txt
```

Buat file `.env` di dalam folder `backend/`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Jalankan server:

```bash
uvicorn app.main:app --reload
```

Swagger UI tersedia di `[http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)`.

### 2. Frontend (Next.js)

```bash
cd frontend
npm install
npm run dev
```

Buka `http://localhost:3000` di browser.

---

## ☁️ Deployment (Render + Vercel)

1. **Push ke GitHub:** Pastikan `backend/.env`, `backend/venv`, dan `frontend/node_modules` sudah masuk di `.gitignore`, lalu *commit & push* proyek ke repositori GitHub.
2. **Backend (Render):**
   * Buat **Web Service** baru dan pilih repo GitHub.
   * **Root Directory:** `backend`
   * **Build Command:** `pip install -r requirements.txt`
   * **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   * **Environment Variables:** Tambahkan `GEMINI_API_KEY`.
3. **Frontend (Vercel):**
   * Tambahkan proyek baru dari repo GitHub.
   * **Root Directory:** `frontend`
   * **Environment Variables:** Tambahkan `NEXT_PUBLIC_API_URL` dengan nilai URL publik backend Render (tanpa garis miring di akhir).
   * Klik **Deploy**.

---

## 👤 Author

Dibangun sebagai proyek portofolio **AI / Data Engineering**.