
from data_loader import load_trade_data
from liquidity_analysis import analyze_liquidity

records = load_trade_data()
result = analyze_liquidity(records)

for key, value in result.items():
    print(f"{key}: {value}")
