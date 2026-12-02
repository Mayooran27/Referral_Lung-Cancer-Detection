# Lung Cancer Detection System

A web application that classifies lung CT scan images as **Normal**, **Benign** or **Malignant**
using three trained deep learning models (VGG16, InceptionV3, Custom CNN). It shows confidence
scores and Grad-CAM visual explanations, and keeps a history of every scan.

- **Backend:** Flask REST API + TensorFlow/Keras + SQLite (`Backend/`)
- **Frontend:** React 18 + Vite + React Router dashboard (`Frontend/`)

## Pages

| URL | Page |
|---|---|
| `/home` | **Dashboard**: scan counters (total / malignant / benign / normal), *Check a CT scan* runs all three models and combines them into one result, and a list of recent scans |
| `/history` | **Scan history**: every saved scan, with filters by result, file name search and delete |
| `/history/:id` | **Scan detail**: CT image, final result, each model's prediction and a Grad-CAM view per model |

## Project structure

```
Backend/
  app.py                  Flask API (also serves the built frontend)
  config.py               Model registry: files, input size, preprocessing, Grad-CAM layer
  services/
    model_service.py      Model loading, preprocessing, inference, combining results
    gradcam.py            Grad-CAM heatmaps and overlays
    storage.py            SQLite scan history + saved images (Backend/data/)
  tests/test_api.py       End-to-end API tests with real models and test images
  Models/                 Trained models, reports and plots
  requirements.txt
Frontend/
  src/
    App.jsx               Routes
    api.js                API client
    components/           Layout (sidebar), StatCard, Dropzone, Verdict, ModelResults,
                          ProbabilityBars, GradCamViewer, ScanTable, Badge, Icons
    pages/                Dashboard, UploadScan, ScanHistory, ScanDetail
    styles.css            Theme
  vite.config.js          Dev server on :3000, proxies /api to Flask on :5000
```

## Running the application

### 1. Backend (terminal 1)

```bash
cd Backend
pip install -r requirements.txt
python app.py
```

The API runs at http://127.0.0.1:5000. Each model loads on its first prediction, which takes a
few seconds. Set `PRELOAD_MODELS=1` to load all three at startup.

### 2. Frontend (terminal 2)

```bash
cd Frontend
npm install
npm run dev
```

Open http://localhost:3000/home.

### Port conflicts

If another app already uses port 3000 or 5000, choose different ports:

```bash
# Backend (PowerShell)
$env:PORT=5001; python app.py
# Frontend (PowerShell)
$env:PORT=3001; $env:BACKEND_URL="http://127.0.0.1:5001"; npm run dev
```

If you change the frontend port and call the backend directly instead of through the proxy,
also set `CORS_ORIGINS` for the backend.

### Single-server option

```bash
cd Frontend && npm run build
cd ../Backend && python app.py
```

Then open http://127.0.0.1:5000/home. Flask serves the built React app.

## API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Server status |
| GET | `/api/models` | Models with test metrics and reliability flag |
| POST | `/api/predict/all` | Form: `file`, `gradcam` (`1`/`0`). Runs all three models, saves the scan |
| GET | `/api/scans` | Query: `limit`, `offset`, `label` (Malignant/Benign/Normal), `search` |
| GET | `/api/scans/stats` | `{total, Malignant, Benign, Normal}` |
| GET | `/api/scans/<id>` | Full scan including per-model results and Grad-CAM images |
| GET | `/api/scans/<id>/image` | The uploaded CT image |
| DELETE | `/api/scans/<id>` | Delete a scan |

**Combined result:** for *Check a CT scan*, the final prediction is the average of the class
probabilities from the reliable models (VGG16 and InceptionV3). The Custom CNN is shown, but
it is left out of the average because it is flagged as unreliable (see below).

## Preprocessing (verified on the test split)

| Model | Input | Preprocessing |
|---|---|---|
| VGG16 | 224×224 | `keras.applications.vgg16.preprocess_input` |
| InceptionV3 | 299×299 | pixels / 255 |
| Custom CNN | 224×224 | pixels / 255 |

## Testing

```bash
cd Backend
python -m pytest tests -v
```

The tests use a temporary database, so they don't touch your scan history.

## Known issue: Custom CNN

The saved Custom CNN (`CNN_best_model.keras` and `CNN_lung_cancer.h5`) outputs about 33% for
every class on every image. Its training history and classification report show 33.5% accuracy
from epoch 1, so the model never learned. The UI marks it **Unreliable**. Retrain it, then replace
the file in `Backend/Models/CNN/`. Once its test accuracy in
`CNN_classification_report.csv` is above 60%, it is automatically treated as reliable and
included in the combined result.

## Disclaimer

Research prototype for academic use only. Not a medical device.
