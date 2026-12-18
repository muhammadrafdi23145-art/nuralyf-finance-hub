"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  FileSpreadsheet,
  Loader2,
  Sparkles,
  AlertTriangle,
  TrendingUp,
  CheckCircle2,
  Wallet,
} from "lucide-react";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";

interface StatementYear {
  year: number;
  revenue: number;
  ebitda: number;
  da: number;
  ebit: number;
  interest_expense: number;
  ebt: number;
  taxes: number;
  net_income: number;
  cfo: number;
  capex: number;
  fcf: number;
  ending_cash: number;
  total_assets: number;
  total_debt: number;
  total_equity: number;
  balance_check: number;
}

interface ThreeStatementsCalcResponse {
  company_name: string;
  projections: StatementYear[];
  final_year_revenue: number;
  final_year_net_income: number;
  final_year_cash: number;
  cumulative_fcf: number;
}

interface ThreeStatementsAIOutput {
  financial_health: string;
  executive_summary: string;
  profitability_highlights: string[];
  cash_and_balance_sheet_notes: string[];
  strategic_recommendations: string[];
}

interface ThreeStatementsAnalyzeResult {
  calculation: ThreeStatementsCalcResponse;
  ai_insights: ThreeStatementsAIOutput;
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== "undefined" ? "" : "http://127.0.0.1:8000");

export default function StatementsPage() {
  const [form, setForm] = useState({
    company_name: "PT Nuralyf Manufaktur",
    initial_revenue: 10000000,
    revenue_growth_rate: 0.15,
    ebitda_margin: 0.25,
    da_pct_revenue: 0.05,
    capex_pct_revenue: 0.06,
    tax_rate: 0.22,
    initial_cash: 2000000,
    initial_debt: 3000000,
    interest_rate: 0.08,
    projection_years: 5,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ThreeStatementsAnalyzeResult | null>(
    null
  );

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
      const res = await fetch(`${API_BASE}/api/v1/statements/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Gagal memproses 3-statements.");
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
            3-statements · Active Module
          </span>
        </div>

        {/* Title */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 rounded-2xl bg-sky-100 text-sky-900 flex items-center justify-center shadow-lg">
            <FileSpreadsheet className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-white">
              Full 3-Statement Financial Model
            </h1>
            <p className="text-amber-100/80 text-sm">
              Integrasi Income Statement, Balance Sheet & Cash Flow (Python) +
              Evaluasi CFO (Gemini AI)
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
            <h2 className="text-lg font-extrabold mb-4">Asumsi Operasional</h2>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1">Nama Perusahaan</label>
                <input
                  type="text"
                  name="company_name"
                  value={form.company_name}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-lime-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">
                    Revenue Awal (Thn 0)
                  </label>
                  <input
                    type="number"
                    name="initial_revenue"
                    value={form.initial_revenue}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">
                    Growth (0.15 = 15%)
                  </label>
                  <input
                    type="number"
                    name="revenue_growth_rate"
                    value={form.revenue_growth_rate}
                    onChange={handleChange}
                    step="0.01"
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">
                    EBITDA Margin (0.25)
                  </label>
                  <input
                    type="number"
                    name="ebitda_margin"
                    value={form.ebitda_margin}
                    onChange={handleChange}
                    step="0.01"
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">
                    D&A % Rev (0.05)
                  </label>
                  <input
                    type="number"
                    name="da_pct_revenue"
                    value={form.da_pct_revenue}
                    onChange={handleChange}
                    step="0.01"
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">
                    CapEx % Rev (0.06)
                  </label>
                  <input
                    type="number"
                    name="capex_pct_revenue"
                    value={form.capex_pct_revenue}
                    onChange={handleChange}
                    step="0.01"
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">
                    Tax Rate (0.22)
                  </label>
                  <input
                    type="number"
                    name="tax_rate"
                    value={form.tax_rate}
                    onChange={handleChange}
                    step="0.01"
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Kas Awal</label>
                  <input
                    type="number"
                    name="initial_cash"
                    value={form.initial_cash}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Utang Awal</label>
                  <input
                    type="number"
                    name="initial_debt"
                    value={form.initial_debt}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">
                    Bunga Utang (0.08)
                  </label>
                  <input
                    type="number"
                    name="interest_rate"
                    value={form.interest_rate}
                    onChange={handleChange}
                    step="0.01"
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">
                    Tahun Proyeksi
                  </label>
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
                  Menghitung 3-Statements...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Proyeksikan & Evaluasi AI
                </>
              )}
            </button>
          </form>

          {/* Results Area */}
          <div className="lg:col-span-8 space-y-6">
            {!result ? (
              <div className="rounded-3xl border-2 border-dashed border-amber-300/40 bg-zinc-950/30 p-12 text-center">
                <FileSpreadsheet className="w-12 h-12 mx-auto text-amber-300/60 mb-3" />
                <h3 className="text-lg font-bold text-amber-100">
                  Belum ada proyeksi 3-statement
                </h3>
                <p className="text-sm text-amber-200/70 mt-1">
                  Masukkan asumsi operasional di sebelah kiri lalu klik{" "}
                  <strong>Proyeksikan & Evaluasi AI</strong> untuk melihat
                  integrasi Income Statement, Cash Flow, dan Balance Sheet.
                </p>
              </div>
            ) : (
              <>
                {/* Key Metric Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-2xl bg-[#fff3dc] text-zinc-900 p-5 border-2 border-amber-300">
                    <p className="text-xs font-bold uppercase text-zinc-500">
                      Final Year Revenue
                    </p>
                    <p className="text-xl font-extrabold mt-1">
                      {formatNum(result.calculation.final_year_revenue)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#fff3dc] text-zinc-900 p-5 border-2 border-amber-300">
                    <p className="text-xs font-bold uppercase text-zinc-500">
                      Final Net Income
                    </p>
                    <p className="text-xl font-extrabold mt-1">
                      {formatNum(result.calculation.final_year_net_income)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-lime-400 text-zinc-950 p-5 border-2 border-lime-300">
                    <p className="text-xs font-bold uppercase text-zinc-800">
                      Cumulative FCF
                    </p>
                    <p className="text-xl font-extrabold mt-1">
                      {formatNum(result.calculation.cumulative_fcf)}
                    </p>
                  </div>
                </div>

                {/* Composed Chart */}
                <div className="rounded-3xl bg-[#fff3dc] text-zinc-900 p-6 border-2 border-amber-300">
                  <h3 className="text-lg font-extrabold mb-4">
                    Proyeksi Revenue, Net Income & Free Cash Flow
                  </h3>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={result.calculation.projections}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5d5b5" />
                        <XAxis
                          dataKey="year"
                          tickFormatter={(v) => `Thn ${v}`}
                        />
                        <YAxis
                          width={65}
                          tickFormatter={(v) => `${(v / 1000000).toFixed(1)}M`}
                        />
                        <Tooltip formatter={(val) => formatNum(Number(val))} />
                        <Legend />
                        <Bar
                          dataKey="revenue"
                          name="Revenue"
                          fill="#f59e0b"
                          radius={[6, 6, 0, 0]}
                        />
                        <Bar
                          dataKey="net_income"
                          name="Net Income"
                          fill="#65a30d"
                          radius={[6, 6, 0, 0]}
                        />
                        <Line
                          type="monotone"
                          dataKey="fcf"
                          name="Free Cash Flow"
                          stroke="#0284c7"
                          strokeWidth={3}
                        />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Integrated Table */}
                <div className="rounded-3xl bg-[#fff3dc] text-zinc-900 p-6 border-2 border-amber-300 overflow-x-auto">
                  <h3 className="text-base font-extrabold mb-3">
                    Ringkasan Proyeksi & Balance Sheet Check
                  </h3>
                  <table className="w-full text-xs text-left border-collapse">
                    <thead>
                      <tr className="border-b-2 border-amber-300 text-zinc-600">
                        <th className="py-2 pr-3">Thn</th>
                        <th className="py-2 px-2">Revenue</th>
                        <th className="py-2 px-2">Net Income</th>
                        <th className="py-2 px-2">FCF</th>
                        <th className="py-2 px-2">Ending Cash</th>
                        <th className="py-2 px-2">Total Assets</th>
                        <th className="py-2 pl-2 text-right">Check</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.calculation.projections.map((row) => (
                        <tr
                          key={row.year}
                          className="border-b border-amber-200/80 hover:bg-amber-100/60"
                        >
                          <td className="py-2 pr-3 font-bold">Y{row.year}</td>
                          <td className="py-2 px-2">{formatNum(row.revenue)}</td>
                          <td className="py-2 px-2">
                            {formatNum(row.net_income)}
                          </td>
                          <td className="py-2 px-2">{formatNum(row.fcf)}</td>
                          <td className="py-2 px-2 font-semibold">
                            {formatNum(row.ending_cash)}
                          </td>
                          <td className="py-2 px-2">
                            {formatNum(row.total_assets)}
                          </td>
                          <td className="py-2 pl-2 text-right font-bold text-emerald-700">
                            {row.balance_check === 0 ? "OK (0)" : row.balance_check}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* AI Insights */}
                <div className="rounded-3xl bg-zinc-950/75 border-2 border-lime-400/70 p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-lime-400" />
                      <h3 className="text-lg font-extrabold text-white">
                        AI CFO Financial Health Memo
                      </h3>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-lime-400 text-zinc-950">
                      Health: {result.ai_insights.financial_health}
                    </span>
                  </div>

                  <p className="text-sm text-amber-50/90 leading-relaxed">
                    {result.ai_insights.executive_summary}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div className="rounded-2xl bg-zinc-900/90 p-4 border border-zinc-800">
                      <h4 className="font-bold text-lime-300 flex items-center gap-1.5 mb-2">
                        <TrendingUp className="w-4 h-4" /> Profitability
                      </h4>
                      <ul className="space-y-1.5 text-zinc-200 list-disc pl-4">
                        {result.ai_insights.profitability_highlights.map(
                          (item, i) => (
                            <li key={i}>{item}</li>
                          )
                        )}
                      </ul>
                    </div>

                    <div className="rounded-2xl bg-zinc-900/90 p-4 border border-zinc-800">
                      <h4 className="font-bold text-sky-300 flex items-center gap-1.5 mb-2">
                        <Wallet className="w-4 h-4" /> Cash & Balance Sheet
                      </h4>
                      <ul className="space-y-1.5 text-zinc-200 list-disc pl-4">
                        {result.ai_insights.cash_and_balance_sheet_notes.map(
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