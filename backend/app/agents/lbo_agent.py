import os
import time
from dotenv import load_dotenv
from google import genai
from google.genai import types
from google.genai.errors import APIError
from app.schemas.lbo import LBORequest, LBOCalcResponse, LBOAIOutput

load_dotenv()

def generate_lbo_insights(req: LBORequest, calc: LBOCalcResponse) -> LBOAIOutput:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY belum diset di file .env")

    client = genai.Client(api_key=api_key)

    prompt = f"""
    Kamu adalah Managing Director di firma Private Equity.
    Evaluasi transaksi Leveraged Buyout (LBO) berikut untuk Komite Investasi:

    - Nama Perusahaan: {req.company_name}
    - Entry EBITDA: {req.entry_ebitda:,.2f} | Entry Multiple: {req.entry_multiple}x
    - Exit Multiple: {req.exit_multiple}x | Holding Period: {req.holding_period_years} tahun
    - Porsi Utang: {req.debt_pct * 100:.1f}% | Suku Bunga: {req.interest_rate * 100:.1f}%
    - Pertumbuhan EBITDA / Tahun: {req.ebitda_growth_rate * 100:.1f}%

    HASIL PERHITUNGAN (AKURAT - JANGAN DIUBAH):
    - Entry Enterprise Value: {calc.entry_ev:,.2f}
    - Debt Amount: {calc.debt_amount:,.2f} | Equity Check: {calc.equity_contribution:,.2f}
    - Exit EBITDA: {calc.exit_ebitda:,.2f} | Exit EV: {calc.exit_ev:,.2f}
    - Ending Debt: {calc.ending_debt:,.2f}
    - Exit Equity Value: {calc.exit_equity_value:,.2f}
    - MOIC: {calc.moic}x
    - IRR: {calc.irr_pct:.2f}%

    Gunakan bahasa Indonesia yang profesional, tajam, dan ringkas.
    """

    model_name = "gemini-3.5-flash-lite"
    max_retries = 3
    last_error = None

    for attempt in range(max_retries):
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=LBOAIOutput,
                    temperature=0.3,
                ),
            )
            return LBOAIOutput.model_validate_json(response.text)
        except APIError as e:
            last_error = e
            if e.code in (503, 429) and attempt < max_retries - 1:
                time.sleep(2 ** (attempt + 1))
                continue
            break

    # Graceful fallback jika Gemini API sedang 503/sibuk
    verdict = "Attractive" if calc.irr_pct >= 20 else ("Moderate" if calc.irr_pct >= 12 else "High Risk")
    return LBOAIOutput(
        investment_verdict=f"{verdict} (Rule-Based Fallback)",
        executive_summary=(
            f"Transaksi {req.company_name} menghasilkan MOIC {calc.moic}x dan estimasi IRR {calc.irr_pct:.2f}% "
            f"selama {req.holding_period_years} tahun. Catatan: Analisis AI sedang mengalami lonjakan trafik (503), "
            f"sehingga ringkasan ini dibuat otomatis dari metrik deterministik."
        ),
        value_creation_drivers=[
            f"Pertumbuhan EBITDA diasumsikan {req.ebitda_growth_rate * 100:.1f}% per tahun.",
            f"Pelunasan utang menurunkan beban dari {calc.debt_amount:,.0f} menjadi {calc.ending_debt:,.0f}.",
            f"Multiple expansion dari {req.entry_multiple}x ke {req.exit_multiple}x.",
        ],
        key_risks=[
            f"Beban bunga sebesar {req.interest_rate * 100:.1f}% atas porsi utang {req.debt_pct * 100:.1f}%.",
            "Risiko penurunan Exit Multiple di bawah asumsi dasar.",
        ],
        ic_recommendations=[
            "Lakukan sensitivity test terhadap kenaikan suku bunga dan perlambatan EBITDA.",
            "Coba ulangi analisis beberapa saat lagi untuk mendapatkan memo lengkap dari Gemini AI.",
        ],
    )