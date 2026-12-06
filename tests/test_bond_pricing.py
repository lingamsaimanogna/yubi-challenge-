import pytest
from bond_pricing import calculate_bond_price


def test_bond_price_calculation():
    price = calculate_bond_price(10000, 0.08, 0.10, 5)
    assert price == 9241.84


def test_bond_at_par():
    price = calculate_bond_price(10000, 0.10, 0.10, 5)
    assert price == 10000.00


def test_invalid_years():
    with pytest.raises(ValueError):
        calculate_bond_price(10000, 0.08, 0.10, 0)


def test_invalid_yield():
    with pytest.raises(ValueError):
        calculate_bond_price(10000, 0.08, -1.0, 5)

def test_price_decreases_when_yield_increases():
    lower_yield_price = calculate_bond_price(10000, 0.08, 0.09, 5)
    higher_yield_price = calculate_bond_price(10000, 0.08, 0.11, 5)

    assert lower_yield_price > higher_yield_price


def test_price_increases_with_coupon_rate():
    lower_coupon_price = calculate_bond_price(10000, 0.06, 0.10, 5)
    higher_coupon_price = calculate_bond_price(10000, 0.08, 0.10, 5)

    assert higher_coupon_price > lower_coupon_price