# ValuEdge – Yubi Engineering Campus Challenge

## Submission Header

- **Problem Number & Title:** Problem 2 – Illiquid Asset Valuation & Uncertainty Calibration
- **Candidate Name:** Sai Manogna
- **Institution & Roll Identifier:** VIT-AP University – 23BCE7132
- **GitHub Repository:** https://github.com/lingamsaimanogna/yubi-challenge-
- **Target Commit Hash:** [Insert final commit SHA before submission]

## 1. Problem Definition

Illiquid fixed-income instruments often lack frequent market transactions, making reliable valuation difficult. Sparse trading data, changing yields, and limited liquidity information create uncertainty around estimated prices. ValuEdge addresses this problem through bond valuation, risk measurement, yield sensitivity, and historical trading analysis.

## 2. Solution Approach and Use Case

The user can enter individual bond parameters or upload a CSV containing multiple bonds. The backend validates the inputs, calculates theoretical prices using discounted cash flows, and generates duration, convexity, and yield-shock sensitivity metrics. Historical and liquidity modules summarize available trading observations.

The platform serves as a decision-support prototype for analysts examining bonds with limited trading activity. Transparent financial calculations were preferred over an unverified predictive model.

## 3. User Interface Design

The React dashboard provides individual bond valuation, yield sensitivity results, duration and convexity metrics, historical analysis, liquidity summaries, and batch CSV valuation. Results are presented in a structured dashboard to make valuation outputs easier to inspect.

## 4. System Architecture and Technical Approach

The frontend uses React and Tailwind CSS. A Python FastAPI backend exposes REST endpoints for bond pricing, batch valuation, historical analysis, and liquidity analysis. Pricing, risk calculations, data loading, and analytics are separated into modules under `src/`, with automated tests under `tests/`.

For face value F, coupon payment C, periodic yield y, and n periods, bond price is:

P = Σ[C/(1+y)^t] + F/(1+y)^n

Modified duration estimates price sensitivity to yield changes, while convexity captures the second-order effect. The implementation also reprices bonds under higher and lower yield scenarios and compares actual changes with duration-convexity approximations.

These scenarios are sensitivity estimates, not statistically calibrated confidence intervals.

## 5. Invariants, Concurrency and Edge Conditions

Input validation checks positive face value, supported coupon rates, yield boundaries, maturity, and payment frequency. Batch processing reports invalid rows separately from successful valuations. CSV uploads are size-limited and checked for required columns.

The automated suite contains 16 passing tests covering pricing, data loading, historical analysis, liquidity analysis, and valuation uncertainty. Dedicated concurrency and load testing has not yet been performed.

## 6. Empirical Benchmarks and Performance Metrics

The local environment used Windows, Python 3.14.7, and Node.js 24.15.0.

- Backend tests: 16 passed in 0.18 seconds.
- Frontend production build: completed successfully in approximately 510 ms.
- Sample batch valuation: 3 successful valuations and 0 failed rows.

The historical dataset contains 11 observations for one ISIN over 106 days, with a total recorded trade value of ₹4,949 lakh. These observations support descriptive analysis only and are insufficient for statistically reliable uncertainty calibration.

These are local prototype measurements, not production throughput or latency benchmarks.

## 7. Trade-Off Analysis and Scalability Limits

The implementation prioritizes transparent calculations and modular engineering over complex predictive models. At 10× input volume, synchronous CSV processing and in-memory result generation could increase request time and memory usage. Asynchronous job processing, streaming CSV parsing, and persistent storage would help address these bottlenecks.

The model assumes regular coupon periods and periodic compounding. Embedded options, irregular payment schedules, and empirically calibrated credit and liquidity premiums are not currently modelled.

## 8. AI Assistance Audit Log

OpenAI ChatGPT was used for coding assistance, test improvements, documentation, and deployment guidance.

One flawed suggestion was to interpret yield-shock scenario bounds as confidence intervals. This was identified as inappropriate because scenario repricing does not establish a statistical probability distribution. The implementation and documentation were corrected to describe these values as sensitivity scenarios rather than statistically calibrated confidence intervals.

Final implementation decisions and reported test results were checked against the running application.