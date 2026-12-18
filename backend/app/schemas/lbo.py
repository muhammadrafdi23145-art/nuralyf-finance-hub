from pydantic import BaseModel, Field
from typing import List

class LBORequest(BaseModel):
    company_name: str = Field(..., example="PT Nusantara Logistik")
    entry_ebitda: float = Field(..., gt=0, description="EBITDA tahun awal")
    entry_multiple: float = Field(..., gt=0, le=30, description="EV/EBITDA Entry Multiple (misal 8.0)")
    exit_multiple: float = Field(..., gt=0, le=30, description="EV/EBITDA Exit Multiple (misal 9.0)")
    debt_pct: float = Field(..., ge=0.0, lt=0.95, description="Porsi utang dari total harga beli (misal 0.60 untuk 60%)")
    interest_rate: float = Field(..., ge=0.0, le=0.30, description="Suku bunga utang per tahun (misal 0.08 untuk 8%)")
    ebitda_growth_rate: float = Field(..., ge=-0.20, le=0.50, description="Pertumbuhan EBITDA per tahun (misal 0.10 untuk 10%)")
    holding_period_years: int = Field(..., ge=1, le=10, description="Lama investasi dalam tahun (misal 5)")

class LBOYearSchedule(BaseModel):
    year: int
    ebitda: float
    interest_expense: float
    cash_available_for_debt: float
    ending_debt: float

class LBOCalcResponse(BaseModel):
    company_name: str
    entry_ev: float
    debt_amount: float
    equity_contribution: float
    exit_ebitda: float
    exit_ev: float
    ending_debt: float
    exit_equity_value: float
    moic: float
    irr_pct: float
    schedule: List[LBOYearSchedule]

class LBOAIOutput(BaseModel):
    investment_verdict: str = Field(..., description="Attractive / Moderate / High Risk / Pass")
    executive_summary: str = Field(..., description="Ringkasan kelayakan transaksi LBO dalam 2-3 kalimat")
    value_creation_drivers: List[str] = Field(..., description="2-3 pendorong utama return (deleveraging, EBITDA growth, multiple expansion)")
    key_risks: List[str] = Field(..., description="2-3 risiko utama (suku bunga, beban utang, risiko exit)")
    ic_recommendations: List[str] = Field(..., description="2-3 saran strategis untuk komite investasi")

class LBOAnalyzeResponse(BaseModel):
    calculation: LBOCalcResponse
    ai_insights: LBOAIOutput