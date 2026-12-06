
import csv
from datetime import datetime
from pathlib import Path

DATA_FILE = Path(__file__).parent / "valuedge_same_isin_trades.csv"

REQUIRED_COLUMNS = [
    "date",
    "last_trade_price",
    "last_trade_value_lakhs",
    "total_trade_value_lakhs",
    "last_trade_ytm_annualised_pct",
    "weighted_average_price",
    "weighted_average_ytm_pct"
]


def load_trade_data():
    records = []

    with open(DATA_FILE, "r", newline="") as file:
        reader = csv.DictReader(file)

        if reader.fieldnames != REQUIRED_COLUMNS:
            raise ValueError("CSV columns do not match the expected format")

        for row in reader:
            record = {
                "date": datetime.strptime(row["date"], "%Y-%m-%d").date(),
                "last_trade_price": float(row["last_trade_price"]),
                "last_trade_value_lakhs": float(row["last_trade_value_lakhs"]),
                "total_trade_value_lakhs": float(row["total_trade_value_lakhs"]),
                "last_trade_ytm_annualised_pct": float(row["last_trade_ytm_annualised_pct"]),
                "weighted_average_price": float(row["weighted_average_price"]),
                "weighted_average_ytm_pct": float(row["weighted_average_ytm_pct"])
            }

            records.append(record)

    records.sort(key=lambda item: item["date"])

    return records
