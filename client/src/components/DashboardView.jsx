import { useState } from 'react'
import axios from 'axios'
import Plot from 'react-plotly.js'
import { motion, AnimatePresence } from 'framer-motion'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000'

export default function DashboardView({ plots, onClear }) {
  const [downloading, setDownloading] = useState(false)

  const downloadHtml = async () => {
    if (plots.length === 0) return

    setDownloading(true)
    try {
      const res = await axios.post(
        `${API_BASE}/dashboard`,
        {
          items: plots.map((p) => ({
            title: p.title,
            config: p.config || {},
          })),
        },
        {
          headers: { 'Content-Type': 'application/json' },
        }
      )

      const blob = new Blob([res.data.html], { type: 'text/html' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `vizflow_dashboard_${new Date().toISOString().split('T')[0]}.html`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (err) {
      console.error('Failed to download dashboard:', err)
      alert('Failed to download dashboard. Please try again.')
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-card p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Dashboard</h2>
          <p className="text-sm text-slate-500 mt-1">
            View and export your visualizations
          </p>
        </div>
        <div className="flex gap-3">
          {plots.length > 0 && (
            <button
              onClick={onClear}
              className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 text-sm font-medium hover:bg-slate-200 transition-colors"
            >
              Clear All
            </button>
          )}
          <button
            onClick={downloadHtml}
            disabled={plots.length === 0 || downloading}
            className="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
          >
            {downloading ? (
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
                <span>Preparing...</span>
              </>
            ) : (
              <>
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <span>Download HTML</span>
              </>
            )}
          </button>
        </div>
      </div>

      {plots.length === 0 ? (
        <div className="bg-slate-50 rounded-xl border-2 border-dashed border-slate-300 p-12 text-center">
          <svg
            className="w-16 h-16 text-slate-400 mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
          <p className="text-sm text-slate-500">
            No charts yet. Generate charts above and add them to your dashboard.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <AnimatePresence>
            {plots.map((plot, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-lg transition-shadow"
              >
                <h3 className="text-sm font-semibold text-slate-900 mb-3 truncate">
                  {plot.title}
                </h3>
                <div className="aspect-video">
                  {plot.payload.type === 'plotly' ? (
                    <Plot
                      data={plot.payload.data.data}
                      layout={{
                        ...plot.payload.data.layout,
                        autosize: true,
                        height: 240,
                        margin: { l: 40, r: 20, t: 30, b: 40 },
                        showlegend: false,
                      }}
                      config={{
                        responsive: true,
                        displayModeBar: false,
                      }}
                      style={{ width: '100%', height: '100%' }}
                      useResizeHandler={true}
                    />
                  ) : (
                    <img
                      alt={`chart-${index}`}
                      className="rounded-lg w-full h-full object-contain"
                      src={`data:image/png;base64,${plot.payload.base64string}`}
                    />
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {plots.length > 0 && (
        <div className="mt-6 p-4 bg-slate-50 rounded-lg border border-slate-200">
          <p className="text-xs text-slate-600 text-center">
            Dashboard contains {plots.length} chart{plots.length !== 1 ? 's' : ''}. 
            Click "Download HTML" to export and share your dashboard.
          </p>
        </div>
      )}
    </div>
  )
}

