import io
import pandas as pd
from app.schemas.dcf import DCFAnalyzeResponse

def generate_dcf_excel(data: DCFAnalyzeResponse) -> io.BytesIO:
    """Mengubah hasil kalkulasi DCF dan analisis AI menjadi file Excel (.xlsx) multi-sheet."""
    calc = data.calculation
    ai = data.ai_insights

    output = io.BytesIO()

    with pd.ExcelWriter(output, engine="openpyxl") as writer:
        # Sheet 1: Executive Summary & AI Insights
        summary_rows = [
            {"Metrik": "Nama Perusahaan", "Nilai": calc.company_name},
            {"Metrik": "Sum of PV of FCF", "Nilai": calc.sum_of_pv_fcf},
            {"Metrik": "Terminal Value", "Nilai": calc.terminal_value},
            {"Metrik": "PV of Terminal Value", "Nilai": calc.pv_terminal_value},
            {"Metrik": "Enterprise Value", "Nilai": calc.enterprise_value},
            {"Metrik": "Equity Value", "Nilai": calc.equity_value},
            {"Metrik": "Implied Share Price", "Nilai": calc.implied_share_price},
            {"Metrik": "---", "Nilai": "---"},
            {"Metrik": "AI Valuation Verdict", "Nilai": ai.valuation_verdict},
            {"Metrik": "AI Executive Summary", "Nilai": ai.executive_summary},
            {"Metrik": "Key Drivers", "Nilai": " | ".join(ai.key_drivers)},
            {"Metrik": "Risks & Sensitivities", "Nilai": " | ".join(ai.risks_and_sensitivities)},
            {"Metrik": "Strategic Recommendations", "Nilai": " | ".join(ai.strategic_recommendations)},
        ]
        df_summary = pd.DataFrame(summary_rows)
        df_summary.to_excel(writer, sheet_name="Summary & AI", index=False)

        # Sheet 2: Yearly Projections
        proj_rows = [p.model_dump() for p in calc.projections]
        df_proj = pd.DataFrame(proj_rows)
        df_proj.columns = ["Tahun", "Projected FCF", "Discount Factor", "Present Value"]
        df_proj.to_excel(writer, sheet_name="DCF Projections", index=False)

        # Sheet 3: Sensitivity Matrix (Pivot WACC vs Terminal Growth)
        if calc.sensitivity_matrix:
            df_sens = pd.DataFrame(calc.sensitivity_matrix)
            pivot_sens = df_sens.pivot(
                index="wacc",
                columns="terminal_growth",
                values="enterprise_value"
            )
            pivot_sens.index.name = "WACC \\ Terminal Growth"
            pivot_sens.to_excel(writer, sheet_name="Sensitivity Matrix")

        # Auto-adjust lebar kolom agar rapi saat dibuka di Excel
        for sheet_name in writer.sheets:
            worksheet = writer.sheets[sheet_name]
            for col in worksheet.columns:
                max_length = 0
                column = col[0].column_letter
                for cell in col:
                    val = str(cell.value) if cell.value is not None else ""
                    if len(val) > max_length:
                        max_length = min(len(val), 60)  # Batas maksimal lebar 60
                worksheet.column_dimensions[column].width = max_length + 3

    output.seek(0)
    return output