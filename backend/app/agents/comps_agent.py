import os
import time
from dotenv import load_dotenv
from google import genai
from google.genai import types
from google.genai.errors import APIError
from app.schemas.comps import CompsRequest, CompsCalcResponse, CompsAIOutput

load_dotenv()

def generate_comps_insights(req: CompsRequest, calc: CompsCalcResponse) -> CompsAIOutput:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY belum diset di file .env")

    client = genai.Client(api_key=api_key)

    peers_text = "\n".join(
        [f"- {p.name}: EV/EBITDA {p.ev_ebitda}x, P/E {p.pe_ratio}x" for p in calc.peer_metrics]
    )

    prompt = f"""
    Kamu adalah VP of Equity Research.
    Lakukan analisis Comparable Company (Comps) untuk perusahaan target berikut:

    - Target: {req.target_name}
    - Target EBITDA: {req.target_ebitda:,.2f} | Target Net Income: {req.target_net_income:,.2f}
    - Target Net Debt: {req.target_net_debt:,.2f}

    DATA PEERS (AKURAT - JANGAN DIUBAH):
    {peers_text}

    STATISTIK & IMPLIED VALUATION:
    - EV/EBITDA Median: {calc.ev_ebitda_median}x (Range: {calc.ev_ebitda_min}x - {calc.ev_ebitda_max}x)
    - P/E Median: {calc.pe_median}x
    - Implied EV (via EV/EBITDA Median): {calc.implied_ev_median:,.2f}
    - Implied Equity (via EV/EBITDA): {calc.implied_equity_ev_ebitda:,.2f}
    - Implied Equity (via P/E): {calc.implied_equity_pe:,.2f}

    Gunakan bahasa Indonesia yang profesional, objektif, dan ringkas.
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
                    response_schema=CompsAIOutput,
                    temperature=0.3,
                ),
            )
            return CompsAIOutput.model_validate_json(response.text)
        except APIError as e:
            if e.code in (503, 429) and attempt < max_retries - 1:
                time.sleep(2 ** (attempt + 1))
                continue
            break

    # Graceful fallback jika Gemini API sedang sibuk (503)
    return CompsAIOutput(
        valuation_position="Fair Value (Rule-Based Fallback)",
        executive_summary=(
            f"Berdasarkan median {len(req.peers)} perusahaan pembanding, {req.target_name} memiliki "
            f"implied EV sebesar {calc.implied_ev_median:,.2f} (EV/EBITDA {calc.ev_ebitda_median}x) "
            f"dan implied equity via P/E sebesar {calc.implied_equity_pe:,.2f}. "
            f"Catatan: Ringkasan dibuat otomatis karena layanan AI sedang sibuk (503)."
        ),
        key_observations=[
            f"Rentang EV/EBITDA peers berada di antara {calc.ev_ebitda_min}x hingga {calc.ev_ebitda_max}x.",
            f"Rata-rata P/E peers adalah {calc.pe_mean}x dengan median {calc.pe_median}x.",
        ],
        risks_and_caveats=[
            "Perbedaan skala bisnis dan struktur modal antar peers dapat memengaruhi multiple.",
            "Valuasi relatif tidak mencerminkan arus kas jangka panjang seperti metode DCF.",
        ],
        strategic_recommendations=[
            "Kombinasikan hasil Comps ini dengan valuasi DCF untuk mendapatkan rentang harga wajar.",
            "Ulangi permintaan beberapa saat lagi untuk mendapatkan narasi lengkap dari Gemini AI.",
        ],
    )