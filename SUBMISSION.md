# ValuEdge - Yubi Engineering Campus Challenge

## 1. Problem Definition

Illiquid fixed-income instruments often lack frequent market transactions, making reliable valuation difficult. Sparse trading data, changing yields, and limited liquidity information create uncertainty around estimated prices. ValuEdge addresses this problem through bond valuation, risk measurement, and historical trading analysis.

## 2. Approach and Use Case

ValuEdge accepts individual bond inputs and batch CSV uploads. It calculates theoretical bond prices using discounted cash flows and provides duration, convexity, and yield-shock sensitivity metrics. Historical and liquidity modules summarize available trading observations.

The platform is intended as a decision-support prototype for analysts examining bonds with limited trading activity.

## 3. Technical Architecture

The frontend uses React and Tailwind CSS. A Python FastAPI backend exposes REST endpoints for bond pricing, batch valuation, historical analysis, and liquidity analysis. The codebase separates pricing, risk, data loading, and analytics modules under src/. Automated tests are maintained under tests/.

## 4. Mathematical Methodology

For face value F, coupon payment C, periodic yield y, and n periods, the bond price is:

P = sum(C / (1+y)^t) + F / (1+y)^n

where t ranges from 1 to n.

Modified duration estimates price sensitivity to yield changes. Convexity captures the second-order effect. The platform also reprices bonds under lower and higher yield scenarios and compares actual scenario changes with duration-convexity approximations.

These yield-shock scenarios are sensitivity analyses, not statistically calibrated confidence intervals.

## 5. Engineering and Invariants

Input validation checks positive face value, supported coupon rates, yield boundaries, maturity, and payment frequency. Invalid batch rows are reported separately from successful valuations. CSV uploads are size-limited and validated for required columns.

The automated suite currently contains 16 passing tests, covering pricing, data loading, historical analysis, liquidity analysis, and valuation uncertainty.

## 6. Demonstration and Benchmarking

The sample batch contains three illustrative bonds. All three were successfully processed with zero failed rows in the local API test.

The historical dataset contains 11 observations for one ISIN over 106 days. Its total recorded trade value is ?4,949 lakh. These observations support descriptive analysis only and are insufficient for statistically reliable uncertainty calibration.

The existing automated test suite completed with 16 passed in 0.68 seconds.

## 7. Trade-offs and Scalability

The current implementation prioritizes transparent financial calculations and modular engineering over complex predictive models. Batch processing currently handles uploaded CSV files in a single API request. Larger workloads could be moved to asynchronous processing, while additional issuer, rating, maturity, and market datasets could improve calibration.

The model assumes regular coupon periods and periodic compounding. It does not currently model embedded options, irregular payment schedules, or empirically calibrated credit and liquidity premiums.

## 8. AI Assistance Audit Log

AI assistance was used for code review, test-case improvements, documentation, and deployment guidance.

One flawed suggestion was to treat yield-shock scenario bounds as confidence intervals. This was identified as mathematically inappropriate because scenario repricing does not establish a statistical probability distribution. The implementation and documentation distinguish sensitivity scenarios from statistically calibrated confidence intervals.

All final implementation decisions and test results were checked against the running application.
