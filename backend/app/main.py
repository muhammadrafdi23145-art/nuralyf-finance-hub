from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.schemas.dcf import DCFRequest, DCFResponse, DCFAnalyzeResponse
from app.engines.dcf import run_dcf_engine
from app.agents.dcf_agent import generate_dcf_insights
from fastapi.responses import StreamingResponse
from app.services.export import generate_dcf_excel
from app.schemas.pricing import PricingRequest, PricingAnalyzeResponse
from app.engines.pricing import run_pricing_engine
from app.agents.pricing_agent import generate_pricing_insights

app = FastAPI(
    title="Nuralyf Group API",
    description="Backend Engine & AI Orchestrator untuk Financial Analysis Hub",
    version="1.0.0"
)

# Izinkan akses dari Frontend (Next.js)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def health_check():
    return {"status": "ok", "message": "Nuralyf Group Backend is running!"}

@app.post("/api/v1/dcf/calculate", response_model=DCFResponse)
def calculate_dcf(payload: DCFRequest):
    try:
        result = run_dcf_engine(payload)
        return result
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/v1/dcf/analyze", response_model=DCFAnalyzeResponse)
def analyze_dcf(payload: DCFRequest):
    try:
        # 1. Hitung angka secara eksak dengan Python
        calc_result = run_dcf_engine(payload)
        # 2. Analisis hasilnya dengan Gemini AI (Structured Output)
        ai_result = generate_dcf_insights(payload, calc_result)
        
        return DCFAnalyzeResponse(
            calculation=calc_result,
            ai_insights=ai_result
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal memproses analisis AI: {str(e)}")

@app.post("/api/v1/dcf/export")
def export_dcf_excel(payload: DCFRequest):
    try:
        # 1. Hitung DCF
        calc_result = run_dcf_engine(payload)
        # 2. Analisis AI
        ai_result = generate_dcf_insights(payload, calc_result)
        
        full_result = DCFAnalyzeResponse(
            calculation=calc_result,
            ai_insights=ai_result
        )
        
        # 3. Generate file Excel di memori
        excel_stream = generate_dcf_excel(full_result)
        safe_name = payload.company_name.replace(" ", "_")
        filename = f"DCF_{safe_name}.xlsx"

        return StreamingResponse(
            excel_stream,
            media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            headers={"Content-Disposition": f'attachment; filename="{filename}"'}
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal mengekspor Excel: {str(e)}")

@app.post("/api/v1/pricing/analyze", response_model=PricingAnalyzeResponse)
def analyze_pricing(payload: PricingRequest):
    try:
        calc_result = run_pricing_engine(payload)
        ai_result = generate_pricing_insights(payload, calc_result)
        return PricingAnalyzeResponse(
            calculation=calc_result,
            ai_insights=ai_result
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal memproses strategi pricing: {str(e)}")