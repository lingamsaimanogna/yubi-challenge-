# ValuEdge
### Intelligent Fixed-Income Valuation & Risk Analytics Platform

ValuEdge is a fixed-income valuation platform designed to estimate bond prices and examine valuation risk, yield sensitivity, historical trading behaviour, and liquidity indicators.

## Problem

Illiquid bonds do not trade frequently, making their valuation difficult. Limited trading observations and changing yields create uncertainty around estimated prices.

## Solution

ValuEdge combines discounted cash flow bond pricing, duration and convexity risk measures, yield-shock sensitivity analysis, and historical liquidity analytics in one dashboard.

## Technology Stack

- Frontend: React, JavaScript, Tailwind CSS
- Backend: Python, FastAPI, Pydantic
- Testing: Pytest
- Deployment: Docker, Vercel, Render

## Architecture

\\\	ext
ValuEdge/
+-- README.md
+-- SUBMISSION.md
+-- Dockerfile
+-- requirements.txt
+-- pytest.ini
+-- src/
¦   +-- main.py
¦   +-- bond_pricing.py
¦   +-- valuation_uncertainty.py
¦   +-- historical_analysis.py
¦   +-- liquidity_analysis.py
¦   +-- data_loader.py
¦   +-- valuedge_same_isin_trades.csv
+-- frontend/
+-- tests/
\\\

## Execution Flow

1. The user enters bond details or uploads a CSV file.
2. The FastAPI backend validates the inputs.
3. The pricing engine calculates the discounted cash flow value.
4. The risk module calculates duration, convexity, and yield-shock scenarios.
5. Historical and liquidity modules analyse available trading observations.
6. The frontend displays valuation results and risk indicators.

## Local Setup

### Backend

Python 3.12 or compatible environment:

\\\ash
python -m pip install -r requirements.txt
python -m uvicorn main:app --app-dir src --reload
\\\

API documentation: http://127.0.0.1:8000/docs

### Frontend

\\\ash
cd frontend
npm install
npm run dev
\\\

Set the frontend environment variable to the backend URL:

\\\env
VITE_API_URL=http://127.0.0.1:8000
\\\

### Run Tests

From the project root:

\\\ash
python -m pytest -v
\\\

### Docker

Build and run the backend:

\\\ash
docker build -t valuedge .
docker run -p 8000:8000 valuedge
\\\

## Sample Data

The repository includes historical observations for one bond and a sample CSV format for batch valuation. Sample inputs are illustrative and should not be interpreted as live market quotes.

## Limitations

The pricing engine assumes regular coupon periods and periodic compounding. The historical dataset contains only 11 observations for one ISIN. Yield-shock scenarios are sensitivity estimates, not statistically calibrated confidence intervals.
