from pydantic import BaseModel, Field
from typing import List

class PitchRequest(BaseModel):
    startup_name: str = Field(..., example="Nuralyf AI")
    tagline: str = Field(..., example="Autonomous Financial Modeling for Modern CFOs")
    sector: str = Field(..., example="FinTech / AI SaaS")
    stage: str = Field(..., example="Seed")
    monthly_revenue: float = Field(..., ge=0, description="MRR saat ini")
    monthly_burn: float = Field(..., ge=0, description="Pengeluaran kas bulanan")
    cash_on_hand: float = Field(..., ge=0, description="Saldo kas saat ini")
    funding_ask: float = Field(..., gt=0, description="Jumlah dana yang dicari")
    equity_offered_pct: float = Field(..., gt=0.01, lt=0.60, description="Porsi ekuitas yang ditawarkan (misal 0.15 untuk 15%)")
    cac: float = Field(..., gt=0, description="Customer Acquisition Cost")
    ltv: float = Field(..., gt=0, description="Customer Lifetime Value")

class PitchCalcResponse(BaseModel):
    startup_name: str
    net_burn_monthly: float
    runway_months: float
    ltv_cac_ratio: float
    post_money_valuation: float
    pre_money_valuation: float
    runway_after_raise_months: float

class PitchSlide(BaseModel):
    slide_number: int
    title: str
    headline: str
    bullet_points: List[str]
    speaker_notes: str

class PitchAIOutput(BaseModel):
    investor_readiness: str = Field(..., description="High / Medium / Needs Work")
    elevator_pitch: str = Field(..., description="1-2 kalimat elevator pitch yang tajam")
    slides: List[PitchSlide] = Field(..., description="7 slide utama: Problem, Solution, Market, Traction, Business Model, Financials, The Ask")
    key_investor_questions: List[str] = Field(..., description="3 pertanyaan kritis yang kemungkinan ditanyakan investor")

class PitchAnalyzeResponse(BaseModel):
    calculation: PitchCalcResponse
    ai_insights: PitchAIOutput