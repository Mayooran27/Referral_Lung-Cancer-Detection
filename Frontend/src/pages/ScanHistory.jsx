import { useEffect, useState } from "react";
import { deleteScan, getScans } from "../api.js";
import ScanTable from "../components/ScanTable.jsx";

export default function ScanHistory() {
  const [scans, setScans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [label, setLabel] = useState("");
  const [search, setSearch] = useState("");

  function load() {
    setLoading(true);
    getScans({ limit: 500, label, search: search.trim() })
      .then((s) => {
        setScans(s);
        setError("");
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }

  // reload when the result filter changes
  useEffect(load, [label]);

  async function handleDelete(scan) {
    if (!window.confirm(`Delete scan ${scan.scan_code || scan.id}? This cannot be undone.`)) return;
    try {
      await deleteScan(scan.id);
      setScans((list) => list.filter((x) => x.id !== scan.id));
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <>
      <h1>Scan History</h1>
      <p className="intro">All CT images that have been tested, newest first. Click "View" to see the full result.</p>

      <form
        className="filter-bar"
        onSubmit={(e) => {
          e.preventDefault();
          load();
        }}
      >
        <label>
          Result:{" "}
          <select value={label} onChange={(e) => setLabel(e.target.value)}>
            <option value="">All</option>
            <option value="Malignant">Malignant</option>
            <option value="Benign">Benign</option>
            <option value="Normal">Normal</option>
          </select>
        </label>
        <label>
          File name:{" "}
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="e.g. Malignant case" />
        </label>
        <button type="submit" className="btn">Search</button>
        <span className="muted">{loading ? "Loading..." : `${scans.length} record(s)`}</span>
      </form>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="panel">
        <div className="panel-body">
          <ScanTable scans={scans} onDelete={handleDelete} emptyText="No scans found." />
        </div>
      </div>
    </>
  );
}
