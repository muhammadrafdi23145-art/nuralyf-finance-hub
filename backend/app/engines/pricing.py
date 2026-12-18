import math
from app.schemas.pricing import PricingRequest, PricingCalcResponse

def run_pricing_engine(req: PricingRequest) -> PricingCalcResponse:
    """Menghitung harga dasar, contribution margin, dan break-even point secara eksak."""
    # Rumus harga berdasarkan target Gross Margin: Price = Variable Cost / (1 - Target Margin)
    # Jika variable cost = 0 (pure digital product), gunakan estimasi minimum dari fixed cost
    if req.variable_cost_per_user > 0:
        base_price = req.variable_cost_per_user / (1 - req.target_margin_pct)
    else:
        base_price = (req.fixed_costs_monthly / req.estimated_monthly_users) / (1 - req.target_margin_pct)

    contribution_margin = base_price - req.variable_cost_per_user

    if contribution_margin <= 0:
        raise ValueError("Contribution margin harus lebih besar dari 0.")

    # Break-even users = Fixed Costs / Contribution Margin per User
    break_even_users = math.ceil(req.fixed_costs_monthly / contribution_margin)

    projected_revenue = base_price * req.estimated_monthly_users
    total_cost = req.fixed_costs_monthly + (req.variable_cost_per_user * req.estimated_monthly_users)
    projected_profit = projected_revenue - total_cost

    # Margin of Safety (%)
    margin_safety = ((req.estimated_monthly_users - break_even_users) / req.estimated_monthly_users) * 100

    return PricingCalcResponse(
        product_name=req.product_name,
        base_price_per_user=round(base_price, 2),
        contribution_margin_per_user=round(contribution_margin, 2),
        break_even_users=break_even_users,
        projected_monthly_revenue=round(projected_revenue, 2),
        projected_monthly_profit=round(projected_profit, 2),
        margin_safety_pct=round(margin_safety, 2),
    )