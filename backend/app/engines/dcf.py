from app.schemas.dcf import DCFRequest, DCFResponse, YearlyProjection

def calculate_ev(
    initial_fcf: float,
    growth_rate: float,
    wacc: float,
    terminal_growth: float,
    projection_years: int
) -> tuple[list[YearlyProjection], float, float, float, float]:
    """Fungsi inti untuk menghitung Enterprise Value (EV)."""
    if wacc <= terminal_growth:
        raise ValueError("WACC harus lebih besar dari Terminal Growth Rate.")

    projections: list[YearlyProjection] = []
    sum_pv_fcf = 0.0
    current_fcf = initial_fcf

    for year in range(1, projection_years + 1):
        current_fcf *= (1 + growth_rate)
        discount_factor = 1 / ((1 + wacc) ** year)
        pv = current_fcf * discount_factor
        sum_pv_fcf += pv

        projections.append(
            YearlyProjection(
                year=year,
                projected_fcf=round(current_fcf, 2),
                discount_factor=round(discount_factor, 4),
                present_value=round(pv, 2)
            )
        )

    # Gordon Growth Model untuk Terminal Value
    terminal_fcf = current_fcf * (1 + terminal_growth)
    terminal_value = terminal_fcf / (wacc - terminal_growth)
    pv_terminal_value = terminal_value / ((1 + wacc) ** projection_years)
    enterprise_value = sum_pv_fcf + pv_terminal_value

    return projections, sum_pv_fcf, terminal_value, pv_terminal_value, enterprise_value


def run_dcf_engine(req: DCFRequest) -> DCFResponse:
    projections, sum_pv_fcf, tv, pv_tv, ev = calculate_ev(
        initial_fcf=req.initial_fcf,
        growth_rate=req.growth_rate,
        wacc=req.wacc,
        terminal_growth=req.terminal_growth_rate,
        projection_years=req.projection_years
    )

    equity_value = ev - req.net_debt
    implied_share_price = equity_value / req.shares_outstanding

    # Membuat Sensitivity Matrix (variasi WACC ±1% dan Terminal Growth ±0.5%)
    wacc_steps = [req.wacc - 0.01, req.wacc, req.wacc + 0.01]
    tgr_steps = [req.terminal_growth_rate - 0.005, req.terminal_growth_rate, req.terminal_growth_rate + 0.005]
    
    sensitivity_matrix = []
    for w in wacc_steps:
        for g in tgr_steps:
            if w > g and g >= 0:
                _, _, _, _, sens_ev = calculate_ev(
                    req.initial_fcf, req.growth_rate, w, g, req.projection_years
                )
                sensitivity_matrix.append({
                    "wacc": round(w, 4),
                    "terminal_growth": round(g, 4),
                    "enterprise_value": round(sens_ev, 2)
                })

    return DCFResponse(
        company_name=req.company_name,
        projections=projections,
        sum_of_pv_fcf=round(sum_pv_fcf, 2),
        terminal_value=round(tv, 2),
        pv_terminal_value=round(pv_tv, 2),
        enterprise_value=round(ev, 2),
        equity_value=round(equity_value, 2),
        implied_share_price=round(implied_share_price, 2),
        sensitivity_matrix=sensitivity_matrix
    )