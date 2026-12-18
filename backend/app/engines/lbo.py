from app.schemas.lbo import LBORequest, LBOCalcResponse, LBOYearSchedule

def run_lbo_engine(req: LBORequest) -> LBOCalcResponse:
    """Menghitung matematika LBO secara deterministik: Debt Schedule, MOIC, dan IRR."""
    entry_ev = req.entry_ebitda * req.entry_multiple
    debt_amount = entry_ev * req.debt_pct
    equity_contribution = entry_ev - debt_amount

    if equity_contribution <= 0:
        raise ValueError("Equity contribution harus lebih besar dari 0.")

    schedule = []
    current_ebitda = req.entry_ebitda
    current_debt = debt_amount

    # Asumsi sederhana & transparan: FCF sebelum bunga = 65% dari EBITDA (setelah pajak & capex)
    cash_conversion = 0.65

    for year in range(1, req.holding_period_years + 1):
        current_ebitda = current_ebitda * (1 + req.ebitda_growth_rate)
        interest_expense = current_debt * req.interest_rate
        fcf_before_debt = (current_ebitda * cash_conversion) - interest_expense

        # Cash sweep untuk melunasi pokok utang (minimal 0)
        debt_paydown = max(0.0, min(current_debt, fcf_before_debt))
        current_debt = current_debt - debt_paydown

        schedule.append(
            LBOYearSchedule(
                year=year,
                ebitda=round(current_ebitda, 2),
                interest_expense=round(interest_expense, 2),
                cash_available_for_debt=round(fcf_before_debt, 2),
                ending_debt=round(current_debt, 2),
            )
        )

    exit_ebitda = current_ebitda
    exit_ev = exit_ebitda * req.exit_multiple
    exit_equity_value = max(0.0, exit_ev - current_debt)

    moic = exit_equity_value / equity_contribution
    # IRR = (MOIC ^ (1/n)) - 1
    irr_pct = ((moic ** (1 / req.holding_period_years)) - 1) * 100 if moic > 0 else -100.0

    return LBOCalcResponse(
        company_name=req.company_name,
        entry_ev=round(entry_ev, 2),
        debt_amount=round(debt_amount, 2),
        equity_contribution=round(equity_contribution, 2),
        exit_ebitda=round(exit_ebitda, 2),
        exit_ev=round(exit_ev, 2),
        ending_debt=round(current_debt, 2),
        exit_equity_value=round(exit_equity_value, 2),
        moic=round(moic, 2),
        irr_pct=round(irr_pct, 2),
        schedule=schedule,
    )