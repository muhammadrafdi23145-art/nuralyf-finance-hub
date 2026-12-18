import os
import time
from dotenv import load_dotenv
from google import genai
from google.genai import types
from google.genai.errors import APIError
from app.schemas.pricing import PricingRequest, PricingCalcResponse, PricingAIOutput

load_dotenv()

def generate_pricing_insights(req: PricingRequest, calc: PricingCalcResponse) -> PricingAIOutput:
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY belum diset di file .env")

    client = genai.Client(api_key=api_key)

    prompt = f"""
    Kamu adalah Head of Pricing & Monetization Strategy.
    Rancang strategi harga dan 3 paket tiering berdasarkan hasil perhitungan unit economics berikut:

    - Nama Produk: {req.product_name}
    - Fixed Costs / Bulan: {req.fixed_costs_monthly:,.2f}
    - Variable Cost / User: {req.variable_cost_per_user:,.2f}
    - Target Gross Margin: {req.target_margin_pct * 100:.1f}%
    - Estimasi User / Bulan: {req.estimated_monthly_users:,}

    HASIL PERHITUNGAN (AKURAT - JANGAN DIUBAH):
    - Base Price / User: {calc.base_price_per_user:,.2f}
    - Contribution Margin / User: {calc.contribution_margin_per_user:,.2f}
    - Break-Even Users: {calc.break_even_users:,} user
    - Projected Monthly Revenue: {calc.projected_monthly_revenue:,.2f}
    - Projected Monthly Profit: {calc.projected_monthly_profit:,.2f}
    - Margin of Safety: {calc.margin_safety_pct:.1f}%

    Gunakan bahasa Indonesia yang profesional dan tajam.
    Pastikan harga 3 paket (Basic, Pro, Enterprise) logis dan berjenjang di sekitar Base Price.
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
                    response_schema=PricingAIOutput,
                    temperature=0.3,
                ),
            )
            return PricingAIOutput.model_validate_json(response.text)
        except APIError as e:
            last_error = e
            # Hanya retry jika error 503 (server sibuk sementara) atau 429 (rate limit)
            if e.code in (503, 429) and attempt < max_retries - 1:
                wait_time = 2 ** (attempt + 1)  # Jeda: 2 detik, lalu 4 detik
                time.sleep(wait_time)
                continue
            raise e

    raise RuntimeError(f"Model {model_name} sedang sibuk setelah {max_retries} percobaan: {last_error}")