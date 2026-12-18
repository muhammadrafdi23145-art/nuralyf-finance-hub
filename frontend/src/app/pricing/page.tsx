"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Tag,
  Loader2,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  Lightbulb,
  Users,
} from "lucide-react";

interface PricingCalcResponse {
  product_name: string;
  base_price_per_user: number;
  contribution_margin_per_user: number;
  break_even_users: number;
  projected_monthly_revenue: number;
  projected_monthly_profit: number;
  margin_safety_pct: number;
}

interface PricingTier {
  tier_name: string;
  recommended_price: number;
  target_segment: string;
  key_features: string[];
}

interface PricingAIOutput {
  pricing_strategy: string;
  tiers: PricingTier[];
  monetization_tips: string[];
  key_risks: string[];
}

interface PricingAnalyzeResult {
  calculation: PricingCalcResponse;
  ai_insights: PricingAIOutput;
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== "undefined" ? "" : "http://127.0.0.1:8000");

export default function PricingPage() {
  const [form, setForm] = useState({
    product_name: "Nuralyf AI Analytics",
    fixed_costs_monthly: 5000000,
    variable_cost_per_user: 15000,
    target_margin_pct: 0.7,
    estimated_monthly_users: 250,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PricingAnalyzeResult | null>(null);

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
      const res = await fetch(`${API_BASE}/api/v1/pricing/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Gagal menganalisis strategi pricing.");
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
            pricing · Active Module
          </span>
        </div>

        {/* Title */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 rounded-2xl bg-lime-100 text-lime-900 flex items-center justify-center shadow-lg">
            <Tag className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-white">
              Pricing & Monetization Strategist
            </h1>
            <p className="text-amber-100/80 text-sm">
              Kalkulator Unit Economics & Break-Even (Python) + Rekomendasi
              Tiering (Gemini AI)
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
            <h2 className="text-lg font-extrabold mb-4">Parameter Biaya</h2>

            <div className="space-y-3.5 text-sm">
              <div>
                <label className="block font-bold mb-1">Nama Produk</label>
                <input
                  type="text"
                  name="product_name"
                  value={form.product_name}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                  required
                />
              </div>

              <div>
                <label className="block font-bold mb-1">
                  Fixed Costs / Bulan
                </label>
                <input
                  type="number"
                  name="fixed_costs_monthly"
                  value={form.fixed_costs_monthly}
                  onChange={handleChange}
                  min={0}
                  step="any"
                  className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                  required
                />
              </div>

              <div>
                <label className="block font-bold mb-1">
                  Variable Cost / User
                </label>
                <input
                  type="number"
                  name="variable_cost_per_user"
                  value={form.variable_cost_per_user}
                  onChange={handleChange}
                  min={0}
                  step="any"
                  className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">
                    Target Margin (0.7 = 70%)
                  </label>
                  <input
                    type="number"
                    name="target_margin_pct"
                    value={form.target_margin_pct}
                    onChange={handleChange}
                    step="0.05"
                    min={0.1}
                    max={0.9}
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">
                    Estimasi User / Bln
                  </label>
                  <input
                    type="number"
                    name="estimated_monthly_users"
                    value={form.estimated_monthly_users}
                    onChange={handleChange}
                    min={1}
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
                  Merancang Strategi...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Hitung & Rancang Paket AI
                </>
              )}
            </button>
          </form>

          {/* Results Area */}
          <div className="lg:col-span-8 space-y-6">
            {!result ? (
              <div className="rounded-3xl border-2 border-dashed border-amber-300/40 bg-zinc-950/30 p-12 text-center">
                <Tag className="w-12 h-12 mx-auto text-amber-300/60 mb-3" />
                <h3 className="text-lg font-bold text-amber-100">
                  Belum ada rekomendasi pricing
                </h3>
                <p className="text-sm text-amber-200/70 mt-1">
                  Masukkan struktur biaya di sebelah kiri lalu klik{" "}
                  <strong>Hitung & Rancang Paket AI</strong> untuk melihat
                  Break-Even Point dan 3 paket harga (Basic / Pro / Enterprise).
                </p>
              </div>
            ) : (
              <>
                {/* Key Metric Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-2xl bg-[#fff3dc] text-zinc-900 p-5 border-2 border-amber-300">
                    <p className="text-xs font-bold uppercase text-zinc-500">
                      Base Price / User
                    </p>
                    <p className="text-2xl font-extrabold mt-1">
                      {formatNum(result.calculation.base_price_per_user)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#fff3dc] text-zinc-900 p-5 border-2 border-amber-300">
                    <p className="text-xs font-bold uppercase text-zinc-500">
                      Break-Even Point
                    </p>
                    <p className="text-2xl font-extrabold mt-1 flex items-center gap-1.5">
                      <Users className="w-5 h-5 text-amber-700" />
                      {formatNum(result.calculation.break_even_users)} user
                    </p>
                  </div>
                  <div className="rounded-2xl bg-lime-400 text-zinc-950 p-5 border-2 border-lime-300">
                    <p className="text-xs font-bold uppercase text-zinc-800">
                      Proyeksi Profit / Bln
                    </p>
                    <p className="text-2xl font-extrabold mt-1">
                      {formatNum(result.calculation.projected_monthly_profit)}
                    </p>
                  </div>
                </div>

                {/* Pricing Tiers Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {result.ai_insights.tiers.map((tier, idx) => (
                    <div
                      key={idx}
                      className={`rounded-3xl p-5 border-2 flex flex-col justify-between ${
                        idx === 1
                          ? "bg-lime-400 text-zinc-950 border-lime-300 shadow-lg scale-[1.02]"
                          : "bg-[#fff3dc] text-zinc-900 border-amber-300"
                      }`}
                    >
                      <div>
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase mb-2 ${
                            idx === 1
                              ? "bg-zinc-950 text-lime-300"
                              : "bg-amber-200 text-amber-900"
                          }`}
                        >
                          {idx === 1 ? "Recommended" : tier.tier_name}
                        </span>
                        <h3 className="text-xl font-extrabold">
                          {tier.tier_name}
                        </h3>
                        <p className="text-2xl font-black mt-2">
                          {formatNum(tier.recommended_price)}
                          <span className="text-xs font-semibold opacity-70">
                            {" "}
                            / bln
                          </span>
                        </p>
                        <p className="text-xs mt-1 opacity-80">
                          {tier.target_segment}
                        </p>

                        <ul className="mt-4 space-y-2 text-xs font-medium">
                          {tier.key_features.map((feat, fIdx) => (
                            <li key={fIdx} className="flex items-start gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                              <span>{feat}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  ))}
                </div>

                {/* AI Strategy Insights */}
                <div className="rounded-3xl bg-zinc-950/75 border-2 border-lime-400/70 p-6 space-y-4">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-lime-400" />
                    <h3 className="text-lg font-extrabold text-white">
                      Strategi Monetisasi AI
                    </h3>
                  </div>

                  <p className="text-sm text-amber-50/90 leading-relaxed">
                    {result.ai_insights.pricing_strategy}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="rounded-2xl bg-zinc-900/90 p-4 border border-zinc-800">
                      <h4 className="font-bold text-lime-300 flex items-center gap-1.5 mb-2">
                        <Lightbulb className="w-4 h-4" /> Monetization Tips
                      </h4>
                      <ul className="space-y-1.5 text-zinc-200 list-disc pl-4">
                        {result.ai_insights.monetization_tips.map((tip, i) => (
                          <li key={i}>{tip}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-2xl bg-zinc-900/90 p-4 border border-zinc-800">
                      <h4 className="font-bold text-amber-300 flex items-center gap-1.5 mb-2">
                        <AlertTriangle className="w-4 h-4" /> Key Risks
                      </h4>
                      <ul className="space-y-1.5 text-zinc-200 list-disc pl-4">
                        {result.ai_insights.key_risks.map((risk, i) => (
                          <li key={i}>{risk}</li>
                        ))}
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