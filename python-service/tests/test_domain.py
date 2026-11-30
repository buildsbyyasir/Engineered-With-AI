import pytest
from app.domain import run_tool, run_analytics


def test_engineeredwithai_primary_tool():
    result = run_tool("lead_score", {"email":"sales@example.com","phone":"+1-555-0100","title":"Operations Director","companyId":"company_123","source":"REFERRAL"})
    assert isinstance(result, dict)
    assert result


def test_unknown_tool_is_rejected():
    with pytest.raises(ValueError):
        run_tool("unknown-tool", {})


def test_unknown_analytics_is_rejected():
    with pytest.raises(ValueError):
        run_analytics("unknown-action", {})


def test_project_analytics():
    result = run_analytics("lead-insights", {"email":"a@example.com","phone":"123","source":"REFERRAL"})
    assert isinstance(result["recommendedActions"], list)
