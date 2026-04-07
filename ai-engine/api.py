# ai-engine/api.py
"""FastAPI REST interface for the Drug Detection AI Engine"""

from fastapi import FastAPI, HTTPException, Header, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
import os
from dotenv import load_dotenv
from detector import detector

load_dotenv()

app = FastAPI(
    title="Drug Detection AI Engine",
    description="NLP-based drug trafficking detection API",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5000", os.getenv("BACKEND_URL", "")],
    allow_methods=["POST", "GET"],
    allow_headers=["*"],
)

API_KEY = os.getenv("AI_ENGINE_API_KEY", "internal")

async def verify_api_key(x_api_key: str = Header(...)):
    if x_api_key != API_KEY:
        raise HTTPException(status_code=403, detail="Invalid API key")
    return x_api_key


# ─── Models ───────────────────────────────────────
class AnalyzeRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=5000)
    platform: Optional[str] = "unknown"

class BatchMessage(BaseModel):
    id: Optional[str] = None
    text: str
    platform: Optional[str] = "unknown"

class BatchRequest(BaseModel):
    messages: List[BatchMessage]

class SuspectData(BaseModel):
    username: str
    platform: str
    messages: List[str]
    connected_accounts: Optional[int] = 0
    account_age_days: Optional[int] = 365
    posting_frequency: Optional[float] = 1.0

class AnalysisResponse(BaseModel):
    riskScore: int
    isDrugRelated: bool
    riskLevel: str
    keywords: List[str]
    keywordCategories: Dict[str, List[str]]
    suspiciousPatterns: List[str]
    drugEmojis: List[str]
    isEncoded: bool
    decodedContent: Optional[str]
    confidence: float
    platform: str
    model: str


# ─── Routes ───────────────────────────────────────
@app.get("/")
async def root():
    return {"service": "Drug Detection AI Engine", "version": "2.0.0", "status": "operational"}

@app.get("/health")
async def health():
    return {"status": "healthy", "model_loaded": detector.model is not None}

@app.post("/analyze", response_model=AnalysisResponse)
async def analyze_text(request: AnalyzeRequest, _: str = Depends(verify_api_key)):
    """Analyze a single text message for drug-related content"""
    result = detector.analyze(request.text, request.platform)
    return result

@app.post("/batch-analyze")
async def batch_analyze(request: BatchRequest, _: str = Depends(verify_api_key)):
    """Analyze multiple messages in batch"""
    messages = [{"id": m.id, "text": m.text, "platform": m.platform} for m in request.messages]
    results = detector.batch_analyze(messages)
    
    summary = {
        "total": len(results),
        "drugRelated": sum(1 for r in results if r.get("isDrugRelated")),
        "highRisk": sum(1 for r in results if r.get("riskScore", 0) >= 60),
        "avgRiskScore": round(sum(r.get("riskScore", 0) for r in results) / len(results), 1) if results else 0
    }
    
    return {"results": results, "summary": summary}

@app.post("/risk-score")
async def calculate_risk_score(suspect: SuspectData, _: str = Depends(verify_api_key)):
    """Calculate aggregate risk score for a suspect account"""
    message_analyses = [detector.analyze(msg, suspect.platform) for msg in suspect.messages[:50]]
    
    if not message_analyses:
        return {"riskScore": 0, "confidence": 0.0}

    scores = [a["riskScore"] for a in message_analyses]
    
    # Weighted risk: max score, average, and frequency of high-risk messages
    max_score = max(scores)
    avg_score = sum(scores) / len(scores)
    high_risk_count = sum(1 for s in scores if s >= 60)
    
    # Aggregate score calculation
    aggregate = (max_score * 0.4) + (avg_score * 0.4) + (min(20, high_risk_count * 5))
    
    # Account factors
    if suspect.connected_accounts > 10:
        aggregate *= 1.1
    if suspect.account_age_days < 30:
        aggregate *= 1.15  # New accounts are more suspicious
    if suspect.posting_frequency > 20:
        aggregate *= 1.1   # High posting frequency

    final_score = min(100, int(aggregate))
    all_keywords = list(set(kw for a in message_analyses for kw in a.get("keywords", [])))
    
    return {
        "riskScore": final_score,
        "confidence": round(sum(a["confidence"] for a in message_analyses) / len(message_analyses), 3),
        "riskLevel": "critical" if final_score >= 80 else "high" if final_score >= 60 else "medium" if final_score >= 40 else "low",
        "topKeywords": all_keywords[:20],
        "messageCount": len(message_analyses),
        "highRiskMessages": high_risk_count
    }

@app.get("/keywords")
async def get_keyword_categories(_: str = Depends(verify_api_key)):
    """Get the drug keyword dictionary (for admin reference)"""
    from detector import DRUG_SLANG
    return {"categories": list(DRUG_SLANG.keys()), "totalTerms": sum(len(v) for v in DRUG_SLANG.values())}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("api:app", host="0.0.0.0", port=8000, reload=True)
