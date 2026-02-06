import React, { useState } from "react";
import axios from "axios";
import html2pdf from "html2pdf.js";

const API_BASE =
  process.env.REACT_APP_API_BASE ||
  "https://hcl-finsathi-ai-sme-health-production.up.railway.app";


function App() {
  const [file, setFile] = useState(null);
  const [industry, setIndustry] = useState("retail");
  const [lang, setLang] = useState("en");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
    const handleDownloadPdf = () => {
    if (!results) {
      alert("Please run Analyze first.");
      return;
    }

    const content = `
      <h1>FinSathi AI – SME Financial Health Report</h1>
      <p><strong>Industry:</strong> ${industry.toUpperCase()}</p>
      <p><strong>Language:</strong> ${lang === "en" ? "English" : "Hindi"}</p>
      <hr>
      <p><strong>Health Score:</strong> ${results.health_score} (${results.health_status})</p>
      <p><strong>Revenue:</strong> ${results.metrics.revenue}</p>
      <p><strong>Gross Margin:</strong> ${results.metrics.gross_margin}</p>
      <p><strong>Current Ratio:</strong> ${results.metrics.current_ratio}</p>
      <p><strong>Debt Ratio:</strong> ${results.metrics.debt_ratio}</p>
      <hr>
      <p><strong>GST Tip:</strong> ${results.gst_tip}</p>
      <p><strong>AI Insight:</strong> ${results.ai_insights}</p>
    `;

    const opt = {
      margin: 10,
      filename: "FinSathi-Report.pdf",
      image: { type: "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
    };

    html2pdf().set(opt).from(content).save();
  };


  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleAnalyze = async () => {
    if (!file) {
      alert("Please choose a CSV/XLSX file first.");
      return;
    }
    setLoading(true);
    setResults(null);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("industry", industry);
      formData.append("lang", lang);

      const res = await axios.post(`${API_BASE}/analyze`, formData, {
  headers: { "Content-Type": "multipart/form-data" },
});

      setResults(res.data);
    } catch (err) {
      console.error(err);
      alert(
        "Analysis failed: " +
          (err.response?.data?.error || err.message || "Unknown error")
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fs-page">
      <div className="fs-shell">
        {/* Header */}
        <header className="fs-header">
          <h1 className="fs-title">FinSathi AI – SME Financial Health</h1>
          <p className="fs-subtitle">
            Upload your books and get instant health score, risk alerts and GST
            insights tailored for Indian SMEs.
          </p>
        </header>

        {/* Controls */}
        <section className="fs-card fs-controls">
          <div className="fs-control fs-file">
            <label>File (CSV / XLSX)</label>
            <input
              type="file"
              accept=".csv,.xlsx"
              onChange={handleFileChange}
            />
          </div>

          <div className="fs-control">
            <label>Industry</label>
            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
            >
              <option value="retail">Retail</option>
              <option value="manufacturing">Manufacturing</option>
              <option value="agriculture">Agriculture</option>
              <option value="services">Services</option>
            </select>
          </div>

          <div className="fs-control">
            <label>Language</label>
            <select value={lang} onChange={(e) => setLang(e.target.value)}>
              <option value="en">English</option>
              <option value="hi">Hindi</option>
            </select>
          </div>

          <div className="fs-control fs-analyze">
            <button onClick={handleAnalyze} disabled={loading}>
              {loading ? "Analyzing…" : "Analyze"}
            </button>
          </div>
        </section>

        {/* Results */}
        {results && results.success && (
          <section className="fs-card fs-results">
            <h2>Results</h2>

            <div className="fs-results-grid">
              <div className="fs-results-column">
                <p className="fs-health-line">
                  <span className="fs-label">Health Score:</span>{" "}
                  <span className="fs-health-score">
                    {results.health_score}{" "}
                    <span className="fs-health-pill">
                      {results.health_status}
                    </span>
                  </span>
                </p>
                <p className="fs-score-help">
  This score combines profitability, liquidity and debt levels 
  (gross margin, current ratio, debt ratio, inventory and GST usage) 
  into a 0–100 health index tailored for your selected industry.
</p>

                <p>
                  <span className="fs-label">Revenue:</span>{" "}
                  <span>{results.metrics.revenue}</span>
                </p>
                <p>
                  <span className="fs-label">Gross Margin:</span>{" "}
                  <span>{results.metrics.gross_margin}</span>
                </p>
                <p>
                  <span className="fs-label">Current Ratio:</span>{" "}
                  <span>{results.metrics.current_ratio}</span>
                </p>
                <p>
                  <span className="fs-label">Debt Ratio:</span>{" "}
                  <span>{results.metrics.debt_ratio}</span>
                </p>
              </div>

              {/* NEW disclaimer line */}
        <p className="fs-disclaimer">
          Indicative analysis only; not a formal credit rating.
        </p>


              <div className="fs-results-column fs-right">
                <p className="fs-gst-tip">
                  <span className="fs-gst-icon">✅</span>
                  <span>
                    <strong>GST Tip:</strong> {results.gst_tip}
                  </span>
                </p>


                <div className="fs-ai-insight">
                  <div className="fs-ai-label">AI Insight</div>
                  <div className="fs-ai-text">{results.ai_insights}</div>
                </div>
              </div>
            </div>
            <div className="fs-download-row">
  <button
    className="fs-download-btn"
    onClick={handleDownloadPdf}
  >
    <span className="fs-download-icon">📄</span>
    <span>Download Analysis Report (PDF)</span>
  </button>
</div>

          </section>
        )}

        {!results && (
          <section className="fs-hint">
            Upload <code>data/retail_kirana.csv</code>, select{" "}
            <strong>Retail</strong> and <strong>Hindi</strong>, then click
            Analyze to see a full demo.
          </section>
        )}
      </div>
    </div>
  );
}

export default App;
