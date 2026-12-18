"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Presentation,
  Loader2,
  Sparkles,
  AlertTriangle,
  HelpCircle,
  MessageSquareQuote,
  CheckCircle2,
} from "lucide-react";

interface PitchCalcResponse {
  startup_name: string;
  net_burn_monthly: number;
  runway_months: number;
  ltv_cac_ratio: number;
  post_money_valuation: number;
  pre_money_valuation: number;
  runway_after_raise_months: number;
}

interface PitchSlide {
  slide_number: number;
  title: string;
  headline: string;
  bullet_points: string[];
  speaker_notes: string;
}

interface PitchAIOutput {
  investor_readiness: string;
  elevator_pitch: string;
  slides: PitchSlide[];
  key_investor_questions: string[];
}

interface PitchAnalyzeResult {
  calculation: PitchCalcResponse;
  ai_insights: PitchAIOutput;
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== "undefined" ? "" : "http://127.0.0.1:8000");

export default function PitchPage() {
  const [form, setForm] = useState({
    startup_name: "Nuralyf AI",
    tagline: "Autonomous Financial Modeling for Modern CFOs",
    sector: "FinTech / AI SaaS",
    stage: "Seed",
    monthly_revenue: 15000000,
    monthly_burn: 45000000,
    cash_on_hand: 300000000,
    funding_ask: 1500000000,
    equity_offered_pct: 0.15,
    cac: 500000,
    ltv: 2500000,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PitchAnalyzeResult | null>(null);

  const formatNum = (val: number) =>
    new Intl.NumberFormat("id-ID", {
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
      const res = await fetch(`${API_BASE}/api/v1/pitch/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Gagal membuat pitch deck.");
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

  const formatRunway = (months: number) =>
    months >= 999 ? "Profitable" : `${months} bln`;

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
            pitch-deck · Active Module
          </span>
        </div>

        {/* Title */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 rounded-2xl bg-purple-100 text-purple-900 flex items-center justify-center shadow-lg">
            <Presentation className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-white">
              AI Pitch Deck Generator
            </h1>
            <p className="text-amber-100/80 text-sm">
              Kalkulasi Runway, LTV:CAC & Valuasi (Python) + 7 Slide Investor
              Narrative (Gemini AI)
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
            <h2 className="text-lg font-extrabold mb-4">Profil & Metrik</h2>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold mb-1">Nama Startup</label>
                <input
                  type="text"
                  name="startup_name"
                  value={form.startup_name}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-lime-500"
                  required
                />
              </div>

              <div>
                <label className="block font-bold mb-1">Tagline</label>
                <input
                  type="text"
                  name="tagline"
                  value={form.tagline}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Sektor</label>
                  <input
                    type="text"
                    name="sector"
                    value={form.sector}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Tahap (Stage)</label>
                  <input
                    type="text"
                    name="stage"
                    value={form.stage}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">MRR (Revenue)</label>
                  <input
                    type="number"
                    name="monthly_revenue"
                    value={form.monthly_revenue}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Monthly Burn</label>
                  <input
                    type="number"
                    name="monthly_burn"
                    value={form.monthly_burn}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">Cash on Hand</label>
                <input
                  type="number"
                  name="cash_on_hand"
                  value={form.cash_on_hand}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Funding Ask</label>
                  <input
                    type="number"
                    name="funding_ask"
                    value={form.funding_ask}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">
                    Ekuitas (0.15 = 15%)
                  </label>
                  <input
                    type="number"
                    name="equity_offered_pct"
                    value={form.equity_offered_pct}
                    onChange={handleChange}
                    step="0.01"
                    min={0.02}
                    max={0.55}
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">CAC</label>
                  <input
                    type="number"
                    name="cac"
                    value={form.cac}
                    onChange={handleChange}
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">LTV</label>
                  <input
                    type="number"
                    name="ltv"
                    value={form.ltv}
                    onChange={handleChange}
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
                  Menyusun Pitch Deck...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate Pitch Deck AI
                </>
              )}
            </button>
          </form>

          {/* Results Area */}
          <div className="lg:col-span-8 space-y-6">
            {!result ? (
              <div className="rounded-3xl border-2 border-dashed border-amber-300/40 bg-zinc-950/30 p-12 text-center">
                <Presentation className="w-12 h-12 mx-auto text-amber-300/60 mb-3" />
                <h3 className="text-lg font-bold text-amber-100">
                  Belum ada pitch deck
                </h3>
                <p className="text-sm text-amber-200/70 mt-1">
                  Lengkapi metrik startup di sebelah kiri lalu klik{" "}
                  <strong>Generate Pitch Deck AI</strong> untuk menghasilkan 7
                  slide siap presentasi beserta speaker notes.
                </p>
              </div>
            ) : (
              <>
                {/* Key Metric Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-2xl bg-[#fff3dc] text-zinc-900 p-4 border-2 border-amber-300">
                    <p className="text-[10px] font-bold uppercase text-zinc-500">
                      Runway Saat Ini
                    </p>
                    <p className="text-lg font-extrabold mt-1">
                      {formatRunway(result.calculation.runway_months)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#fff3dc] text-zinc-900 p-4 border-2 border-amber-300">
                    <p className="text-[10px] font-bold uppercase text-zinc-500">
                      Runway Pasca-Raise
                    </p>
                    <p className="text-lg font-extrabold mt-1">
                      {formatRunway(
                        result.calculation.runway_after_raise_months
                      )}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#fff3dc] text-zinc-900 p-4 border-2 border-amber-300">
                    <p className="text-[10px] font-bold uppercase text-zinc-500">
                      LTV:CAC Ratio
                    </p>
                    <p className="text-lg font-extrabold mt-1">
                      {result.calculation.ltv_cac_ratio}x
                    </p>
                  </div>
                  <div className="rounded-2xl bg-lime-400 text-zinc-950 p-4 border-2 border-lime-300">
                    <p className="text-[10px] font-bold uppercase text-zinc-800">
                      Post-Money Val
                    </p>
                    <p className="text-sm font-extrabold mt-1 break-words">
                      {formatNum(result.calculation.post_money_valuation)}
                    </p>
                  </div>
                </div>

                {/* Elevator Pitch */}
                <div className="rounded-3xl bg-zinc-950/75 border-2 border-lime-400/70 p-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-lime-400" />
                      <h3 className="text-lg font-extrabold text-white">
                        Elevator Pitch
                      </h3>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-lime-400 text-zinc-950">
                      Readiness: {result.ai_insights.investor_readiness}
                    </span>
                  </div>
                  <p className="text-sm text-amber-50/90 leading-relaxed italic">
                    &ldquo;{result.ai_insights.elevator_pitch}&rdquo;
                  </p>
                </div>

                {/* Slides Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {result.ai_insights.slides.map((slide) => (
                    <div
                      key={slide.slide_number}
                      className="rounded-3xl bg-[#fff3dc] text-zinc-900 p-5 border-2 border-amber-300 flex flex-col justify-between space-y-3"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-200 text-amber-950">
                            Slide {slide.slide_number} · {slide.title}
                          </span>
                        </div>
                        <h4 className="text-base font-extrabold leading-snug">
                          {slide.headline}
                        </h4>
                        <ul className="mt-3 space-y-1.5 text-xs text-zinc-700">
                          {slide.bullet_points.map((bp, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5 text-lime-700" />
                              <span>{bp}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="pt-3 border-t border-amber-200 text-[11px] text-zinc-600 flex items-start gap-1.5">
                        <MessageSquareQuote className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-700" />
                        <span>
                          <strong>Notes:</strong> {slide.speaker_notes}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Key Investor Questions */}
                <div className="rounded-3xl bg-zinc-950/75 border border-amber-300/40 p-6">
                  <h3 className="text-sm font-extrabold text-amber-300 flex items-center gap-2 mb-3">
                    <HelpCircle className="w-4 h-4" /> Pertanyaan Kritis yang
                    Mungkin Ditanyakan Investor
                  </h3>
                  <ul className="space-y-2 text-xs text-zinc-200 list-disc pl-5">
                    {result.ai_insights.key_investor_questions.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}