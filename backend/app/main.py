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
from app.schemas.lbo import LBORequest, LBOAnalyzeResponse
from app.engines.lbo import run_lbo_engine
from app.agents.lbo_agent import generate_lbo_insights
from app.schemas.comps import CompsRequest, CompsAnalyzeResponse
from app.engines.comps import run_comps_engine
from app.agents.comps_agent import generate_comps_insights
from app.schemas.statements import (
    ThreeStatementsRequest,
    ThreeStatementsAnalyzeResponse,
)
from app.engines.statements import run_three_statements_engine
from app.agents.statements_agent import generate_statements_insights
from app.schemas.pitch import PitchRequest, PitchAnalyzeResponse
from app.engines.pitch import run_pitch_engine
from app.agents.pitch_agent import generate_pitch_deck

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

@app.post("/api/v1/lbo/analyze", response_model=LBOAnalyzeResponse)
def analyze_lbo(payload: LBORequest):
    try:
        calc_result = run_lbo_engine(payload)
        ai_result = generate_lbo_insights(payload, calc_result)
        return LBOAnalyzeResponse(
            calculation=calc_result,
            ai_insights=ai_result
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal memproses analisis LBO: {str(e)}")

@app.post("/api/v1/comps/analyze", response_model=CompsAnalyzeResponse)
def analyze_comps(payload: CompsRequest):
    try:
        calc_result = run_comps_engine(payload)
        ai_result = generate_comps_insights(payload, calc_result)
        return CompsAnalyzeResponse(
            calculation=calc_result,
            ai_insights=ai_result
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal memproses analisis comps: {str(e)}")

@app.post("/api/v1/statements/analyze", response_model=ThreeStatementsAnalyzeResponse)
def analyze_three_statements(payload: ThreeStatementsRequest):
    try:
        calc_result = run_three_statements_engine(payload)
        ai_result = generate_statements_insights(payload, calc_result)
        return ThreeStatementsAnalyzeResponse(
            calculation=calc_result,
            ai_insights=ai_result
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal memproses 3-statements: {str(e)}")

@app.post("/api/v1/pitch/analyze", response_model=PitchAnalyzeResponse)
def analyze_pitch(payload: PitchRequest):
    try:
        calc_result = run_pitch_engine(payload)
        ai_result = generate_pitch_deck(payload, calc_result)
        return PitchAnalyzeResponse(
            calculation=calc_result,
            ai_insights=ai_result
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal membuat pitch deck: {str(e)}")