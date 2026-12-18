"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calculator,
  Download,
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

interface YearlyProjection {
  year: number;
  projected_fcf: number;
  discount_factor: number;
  present_value: number;
}

interface DCFResponse {
  company_name: string;
  projections: YearlyProjection[];
  sum_of_pv_fcf: number;
  terminal_value: number;
  pv_terminal_value: number;
  enterprise_value: number;
  equity_value: number;
  implied_share_price: number;
  sensitivity_matrix: {
    wacc: number;
    terminal_growth: number;
    enterprise_value: number;
  }[];
}

interface AIInsights {
  executive_summary: string;
  valuation_verdict: string;
  key_drivers: string[];
  risks_and_sensitivities: string[];
  strategic_recommendations: string[];
}

interface AnalyzeResult {
  calculation: DCFResponse;
  ai_insights: AIInsights;
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== "undefined" ? "" : "http://127.0.0.1:8000");

export default function DCFPage() {
  const [form, setForm] = useState({
    company_name: "PT Maju Mundur Tech",
    initial_fcf: 100000,
    growth_rate: 0.15,
    wacc: 0.1,
    terminal_growth_rate: 0.025,
    projection_years: 5,
    net_debt: 0,
    shares_outstanding: 1,
  });

  const [loading, setLoading] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalyzeResult | null>(null);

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
      const res = await fetch(`${API_BASE}/api/v1/dcf/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Gagal menganalisis DCF.");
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

  const handleExport = async () => {
    setExporting(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/dcf/export`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => null);
        throw new Error(
          errData?.detail || `Gagal mengunduh file Excel (HTTP ${res.status})`
        );
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `DCF_${form.company_name.replaceAll(" ", "_")}.xlsx`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Gagal mengekspor Excel.");
    } finally {
      setExporting(false);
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
            dcf-model · Active Module
          </span>
        </div>

        {/* Title */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center shadow-lg">
            <Calculator className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-white">
              Discounted Cash Flow (DCF) Model
            </h1>
            <p className="text-amber-100/80 text-sm">
              Perhitungan valuasi eksak (Python/Pandas) + Analisis Strategis
              (Gemini AI)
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
            <h2 className="text-lg font-extrabold mb-4">Parameter Asumsi</h2>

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
                <label className="block font-bold mb-1">
                  Initial Free Cash Flow (FCF)
                </label>
                <input
                  type="number"
                  name="initial_fcf"
                  value={form.initial_fcf}
                  onChange={handleChange}
                  step="any"
                  className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">
                    Growth Rate (0.15 = 15%)
                  </label>
                  <input
                    type="number"
                    name="growth_rate"
                    value={form.growth_rate}
                    onChange={handleChange}
                    step="0.01"
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">
                    WACC (0.10 = 10%)
                  </label>
                  <input
                    type="number"
                    name="wacc"
                    value={form.wacc}
                    onChange={handleChange}
                    step="0.005"
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">
                    Terminal Growth
                  </label>
                  <input
                    type="number"
                    name="terminal_growth_rate"
                    value={form.terminal_growth_rate}
                    onChange={handleChange}
                    step="0.005"
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Tahun Proyeksi</label>
                  <input
                    type="number"
                    name="projection_years"
                    value={form.projection_years}
                    onChange={handleChange}
                    min={1}
                    max={10}
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Net Debt</label>
                  <input
                    type="number"
                    name="net_debt"
                    value={form.net_debt}
                    onChange={handleChange}
                    step="any"
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Saham Beredar</label>
                  <input
                    type="number"
                    name="shares_outstanding"
                    value={form.shares_outstanding}
                    onChange={handleChange}
                    min={1}
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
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

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-lime-500 hover:bg-lime-400 text-zinc-950 font-extrabold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Menghitung & Menganalisis...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Hitung & Analisis AI
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleExport}
                disabled={exporting}
                className="w-full py-2.5 rounded-xl bg-amber-900 hover:bg-amber-800 text-amber-50 font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
              >
                {exporting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Download className="w-4 h-4" />
                )}
                Download Excel (.xlsx)
              </button>
            </div>
          </form>

          {/* Results Area */}
          <div className="lg:col-span-8 space-y-6">
            {!result ? (
              <div className="rounded-3xl border-2 border-dashed border-amber-300/40 bg-zinc-950/30 p-12 text-center">
                <Calculator className="w-12 h-12 mx-auto text-amber-300/60 mb-3" />
                <h3 className="text-lg font-bold text-amber-100">
                  Belum ada hasil valuasi
                </h3>
                <p className="text-sm text-amber-200/70 mt-1">
                  Isi parameter di sebelah kiri lalu klik{" "}
                  <strong>Hitung & Analisis AI</strong> untuk melihat grafik,
                  angka valuasi, dan insight CFO AI.
                </p>
              </div>
            ) : (
              <>
                {/* Key Metric Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-2xl bg-[#fff3dc] text-zinc-900 p-5 border-2 border-amber-300">
                    <p className="text-xs font-bold uppercase text-zinc-500">
                      Enterprise Value
                    </p>
                    <p className="text-2xl font-extrabold mt-1">
                      {formatNum(result.calculation.enterprise_value)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#fff3dc] text-zinc-900 p-5 border-2 border-amber-300">
                    <p className="text-xs font-bold uppercase text-zinc-500">
                      Equity Value
                    </p>
                    <p className="text-2xl font-extrabold mt-1">
                      {formatNum(result.calculation.equity_value)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-lime-400 text-zinc-950 p-5 border-2 border-lime-300">
                    <p className="text-xs font-bold uppercase text-zinc-800">
                      Implied Share Price
                    </p>
                    <p className="text-2xl font-extrabold mt-1">
                      {formatNum(result.calculation.implied_share_price)}
                    </p>
                  </div>
                </div>

                {/* Cash Flow Chart */}
                <div className="rounded-3xl bg-[#fff3dc] text-zinc-900 p-6 border-2 border-amber-300">
                  <h3 className="text-lg font-extrabold mb-4">
                    Proyeksi Free Cash Flow vs Present Value
                  </h3>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={result.calculation.projections}>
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
                          dataKey="projected_fcf"
                          name="Projected FCF"
                          fill="#f59e0b"
                          radius={[6, 6, 0, 0]}
                        />
                        <Bar
                          dataKey="present_value"
                          name="Present Value"
                          fill="#65a30d"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* AI Insights Panel */}
                <div className="rounded-3xl bg-zinc-950/75 border-2 border-lime-400/70 p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-lime-400" />
                      <h3 className="text-lg font-extrabold text-white">
                        AI CFO Insights
                      </h3>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-lime-400 text-zinc-950">
                      Verdict: {result.ai_insights.valuation_verdict}
                    </span>
                  </div>

                  <p className="text-sm text-amber-50/90 leading-relaxed">
                    {result.ai_insights.executive_summary}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div className="rounded-2xl bg-zinc-900/90 p-4 border border-zinc-800">
                      <h4 className="font-bold text-lime-300 flex items-center gap-1.5 mb-2">
                        <TrendingUp className="w-4 h-4" /> Key Drivers
                      </h4>
                      <ul className="space-y-1.5 text-zinc-200 list-disc pl-4">
                        {result.ai_insights.key_drivers.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-2xl bg-zinc-900/90 p-4 border border-zinc-800">
                      <h4 className="font-bold text-amber-300 flex items-center gap-1.5 mb-2">
                        <AlertTriangle className="w-4 h-4" /> Risks
                      </h4>
                      <ul className="space-y-1.5 text-zinc-200 list-disc pl-4">
                        {result.ai_insights.risks_and_sensitivities.map(
                          (item, i) => (
                            <li key={i}>{item}</li>
                          )
                        )}
                      </ul>
                    </div>

                    <div className="rounded-2xl bg-zinc-900/90 p-4 border border-zinc-800">
                      <h4 className="font-bold text-emerald-300 flex items-center gap-1.5 mb-2">
                        <CheckCircle2 className="w-4 h-4" /> Recommendations
                      </h4>
                      <ul className="space-y-1.5 text-zinc-200 list-disc pl-4">
                        {result.ai_insights.strategic_recommendations.map(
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