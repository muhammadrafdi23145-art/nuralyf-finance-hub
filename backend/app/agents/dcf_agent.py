import os
from dotenv import load_dotenv
from google import genai
from google.genai import types
from app.schemas.dcf import DCFRequest, DCFResponse, DCFAnalysisOutput

load_dotenv()

def generate_dcf_insights(req: DCFRequest, result: DCFResponse) -> DCFAnalysisOutput:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY belum diset di file .env")

    client = genai.Client(api_key=api_key)

    prompt = f"""
    Kamu adalah Senior CFO & Investment Analyst.
    Berikan analisis valuasi mendalam berdasarkan hasil perhitungan DCF deterministik berikut ini:

    - Nama Perusahaan: {req.company_name}
    - Initial FCF: {req.initial_fcf:,.2f}
    - Asumsi Growth Rate: {req.growth_rate * 100:.1f}% per tahun
    - Asumsi WACC (Discount Rate): {req.wacc * 100:.1f}%
    - Terminal Growth Rate: {req.terminal_growth_rate * 100:.1f}%
    - Lama Proyeksi: {req.projection_years} tahun
    - Net Debt: {req.net_debt:,.2f}
    - Saham Beredar: {req.shares_outstanding:,.0f}

    HASIL PERHITUNGAN (AKURAT - JANGAN DIUBAH):
    - Sum of PV of FCF: {result.sum_of_pv_fcf:,.2f}
    - Terminal Value: {result.terminal_value:,.2f}
    - PV of Terminal Value: {result.pv_terminal_value:,.2f}
    - Enterprise Value: {result.enterprise_value:,.2f}
    - Equity Value: {result.equity_value:,.2f}
    - Implied Share Price: {result.implied_share_price:,.2f}

    Gunakan bahasa Indonesia yang profesional, tajam, dan ringkas.
    Perhatikan porsi PV of Terminal Value terhadap Enterprise Value sebagai salah satu indikator risiko.
    """

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            response_schema=DCFAnalysisOutput,
            temperature=0.2,
        ),
    )

    return DCFAnalysisOutput.model_validate_json(response.text)