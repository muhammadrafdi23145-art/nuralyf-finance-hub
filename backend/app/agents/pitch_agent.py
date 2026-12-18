import os
import time
from dotenv import load_dotenv
from google import genai
from google.genai import types
from google.genai.errors import APIError
from app.schemas.pitch import PitchRequest, PitchCalcResponse, PitchAIOutput, PitchSlide

load_dotenv()

def generate_pitch_deck(req: PitchRequest, calc: PitchCalcResponse) -> PitchAIOutput:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY belum diset di file .env")

    client = genai.Client(api_key=api_key)

    runway_str = "Profitable" if calc.runway_months >= 999 else f"{calc.runway_months} bulan"
    runway_after_str = "Profitable" if calc.runway_after_raise_months >= 999 else f"{calc.runway_after_raise_months} bulan"

    prompt = f"""
    Kamu adalah Partner di Venture Capital & Pitch Deck Strategist.
    Susun struktur Pitch Deck 7 slide yang tajam dan siap presentasi untuk startup berikut:

    - Startup: {req.startup_name} ({req.sector} | Tahap: {req.stage})
    - Tagline: {req.tagline}
    - Funding Ask: {req.funding_ask:,.2f} untuk {req.equity_offered_pct * 100:.1f}% ekuitas

    METRIK KEUANGAN (AKURAT - JANGAN DIUBAH):
    - MRR: {req.monthly_revenue:,.2f} | Monthly Burn: {req.monthly_burn:,.2f}
    - Net Burn: {calc.net_burn_monthly:,.2f}/bln | Runway Saat Ini: {runway_str}
    - Runway Setelah Pendanaan: {runway_after_str}
    - LTV:CAC Ratio: {calc.ltv_cac_ratio}x (LTV {req.ltv:,.0f} / CAC {req.cac:,.0f})
    - Pre-Money Valuation: {calc.pre_money_valuation:,.2f}
    - Post-Money Valuation: {calc.post_money_valuation:,.2f}

    Buat tepat 7 slide berurutan:
    1. Problem, 2. Solution, 3. Market Opportunity, 4. Traction & Unit Economics,
    5. Business Model, 6. Financial Overview, 7. The Ask & Use of Funds.
    Gunakan bahasa Indonesia yang profesional, persuasif, dan ringkas.
    """

    model_name = "gemini-3.5-flash-lite"
    max_retries = 3

    for attempt in range(max_retries):
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=PitchAIOutput,
                    temperature=0.4,
                ),
            )
            return PitchAIOutput.model_validate_json(response.text)
        except APIError as e:
            if e.code in (503, 429) and attempt < max_retries - 1:
                time.sleep(2 ** (attempt + 1))
                continue
            break

    # Graceful fallback jika Gemini API sedang sibuk (503)
    return PitchAIOutput(
        investor_readiness="Medium (Rule-Based Fallback)",
        elevator_pitch=f"{req.startup_name}: {req.tagline}. Mencari pendanaan {req.funding_ask:,.0f} dengan valuasi post-money {calc.post_money_valuation:,.0f}.",
        slides=[
            PitchSlide(
                slide_number=1,
                title="Problem",
                headline=f"Inefisiensi di sektor {req.sector}",
                bullet_points=["Proses manual memakan waktu dan rentan kesalahan.", "Kebutuhan otomasi yang terus meningkat."],
                speaker_notes="Jelaskan rasa sakit utama pelanggan dengan contoh nyata.",
            ),
            PitchSlide(
                slide_number=2,
                title="Solution",
                headline=req.tagline,
                bullet_points=[f"{req.startup_name} menghadirkan solusi cepat dan terukur.", "Berbasis teknologi modern dengan ROI jelas."],
                speaker_notes="Tunjukkan demo singkat atau alur kerja utama.",
            ),
            PitchSlide(
                slide_number=3,
                title="Traction & Unit Economics",
                headline=f"LTV:CAC Ratio mencapai {calc.ltv_cac_ratio}x",
                bullet_points=[f"MRR saat ini: {req.monthly_revenue:,.0f}", f"LTV: {req.ltv:,.0f} | CAC: {req.cac:,.0f}"],
                speaker_notes="Tekankan efisiensi akuisisi pelanggan.",
            ),
            PitchSlide(
                slide_number=4,
                title="Financial Overview",
                headline=f"Runway saat ini: {runway_str}",
                bullet_points=[f"Net Burn: {calc.net_burn_monthly:,.0f}/bln", f"Kas saat ini: {req.cash_on_hand:,.0f}"],
                speaker_notes="Tunjukkan disiplin penggunaan kas.",
            ),
            PitchSlide(
                slide_number=5,
                title="The Ask",
                headline=f"Mencari {req.funding_ask:,.0f} ({req.stage})",
                bullet_points=[f"Ekuitas ditawarkan: {req.equity_offered_pct * 100:.1f}%", f"Post-Money Valuation: {calc.post_money_valuation:,.0f}", f"Runway pasca-pendanaan: {runway_after_str}"],
                speaker_notes="Catatan: Deck ini dibuat oleh fallback otomatis karena API sedang sibuk (503).",
            ),
        ],
        key_investor_questions=[
            "Bagaimana strategi mempertahankan rasio LTV:CAC saat ekspansi?",
            "Apa milestone utama yang ingin dicapai dari dana ini?",
            "Siapa kompetitor terbesar dan apa moat utama perusahaan?",
        ],
    )