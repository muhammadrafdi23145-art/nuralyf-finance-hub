from pydantic import BaseModel, Field
from typing import List

class PeerCompany(BaseModel):
    name: str = Field(..., example="Peer A")
    ev: float = Field(..., gt=0, description="Enterprise Value")
    ebitda: float = Field(..., gt=0, description="EBITDA")
    net_income: float = Field(..., gt=0, description="Laba bersih")
    market_cap: float = Field(..., gt=0, description="Kapitalisasi pasar")

class CompsRequest(BaseModel):
    target_name: str = Field(..., example="PT Nuralyf Digital")
    target_ebitda: float = Field(..., gt=0, description="EBITDA perusahaan target")
    target_net_income: float = Field(..., gt=0, description="Laba bersih perusahaan target")
    target_net_debt: float = Field(0.0, description="Net Debt target (Utang - Kas)")
    peers: List[PeerCompany] = Field(..., min_length=2, description="Minimal 2 perusahaan pembanding")

class PeerMetric(BaseModel):
    name: str
    ev_ebitda: float
    pe_ratio: float

class CompsCalcResponse(BaseModel):
    target_name: str
    peer_metrics: List[PeerMetric]
    ev_ebitda_mean: float
    ev_ebitda_median: float
    ev_ebitda_min: float
    ev_ebitda_max: float
    pe_mean: float
    pe_median: float
    implied_ev_median: float
    implied_equity_ev_ebitda: float
    implied_equity_pe: float

class CompsAIOutput(BaseModel):
    valuation_position: str = Field(..., description="Premium / Fair Value / Discount")
    executive_summary: str = Field(..., description="Ringkasan valuasi relatif terhadap peers dalam 2-3 kalimat")
    key_observations: List[str] = Field(..., description="2-3 temuan utama dari perbandingan multiple")
    risks_and_caveats: List[str] = Field(..., description="2 keterbatasan analisis comps ini")
    strategic_recommendations: List[str] = Field(..., description="2 saran untuk positioning valuasi")

class CompsAnalyzeResponse(BaseModel):
    calculation: CompsCalcResponse
    ai_insights: CompsAIOutput