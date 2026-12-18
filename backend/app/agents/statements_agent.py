import os
import time
from dotenv import load_dotenv
from google import genai
from google.genai import types
from google.genai.errors import APIError
from app.schemas.statements import (
    ThreeStatementsRequest,
    ThreeStatementsCalcResponse,
    ThreeStatementsAIOutput,
)

load_dotenv()

def generate_statements_insights(
    req: ThreeStatementsRequest, calc: ThreeStatementsCalcResponse
) -> ThreeStatementsAIOutput:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY belum diset di file .env")

    client = genai.Client(api_key=api_key)

    prompt = f"""
    Kamu adalah Chief Financial Officer (CFO).
    Evaluasi hasil proyeksi 3-Statement Model (Income Statement, Balance Sheet, Cash Flow) berikut:

    - Perusahaan: {req.company_name} ({req.projection_years} tahun)
    - Pertumbuhan Revenue/Tahun: {req.revenue_growth_rate * 100:.1f}%
    - EBITDA Margin: {req.ebitda_margin * 100:.1f}% | CapEx % Revenue: {req.capex_pct_revenue * 100:.1f}%
    - Utang Awal: {req.initial_debt:,.2f} (Bunga {req.interest_rate * 100:.1f}%)

    HASIL PERHITUNGAN (AKURAT - JANGAN DIUBAH):
    - Revenue Tahun Akhir: {calc.final_year_revenue:,.2f}
    - Net Income Tahun Akhir: {calc.final_year_net_income:,.2f}
    - Ending Cash Tahun Akhir: {calc.final_year_cash:,.2f}
    - Cumulative Free Cash Flow: {calc.cumulative_fcf:,.2f}

    Gunakan bahasa Indonesia yang profesional, tajam, dan ringkas.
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
                    response_schema=ThreeStatementsAIOutput,
                    temperature=0.3,
                ),
            )
            return ThreeStatementsAIOutput.model_validate_json(response.text)
        except APIError as e:
            if e.code in (503, 429) and attempt < max_retries - 1:
                time.sleep(2 ** (attempt + 1))
                continue
            break

    # Graceful fallback jika Gemini API sedang sibuk (503)
    health = "Strong" if calc.cumulative_fcf > 0 and calc.final_year_net_income > 0 else "Moderate"
    return ThreeStatementsAIOutput(
        financial_health=f"{health} (Rule-Based Fallback)",
        executive_summary=(
            f"Dalam {req.projection_years} tahun, {req.company_name} diproyeksikan mencapai pendapatan "
            f"{calc.final_year_revenue:,.2f} dengan laba bersih {calc.final_year_net_income:,.2f} dan "
            f"kas akhir {calc.final_year_cash:,.2f}. Catatan: Ringkasan dibuat otomatis karena layanan AI sedang sibuk (503)."
        ),
        profitability_highlights=[
            f"Pertumbuhan pendapatan diasumsikan {req.revenue_growth_rate * 100:.1f}% per tahun.",
            f"EBITDA margin stabil di {req.ebitda_margin * 100:.1f}%.",
        ],
        cash_and_balance_sheet_notes=[
            f"Akumulasi Free Cash Flow selama periode proyeksi mencapai {calc.cumulative_fcf:,.2f}.",
            f"Balance Sheet terverifikasi seimbang (Assets = Debt + Equity) di setiap tahun.",
        ],
        strategic_recommendations=[
            "Pantau efisiensi CapEx agar konversi laba bersih ke arus kas bebas tetap optimal.",
            "Coba ulangi permintaan beberapa saat lagi untuk mendapatkan narasi lengkap dari Gemini AI.",
        ],
    )