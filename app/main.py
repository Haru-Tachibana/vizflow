from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from typing import List, Optional, Literal
import os
import uuid
import base64
import io
import pandas as pd
import plotly.express as px
import seaborn as sns
import matplotlib
matplotlib.use('Agg')  # Non-interactive backend
import matplotlib.pyplot as plt

# Setup directories
UPLOAD_DIR = os.path.abspath("./uploads")
STATIC_DIR = os.path.abspath("./static")
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(STATIC_DIR, exist_ok=True)

app = FastAPI(title="VizFlow — No-Code Data Visualization")

# CORS for local dev with Vite
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173", "*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve static files
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

# In-memory dataset registry
DATASETS: dict[str, str] = {}  # dataset_id -> filepath


# Pydantic models
class ColumnInfo(BaseModel):
    name: str
    dtype: str


class UploadResponse(BaseModel):
    dataset_id: str
    columns: List[ColumnInfo]


class PlotRequest(BaseModel):
    dataset_id: str
    x: Optional[str] = None
    y: Optional[str] = None
    hue: Optional[str] = None
    chart_type: Literal["scatter", "bar", "line", "box", "heatmap"]
    library: Literal["plotly", "seaborn"] = "plotly"


class PlotResponse(BaseModel):
    type: Literal["plotly", "image"]
    data: Optional[dict] = None
    base64string: Optional[str] = None


class DashboardItem(BaseModel):
    title: Optional[str] = None
    config: PlotRequest


class DashboardRequest(BaseModel):
    items: List[DashboardItem]


class DashboardResponse(BaseModel):
    html: str


def read_dataframe_by_id(dataset_id: str) -> pd.DataFrame:
    """Load dataset from registry by ID"""
    if dataset_id not in DATASETS:
        raise HTTPException(status_code=404, detail="Dataset not found")
    path = DATASETS[dataset_id]
    if path.lower().endswith(".csv"):
        return pd.read_csv(path)
    elif path.lower().endswith(".xlsx") or path.lower().endswith(".xls"):
        return pd.read_excel(path)
    else:
        raise HTTPException(status_code=400, detail="Unsupported file format")


@app.get("/")
async def root():
    return {"message": "VizFlow API is running", "status": "ok"}


@app.post("/upload", response_model=UploadResponse)
async def upload(file: UploadFile = File(...)):
    """Upload CSV or Excel file and return dataset metadata"""
    ext = os.path.splitext(file.filename or "")[1].lower()
    if ext not in [".csv", ".xlsx", ".xls"]:
        raise HTTPException(status_code=400, detail="Please upload CSV or Excel file")
    
    dataset_id = str(uuid.uuid4())
    dest_path = os.path.join(UPLOAD_DIR, f"{dataset_id}{ext}")

    # Save file
    content = await file.read()
    with open(dest_path, "wb") as f:
        f.write(content)

    # Read and detect columns
    try:
        if ext == ".csv":
            df = pd.read_csv(dest_path, nrows=10000)  # Limit for preview
        else:
            df = pd.read_excel(dest_path)
    except Exception as e:
        os.remove(dest_path)
        raise HTTPException(status_code=400, detail=f"Failed to parse file: {str(e)}")

    # Store in registry
    DATASETS[dataset_id] = dest_path
    
    # Extract column info
    cols = [ColumnInfo(name=str(c), dtype=str(df[c].dtype)) for c in df.columns]
    
    return UploadResponse(dataset_id=dataset_id, columns=cols)


@app.post("/plot", response_model=PlotResponse)
async def plot(req: PlotRequest):
    """Generate a plot based on request parameters"""
    df = read_dataframe_by_id(req.dataset_id)

    # Special handling for heatmap
    if req.chart_type == "heatmap":
        if req.library == "plotly":
            # Correlation heatmap for numeric columns
            numeric_df = df.select_dtypes(include=['number'])
            if numeric_df.empty:
                raise HTTPException(status_code=400, detail="No numeric columns found for heatmap")
            corr = numeric_df.corr()
            fig = px.imshow(
                corr,
                text_auto=True,
                color_continuous_scale="Blues",
                aspect="auto",
                title="Correlation Heatmap"
            )
            fig.update_layout(
                margin=dict(l=10, r=10, t=40, b=10),
                template="plotly_white"
            )
            return PlotResponse(type="plotly", data=fig.to_dict())
        else:
            # Seaborn heatmap
            plt.clf()
            plt.figure(figsize=(10, 8))
            numeric_df = df.select_dtypes(include=['number'])
            if numeric_df.empty:
                raise HTTPException(status_code=400, detail="No numeric columns found for heatmap")
            corr = numeric_df.corr()
            sns.heatmap(corr, cmap="Blues", annot=True, fmt=".2f", cbar_kws={"shrink": 0.8})
            plt.title("Correlation Heatmap", fontsize=14, pad=10)
            plt.tight_layout()
            buf = io.BytesIO()
            plt.savefig(buf, format="png", dpi=150, bbox_inches='tight')
            plt.close()
            b64 = base64.b64encode(buf.getvalue()).decode("utf-8")
            return PlotResponse(type="image", base64string=b64)

    # Validate required columns
    x, y, hue = req.x, req.y, req.hue
    if req.chart_type != "box" and (not x or not y):
        raise HTTPException(status_code=400, detail="X and Y columns are required")
    if req.chart_type == "box" and not y:
        raise HTTPException(status_code=400, detail="Y column is required for box plot")

    # Plotly charts
    if req.library == "plotly":
        try:
            if req.chart_type == "scatter":
                fig = px.scatter(df, x=x, y=y, color=hue, title=f"{x} vs {y}")
            elif req.chart_type == "bar":
                fig = px.bar(df, x=x, y=y, color=hue, barmode="group", title=f"{y} by {x}")
            elif req.chart_type == "line":
                fig = px.line(df, x=x, y=y, color=hue, title=f"{y} over {x}")
            elif req.chart_type == "box":
                fig = px.box(df, x=hue if hue else None, y=y, color=hue, title=f"Box Plot: {y}")
            else:
                raise HTTPException(status_code=400, detail="Unsupported chart type")
            
            fig.update_layout(
                margin=dict(l=10, r=10, t=40, b=10),
                template="plotly_white",
                height=450
            )
            return PlotResponse(type="plotly", data=fig.to_dict())
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Error generating plotly chart: {str(e)}")

    # Seaborn/Matplotlib charts
    else:
        try:
            plt.clf()
            plt.figure(figsize=(10, 6))
            
            if req.chart_type == "scatter":
                sns.scatterplot(data=df, x=x, y=y, hue=hue)
                plt.title(f"{x} vs {y}", fontsize=14, pad=10)
            elif req.chart_type == "bar":
                sns.barplot(data=df, x=x, y=y, hue=hue, errorbar=None)
                plt.title(f"{y} by {x}", fontsize=14, pad=10)
                plt.xticks(rotation=45, ha='right')
            elif req.chart_type == "line":
                sns.lineplot(data=df, x=x, y=y, hue=hue)
                plt.title(f"{y} over {x}", fontsize=14, pad=10)
            elif req.chart_type == "box":
                sns.boxplot(data=df, x=hue if hue else None, y=y, hue=hue)
                plt.title(f"Box Plot: {y}", fontsize=14, pad=10)
                if hue:
                    plt.xticks(rotation=45, ha='right')
            else:
                raise HTTPException(status_code=400, detail="Unsupported chart type")
            
            plt.tight_layout()
            buf = io.BytesIO()
            plt.savefig(buf, format="png", dpi=150, bbox_inches='tight')
            plt.close()
            b64 = base64.b64encode(buf.getvalue()).decode("utf-8")
            return PlotResponse(type="image", base64string=b64)
        except Exception as e:
            raise HTTPException(status_code=400, detail=f"Error generating seaborn chart: {str(e)}")


@app.post("/dashboard", response_model=DashboardResponse)
async def dashboard(req: DashboardRequest):
    """Generate HTML representation of dashboard"""
    items_html = []
    for idx, item in enumerate(req.items):
        safe_title = item.title or f"Chart {idx + 1}"
        items_html.append(
            f'<div style="padding:16px;border-radius:12px;background:#fff;'
            f'box-shadow:0 4px 16px rgba(0,0,0,0.08);margin:12px;">'
            f'<h3 style="margin:0 0 12px 0;font-family:Inter,system-ui;font-size:16px;font-weight:600;">{safe_title}</h3>'
            f'<div style="min-height:200px;"><!-- Chart rendered client-side --></div></div>'
        )
    
    html = (
        '<!DOCTYPE html>'
        '<html><head><meta charset="UTF-8">'
        '<title>VizFlow Dashboard</title>'
        '<style>body{margin:0;padding:20px;background:#f6f7fb;font-family:Inter,system-ui;}</style>'
        '</head><body>'
        '<h1 style="margin-bottom:24px;">VizFlow Dashboard</h1>'
        f'<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(400px,1fr));gap:16px;">'
        f'{"".join(items_html)}'
        '</div></body></html>'
    )
    return DashboardResponse(html=html)


@app.get("/health")
async def health():
    """Health check endpoint"""
    return {"status": "healthy", "datasets_count": len(DATASETS)}

