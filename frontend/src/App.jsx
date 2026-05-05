import { useEffect, useState } from "react";
import "./App.css";

const API_BASE = "http://localhost:4000";

function App() {
  const [count, setCount] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchCount = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE}/api/records/count`);
      if (!response.ok) {
        throw new Error("Unable to fetch count");
      }
      const payload = await response.json();
      setCount(payload.count);
    } catch {
      setError("Failed to load records count from backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCount();
  }, []);

  return (
    <main className="container">
      <h1>ETH Price Records</h1>
      <p>Frontend reads data count from Express backend.</p>

      <section className="card">
        <h2>Database Record Count</h2>
        {loading ? <p>Loading...</p> : <p className="count">{count ?? 0}</p>}
        {error ? <p className="error">{error}</p> : null}
        <button onClick={fetchCount} type="button">
          Refresh
        </button>
      </section>
    </main>
  );
}

export default App;
