from app.schemas.pitch import PitchRequest, PitchCalcResponse

def run_pitch_engine(req: PitchRequest) -> PitchCalcResponse:
    """Menghitung metrik startup & valuasi pendanaan secara deterministik."""
    net_burn = req.monthly_burn - req.monthly_revenue

    if net_burn <= 0:
        runway_months = 999.0  # Profitable / Cash Flow Positive
        runway_after_raise = 999.0
    else:
        runway_months = req.cash_on_hand / net_burn
        runway_after_raise = (req.cash_on_hand + req.funding_ask) / net_burn

    ltv_cac_ratio = req.ltv / req.cac
    post_money = req.funding_ask / req.equity_offered_pct
    pre_money = max(0.0, post_money - req.funding_ask)

    return PitchCalcResponse(
        startup_name=req.startup_name,
        net_burn_monthly=round(net_burn, 2),
        runway_months=round(runway_months, 1),
        ltv_cac_ratio=round(ltv_cac_ratio, 2),
        post_money_valuation=round(post_money, 2),
        pre_money_valuation=round(pre_money, 2),
        runway_after_raise_months=round(runway_after_raise, 1),
    )