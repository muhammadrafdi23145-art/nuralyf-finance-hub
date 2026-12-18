"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Handshake,
  Loader2,
  Sparkles,
  AlertTriangle,
  TrendingUp,
  CheckCircle2,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";

interface LBOYearSchedule {
  year: number;
  ebitda: number;
  interest_expense: number;
  cash_available_for_debt: number;
  ending_debt: number;
}

interface LBOCalcResponse {
  company_name: string;
  entry_ev: number;
  debt_amount: number;
  equity_contribution: number;
  exit_ebitda: number;
  exit_ev: number;
  ending_debt: number;
  exit_equity_value: number;
  moic: number;
  irr_pct: number;
  schedule: LBOYearSchedule[];
}

interface LBOAIOutput {
  investment_verdict: string;
  executive_summary: string;
  value_creation_drivers: string[];
  key_risks: string[];
  ic_recommendations: string[];
}

interface LBOAnalyzeResult {
  calculation: LBOCalcResponse;
  ai_insights: LBOAIOutput;
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== "undefined" ? "" : "http://127.0.0.1:8000");

export default function LBOPage() {
  const [form, setForm] = useState({
    company_name: "PT Nusantara Logistik",
    entry_ebitda: 1000000,
    entry_multiple: 8.0,
    exit_multiple: 9.0,
    debt_pct: 0.6,
    interest_rate: 0.08,
    ebitda_growth_rate: 0.1,
    holding_period_years: 5,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LBOAnalyzeResult | null>(null);

  const formatNum = (val: number) =>
    new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 2,
    }).format(val);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "number" ? parseFloat(value) || 0 : value,
    }));
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/lbo/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Gagal menganalisis transaksi LBO.");
      }
      setResult(data);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Terjadi kesalahan koneksi API."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-[#3d1e07] via-[#5c2c0b] to-[#261103] text-amber-50 px-6 py-8">
      <div className="max-w-6xl mx-auto">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-amber-200 hover:text-lime-300 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Finance Hub
          </Link>
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-lime-400 text-zinc-950">
            lbo-model · Active Module
          </span>
        </div>

        {/* Title */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 rounded-2xl bg-orange-100 text-orange-800 flex items-center justify-center shadow-lg">
            <Handshake className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-white">
              Leveraged Buyout (LBO) Model
            </h1>
            <p className="text-amber-100/80 text-sm">
              Kalkulasi Debt Paydown, MOIC & IRR (Python) + Evaluasi Komite
              Investasi (Gemini AI)
            </p>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Input Form */}
          <form
            onSubmit={handleAnalyze}
            className="lg:col-span-4 rounded-3xl bg-[#fff3dc] text-zinc-900 p-6 border-2 border-amber-300 shadow-xl h-fit"
          >
            <h2 className="text-lg font-extrabold mb-4">Asumsi Akuisisi</h2>

            <div className="space-y-3.5 text-sm">
              <div>
                <label className="block font-bold mb-1">Nama Perusahaan</label>
                <input
                  type="text"
                  name="company_name"
                  value={form.company_name}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                  required
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Entry EBITDA</label>
                <input
                  type="number"
                  name="entry_ebitda"
                  value={form.entry_ebitda}
                  onChange={handleChange}
                  step="any"
                  className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">
                    Entry Multiple (x)
                  </label>
                  <input
                    type="number"
                    name="entry_multiple"
                    value={form.entry_multiple}
                    onChange={handleChange}
                    step="0.5"
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">
                    Exit Multiple (x)
                  </label>
                  <input
                    type="number"
                    name="exit_multiple"
                    value={form.exit_multiple}
                    onChange={handleChange}
                    step="0.5"
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">
                    Porsi Utang (0.6 = 60%)
                  </label>
                  <input
                    type="number"
                    name="debt_pct"
                    value={form.debt_pct}
                    onChange={handleChange}
                    step="0.05"
                    min={0}
                    max={0.9}
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">
                    Bunga Utang (0.08 = 8%)
                  </label>
                  <input
                    type="number"
                    name="interest_rate"
                    value={form.interest_rate}
                    onChange={handleChange}
                    step="0.01"
                    min={0}
                    max={0.3}
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">
                    Growth EBITDA (0.1 = 10%)
                  </label>
                  <input
                    type="number"
                    name="ebitda_growth_rate"
                    value={form.ebitda_growth_rate}
                    onChange={handleChange}
                    step="0.01"
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">
                    Holding Period (Thn)
                  </label>
                  <input
                    type="number"
                    name="holding_period_years"
                    value={form.holding_period_years}
                    onChange={handleChange}
                    min={1}
                    max={10}
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
              </div>
            </div>

            {error && (
              <div className="mt-4 p-3 rounded-xl bg-red-100 border border-red-300 text-red-800 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-5 w-full py-3 rounded-xl bg-lime-500 hover:bg-lime-400 text-zinc-950 font-extrabold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Menghitung & Menganalisis...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Hitung & Evaluasi LBO
                </>
              )}
            </button>
          </form>

          {/* Results Area */}
          <div className="lg:col-span-8 space-y-6">
            {!result ? (
              <div className="rounded-3xl border-2 border-dashed border-amber-300/40 bg-zinc-950/30 p-12 text-center">
                <Handshake className="w-12 h-12 mx-auto text-amber-300/60 mb-3" />
                <h3 className="text-lg font-bold text-amber-100">
                  Belum ada hasil analisis LBO
                </h3>
                <p className="text-sm text-amber-200/70 mt-1">
                  Isi asumsi akuisisi di sebelah kiri lalu klik{" "}
                  <strong>Hitung & Evaluasi LBO</strong> untuk melihat MOIC,
                  IRR, jadwal pelunasan utang, dan catatan Komite Investasi AI.
                </p>
              </div>
            ) : (
              <>
                {/* Key Metric Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-2xl bg-[#fff3dc] text-zinc-900 p-5 border-2 border-amber-300">
                    <p className="text-xs font-bold uppercase text-zinc-500">
                      Exit Equity Value
                    </p>
                    <p className="text-2xl font-extrabold mt-1">
                      {formatNum(result.calculation.exit_equity_value)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#fff3dc] text-zinc-900 p-5 border-2 border-amber-300">
                    <p className="text-xs font-bold uppercase text-zinc-500">
                      MOIC
                    </p>
                    <p className="text-2xl font-extrabold mt-1">
                      {result.calculation.moic}x
                    </p>
                  </div>
                  <div className="rounded-2xl bg-lime-400 text-zinc-950 p-5 border-2 border-lime-300">
                    <p className="text-xs font-bold uppercase text-zinc-800">
                      Estimated IRR
                    </p>
                    <p className="text-2xl font-extrabold mt-1">
                      {result.calculation.irr_pct.toFixed(2)}%
                    </p>
                  </div>
                </div>

                {/* Debt Paydown vs EBITDA Chart */}
                <div className="rounded-3xl bg-[#fff3dc] text-zinc-900 p-6 border-2 border-amber-300">
                  <h3 className="text-lg font-extrabold mb-4">
                    Jadwal Pelunasan Utang (Ending Debt) vs EBITDA
                  </h3>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={result.calculation.schedule}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5d5b5" />
                        <XAxis
                          dataKey="year"
                          tickFormatter={(v) => `Thn ${v}`}
                        />
                        <YAxis />
                        <Tooltip
                          formatter={(value) => formatNum(Number(value))}
                        />
                        <Legend />
                        <Bar
                          dataKey="ending_debt"
                          name="Ending Debt"
                          fill="#ea580c"
                          radius={[6, 6, 0, 0]}
                        />
                        <Bar
                          dataKey="ebitda"
                          name="EBITDA"
                          fill="#65a30d"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* AI IC Insights */}
                <div className="rounded-3xl bg-zinc-950/75 border-2 border-lime-400/70 p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-lime-400" />
                      <h3 className="text-lg font-extrabold text-white">
                        AI Investment Committee Memo
                      </h3>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-lime-400 text-zinc-950">
                      Verdict: {result.ai_insights.investment_verdict}
                    </span>
                  </div>

                  <p className="text-sm text-amber-50/90 leading-relaxed">
                    {result.ai_insights.executive_summary}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div className="rounded-2xl bg-zinc-900/90 p-4 border border-zinc-800">
                      <h4 className="font-bold text-lime-300 flex items-center gap-1.5 mb-2">
                        <TrendingUp className="w-4 h-4" /> Value Drivers
                      </h4>
                      <ul className="space-y-1.5 text-zinc-200 list-disc pl-4">
                        {result.ai_insights.value_creation_drivers.map(
                          (item, i) => (
                            <li key={i}>{item}</li>
                          )
                        )}
                      </ul>
                    </div>

                    <div className="rounded-2xl bg-zinc-900/90 p-4 border border-zinc-800">
                      <h4 className="font-bold text-amber-300 flex items-center gap-1.5 mb-2">
                        <AlertTriangle className="w-4 h-4" /> Key Risks
                      </h4>
                      <ul className="space-y-1.5 text-zinc-200 list-disc pl-4">
                        {result.ai_insights.key_risks.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-2xl bg-zinc-900/90 p-4 border border-zinc-800">
                      <h4 className="font-bold text-emerald-300 flex items-center gap-1.5 mb-2">
                        <CheckCircle2 className="w-4 h-4" /> Recommendations
                      </h4>
                      <ul className="space-y-1.5 text-zinc-200 list-disc pl-4">
                        {result.ai_insights.ic_recommendations.map(
                          (item, i) => (
                            <li key={i}>{item}</li>
                          )
                        )}
                      </ul>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}