# VizFlow — No-Code Data Visualization Platform

> **From CSV to insight in minutes.** A beautiful, hackathon-ready platform that makes Seaborn and Plotly accessible to everyone without writing a single line of code.

## 🎯 Features

- 📤 **Upload Datasets**: Drag-and-drop CSV or Excel files
- 🔍 **Auto-Detection**: Automatically detects columns and data types
- 📊 **Multiple Chart Types**: Scatter, Bar, Line, Box plots, and Heatmaps
- 🎨 **Two Libraries**: Interactive Plotly charts or static Seaborn visualizations
- 🧩 **Dashboard Builder**: Combine multiple charts into one view
- 💾 **Export**: Download dashboards as HTML files
- ✨ **Modern UI**: Beautiful Tailwind CSS design with smooth animations

## 🏗️ Tech Stack

- **Backend**: Python + FastAPI + Pandas + Plotly + Seaborn + Matplotlib
- **Frontend**: React + Vite + TailwindCSS + Framer Motion + Plotly.js
- **Communication**: REST API with JSON and multipart/form-data

## 📁 Project Structure

```
vizflow-project/
├── app/
│   ├── main.py              # FastAPI backend
│   └── requirements.txt     # Python dependencies
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── UploadSection.jsx
│   │   │   ├── ChartBuilder.jsx
│   │   │   ├── DashboardView.jsx
│   │   │   └── PlotPreview.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
├── uploads/                 # Temporary file storage
├── static/                  # Static files
└── README.md
```

## 🚀 Quick Start

### Prerequisites

- Python 3.8+ with pip
- Node.js 16+ with npm

### Installation & Setup

1. **Clone/Navigate to the project**:
   ```bash
   cd vizflow-project
   ```

2. **Setup Backend**:
   ```bash
   # Create virtual environment (recommended)
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate

   # Install dependencies
   cd app
   pip install -r requirements.txt
   ```

3. **Setup Frontend**:
   ```bash
   # From project root
   cd client
   npm install
   ```

### Running the Application

**Terminal 1 - Backend**:
```bash
cd app
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Backend will be available at: `http://localhost:8000`

**Terminal 2 - Frontend**:
```bash
cd client
npm run dev
```

Frontend will be available at: `http://localhost:5173`

## 📖 Usage

1. **Upload a Dataset**:
   - Click "browse files" or drag-and-drop a CSV/Excel file
   - Wait for column detection to complete

2. **Build Charts**:
   - Select chart type (Scatter, Bar, Line, Box, Heatmap)
   - Choose library (Plotly for interactive, Seaborn for static)
   - Select X-axis, Y-axis, and optional color/hue columns
   - Click "Generate Chart"
   - Click "Add to Dashboard" to save

3. **View Dashboard**:
   - All added charts appear in the Dashboard section
   - Click "Download HTML" to export your dashboard
   - Click "Clear All" to start over

## 🔌 API Endpoints

- `POST /upload` - Upload CSV/Excel file, returns dataset ID and columns
- `POST /plot` - Generate chart based on parameters
- `POST /dashboard` - Generate HTML representation of dashboard
- `GET /health` - Health check endpoint
- `GET /` - API status

## 🎨 Example User Flow

```
1. Upload sales_data.csv
   ↓
2. Select: Bar Chart, Plotly, X="Month", Y="Revenue"
   ↓
3. Click "Generate Chart" → Interactive bar chart appears
   ↓
4. Click "Add to Dashboard"
   ↓
5. Repeat steps 2-4 for more charts
   ↓
6. View Dashboard → All charts displayed in grid
   ↓
7. Click "Download HTML" → Export complete dashboard
```

## 🛠️ Development

### Backend Development

The FastAPI backend uses:
- Hot reload enabled (`--reload` flag)
- CORS enabled for local development
- In-memory dataset storage (resets on server restart)

### Frontend Development

The React frontend uses:
- Vite for fast HMR (Hot Module Replacement)
- Tailwind CSS for styling
- Framer Motion for animations

## 📦 Building for Production

**Frontend**:
```bash
cd client
npm run build
```

The built files will be in `client/dist/`. You can serve them with any static file server or configure FastAPI to serve them.

**Backend**:
```bash
cd app
uvicorn main:app --host 0.0.0.0 --port 8000
```

## 🔮 Future Enhancements

- [ ] AI-powered chart suggestions based on data types
- [ ] Dark mode theme switcher
- [ ] Export to PDF
- [ ] User authentication and saved dashboards
- [ ] Real-time collaboration
- [ ] More chart types (pie, area, violin, etc.)

## 📝 License

This project is built for hackathon purposes. Feel free to use and modify as needed.

## 💡 Tips for Hackathon Demo

1. **Prepare sample data**: Have 2-3 CSV files ready (sales, weather, population data)
2. **Practice the flow**: Upload → Generate 3 charts → Add to dashboard → Export
3. **Show both libraries**: Demonstrate both Plotly (interactive) and Seaborn (static)
4. **Highlight speed**: "From CSV to dashboard in under 1 minute"

---

**Built with ❤️ for hackathons** | *VizFlow - Making data visualization accessible to everyone*

