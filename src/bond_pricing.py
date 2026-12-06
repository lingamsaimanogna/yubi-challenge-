
def calculate_bond_price(face_value, coupon_rate, yield_rate, years, payments_per_year=1):
    coupon_payment = (face_value * coupon_rate) / payments_per_year

    total_periods = years * payments_per_year
    period_yield = yield_rate / payments_per_year

    if period_yield <= -1:
        raise ValueError("Yield per period must be greater than -100%")

    if total_periods <= 0:
        raise ValueError("Years and payment frequency must be positive")

    bond_price = 0

    for period in range(1, total_periods + 1):
        bond_price += coupon_payment / (1 + period_yield) ** period

    bond_price += face_value / (1 + period_yield) ** total_periods

    return round(bond_price, 2)

price = calculate_bond_price(10000, 0.08, 0.10, 5)

print("Calculated Bond Price:", price)