from pydantic import BaseModel, Field
from typing import List

class ThreeStatementsRequest(BaseModel):
    company_name: str = Field(..., example="PT Nuralyf Manufaktur")
    initial_revenue: float = Field(..., gt=0, description="Pendapatan tahun dasar (Tahun 0)")
    revenue_growth_rate: float = Field(..., ge=-0.3, le=1.0, description="Pertumbuhan pendapatan/tahun (misal 0.15 untuk 15%)")
    ebitda_margin: float = Field(..., gt=0.0, lt=0.9, description="EBITDA Margin (misal 0.25 untuk 25%)")
    da_pct_revenue: float = Field(..., ge=0.0, lt=0.3, description="Depresiasi & Amortisasi % dari Revenue (misal 0.05)")
    capex_pct_revenue: float = Field(..., ge=0.0, lt=0.5, description="Capital Expenditure % dari Revenue (misal 0.06)")
    tax_rate: float = Field(..., ge=0.0, lt=0.5, description="Tarif pajak efektif (misal 0.22 untuk 22%)")
    initial_cash: float = Field(..., ge=0, description="Kas awal")
    initial_debt: float = Field(..., ge=0, description="Utang awal")
    interest_rate: float = Field(..., ge=0.0, lt=0.3, description="Bunga utang/tahun (misal 0.08)")
    projection_years: int = Field(5, ge=1, le=10, description="Jumlah tahun proyeksi")

class StatementYear(BaseModel):
    year: int
    # Income Statement
    revenue: float
    ebitda: float
    da: float
    ebit: float
    interest_expense: float
    ebt: float
    taxes: float
    net_income: float
    # Cash Flow Statement
    cfo: float
    capex: float
    fcf: float
    ending_cash: float
    # Balance Sheet Snapshot
    total_assets: float
    total_debt: float
    total_equity: float
    balance_check: float

class ThreeStatementsCalcResponse(BaseModel):
    company_name: str
    projections: List[StatementYear]
    final_year_revenue: float
    final_year_net_income: float
    final_year_cash: float
    cumulative_fcf: float

class ThreeStatementsAIOutput(BaseModel):
    financial_health: str = Field(..., description="Strong / Healthy / Moderate / Fragile")
    executive_summary: str = Field(..., description="Ringkasan performa 3 laporan keuangan dalam 2-3 kalimat")
    profitability_highlights: List[str] = Field(..., description="2-3 poin sorotan margin & pertumbuhan laba")
    cash_and_balance_sheet_notes: List[str] = Field(..., description="2-3 catatan mengenai arus kas, capex, dan posisi utang")
    strategic_recommendations: List[str] = Field(..., description="2-3 saran strategis untuk CFO")

class ThreeStatementsAnalyzeResponse(BaseModel):
    calculation: ThreeStatementsCalcResponse
    ai_insights: ThreeStatementsAIOutput