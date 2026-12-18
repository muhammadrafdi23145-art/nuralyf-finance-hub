from app.schemas.statements import (
    ThreeStatementsRequest,
    ThreeStatementsCalcResponse,
    StatementYear,
)

def run_three_statements_engine(req: ThreeStatementsRequest) -> ThreeStatementsCalcResponse:
    """Menghitung proyeksi Income Statement, Cash Flow, dan Balance Sheet secara terintegrasi."""
    projections = []

    current_rev = req.initial_revenue
    cash = req.initial_cash
    debt = req.initial_debt
    # Asumsi awal PP&E sederhana = 2x CapEx tahun dasar agar Balance Sheet seimbang di Tahun 0
    ppe = req.initial_revenue * req.capex_pct_revenue * 2.0
    equity = (cash + ppe) - debt

    cumulative_fcf = 0.0

    for year in range(1, req.projection_years + 1):
        current_rev = current_rev * (1 + req.revenue_growth_rate)

        # 1. Income Statement
        ebitda = current_rev * req.ebitda_margin
        da = current_rev * req.da_pct_revenue
        ebit = ebitda - da
        interest_expense = debt * req.interest_rate
        ebt = ebit - interest_expense
        taxes = max(0.0, ebt * req.tax_rate)
        net_income = ebt - taxes

        # 2. Cash Flow Statement (Operating & Investing)
        cfo = net_income + da
        capex = current_rev * req.capex_pct_revenue
        fcf = cfo - capex
        cumulative_fcf += fcf

        # 3. Balance Sheet Roll-forward
        cash = cash + fcf
        ppe = ppe + capex - da
        equity = equity + net_income

        total_assets = cash + ppe
        balance_check = round(total_assets - (debt + equity), 2)

        projections.append(
            StatementYear(
                year=year,
                revenue=round(current_rev, 2),
                ebitda=round(ebitda, 2),
                da=round(da, 2),
                ebit=round(ebit, 2),
                interest_expense=round(interest_expense, 2),
                ebt=round(ebt, 2),
                taxes=round(taxes, 2),
                net_income=round(net_income, 2),
                cfo=round(cfo, 2),
                capex=round(capex, 2),
                fcf=round(fcf, 2),
                ending_cash=round(cash, 2),
                total_assets=round(total_assets, 2),
                total_debt=round(debt, 2),
                total_equity=round(equity, 2),
                balance_check=balance_check,
            )
        )

    last = projections[-1]

    return ThreeStatementsCalcResponse(
        company_name=req.company_name,
        projections=projections,
        final_year_revenue=last.revenue,
        final_year_net_income=last.net_income,
        final_year_cash=last.ending_cash,
        cumulative_fcf=round(cumulative_fcf, 2),
    )