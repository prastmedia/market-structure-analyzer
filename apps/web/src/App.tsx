import { useEffect, useState } from "react";

type ApiStatus = "checking" | "online" | "offline";

export default function App() {
  const [apiStatus, setApiStatus] = useState<ApiStatus>("checking");

  useEffect(() => {
    fetch("/api/health")
      .then((response) => {
        if (!response.ok) throw new Error("API unavailable");
        return response.json();
      })
      .then(() => setApiStatus("online"))
      .catch(() => setApiStatus("offline"));
  }, []);

  return (
    <main className="shell">
      <header className="topbar">
        <div className="brand-mark">MS</div>
        <div>
          <div className="brand-name">MARKET STRUCTURE ANALYZER</div>
          <div className="brand-subtitle">SMC · ICT · PRICE ACTION</div>
        </div>
        <span className="mode-pill">ANALYSIS ONLY</span>
      </header>
      <section className="hero">
        <p className="eyebrow">MARKET INTELLIGENCE WORKSPACE</p>
        <h1>Understand the structure.<br /><span>Read the market with clarity.</span></h1>
        <p className="intro">Ruang analisis Forex, Crypto, dan Stocks dengan mesin struktur pasar yang mengikuti aturan analisis Anda.</p>
        <div className="status-row">
          <span className={`status-dot ${apiStatus}`} />
          API {apiStatus === "checking" ? "MEMERIKSA..." : apiStatus === "online" ? "TERHUBUNG" : "BELUM TERHUBUNG"}
        </div>
      </section>
      <section className="workspace">
        <div className="section-heading">
          <div><p className="eyebrow">WORKSPACE</p><h2>Market overview</h2></div>
          <span className="coming-soon">FOUNDATION PHASE</span>
        </div>
        <div className="market-grid">
          {["Forex", "Crypto", "Stocks"].map((market) => (
            <article className="market-card" key={market}>
              <span className="card-kicker">MARKET</span>
              <h3>{market}</h3>
              <p>Data feed belum dikonfigurasi</p>
              <span className="card-state">Menunggu integrasi data</span>
            </article>
          ))}
        </div>
      </section>
      <footer>Market Structure Analyzer <span>·</span> Private analysis workspace</footer>
    </main>
  );
}