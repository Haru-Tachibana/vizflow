import { useState, useRef } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:8000'

export default function UploadSection({ onLoaded }) {
  const [file, setFile] = useState(null)
  const [columns, setColumns] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef(null)

  const handleFile = async (selectedFile) => {
    if (!selectedFile) return
    
    const ext = selectedFile.name.toLowerCase().split('.').pop()
    if (!['csv', 'xlsx', 'xls'].includes(ext)) {
      setError('Please upload a CSV or Excel file')
      return
    }

    setFile(selectedFile)
    setError(null)
    setLoading(true)

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      
      const res = await axios.post(`${API_BASE}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      setColumns(res.data.columns)
      onLoaded({
        dataset_id: res.data.dataset_id,
        columns: res.data.columns,
        filename: selectedFile.name,
      })
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to upload file')
      setFile(null)
    } finally {
      setLoading(false)
    }
  }

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  return (
    <div className="bg-white rounded-2xl shadow-card p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">Upload Dataset</h2>
          <p className="text-sm text-slate-500 mt-1">Upload CSV or Excel files to get started</p>
        </div>
      </div>

      <div
        className={`border-2 border-dashed rounded-xl p-8 text-center transition-all ${
          dragActive
            ? 'border-slate-400 bg-slate-50'
            : 'border-slate-300 bg-white hover:border-slate-400'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.xlsx,.xls"
          onChange={(e) => handleFile(e.target.files?.[0] || null)}
          className="hidden"
        />
        
        <div className="space-y-4">
          <div className="flex justify-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-slate-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
            </div>
          </div>
          
          <div>
            <p className="text-sm font-medium text-slate-700">
              {file ? file.name : 'Drag and drop your file here'}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              or{' '}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="text-slate-900 hover:text-slate-700 underline"
              >
                browse files
              </button>
            </p>
          </div>
        </div>
      </div>

      {loading && (
        <div className="mt-4 text-center">
          <div className="inline-flex items-center space-x-2 text-sm text-slate-600">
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
            <span>Processing file...</span>
          </div>
        </div>
      )}

      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg"
        >
          <p className="text-sm text-red-700">{error}</p>
        </motion.div>
      )}

      {columns.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6"
        >
          <h3 className="text-sm font-semibold text-slate-700 mb-3">
            Detected Columns ({columns.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {columns.map((c) => (
              <span
                key={c.name}
                className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs font-medium border border-slate-200"
              >
                <span className="text-slate-900">{c.name}</span>
                <span className="text-slate-500 ml-2">({c.dtype})</span>
              </span>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}

