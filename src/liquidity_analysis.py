
from statistics import mean, median


def analyze_liquidity(records):
    if not records:
        raise ValueError("No trade records available")

    records = sorted(records, key=lambda item: item["date"])

    dates = [record["date"] for record in records]
    trade_values = [
        record["total_trade_value_lakhs"] for record in records
    ]

    gaps = [
        (dates[i] - dates[i - 1]).days
        for i in range(1, len(dates))
    ]

    observation_period = (dates[-1] - dates[0]).days

    return {
        "observation_count": len(records),
        "observation_period_days": observation_period,
        "average_gap_days": round(mean(gaps), 2) if gaps else 0,
        "median_gap_days": median(gaps) if gaps else 0,
        "total_trade_value_lakhs": round(sum(trade_values), 2),
        "average_trade_value_per_observation_lakhs": round(
            mean(trade_values), 2
        ),
        "median_trade_value_lakhs": median(trade_values),
        "minimum_trade_value_lakhs": min(trade_values),
        "maximum_trade_value_lakhs": max(trade_values)
    }
