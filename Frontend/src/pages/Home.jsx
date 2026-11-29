import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { checkScan, getScans, getStats } from "../api.js";
import ImageInput from "../components/ImageInput.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import ResultBox from "../components/ResultBox.jsx";
import ModelComparison from "../components/ModelComparison.jsx";
import ScanTable from "../components/ScanTable.jsx";

export default function Home() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [scan, setScan] = useState(null);

  function loadData() {
    getStats().then(setStats).catch(() => {});
    getScans({ limit: 5 }).then(setRecent).catch(() => {});
  }

  useEffect(loadData, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!file) {
      setError("Please choose a CT image first.");
      return;
    }
    setLoading(true);
    setError("");
    setScan(null);
    try {
      const result = await checkScan(file);
      setScan(result);
      loadData();
    } catch (err) {
      setError(err.reason ? { message: err.message, reason: err.reason } : err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>Lung CT Scan Classification</h1>
      <p className="intro">
        This system classifies a single chest CT slice as <b>Normal</b>, <b>Benign</b> or <b>Malignant</b>. The image is
        passed through three deep learning models (a custom CNN, VGG16 and InceptionV3), and the final result is the
        average of their predicted probabilities. Grad-CAM heatmaps are used to show which part of the image each model
        focused on.
      </p>

      <div className="stats">
        <div className="stat stat-total">
          <div className="stat-label">Total scans</div>
          <div className="stat-value">{stats?.total ?? "-"}</div>
        </div>
        <div className="stat stat-malignant">
          <div className="stat-label">Malignant</div>
          <div className="stat-value">{stats?.Malignant ?? "-"}</div>
        </div>
        <div className="stat stat-benign">
          <div className="stat-label">Benign</div>
          <div className="stat-value">{stats?.Benign ?? "-"}</div>
        </div>
        <div className="stat stat-normal">
          <div className="stat-label">Normal</div>
          <div className="stat-value">{stats?.Normal ?? "-"}</div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-heading">Test a CT image with all three models</div>
        <div className="panel-body two-col">
          <form onSubmit={handleSubmit}>
            <ImageInput
              file={file}
              onFile={(f) => {
                setFile(f);
                setScan(null);
                setError("");
              }}
              disabled={loading}
            />
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Processing..." : "Run prediction"}
            </button>
            <ErrorMessage error={error} />
          </form>

          <div>
            {loading && (
              <p className="muted">
                Running VGG16, InceptionV3 and CNN... (the first prediction is slower because the models need to load)
              </p>
            )}
            {!loading && !scan && <p className="muted">The results will be shown here after you run a prediction.</p>}
            {!loading && scan && (
              <>
                <ResultBox
                  title="Final prediction (combined)"
                  prediction={scan.prediction}
                  confidence={scan.confidence}
                />
                <p className="small">
                  {scan.summary.agreement
                    ? "All models used for the final result agree."
                    : "Note: the models do not agree on this image, so the result should be treated with caution."}
                </p>
                <h3>Individual model results</h3>
                <ModelComparison results={scan.results} />
                <p>
                  <Link to={`/history/${scan.id}`}>View full details and Grad-CAM &raquo;</Link>
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="panel-heading">
          Recent scans
          <Link to="/history" className="panel-link">See all</Link>
        </div>
        <div className="panel-body">
          <ScanTable scans={recent} emptyText="No scans have been tested yet." />
        </div>
      </div>
    </>
  );
}
