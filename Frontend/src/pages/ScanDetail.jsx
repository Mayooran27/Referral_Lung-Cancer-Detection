import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { apiUrl, deleteScan, getScan } from "../api.js";
import { formatDay, formatTime, pct, sortResults } from "../constants.js";
import ResultBox from "../components/ResultBox.jsx";
import ProbTable from "../components/ProbTable.jsx";
import ModelComparison from "../components/ModelComparison.jsx";
import GradCamViewer from "../components/GradCamViewer.jsx";

const MODEL_NAMES = { cnn: "Custom CNN", vgg16: "VGG16", inceptionv3: "InceptionV3" };

export default function ScanDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [scan, setScan] = useState(null);
  const [error, setError] = useState("");
  const [camModel, setCamModel] = useState(null);

  useEffect(() => {
    setScan(null);
    getScan(id)
      .then((s) => {
        setScan(s);
        const first = sortResults(s.results).find((r) => !r.error);
        setCamModel(first ? first.model_id : null);
      })
      .catch((e) => setError(e.message));
  }, [id]);

  async function handleDelete() {
    if (!window.confirm("Delete this scan from the history?")) return;
    try {
      await deleteScan(id);
      navigate("/history");
    } catch (e) {
      setError(e.message);
    }
  }

  if (error) {
    return (
      <>
        <p><Link to="/history">&laquo; Back to scan history</Link></p>
        <div className="alert alert-error">{error}</div>
      </>
    );
  }
  if (!scan) return <p className="muted">Loading...</p>;

  const results = sortResults(scan.results).filter((r) => !r.error);
  const camResult = results.find((r) => r.model_id === camModel);
  const isAll = scan.mode === "all";

  return (
    <>
      <p><Link to="/history">&laquo; Back to scan history</Link></p>
      <h1>Scan {scan.scan_code || scan.id}</h1>

      <table className="table info-table">
        <tbody>
          <tr><th>File name</th><td>{scan.filename}</td></tr>
          <tr><th>Date / time</th><td>{formatDay(scan.created_at)} {formatTime(scan.created_at)}</td></tr>
          <tr><th>Models used</th><td>{isAll ? "VGG16, InceptionV3 and Custom CNN" : results[0]?.model_name}</td></tr>
          {isAll && (
            <tr>
              <th>Combination</th>
              <td>
                {scan.summary.method} ({scan.summary.models_used.map((m) => MODEL_NAMES[m] || m).join(", ")})
                {scan.summary.agreement ? " - models agree" : " - models disagree"}
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="two-col">
        <div className="panel">
          <div className="panel-heading">Uploaded image</div>
          <div className="panel-body center">
            <img src={apiUrl(scan.image_url)} alt="Uploaded CT scan" className="ct-image" />
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">{isAll ? "Final (combined) result" : "Result"}</div>
          <div className="panel-body">
            <ResultBox title="Predicted class" prediction={scan.prediction} confidence={scan.confidence} />
            <ProbTable probabilities={scan.summary.probabilities} predicted={scan.prediction} />
          </div>
        </div>
      </div>

      {isAll && (
        <div className="panel">
          <div className="panel-heading">Comparison of models</div>
          <div className="panel-body">
            <ModelComparison results={scan.results} showProbs />
          </div>
        </div>
      )}

      {results.length > 0 && (
        <div className="panel">
          <div className="panel-heading">Grad-CAM explanation</div>
          <div className="panel-body">
            {results.length > 1 && (
              <div className="tabs">
                {results.map((r) => (
                  <button
                    key={r.model_id}
                    className={camModel === r.model_id ? "active" : ""}
                    onClick={() => setCamModel(r.model_id)}
                  >
                    {r.model_name}
                  </button>
                ))}
              </div>
            )}
            {camResult && (
              <>
                <p>
                  <b>{camResult.model_name}</b> predicted <b>{camResult.prediction}</b> with {pct(camResult.confidence)}{" "}
                  confidence (test accuracy of this model: {pct(camResult.model_test_accuracy)}).
                </p>
                <GradCamViewer key={camResult.model_id} gradcam={camResult.gradcam} />
              </>
            )}
          </div>
        </div>
      )}

      <p>
        <button className="btn btn-danger" onClick={handleDelete}>Delete this scan</button>
      </p>
    </>
  );
}
