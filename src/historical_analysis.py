
from statistics import mean


def analyze_trade_history(records):
    if not records:
        raise ValueError("No trade records available")

    prices = [r["last_trade_price"] for r in records]
    yields = [r["last_trade_ytm_annualised_pct"] for r in records]
    trade_values = [r["total_trade_value_lakhs"] for r in records]

    oldest = records[0]
    latest = records[-1]

    price_change = (
        (latest["last_trade_price"] - oldest["last_trade_price"])
        / oldest["last_trade_price"]
    ) * 100

    yield_change = (
        latest["last_trade_ytm_annualised_pct"]
        - oldest["last_trade_ytm_annualised_pct"]
    )

    return {
        "total_records": len(records),
        "average_price": round(mean(prices), 2),
        "minimum_price": min(prices),
        "maximum_price": max(prices),
        "average_yield": round(mean(yields), 2),
        "minimum_yield": min(yields),
        "maximum_yield": max(yields),
        "total_trade_value_lakhs": round(sum(trade_values), 2),
        "price_change_percentage": round(price_change, 2),
        "yield_change_percentage_points": round(yield_change, 2),
        "oldest_date": str(oldest["date"]),
        "latest_date": str(latest["date"])
    }
