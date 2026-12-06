import os
import csv
import io

from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, ValidationError

from data_loader import load_trade_data
from historical_analysis import analyze_trade_history
from liquidity_analysis import analyze_liquidity
from bond_pricing import calculate_bond_price
from valuation_uncertainty import analyze_yield_sensitivity


app = FastAPI(title="ValuEdge API")

frontend_url = os.getenv("FRONTEND_URL", "")

allowed_origins = ["http://localhost:5173"]

if frontend_url:
    allowed_origins.append(frontend_url.rstrip("/"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class BondInput(BaseModel):
    face_value: float = Field(gt=0)
    coupon_rate: float = Field(ge=0, le=1)
    yield_rate: float = Field(gt=-1, le=10)
    years: int = Field(gt=0, le=100)
    payments_per_year: int = Field(gt=0, le=12)


REQUIRED_COLUMNS = [
    "company_name",
    "isin",
    "face_value",
    "coupon_rate",
    "yield_rate",
    "years",
    "payments_per_year"
]


def evaluate_bond(bond):
    price = calculate_bond_price(
        bond.face_value,
        bond.coupon_rate,
        bond.yield_rate,
        bond.years,
        bond.payments_per_year
    )

    uncertainty = analyze_yield_sensitivity(
        bond.face_value,
        bond.coupon_rate,
        bond.yield_rate,
        bond.years,
        bond.payments_per_year
    )

    return {
        "bond_price": price,
        "face_value": bond.face_value,
        "difference": round(price - bond.face_value, 2),
        "uncertainty": uncertainty
    }


@app.get("/")
def home():
    return {
        "message": "Welcome to ValuEdge",
        "status": "API is running"
    }


@app.post("/calculate-bond")
def calculate_bond(bond: BondInput):
    try:
        return evaluate_bond(bond)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


@app.post("/batch-valuation")
async def batch_valuation(file: UploadFile = File(...)):
    if not file.filename or not file.filename.lower().endswith(".csv"):
        raise HTTPException(
            status_code=400,
            detail="Please upload a CSV file."
        )

    content = await file.read()

    if not content:
        raise HTTPException(
            status_code=400,
            detail="The uploaded CSV file is empty."
        )

    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="CSV file size must not exceed 5 MB."
        )

    try:
        text = content.decode("utf-8-sig")
        reader = csv.DictReader(io.StringIO(text))

        if not reader.fieldnames:
            raise HTTPException(
                status_code=400,
                detail="CSV headers are missing."
            )

        missing_columns = [
            column for column in REQUIRED_COLUMNS
            if column not in reader.fieldnames
        ]

        if missing_columns:
            raise HTTPException(
                status_code=400,
                detail={
                    "message": "Required CSV columns are missing.",
                    "missing_columns": missing_columns,
                    "required_columns": REQUIRED_COLUMNS
                }
            )

        results = []
        errors = []

        for row_number, row in enumerate(reader, start=2):
            if not row or all(
                not str(value or "").strip()
                for value in row.values()
            ):
                continue

            try:
                company_name = (row.get("company_name") or "").strip()
                isin = (row.get("isin") or "").strip()

                if not company_name or not isin:
                    raise ValueError(
                        "Company name and ISIN are required."
                    )

                bond = BondInput(
                    face_value=float(row["face_value"]),
                    coupon_rate=float(row["coupon_rate"]),
                    yield_rate=float(row["yield_rate"]),
                    years=int(row["years"]),
                    payments_per_year=int(row["payments_per_year"])
                )

                valuation = evaluate_bond(bond)

                results.append({
                    "company_name": company_name,
                    "isin": isin,
                    **valuation
                })

            except (ValueError, TypeError, ValidationError) as error:
                errors.append({
                    "row": row_number,
                    "company_name": row.get("company_name", ""),
                    "isin": row.get("isin", ""),
                    "error": str(error)
                })

        if not results and not errors:
            raise HTTPException(
                status_code=400,
                detail="The CSV contains no data rows."
            )

        return {
            "message": "Batch valuation completed.",
            "total_rows_processed": len(results) + len(errors),
            "successful_valuations": len(results),
            "failed_rows": len(errors),
            "results": results,
            "errors": errors
        }

    except UnicodeDecodeError:
        raise HTTPException(
            status_code=400,
            detail="CSV must use UTF-8 encoding."
        )


@app.get("/historical-analysis")
def get_historical_analysis():
    try:
        records = load_trade_data()
        analysis = analyze_trade_history(records)

        return {
            "message": "Historical analysis completed",
            "analysis": analysis
        }

    except (ValueError, OSError) as error:
        raise HTTPException(status_code=400, detail=str(error))


@app.get("/liquidity-analysis")
def get_liquidity_analysis():
    try:
        records = load_trade_data()
        analysis = analyze_liquidity(records)

        return {
            "message": "Liquidity analysis completed",
            "analysis": analysis
        }

    except (ValueError, OSError) as error:
        raise HTTPException(status_code=400, detail=str(error))
