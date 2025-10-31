import Plot from 'react-plotly.js'
import { motion } from 'framer-motion'

export default function PlotPreview({ result }) {
  if (!result || result._added) {
    return (
      <div className="bg-slate-50 rounded-xl border-2 border-dashed border-slate-300 p-12 text-center">
        <p className="text-sm text-slate-500">
          {result?._added
            ? 'Chart added to dashboard! Generate another one?'
            : 'No chart yet. Configure options above and click "Generate Chart".'}
        </p>
      </div>
    )
  }

  if (result.type === 'plotly') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="bg-white rounded-xl border border-slate-200 p-4 overflow-hidden"
      >
        <Plot
          data={result.data.data}
          layout={{
            ...result.data.layout,
            autosize: true,
            height: 450,
            margin: { l: 60, r: 30, t: 50, b: 60 },
          }}
          config={{
            responsive: true,
            displaylogo: false,
            modeBarButtonsToRemove: ['lasso2d', 'select2d'],
          }}
          style={{ width: '100%', height: '100%' }}
          useResizeHandler={true}
        />
      </motion.div>
    )
  }

  if (result.type === 'image') {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="bg-white rounded-xl border border-slate-200 p-4"
      >
        <img
          alt="Generated chart"
          className="rounded-lg w-full h-auto shadow-sm"
          src={`data:image/png;base64,${result.base64string}`}
        />
      </motion.div>
    )
  }

  return null
}

