
from bond_pricing import calculate_bond_price


def _calculate_unrounded_price(
    face_value,
    coupon_rate,
    yield_rate,
    years,
    payments_per_year
):
    periods = years * payments_per_year
    period_yield = yield_rate / payments_per_year
    coupon_payment = face_value * coupon_rate / payments_per_year

    if periods <= 0:
        raise ValueError("Years and payment frequency must be positive")

    if period_yield <= -1:
        raise ValueError("Yield per period must be greater than -100%")

    price = 0.0

    for period in range(1, periods + 1):
        price += coupon_payment / (1 + period_yield) ** period

    price += face_value / (1 + period_yield) ** periods

    return price


def calculate_duration_convexity(
    face_value,
    coupon_rate,
    yield_rate,
    years,
    payments_per_year=1
):
    price = _calculate_unrounded_price(
        face_value,
        coupon_rate,
        yield_rate,
        years,
        payments_per_year
    )

    periods = years * payments_per_year
    period_yield = yield_rate / payments_per_year
    coupon_payment = face_value * coupon_rate / payments_per_year

    weighted_time = 0.0
    convexity_total = 0.0

    for period in range(1, periods + 1):
        cash_flow = coupon_payment

        if period == periods:
            cash_flow += face_value

        discount_factor = (1 + period_yield) ** period
        present_value = cash_flow / discount_factor

        weighted_time += (
            present_value * period / payments_per_year
        )

        convexity_total += (
            cash_flow * period * (period + 1)
            / (
                payments_per_year ** 2
                * (1 + period_yield) ** (period + 2)
            )
        )

    macaulay_duration = weighted_time / price
    modified_duration = macaulay_duration / (1 + period_yield)
    convexity = convexity_total / price

    return {
        "macaulay_duration": round(macaulay_duration, 4),
        "modified_duration": round(modified_duration, 4),
        "convexity": round(convexity, 4)
    }


def analyze_yield_sensitivity(
    face_value,
    coupon_rate,
    yield_rate,
    years,
    payments_per_year=1,
    yield_shock=0.01
):
    if yield_shock <= 0:
        raise ValueError("Yield shock must be positive")

    lower_yield = yield_rate - yield_shock
    upper_yield = yield_rate + yield_shock

    if lower_yield / payments_per_year <= -1:
        raise ValueError("Yield shock produces an invalid lower yield")

    base_price = calculate_bond_price(
        face_value,
        coupon_rate,
        yield_rate,
        years,
        payments_per_year
    )

    exact_base_price = _calculate_unrounded_price(
        face_value,
        coupon_rate,
        yield_rate,
        years,
        payments_per_year
    )

    price_at_lower_yield = calculate_bond_price(
        face_value,
        coupon_rate,
        lower_yield,
        years,
        payments_per_year
    )

    price_at_upper_yield = calculate_bond_price(
        face_value,
        coupon_rate,
        upper_yield,
        years,
        payments_per_year
    )

    risk_metrics = calculate_duration_convexity(
        face_value,
        coupon_rate,
        yield_rate,
        years,
        payments_per_year
    )

    duration = risk_metrics["modified_duration"]
    convexity = risk_metrics["convexity"]

    upward_impact = (
        -duration * yield_shock
        + 0.5 * convexity * yield_shock ** 2
    )

    downward_impact = (
        duration * yield_shock
        + 0.5 * convexity * yield_shock ** 2
    )

    actual_upward_change = (
        (price_at_upper_yield - base_price) / base_price
    )

    actual_downward_change = (
        (price_at_lower_yield - base_price) / base_price
    )

    price_impact = {
        "yield_increase_percent": round(upward_impact * 100, 4),
        "yield_increase_amount": round(exact_base_price * upward_impact, 2),
        "yield_decrease_percent": round(downward_impact * 100, 4),
        "yield_decrease_amount": round(exact_base_price * downward_impact, 2)
    }

    sensitivity_analysis = {
        "actual_price_change_on_yield_increase_percent": round(
            actual_upward_change * 100, 4
        ),
        "actual_price_change_on_yield_decrease_percent": round(
            actual_downward_change * 100, 4
        ),
        "duration_convexity_approximation_on_increase_percent": round(
            upward_impact * 100, 4
        ),
        "duration_convexity_approximation_on_decrease_percent": round(
            downward_impact * 100, 4
        ),
        "approximation_error_on_increase_percentage_points": round(
            abs(actual_upward_change - upward_impact) * 100, 4
        ),
        "approximation_error_on_decrease_percentage_points": round(
            abs(actual_downward_change - downward_impact) * 100, 4
        )
    }

    return {
        "estimated_price": base_price,
        "price_at_lower_yield": price_at_lower_yield,
        "price_at_upper_yield": price_at_upper_yield,
        "price_range_low": min(
            price_at_lower_yield,
            price_at_upper_yield
        ),
        "price_range_high": max(
            price_at_lower_yield,
            price_at_upper_yield
        ),
        "yield_shock_percentage_points": yield_shock * 100,
        "price_impact": price_impact,
        "sensitivity_analysis": sensitivity_analysis,
        "risk_metrics_method": "Duration-convexity approximation",
        "uncertainty_note": (
            "Yield-shock scenarios are sensitivity estimates, "
            "not statistically calibrated confidence intervals."
        ),
        **risk_metrics
    }
