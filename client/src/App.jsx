import { useState } from 'react'
import { motion } from 'framer-motion'
import UploadSection from './components/UploadSection.jsx'
import ChartBuilder from './components/ChartBuilder.jsx'
import DashboardView from './components/DashboardView.jsx'

export default function App() {
  const [dataset, setDataset] = useState(null)
  const [plots, setPlots] = useState([])

  const addPlot = (plot) => {
    setPlots((p) => [...p, plot])
  }

  const clearDashboard = () => {
    setPlots([])
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="sticky top-0 z-10 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-slate-900 to-slate-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">V</span>
              </div>
              <div>
                <h1 className="text-xl font-semibold tracking-tight text-slate-900">
                  VizFlow
                </h1>
                <p className="text-xs text-slate-500">No-Code Data Visualization</p>
              </div>
            </div>
            <div className="text-sm text-slate-500">
              Hackathon-ready ✨
            </div>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <UploadSection onLoaded={setDataset} />
        </motion.div>

        {dataset && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <ChartBuilder dataset={dataset} onAddPlot={addPlot} />
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.2 }}
        >
          <DashboardView plots={plots} onClear={clearDashboard} />
        </motion.div>
      </main>
    </div>
  )
}

