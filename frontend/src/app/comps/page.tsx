"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  SearchCheck,
  Loader2,
  Sparkles,
  AlertTriangle,
  TrendingUp,
  CheckCircle2,
  Plus,
  Trash2,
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

interface PeerCompany {
  name: string;
  ev: number;
  ebitda: number;
  net_income: number;
  market_cap: number;
}

interface PeerMetric {
  name: string;
  ev_ebitda: number;
  pe_ratio: number;
}

interface CompsCalcResponse {
  target_name: string;
  peer_metrics: PeerMetric[];
  ev_ebitda_mean: number;
  ev_ebitda_median: number;
  ev_ebitda_min: number;
  ev_ebitda_max: number;
  pe_mean: number;
  pe_median: number;
  implied_ev_median: number;
  implied_equity_ev_ebitda: number;
  implied_equity_pe: number;
}

interface CompsAIOutput {
  valuation_position: string;
  executive_summary: string;
  key_observations: string[];
  risks_and_caveats: string[];
  strategic_recommendations: string[];
}

interface CompsAnalyzeResult {
  calculation: CompsCalcResponse;
  ai_insights: CompsAIOutput;
}

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== "undefined" ? "" : "http://127.0.0.1:8000");

export default function CompsPage() {
  const [target, setTarget] = useState({
    target_name: "PT Nuralyf Digital",
    target_ebitda: 2000000,
    target_net_income: 1200000,
    target_net_debt: 500000,
  });

  const [peers, setPeers] = useState<PeerCompany[]>([
    {
      name: "Peer Alpha",
      ev: 24000000,
      ebitda: 2500000,
      net_income: 1500000,
      market_cap: 22000000,
    },
    {
      name: "Peer Beta",
      ev: 18000000,
      ebitda: 1800000,
      net_income: 1000000,
      market_cap: 16500000,
    },
    {
      name: "Peer Gamma",
      ev: 32000000,
      ebitda: 3000000,
      net_income: 1800000,
      market_cap: 30000000,
    },
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CompsAnalyzeResult | null>(null);

  const formatNum = (val: number) =>
    new Intl.NumberFormat("en-US", {
      maximumFractionDigits: 2,
    }).format(val);

  const handleTargetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    setTarget((prev) => ({
      ...prev,
      [name]: type === "number" ? parseFloat(value) || 0 : value,
    }));
  };

  const handlePeerChange = (
    idx: number,
    field: keyof PeerCompany,
    value: string
  ) => {
    setPeers((prev) =>
      prev.map((peer, i) =>
        i === idx
          ? {
              ...peer,
              [field]: field === "name" ? value : parseFloat(value) || 0,
            }
          : peer
      )
    );
  };

  const addPeer = () => {
    setPeers((prev) => [
      ...prev,
      {
        name: `Peer ${prev.length + 1}`,
        ev: 20000000,
        ebitda: 2000000,
        net_income: 1100000,
        market_cap: 18000000,
      },
    ]);
  };

  const removePeer = (idx: number) => {
    if (peers.length <= 2) return;
    setPeers((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/v1/comps/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...target,
          peers,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Gagal menganalisis comps.");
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
            comps-analysis · Active Module
          </span>
        </div>

        {/* Title */}
        <div className="flex items-center gap-4 mb-8">
          <div className="w-14 h-14 rounded-2xl bg-stone-200 text-stone-800 flex items-center justify-center shadow-lg">
            <SearchCheck className="w-8 h-8" />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-white">
              Comparable Company (Comps) Analysis
            </h1>
            <p className="text-amber-100/80 text-sm">
              Valuasi relatif EV/EBITDA & P/E (Python) + Analisis Posisi Pasar
              (Gemini AI)
            </p>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Input Form */}
          <form
            onSubmit={handleAnalyze}
            className="lg:col-span-5 rounded-3xl bg-[#fff3dc] text-zinc-900 p-6 border-2 border-amber-300 shadow-xl h-fit space-y-5"
          >
            <div>
              <h2 className="text-lg font-extrabold mb-3">
                Perusahaan Target
              </h2>
              <div className="space-y-3 text-sm">
                <div>
                  <label className="block font-bold mb-1">Nama Target</label>
                  <input
                    type="text"
                    name="target_name"
                    value={target.target_name}
                    onChange={handleTargetChange}
                    className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-lime-500"
                    required
                  />
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block font-bold mb-1 text-xs">
                      EBITDA
                    </label>
                    <input
                      type="number"
                      name="target_ebitda"
                      value={target.target_ebitda}
                      onChange={handleTargetChange}
                      step="any"
                      className="w-full rounded-xl border border-amber-300 bg-white px-2.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-lime-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1 text-xs">
                      Net Income
                    </label>
                    <input
                      type="number"
                      name="target_net_income"
                      value={target.target_net_income}
                      onChange={handleTargetChange}
                      step="any"
                      className="w-full rounded-xl border border-amber-300 bg-white px-2.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-lime-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1 text-xs">
                      Net Debt
                    </label>
                    <input
                      type="number"
                      name="target_net_debt"
                      value={target.target_net_debt}
                      onChange={handleTargetChange}
                      step="any"
                      className="w-full rounded-xl border border-amber-300 bg-white px-2.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-lime-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Peers List */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-sm font-extrabold">
                  Perusahaan Pembanding (Min. 2)
                </h2>
                <button
                  type="button"
                  onClick={addPeer}
                  className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg bg-amber-200 hover:bg-amber-300 text-amber-950 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah Peer
                </button>
              </div>

              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {peers.map((peer, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-white/80 border border-amber-200 space-y-2 text-xs"
                  >
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={peer.name}
                        onChange={(e) =>
                          handlePeerChange(idx, "name", e.target.value)
                        }
                        className="flex-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 font-bold focus:outline-none focus:ring-2 focus:ring-lime-500"
                        placeholder="Nama Peer"
                        required
                      />
                      {peers.length > 2 && (
                        <button
                          type="button"
                          onClick={() => removePeer(idx)}
                          className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Hapus Peer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-zinc-500">
                          EV
                        </label>
                        <input
                          type="number"
                          value={peer.ev}
                          onChange={(e) =>
                            handlePeerChange(idx, "ev", e.target.value)
                          }
                          className="w-full rounded-lg border border-amber-200 px-2 py-1"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-zinc-500">
                          EBITDA
                        </label>
                        <input
                          type="number"
                          value={peer.ebitda}
                          onChange={(e) =>
                            handlePeerChange(idx, "ebitda", e.target.value)
                          }
                          className="w-full rounded-lg border border-amber-200 px-2 py-1"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-zinc-500">
                          Market Cap
                        </label>
                        <input
                          type="number"
                          value={peer.market_cap}
                          onChange={(e) =>
                            handlePeerChange(idx, "market_cap", e.target.value)
                          }
                          className="w-full rounded-lg border border-amber-200 px-2 py-1"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-zinc-500">
                          Net Income
                        </label>
                        <input
                          type="number"
                          value={peer.net_income}
                          onChange={(e) =>
                            handlePeerChange(idx, "net_income", e.target.value)
                          }
                          className="w-full rounded-lg border border-amber-200 px-2 py-1"
                          required
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-100 border border-red-300 text-red-800 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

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
                  Hitung & Analisis Comps
                </>
              )}
            </button>
          </form>

          {/* Results Area */}
          <div className="lg:col-span-7 space-y-6">
            {!result ? (
              <div className="rounded-3xl border-2 border-dashed border-amber-300/40 bg-zinc-950/30 p-12 text-center">
                <SearchCheck className="w-12 h-12 mx-auto text-amber-300/60 mb-3" />
                <h3 className="text-lg font-bold text-amber-100">
                  Belum ada hasil valuasi relatif
                </h3>
                <p className="text-sm text-amber-200/70 mt-1">
                  Masukkan data target dan perusahaan pembanding lalu klik{" "}
                  <strong>Hitung & Analisis Comps</strong> untuk melihat
                  perbandingan multiple dan implied valuation.
                </p>
              </div>
            ) : (
              <>
                {/* Key Metric Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-2xl bg-[#fff3dc] text-zinc-900 p-5 border-2 border-amber-300">
                    <p className="text-xs font-bold uppercase text-zinc-500">
                      EV/EBITDA Median
                    </p>
                    <p className="text-2xl font-extrabold mt-1">
                      {result.calculation.ev_ebitda_median}x
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#fff3dc] text-zinc-900 p-5 border-2 border-amber-300">
                    <p className="text-xs font-bold uppercase text-zinc-500">
                      Implied EV (Median)
                    </p>
                    <p className="text-2xl font-extrabold mt-1">
                      {formatNum(result.calculation.implied_ev_median)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-lime-400 text-zinc-950 p-5 border-2 border-lime-300">
                    <p className="text-xs font-bold uppercase text-zinc-800">
                      Implied Equity (P/E)
                    </p>
                    <p className="text-2xl font-extrabold mt-1">
                      {formatNum(result.calculation.implied_equity_pe)}
                    </p>
                  </div>
                </div>

                {/* Peer Multiples Chart */}
                <div className="rounded-3xl bg-[#fff3dc] text-zinc-900 p-6 border-2 border-amber-300">
                  <h3 className="text-lg font-extrabold mb-4">
                    Perbandingan Multiples Peers (EV/EBITDA vs P/E Ratio)
                  </h3>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={result.calculation.peer_metrics}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5d5b5" />
                        <XAxis dataKey="name" />
                        <YAxis width={45} />
                        <Tooltip formatter={(val) => `${val}x`} />
                        <Legend />
                        <Bar
                          dataKey="ev_ebitda"
                          name="EV/EBITDA (x)"
                          fill="#f59e0b"
                          radius={[6, 6, 0, 0]}
                        />
                        <Bar
                          dataKey="pe_ratio"
                          name="P/E Ratio (x)"
                          fill="#65a30d"
                          radius={[6, 6, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* AI Insights */}
                <div className="rounded-3xl bg-zinc-950/75 border-2 border-lime-400/70 p-6 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-lime-400" />
                      <h3 className="text-lg font-extrabold text-white">
                        AI Equity Research Insights
                      </h3>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-lime-400 text-zinc-950">
                      Position: {result.ai_insights.valuation_position}
                    </span>
                  </div>

                  <p className="text-sm text-amber-50/90 leading-relaxed">
                    {result.ai_insights.executive_summary}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                    <div className="rounded-2xl bg-zinc-900/90 p-4 border border-zinc-800">
                      <h4 className="font-bold text-lime-300 flex items-center gap-1.5 mb-2">
                        <TrendingUp className="w-4 h-4" /> Observations
                      </h4>
                      <ul className="space-y-1.5 text-zinc-200 list-disc pl-4">
                        {result.ai_insights.key_observations.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-2xl bg-zinc-900/90 p-4 border border-zinc-800">
                      <h4 className="font-bold text-amber-300 flex items-center gap-1.5 mb-2">
                        <AlertTriangle className="w-4 h-4" /> Caveats
                      </h4>
                      <ul className="space-y-1.5 text-zinc-200 list-disc pl-4">
                        {result.ai_insights.risks_and_caveats.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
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