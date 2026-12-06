
from data_loader import load_trade_data
from historical_analysis import analyze_trade_history


def test_historical_analysis():
    records = load_trade_data()
    result = analyze_trade_history(records)

    assert result["total_records"] == 11
    assert result["minimum_price"] == 96.94
    assert result["maximum_price"] == 100
    assert result["minimum_yield"] == 12.67
    assert result["maximum_yield"] == 14.10
    assert result["total_trade_value_lakhs"] == 4949

    print("Historical analysis successful!")
    for key, value in result.items():
        print(f"{key}: {value}")


if __name__ == "__main__":
    test_historical_analysis()
