# Quick Setup Guide

## 🚀 Fast Setup (2 minutes)

### Step 1: Install Backend Dependencies

```bash
cd app
pip install -r requirements.txt
```

Or use a virtual environment (recommended):
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
cd app
pip install -r requirements.txt
```

### Step 2: Install Frontend Dependencies

```bash
cd client
npm install
```

### Step 3: Run Both Servers

**Terminal 1 - Backend:**
```bash
cd app
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```

### Step 4: Open Browser

Visit: `http://localhost:5173`

## 🧪 Test with Sample Data

Use the included `sample_data.csv` file to test:
1. Upload `sample_data.csv` 
2. Create a bar chart: X="Month", Y="Revenue"
3. Create a scatter plot: X="Revenue", Y="Profit", Hue="Region"
4. Add both to dashboard
5. Export HTML

## 🐛 Troubleshooting

**Backend won't start:**
- Make sure port 8000 is not in use
- Check Python version: `python --version` (need 3.8+)
- Try: `pip install --upgrade pip`

**Frontend won't start:**
- Make sure port 5173 is not in use
- Delete `node_modules` and run `npm install` again
- Check Node version: `node --version` (need 16+)

**Charts not rendering:**
- Check browser console for errors
- Verify backend is running on port 8000
- Check CORS settings in `app/main.py`

**File upload fails:**
- Ensure file is CSV or Excel format
- Check file size (large files may timeout)
- Verify `uploads/` directory exists and is writable

