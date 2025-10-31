import { useMemo, useState } from 'react'
import axios from 'axios'
import PlotPreview from './PlotPreview.jsx'
import { motion } from 'framer-motion'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000'

const CHART_TYPES = [
  { value: 'scatter', label: 'Scatter Plot' },
  { value: 'bar', label: 'Bar Chart' },
  { value: 'line', label: 'Line Chart' },
  { value: 'box', label: 'Box Plot' },
  { value: 'heatmap', label: 'Heatmap' },
]

const LIBRARIES = [
  { value: 'plotly', label: 'Plotly (Interactive)' },
  { value: 'seaborn', label: 'Seaborn (Static)' },
]

export default function ChartBuilder({ dataset, onAddPlot }) {
  const numericColumns = useMemo(
    () =>
      dataset.columns
        .filter(
          (c) =>
            String(c.dtype).includes('float') ||
            String(c.dtype).includes('int') ||
            String(c.dtype).includes('number')
        )
        .map((c) => c.name),
    [dataset]
  )

  const allColumns = useMemo(
    () => dataset.columns.map((c) => c.name),
    [dataset]
  )

  const [chartType, setChartType] = useState('scatter')
  const [library, setLibrary] = useState('plotly')
  const [x, setX] = useState('')
  const [y, setY] = useState('')
  const [hue, setHue] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const columnsForX = chartType === 'heatmap' ? [] : allColumns
  const columnsForY = chartType === 'heatmap' ? [] : numericColumns

  const canGenerate = useMemo(() => {
    if (chartType === 'heatmap') return true
    if (chartType === 'box') return !!y
    return !!x && !!y
  }, [chartType, x, y])

  const generate = async () => {
    if (!canGenerate) return

    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const res = await axios.post(
        `${API_BASE}/plot`,
        {
          dataset_id: dataset.dataset_id,
          x: x || null,
          y: y || null,
          hue: hue || null,
          chart_type: chartType,
          library,
        },
        {
          headers: { 'Content-Type': 'application/json' },
        }
      )
      setResult(res.data)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to generate chart')
    } finally {
      setLoading(false)
    }
  }

  const addToDashboard = () => {
    if (!result) return
    const title = `${chartType.toUpperCase()} - ${x || 'N/A'}${y ? ` vs ${y}` : ''} (${library})`
    onAddPlot({
      title,
      payload: result,
      config: { chartType, library, x, y, hue },
    })
    // Show success feedback
    setResult({ ...result, _added: true })
    setTimeout(() => setResult({ ...result, _added: false }), 2000)
  }

  return (
    <div className="bg-white rounded-2xl shadow-card p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Chart Builder</h2>
          <p className="text-sm text-slate-500 mt-1">
            Configure and generate beautiful visualizations
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {/* Chart Type and Library Selection */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">
              Chart Type
            </label>
            <select
              value={chartType}
              onChange={(e) => {
                setChartType(e.target.value)
                setResult(null)
              }}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-slate-900 focus:border-transparent"
            >
              {CHART_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">
              Library
            </label>
            <select
              value={library}
              onChange={(e) => {
                setLibrary(e.target.value)
                setResult(null)
              }}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-slate-900 focus:border-transparent"
            >
              {LIBRARIES.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Column Selection */}
        {chartType !== 'heatmap' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-2">
                X-axis {chartType === 'box' && '(optional)'}
              </label>
              <select
                value={x}
                onChange={(e) => {
                  setX(e.target.value)
                  setResult(null)
                }}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-slate-900 focus:border-transparent"
              >
                <option value="">Select column...</option>
                {columnsForX.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-2">
                Y-axis *
              </label>
              <select
                value={y}
                onChange={(e) => {
                  setY(e.target.value)
                  setResult(null)
                }}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-slate-900 focus:border-transparent"
              >
                <option value="">Select column...</option>
                {columnsForY.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-2">
                Color/Hue (optional)
              </label>
              <select
                value={hue}
                onChange={(e) => {
                  setHue(e.target.value)
                  setResult(null)
                }}
                className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-slate-900 focus:border-transparent"
              >
                <option value="">None</option>
                {allColumns.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {chartType === 'heatmap' && (
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
            <p className="text-sm text-slate-600">
              Heatmap will automatically generate a correlation matrix for all numeric columns.
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-3 pt-2">
          <button
            onClick={generate}
            disabled={!canGenerate || loading}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
          >
            {loading ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                <span>Generating...</span>
              </>
            ) : (
              <span>Generate Chart</span>
            )}
          </button>
          <button
            onClick={addToDashboard}
            disabled={!result || result._added}
            className="px-4 py-2 rounded-lg bg-slate-100 text-slate-900 text-sm font-medium hover:bg-slate-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {result?._added ? '✓ Added!' : 'Add to Dashboard'}
          </button>
        </div>

        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3 bg-red-50 border border-red-200 rounded-lg"
          >
            <p className="text-sm text-red-700">{error}</p>
          </motion.div>
        )}
      </div>

      {/* Chart Preview */}
      <div className="mt-6">
        <PlotPreview result={result} />
      </div>
    </div>
  )
}

