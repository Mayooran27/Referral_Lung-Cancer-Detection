import { useOutletContext } from "react-router-dom";
import { apiUrl } from "../api.js";
import { CLASS_ORDER, MODEL_ORDER, pct } from "../constants.js";

const PLOT_ORDER = ["accuracy", "loss", "confusion_matrix"];
const PLOT_TITLES ={ accuracy: "Training / validation accuracy", loss: "Training / validation loss", confusion_matrix: "Confusion matrix (test set)" };

export default function Models() {
  const { models } = useOutletContext();
  const sorted = [...models].sort((a, b) => MODEL_ORDER.indexOf(a.id) - MODEL_ORDER.indexOf(b.id));

  if (sorted.length === 0) return <p className="muted">Loading model information...</p>;

  return (
    <>
      <h1>Model Evaluation</h1>
      <p className="intro">
        Results of the three models on the held-out test set. The figures below were saved during training.
      </p>

      <h2>Overall comparison</h2>
      <div className="table-wrap" style={{ marginBottom: 24 }}>
        <table className="table table-striped">
          <thead>
            <tr>
              <th>Model</th>
              <th>Input size</th>
              <th className="right">Accuracy</th>
              <th className="right">Macro precision</th>
              <th className="right">Macro recall</th>
              <th className="right">Macro F1</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((m) => (
              <tr key={m.id}>
                <td>{m.name}</td>
                <td>{m.input_size} x {m.input_size}</td>
                <td className="right">{pct(m.metrics?.accuracy, 2)}</td>
                <td className="right">{pct(m.metrics?.macro_avg?.precision, 2)}</td>
                <td className="right">{pct(m.metrics?.macro_avg?.recall, 2)}</td>
                <td className="right">{pct(m.metrics?.macro_avg?.["f1-score"], 2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {sorted.map((m) => (
        <div className="panel" key={m.id}>
          <div className="panel-heading">{m.name}</div>
          <div className="panel-body">
            <p>{m.description}</p>
            {m.metrics && (
              <table className="table per-class">
                <thead>
                  <tr>
                    <th>Class</th>
                    <th className="right">Precision</th>
                    <th className="right">Recall</th>
                    <th className="right">F1-score</th>
                    <th className="right">Support</th>
                  </tr>
                </thead>
                <tbody>
                  {CLASS_ORDER.filter((c) => m.metrics.per_class[c]).map((c) => {
                    const row = m.metrics.per_class[c];
                    return (
                      <tr key={c}>
                        <td>{c}</td>
                        <td className="right">{row.precision.toFixed(3)}</td>
                        <td className="right">{row.recall.toFixed(3)}</td>
                        <td className="right">{row.f1.toFixed(3)}</td>
                        <td className="right">{row.support}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}

            <div className="figure-row">
              {PLOT_ORDER.filter((key) => m.plots[key]).map((key) => [key, m.plots[key]]).map(([key, url]) => (
                <figure key={key}>
                  <a href={apiUrl(url)} target="_blank" rel="noreferrer">
                    <img src={apiUrl(url)} alt={`${m.name} ${PLOT_TITLES[key] || key}`} loading="lazy" />
                  </a>
                  <figcaption>{PLOT_TITLES[key] || key}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      ))}
    </>
  );
}
