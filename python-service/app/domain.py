from typing import Any

def run_tool(tool: str, data: dict[str, Any]) -> dict[str, Any]:
    if tool != "lead_score": raise ValueError("Unknown tool.")
    score = 10
    for field, points in (("email",20),("phone",15),("title",10),("companyId",15)):
        if str(data.get(field) or "").strip(): score += points
    source = str(data.get("source") or "OTHER").upper()
    score += {"REFERRAL":25,"LINKEDIN":15,"WEBSITE":12,"OUTBOUND":5}.get(source,0)
    score = min(100, score)
    return {"score": score, "priority": "HIGH" if score >= 75 else "MEDIUM" if score >= 45 else "LOW", "signals": {"hasEmail": bool(str(data.get("email") or "").strip()), "hasPhone": bool(str(data.get("phone") or "").strip()), "hasTitle": bool(str(data.get("title") or "").strip()), "source": source}}

def run_analytics(action: str, data: dict[str, Any]) -> dict[str, Any]:
    if action == "lead-insights":
        missing = [k for k in ("email","phone","title","companyId") if not str(data.get(k) or "").strip()]
        return {"missingFields": missing, "recommendedActions": (["Add verified contact details"] if "email" in missing or "phone" in missing else []) + (["Link the lead to a company"] if "companyId" in missing else []) + (["Schedule a discovery call"] if not data.get("nextMeetingAt") else []), "note": "Heuristic guidance only; confirm fit with a human before acting."}
    raise ValueError("Unknown analytics action.")
