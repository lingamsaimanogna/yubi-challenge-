
import { useState, useEffect } from 'react'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

function App() {
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('valuedge-theme') !== 'light'
  })

  const [form, setForm] = useState({
    face_value: 10000,
    coupon_rate: 8,
    yield_rate: 10,
    years: 5,
    payments_per_year: 1,
  })

  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [historicalData, setHistoricalData] = useState(null)
  const [historyError, setHistoryError] = useState('')
  const [liquidityData, setLiquidityData] = useState(null)

  const [csvFile, setCsvFile] = useState(null)
  const [batchData, setBatchData] = useState(null)
  const [batchError, setBatchError] = useState('')
  const [batchLoading, setBatchLoading] = useState(false)

  useEffect(() => {
    const fetchHistoricalData = async () => {
      try {
        const response = await fetch(`${API_URL}/historical-analysis`)
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.detail || 'Unable to load market history')
        }

        setHistoricalData(data.analysis)
      } catch (err) {
        setHistoryError(err.message || 'Could not load historical data')
      }
    }

    const fetchLiquidityData = async () => {
      try {
        const response = await fetch(`${API_URL}/liquidity-analysis`)
        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.detail || 'Unable to load liquidity analysis')
        }

        setLiquidityData(data.analysis)
      } catch (err) {
        console.error('Liquidity analysis error:', err)
      }
    }

    fetchHistoricalData()
    fetchLiquidityData()
  }, [])

  const colors = darkMode
    ? {
        page: 'bg-[#18251F]',
        sidebar: 'bg-[#202F27]',
        card: 'bg-[#263B32]',
        border: 'border-[#3A5144]',
        heading: 'text-[#F0F0E5]',
        text: 'text-[#B6C5B6]',
        muted: 'text-[#899B8B]',
        accent: 'text-[#B3C9A8]',
        active: 'bg-[#3B5544] text-[#D5E5CA]',
        hover: 'hover:bg-[#314539]',
        input: 'bg-[#1D2D24] text-[#F0F0E5]',
      }
    : {
        page: 'bg-[#F3F2E9]',
        sidebar: 'bg-[#E8E9DC]',
        card: 'bg-white',
        border: 'border-[#D9DDCE]',
        heading: 'text-[#293B30]',
        text: 'text-[#596B5C]',
        muted: 'text-[#829080]',
        accent: 'text-[#526B55]',
        active: 'bg-[#D6E2D1] text-[#344C39]',
        hover: 'hover:bg-[#DDE4D7]',
        input: 'bg-[#F8F9F4] text-[#293B30]',
      }

  const menuItems = [
    'Overview',
    'Valuations',
    'Risk Analysis',
    'Reports',
    'Settings',
  ]

  const updateForm = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const calculatePrice = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setResult(null)

    try {
      const response = await fetch(`${API_URL}/calculate-bond`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...form,
          face_value: Number(form.face_value),
          coupon_rate: Number(form.coupon_rate) / 100,
          yield_rate: Number(form.yield_rate) / 100,
          years: Number(form.years),
          payments_per_year: Number(form.payments_per_year),
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          typeof data.detail === 'string'
            ? data.detail
            : 'Unable to calculate bond price'
        )
      }

      setResult(data)
    } catch (err) {
      setError(err.message || 'Could not connect to the backend')
    } finally {
      setLoading(false)
    }
  }

  const uploadBatchFile = async (event) => {
    event.preventDefault()

    if (!csvFile) {
      setBatchError('Please select a CSV file first.')
      return
    }

    setBatchLoading(true)
    setBatchError('')
    setBatchData(null)

    try {
      const formData = new FormData()
      formData.append('file', csvFile)

      const response = await fetch(`${API_URL}/batch-valuation`, {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        const detail = data.detail
        throw new Error(
          typeof detail === 'string'
            ? detail
            : detail?.message || 'Unable to process CSV file'
        )
      }

      setBatchData(data)
    } catch (err) {
      setBatchError(err.message || 'Could not connect to the backend')
    } finally {
      setBatchLoading(false)
    }
  }

  const downloadBatchResults = () => {
    if (!batchData?.results?.length) return

    const headers = [
      'Company Name',
      'ISIN',
      'Face Value',
      'Estimated Price',
      'Price Difference',
      'Macaulay Duration',
      'Modified Duration',
      'Convexity',
      'Lower Yield Scenario Price',
      'Upper Yield Scenario Price',
    ]

    const rows = batchData.results.map((item) => [
      item.company_name,
      item.isin,
      item.face_value,
      item.bond_price,
      item.difference,
      item.uncertainty.macaulay_duration,
      item.uncertainty.modified_duration,
      item.uncertainty.convexity,
      item.uncertainty.price_at_lower_yield,
      item.uncertainty.price_at_upper_yield,
    ])

    const escapeCsv = (value) => {
      let text = String(value ?? '')

      if (/^[=+\-@\t\r]/.test(text)) {
        text = "'" + text
      }

      return `"${text.replace(/"/g, '""')}"`
    }

    const csvContent = [
      headers.map(escapeCsv).join(','),
      ...rows.map((row) => row.map(escapeCsv).join(',')),
    ].join('\n')

    const blob = new Blob(
      ['\uFEFF' + csvContent],
      { type: 'text/csv;charset=utf-8;' }
    )

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'valuedge_batch_valuation.csv'
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  }

  const formatCurrency = (value) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(value)

  const uncertainty = result?.uncertainty

  const priceRange = uncertainty
    ? uncertainty.price_range_high - uncertainty.price_range_low
    : 0

  const markerPosition = priceRange > 0
    ? Math.min(
        100,
        Math.max(
          0,
          ((uncertainty.estimated_price - uncertainty.price_range_low) /
            priceRange) * 100
        )
      )
    : 50

  return (
    <div className={`min-h-screen flex ${colors.page}`}>
      <aside
        className={`w-64 ${colors.sidebar} border-r ${colors.border} p-6 hidden md:block`}
      >
        <h1 className={`text-2xl font-bold ${colors.accent}`}>
          ValuEdge
        </h1>

        <p className={`text-xs ${colors.muted} mt-1`}>
          Fixed Income Analytics
        </p>

        <nav className="mt-12 space-y-2">
          {menuItems.map((item, index) => (
            <button
              key={item}
              className={`w-full text-left px-4 py-3 rounded-lg text-sm ${
                index === 1
                  ? colors.active
                  : `${colors.text} ${colors.hover}`
              }`}
            >
              {item}
            </button>
          ))}
        </nav>
      </aside>

      <main className="flex-1 min-w-0 p-6 md:p-10">
        <header className="flex flex-wrap justify-between items-center gap-4 mb-10">
          <div>
            <h2 className={`text-2xl font-semibold ${colors.heading}`}>
              Bond Valuation
            </h2>

            <p className={`text-sm mt-1 ${colors.text}`}>
              Calculate and compare fixed-income bond valuations.
            </p>
          </div>

          <button
            onClick={() => {
              const newTheme = !darkMode
              setDarkMode(newTheme)
              localStorage.setItem(
                'valuedge-theme',
                newTheme ? 'dark' : 'light'
              )
            }}
            className={`border ${colors.border} rounded-lg px-4 py-2 text-sm ${colors.text} ${colors.hover}`}
          >
            {darkMode ? '☀ Light mode' : '☾ Dark mode'}
          </button>
        </header>

        {/* CSV BATCH VALUATION */}

        <section
          className={`${colors.card} border ${colors.border} rounded-xl p-6 mb-6`}
        >
          <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
            <div>
              <h3 className={`text-lg font-semibold ${colors.heading}`}>
                Batch Bond Valuation
              </h3>

              <p className={`text-sm mt-1 ${colors.text}`}>
                Upload a CSV file to evaluate multiple company bonds at once.
              </p>
            </div>

            <span className={`text-xs px-3 py-2 rounded-lg ${colors.active}`}>
              CSV Analysis
            </span>
          </div>

          <form onSubmit={uploadBatchFile}>
            <div
              className={`border-2 border-dashed ${colors.border} rounded-xl p-8 text-center`}
            >
              <div className="text-4xl mb-3">📄</div>

              <p className={`font-semibold ${colors.heading}`}>
                Upload your bond dataset
              </p>

              <p className={`text-sm mt-2 ${colors.muted}`}>
                Select a CSV file containing company and bond details.
              </p>

              <input
                type="file"
                accept=".csv,text/csv"
                onChange={(event) => {
                  setCsvFile(event.target.files?.[0] || null)
                  setBatchData(null)
                  setBatchError('')
                }}
                className={`block w-full max-w-md mx-auto mt-5 text-sm ${colors.text} file:mr-4 file:rounded-lg file:border-0 file:px-4 file:py-2 file:bg-[#526B55] file:text-white file:cursor-pointer`}
              />

              {csvFile && (
                <p className={`text-sm mt-4 ${colors.accent}`}>
                  Selected: {csvFile.name}
                </p>
              )}

              <p className={`text-xs mt-4 ${colors.muted}`}>
                Required columns: company_name, isin, face_value,
                coupon_rate, yield_rate, years, payments_per_year.
                Rates must be entered as decimals.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 mt-5">
              <button
                type="submit"
                disabled={batchLoading || !csvFile}
                className="bg-[#526B55] hover:bg-[#425A46] disabled:opacity-50 text-white font-medium rounded-lg px-6 py-3 transition-colors"
              >
                {batchLoading ? 'Processing CSV...' : 'Evaluate Bonds'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setCsvFile(null)
                  setBatchData(null)
                  setBatchError('')
                  const input = document.getElementById('batch-file-input')
                  if (input) input.value = ''
                }}
                className={`border ${colors.border} rounded-lg px-5 py-3 text-sm ${colors.text} ${colors.hover}`}
              >
                Clear
              </button>
            </div>
          </form>

          {batchError && (
            <p className="mt-5 text-sm text-red-500">
              {batchError}
            </p>
          )}

          {batchData && (
            <div className="mt-8">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                {[
                  {
                    label: 'Total Rows',
                    value: batchData.total_rows_processed,
                  },
                  {
                    label: 'Successful Valuations',
                    value: batchData.successful_valuations,
                  },
                  {
                    label: 'Failed Rows',
                    value: batchData.failed_rows,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`border ${colors.border} rounded-lg p-5`}
                  >
                    <p className={`text-sm ${colors.text}`}>
                      {item.label}
                    </p>

                    <p className={`text-2xl font-bold mt-2 ${colors.accent}`}>
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
                <div>
                  <h4 className={`font-semibold ${colors.heading}`}>
                    Valuation Results
                  </h4>

                  <p className={`text-xs mt-1 ${colors.muted}`}>
                    Individual bond valuation and risk comparison.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={downloadBatchResults}
                  disabled={!batchData.results?.length}
                  className="bg-[#526B55] hover:bg-[#425A46] disabled:opacity-50 text-white rounded-lg px-4 py-2 text-sm"
                >
                  ↓ Download CSV
                </button>
              </div>

              {batchData.results?.length > 0 && (
                <div className={`overflow-x-auto border ${colors.border} rounded-lg`}>
                  <table className="w-full text-sm text-left">
                    <thead className={colors.sidebar}>
                      <tr>
                        {[
                          'Company',
                          'ISIN',
                          'Face Value',
                          'Estimated Price',
                          'Difference',
                          'Modified Duration',
                          'Convexity',
                        ].map((heading) => (
                          <th
                            key={heading}
                            className={`px-4 py-3 whitespace-nowrap font-semibold ${colors.heading}`}
                          >
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody>
                      {batchData.results.map((item, index) => (
                        <tr
                          key={`${item.isin}-${index}`}
                          className={`border-t ${colors.border}`}
                        >
                          <td className={`px-4 py-4 ${colors.heading}`}>
                            {item.company_name}
                          </td>

                          <td className={`px-4 py-4 ${colors.text}`}>
                            {item.isin}
                          </td>

                          <td className={`px-4 py-4 whitespace-nowrap ${colors.text}`}>
                            {formatCurrency(item.face_value)}
                          </td>

                          <td className={`px-4 py-4 whitespace-nowrap font-semibold ${colors.accent}`}>
                            {formatCurrency(item.bond_price)}
                          </td>

                          <td className={`px-4 py-4 whitespace-nowrap ${item.difference < 0 ? 'text-red-500' : 'text-green-600'}`}>
                            {formatCurrency(item.difference)}
                          </td>

                          <td className={`px-4 py-4 ${colors.text}`}>
                            {item.uncertainty.modified_duration}
                          </td>

                          <td className={`px-4 py-4 ${colors.text}`}>
                            {item.uncertainty.convexity}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {batchData.errors?.length > 0 && (
                <div className={`mt-6 border ${colors.border} rounded-lg p-5`}>
                  <h4 className="font-semibold text-red-500 mb-3">
                    Rows requiring attention
                  </h4>

                  <div className="space-y-3">
                    {batchData.errors.map((item, index) => (
                      <div
                        key={`${item.row}-${index}`}
                        className={`border-b ${colors.border} pb-3 last:border-0`}
                      >
                        <p className={`text-sm ${colors.heading}`}>
                          Row {item.row}: {item.company_name || 'Unknown company'}
                        </p>

                        <p className="text-xs text-red-500 mt-1">
                          {item.error}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <p className={`text-xs mt-5 ${colors.muted}`}>
                Prices are theoretical fixed-rate discounted cash-flow
                estimates. Yield scenarios are sensitivity estimates,
                not statistically calibrated confidence intervals.
              </p>
            </div>
          )}
        </section>

        {/* MARKET HISTORY */}

        <section className={`${colors.card} border ${colors.border} rounded-xl p-6 mb-6`}>
          <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
            <div>
              <h3 className={`text-lg font-semibold ${colors.heading}`}>
                Market History
              </h3>

              <p className={`text-sm mt-1 ${colors.text}`}>
                Historical trading analysis for the selected bond
              </p>
            </div>

            <span className={`text-xs px-3 py-2 rounded-lg ${colors.active}`}>
              NSE Trade Data · 11 Records
            </span>
          </div>

          {historyError && (
            <p className="text-sm text-red-500">{historyError}</p>
          )}

          {!historicalData && !historyError && (
            <p className={`text-sm ${colors.muted}`}>
              Loading historical market data...
            </p>
          )}

          {historicalData && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[
                  {
                    label: 'Average Trade Price',
                    value: `₹${historicalData.average_price}`,
                  },
                  {
                    label: 'Average YTM',
                    value: `${historicalData.average_yield}%`,
                  },
                  {
                    label: 'Historical Price Range',
                    value: `₹${historicalData.minimum_price} – ₹${historicalData.maximum_price}`,
                  },
                  {
                    label: 'Historical YTM Range',
                    value: `${historicalData.minimum_yield}% – ${historicalData.maximum_yield}%`,
                  },
                  {
                    label: 'Total Trade Value',
                    value: `₹${historicalData.total_trade_value_lakhs.toLocaleString('en-IN')} lakh`,
                  },
                  {
                    label: 'Number of Observations',
                    value: historicalData.total_records,
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`rounded-lg border ${colors.border} p-5`}
                  >
                    <p className={`text-sm ${colors.text}`}>
                      {item.label}
                    </p>

                    <p className={`text-xl font-bold mt-3 ${colors.accent}`}>
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className={`border-t ${colors.border} mt-6 pt-5 grid grid-cols-1 sm:grid-cols-2 gap-5`}>
                <div>
                  <p className={`text-sm ${colors.text}`}>
                    Historical Price Change
                  </p>

                  <p className={`text-xl font-semibold mt-2 ${colors.accent}`}>
                    {historicalData.price_change_percentage > 0 ? '+' : ''}
                    {historicalData.price_change_percentage}%
                  </p>
                </div>

                <div>
                  <p className={`text-sm ${colors.text}`}>
                    Historical YTM Change
                  </p>

                  <p className={`text-xl font-semibold mt-2 ${colors.accent}`}>
                    {historicalData.yield_change_percentage_points > 0 ? '+' : ''}
                    {historicalData.yield_change_percentage_points} percentage points
                  </p>
                </div>
              </div>

              <p className={`text-xs mt-5 ${colors.muted}`}>
                Observation period: {historicalData.oldest_date} to {historicalData.latest_date}.
                Based on 11 recorded trades for one ISIN. Historical observations
                are not a statistically calibrated confidence interval.
              </p>
            </>
          )}
        </section>

        {/* LIQUIDITY ANALYSIS */}

        {liquidityData && (
          <section className={`${colors.card} border ${colors.border} rounded-xl p-6 mb-6`}>
            <h3 className={`text-lg font-semibold ${colors.heading}`}>
              Liquidity Analysis
            </h3>

            <p className={`text-sm mt-1 mb-6 ${colors.text}`}>
              Trading activity and available liquidity indicators
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                {
                  label: 'Trade Observations',
                  value: liquidityData.observation_count,
                },
                {
                  label: 'Observation Period',
                  value: `${liquidityData.observation_period_days} days`,
                },
                {
                  label: 'Average Observation Gap',
                  value: `${liquidityData.average_gap_days} days`,
                },
                {
                  label: 'Median Observation Gap',
                  value: `${liquidityData.median_gap_days} days`,
                },
                {
                  label: 'Total Trade Value',
                  value: `₹${liquidityData.total_trade_value_lakhs.toLocaleString('en-IN')} lakh`,
                },
                {
                  label: 'Average Trade Value',
                  value: `₹${liquidityData.average_trade_value_per_observation_lakhs} lakh`,
                },
                {
                  label: 'Median Trade Value',
                  value: `₹${liquidityData.median_trade_value_lakhs} lakh`,
                },
                {
                  label: 'Minimum Trade Value',
                  value: `₹${liquidityData.minimum_trade_value_lakhs} lakh`,
                },
                {
                  label: 'Maximum Trade Value',
                  value: `₹${liquidityData.maximum_trade_value_lakhs} lakh`,
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`rounded-lg border ${colors.border} p-5`}
                >
                  <p className={`text-sm ${colors.text}`}>
                    {item.label}
                  </p>

                  <p className={`text-xl font-bold mt-3 ${colors.accent}`}>
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            <p className={`text-xs mt-5 ${colors.muted}`}>
              These are preliminary liquidity indicators based on available
              trade records. Observation gaps do not necessarily indicate
              days without trading.
            </p>
          </section>
        )}

        {/* SINGLE BOND CALCULATOR */}

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <section
            className={`xl:col-span-2 ${colors.card} border ${colors.border} rounded-xl p-6`}
          >
            <h3 className={`text-lg font-semibold ${colors.heading}`}>
              Instrument Details
            </h3>

            <p className={`text-sm mt-1 mb-7 ${colors.text}`}>
              Enter the bond details to estimate its price.
            </p>

            <form
              onSubmit={calculatePrice}
              className="grid grid-cols-1 sm:grid-cols-2 gap-5"
            >
              {[
                {
                  label: 'Face Value (₹)',
                  name: 'face_value',
                  min: '0.01',
                  step: 'any',
                },
                {
                  label: 'Coupon Rate (%)',
                  name: 'coupon_rate',
                  min: '0',
                  max: '100',
                  step: 'any',
                },
                {
                  label: 'Yield Rate (%)',
                  name: 'yield_rate',
                  min: '0',
                  max: '1000',
                  step: 'any',
                },
                {
                  label: 'Years to Maturity',
                  name: 'years',
                  min: '1',
                  max: '100',
                  step: '1',
                },
              ].map((field) => (
                <label
                  key={field.name}
                  className="flex flex-col gap-2"
                >
                  <span className={`text-sm ${colors.text}`}>
                    {field.label}
                  </span>

                  <input
                    type="number"
                    name={field.name}
                    value={form[field.name]}
                    onChange={updateForm}
                    min={field.min}
                    max={field.max}
                    step={field.step}
                    required
                    className={`border ${colors.border} ${colors.input} rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-[#819B7D]`}
                  />
                </label>
              ))}

              <label className="flex flex-col gap-2 sm:col-span-2">
                <span className={`text-sm ${colors.text}`}>
                  Coupon Payment Frequency
                </span>

                <select
                  name="payments_per_year"
                  value={form.payments_per_year}
                  onChange={updateForm}
                  className={`border ${colors.border} ${colors.input} rounded-lg px-4 py-3 outline-none`}
                >
                  <option value="1">Annual</option>
                  <option value="2">Semi-annual</option>
                  <option value="4">Quarterly</option>
                  <option value="12">Monthly</option>
                </select>
              </label>

              <button
                type="submit"
                disabled={loading}
                className="sm:col-span-2 bg-[#526B55] hover:bg-[#425A46] disabled:opacity-60 text-white font-medium rounded-lg py-3 transition-colors"
              >
                {loading ? 'Calculating...' : 'Calculate Bond Price'}
              </button>
            </form>

            {error && (
              <p className="mt-5 text-sm text-red-500">
                {error}
              </p>
            )}
          </section>

          <div className="space-y-6">
            <section
              className={`${colors.card} border ${colors.border} rounded-xl p-6`}
            >
              <h3 className={`text-lg font-semibold ${colors.heading}`}>
                Valuation Result
              </h3>

              <p className={`text-sm mt-1 ${colors.text}`}>
                Calculated bond price
              </p>

              {result ? (
                <div className="mt-8">
                  <p className={`text-3xl font-bold ${colors.accent}`}>
                    {formatCurrency(result.bond_price)}
                  </p>

                  <div
                    className={`border-t ${colors.border} mt-6 pt-5 space-y-4`}
                  >
                    <div className="flex justify-between gap-2 text-sm">
                      <span className={colors.text}>Face value</span>
                      <span className={colors.heading}>
                        {formatCurrency(result.face_value)}
                      </span>
                    </div>

                    <div className="flex justify-between gap-2 text-sm">
                      <span className={colors.text}>Price difference</span>
                      <span className={colors.heading}>
                        {formatCurrency(result.difference)}
                      </span>
                    </div>

                    <p className={`text-xs ${colors.muted}`}>
                      Model: Fixed-rate discounted cash flow
                    </p>
                  </div>
                </div>
              ) : (
                <div
                  className={`mt-8 rounded-lg border border-dashed ${colors.border} p-6 text-center`}
                >
                  <p className={`text-sm ${colors.muted}`}>
                    Your valuation result will appear here after calculation.
                  </p>
                </div>
              )}
            </section>

            {uncertainty && (
              <section
                className={`${colors.card} border ${colors.border} rounded-xl p-6`}
              >
                <h3 className={`text-lg font-semibold ${colors.heading}`}>
                  Yield Sensitivity Analysis
                </h3>

                <p className={`text-xs mt-1 ${colors.muted}`}>
                  Price scenarios under changing yield assumptions
                </p>

                <div className="mt-6 space-y-4">
                  <div>
                    <p className={`text-xs ${colors.text}`}>
                      Lower price scenario
                    </p>

                    <p className={`text-lg font-semibold ${colors.heading}`}>
                      {formatCurrency(uncertainty.price_range_low)}
                    </p>
                  </div>

                  <div>
                    <p className={`text-xs ${colors.text}`}>
                      Estimated price
                    </p>

                    <p className={`text-lg font-semibold ${colors.accent}`}>
                      {formatCurrency(uncertainty.estimated_price)}
                    </p>
                  </div>

                  <div>
                    <p className={`text-xs ${colors.text}`}>
                      Upper price scenario
                    </p>

                    <p className={`text-lg font-semibold ${colors.heading}`}>
                      {formatCurrency(uncertainty.price_range_high)}
                    </p>
                  </div>
                </div>

                <div className="mt-7">
                  <div className="relative h-3 rounded-full bg-[#D9DDCE]">
                    <div className="absolute inset-0 rounded-full bg-[#819B7D] opacity-70" />

                    <div
                      className="absolute top-1/2 h-4 w-4 box-border rounded-full border-2 border-white bg-[#344C39] shadow"
                      style={{
                        left: `${markerPosition}%`,
                        transform: 'translate(-50%, -50%)',
                      }}
                    />
                  </div>

                  <div
                    className={`flex justify-between gap-2 text-xs mt-3 ${colors.muted}`}
                  >
                    <span>Lower</span>
                    <span>Estimated</span>
                    <span>Upper</span>
                  </div>
                </div>

                <div className={`border-t ${colors.border} mt-6 pt-4`}>
                  <div className="flex justify-between text-sm gap-2">
                    <span className={colors.text}>Yield shock</span>

                    <span className={colors.heading}>
                      ±{uncertainty.yield_shock_percentage_points} percentage point
                    </span>
                  </div>

                  <p className={`text-xs mt-4 leading-relaxed ${colors.muted}`}>
                    This range represents sensitivity to the selected yield shock.
                    It is a scenario analysis, not a statistically calibrated
                    confidence interval.
                  </p>
                </div>
              </section>
            )}
          </div>
        </div>

        {/* RISK METRICS */}

        {uncertainty && (
          <section className="mt-6">
            <h3 className={`text-lg font-semibold mb-4 ${colors.heading}`}>
              Bond Risk Metrics
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {[
                {
                  label: 'Macaulay Duration',
                  value: uncertainty.macaulay_duration,
                  description: 'Weighted average time (years)',
                },
                {
                  label: 'Modified Duration',
                  value: uncertainty.modified_duration,
                  description: 'Interest rate sensitivity',
                },
                {
                  label: 'Convexity',
                  value: uncertainty.convexity,
                  description: 'Price-yield curvature',
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`${colors.card} border ${colors.border} rounded-xl p-6`}
                >
                  <p className={`text-sm ${colors.text}`}>
                    {item.label}
                  </p>

                  <p className={`text-2xl font-bold mt-3 ${colors.accent}`}>
                    {item.value}
                  </p>

                  <p className={`text-xs mt-2 ${colors.muted}`}>
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* PRICE IMPACT */}

        {uncertainty?.price_impact && (
          <section className="mt-6">
            <h3 className={`text-lg font-semibold mb-4 ${colors.heading}`}>
              Price Impact Analysis
            </h3>

            <p className={`text-sm mb-4 ${colors.text}`}>
              Estimated price movement for a 1 percentage point change in yield.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div
                className={`${colors.card} border ${colors.border} rounded-xl p-6`}
              >
                <p className={`text-sm ${colors.text}`}>
                  Yield Increases by 1 Percentage Point
                </p>

                <p className="text-2xl font-bold mt-3 text-red-500">
                  {uncertainty.price_impact.yield_increase_percent}%
                </p>

                <p className={`text-sm mt-2 ${colors.muted}`}>
                  Estimated price change
                </p>

                <p className={`text-lg font-semibold mt-1 ${colors.heading}`}>
                  {formatCurrency(uncertainty.price_impact.yield_increase_amount)}
                </p>
              </div>

              <div
                className={`${colors.card} border ${colors.border} rounded-xl p-6`}
              >
                <p className={`text-sm ${colors.text}`}>
                  Yield Decreases by 1 Percentage Point
                </p>

                <p className="text-2xl font-bold mt-3 text-green-600">
                  +{uncertainty.price_impact.yield_decrease_percent}%
                </p>

                <p className={`text-sm mt-2 ${colors.muted}`}>
                  Estimated price change
                </p>

                <p className={`text-lg font-semibold mt-1 ${colors.heading}`}>
                  {formatCurrency(uncertainty.price_impact.yield_decrease_amount)}
                </p>
              </div>
            </div>

            <p className={`text-xs mt-3 ${colors.muted}`}>
              Estimates use the duration-convexity approximation. Actual price
              movements may differ.
            </p>
          </section>
        )}

        <p className={`text-xs mt-8 ${colors.muted}`}>
          ValuEdge · Fixed Income Valuation Platform
        </p>
      </main>
    </div>
  )
}

export default App
