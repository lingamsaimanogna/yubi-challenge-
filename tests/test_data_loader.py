
from data_loader import load_trade_data


def test_load_trade_data():
    records = load_trade_data()

    assert len(records) == 11
    assert records[0]["last_trade_price"] == 96.94
    assert records[-1]["last_trade_price"] == 98.95

    print("Data loaded successfully!")
    print("Total records:", len(records))
    print("Oldest record:", records[0]["date"])
    print("Latest record:", records[-1]["date"])


if __name__ == "__main__":
    test_load_trade_data()
