import pytest
from valuation_uncertainty import analyze_yield_sensitivity


def test_base_price_matches_estimated_price():
    result = analyze_yield_sensitivity(10000, 0.08, 0.10, 5)

    assert result["estimated_price"] == 9241.84


def test_lower_yield_gives_higher_price():
    result = analyze_yield_sensitivity(10000, 0.08, 0.10, 5)

    assert result["price_at_lower_yield"] > result["estimated_price"]


def test_higher_yield_gives_lower_price():
    result = analyze_yield_sensitivity(10000, 0.08, 0.10, 5)

    assert result["price_at_upper_yield"] < result["estimated_price"]


def test_price_range_is_valid():
    result = analyze_yield_sensitivity(10000, 0.08, 0.10, 5)

    assert result["price_range_low"] <= result["estimated_price"]
    assert result["price_range_high"] >= result["estimated_price"]


def test_invalid_yield_shock():
    with pytest.raises(ValueError):
        analyze_yield_sensitivity(
            10000, 0.08, -0.995, 5, yield_shock=0.01
        )

def test_duration_is_positive():
    result = analyze_yield_sensitivity(10000, 0.08, 0.10, 5)

    assert result["macaulay_duration"] > 0
    assert result["modified_duration"] > 0


def test_modified_duration_is_less_than_macaulay():
    result = analyze_yield_sensitivity(10000, 0.08, 0.10, 5)

    assert result["modified_duration"] < result["macaulay_duration"]


def test_convexity_is_positive():
    result = analyze_yield_sensitivity(10000, 0.08, 0.10, 5)

    assert result["convexity"] > 0