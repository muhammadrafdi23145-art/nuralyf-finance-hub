from pydantic import BaseModel, Field
from typing import List, Dict

class DCFRequest(BaseModel):
    company_name: str = Field(..., example="PT Maju Mundur Tech")
    initial_fcf: float = Field(..., gt=0, description="Free Cash Flow tahun ini (dalam USD/IDR)")
    growth_rate: float = Field(..., ge=-0.5, le=1.0, description="Proyeksi pertumbuhan FCF tahunan (misal 0.15 untuk 15%)")
    wacc: float = Field(..., gt=0.01, le=0.5, description="Weighted Average Cost of Capital / Discount Rate (misal 0.10 untuk 10%)")
    terminal_growth_rate: float = Field(..., ge=0.0, le=0.1, description="Pertumbuhan jangka panjang (misal 0.025 untuk 2.5%)")
    projection_years: int = Field(default=5, ge=1, le=10, description="Jumlah tahun proyeksi")
    net_debt: float = Field(default=0.0, description="Total Utang dikurangi Kas")
    shares_outstanding: float = Field(default=1.0, gt=0, description="Jumlah saham beredar")

class YearlyProjection(BaseModel):
    year: int
    projected_fcf: float
    discount_factor: float
    present_value: float

class SensitivityCell(BaseModel):
    wacc: float
    terminal_growth: float
    enterprise_value: float

class DCFResponse(BaseModel):
    company_name: str
    projections: List[YearlyProjection]
    sum_of_pv_fcf: float
    terminal_value: float
    pv_terminal_value: float
    enterprise_value: float
    equity_value: float
    implied_share_price: float
    sensitivity_matrix: List[Dict[str, float]]

class DCFAnalysisOutput(BaseModel):
    executive_summary: str = Field(..., description="Ringkasan singkat valuasi dalam 2-3 kalimat")
    valuation_verdict: str = Field(..., description="Penilaian kondisi valuasi: Undervalued, Fairly Valued, Overvalued, atau Speculative")
    key_drivers: List[str] = Field(..., description="2-3 faktor utama yang paling mempengaruhi valuasi")
    risks_and_sensitivities: List[str] = Field(..., description="2-3 risiko utama berdasarkan asumsi WACC dan growth rate")
    strategic_recommendations: List[str] = Field(..., description="2-3 saran actionable untuk meningkatkan nilai perusahaan")

class DCFAnalyzeResponse(BaseModel):
    calculation: DCFResponse
    ai_insights: DCFAnalysisOutput