from pydantic import BaseModel, Field
from typing import List

class PricingRequest(BaseModel):
    product_name: str = Field(..., example="Nuralyf AI Analytics")
    fixed_costs_monthly: float = Field(..., ge=0, description="Biaya tetap bulanan (sewa, gaji, server)")
    variable_cost_per_user: float = Field(..., ge=0, description="Biaya variabel per pengguna/unit (API, support, dll.)")
    target_margin_pct: float = Field(..., gt=0.05, lt=0.95, description="Target gross margin dalam desimal (misal 0.70 untuk 70%)")
    estimated_monthly_users: int = Field(..., gt=0, description="Estimasi jumlah pengguna/unit terjual per bulan")

class PricingTier(BaseModel):
    tier_name: str = Field(..., description="Nama paket, misal Basic / Pro / Enterprise")
    recommended_price: float = Field(..., description="Harga bulanan yang disarankan")
    target_segment: str = Field(..., description="Segmen pelanggan untuk paket ini")
    key_features: List[str] = Field(..., description="2-3 fitur unggulan yang membedakan paket")

class PricingCalcResponse(BaseModel):
    product_name: str
    base_price_per_user: float
    contribution_margin_per_user: float
    break_even_users: int
    projected_monthly_revenue: float
    projected_monthly_profit: float
    margin_safety_pct: float

class PricingAIOutput(BaseModel):
    pricing_strategy: str = Field(..., description="Jenis strategi harga (Value-Based, Penetration, Freemium, dll.) dan alasannya")
    tiers: List[PricingTier] = Field(..., description="3 rekomendasi paket harga (Basic, Pro, Enterprise)")
    monetization_tips: List[str] = Field(..., description="2-3 saran optimasi pendapatan (upsell, annual discount, dll.)")
    key_risks: List[str] = Field(..., description="2 risiko utama dari struktur harga ini")

class PricingAnalyzeResponse(BaseModel):
    calculation: PricingCalcResponse
    ai_insights: PricingAIOutput