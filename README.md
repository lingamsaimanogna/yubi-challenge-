# ValuEdge
### Intelligent Fixed-Income Valuation & Risk Analytics Platform

ValuEdge is a fixed-income valuation and risk analytics platform designed to estimate bond prices and examine yield sensitivity, historical trading behaviour, and liquidity indicators.

## Problem

Illiquid bonds do not trade frequently, making reliable valuation difficult. Limited trading observations and changing yields create uncertainty around estimated prices.

## Solution

ValuEdge combines discounted cash flow bond pricing, duration and convexity risk measures, yield-shock sensitivity analysis, and historical liquidity analytics in one dashboard.

## Technology Stack

- Frontend: React, JavaScript, Tailwind CSS
- Backend: Python, FastAPI, Pydantic
- Testing: Pytest
- Container definition: Dockerfile
- Local execution: PowerShell

## Repository Structure

```text
ValuEdge/
├── README.md
├── SUBMISSION.md
├── Dockerfile
├── requirements.txt
├── pytest.ini
├── run.ps1
├── src/
│   ├── main.py
│   ├── bond_pricing.py
│   ├── valuation_uncertainty.py
│   ├── historical_analysis.py
│   ├── liquidity_analysis.py
│   ├── data_loader.py
│   └── valuedge_same_isin_trades.csv
├── frontend/
└── tests/
```

## Architecture and Execution Flow

1. The user enters bond details or uploads a CSV file.
2. FastAPI validates the inputs.
3. The pricing engine calculates the discounted cash flow value.
4. The risk module calculates duration, convexity, and yield-shock scenarios.
5. Historical and liquidity modules analyse available trading observations.
6. The React dashboard displays valuation results and risk indicators.

## One-Command Local Execution

Requirements: Python, Node.js, npm, and PowerShell.

From the repository root, run:

```powershell
.\run.ps1
```

The script checks backend tests, builds the frontend, and launches the backend and frontend services.

- Dashboard: http://localhost:5173
- API documentation: http://localhost:8000/docs

## Manual Setup

### Backend

```powershell
python -m pip install -r requirements.txt
python -m uvicorn main:app --app-dir src --reload
```

### Frontend

```powershell
cd frontend
npm install
npm run dev
```

Set `VITE_API_URL` to the backend URL when required:

```text
VITE_API_URL=http://127.0.0.1:8000
```

### Run Tests

From the repository root:

```powershell
python -m pytest -v
```

## Docker

The included Dockerfile defines the backend container.

```bash
docker build -t valuedge .
docker run -p 8000:8000 valuedge
```

The Docker configuration has not been locally verified.

## Sample Data and Limitations

The repository includes historical observations for one bond and sample CSV inputs for batch valuation. Sample inputs are illustrative, not live market quotes.

The pricing engine assumes regular coupon periods and periodic compounding. The historical dataset contains only 11 observations for one ISIN. Yield-shock scenarios are sensitivity estimates, not statistically calibrated confidence intervals.