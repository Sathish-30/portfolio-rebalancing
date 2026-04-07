import React from "react";

export default function ImportSection({
  dragging,
  setDragging,
  fileRef,
  onFileSelect,
  onUploadClick,
  errorMessage,
  setTab,
}) {
  return (
    <>
      <div className="panel">
        <div className="ph">Import portfolio file <span>Groww only — CSV or XLSX</span></div>
        <div
          className={`drop-zone${dragging ? " over" : ""}`}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const file = e.dataTransfer?.files?.[0];
            if (file) onFileSelect(file);
          }}
          onClick={onUploadClick}
        >
          <div className="drop-icon">⬆</div>
          <div className="drop-label">Drop your Groww export here, or click to browse</div>
          <div className="drop-hint">Supports Groww CSV and XLSX portfolio exports</div>
          <input ref={fileRef} type="file" accept=".csv,.txt,.xls,.xlsx" onChange={(e) => e.target.files?.[0] && onFileSelect(e.target.files[0])} />
        </div>
        {errorMessage && <div className="info-row" style={{ color: "#f5d68a" }}>{errorMessage}</div>}
        <div className="info-row">Only Groww broker exports are supported in this version.</div>
      </div>

      <div className="panel">
        <div className="ph">How to export from Groww</div>
        <div className="info-grid">
          <div className="info-card">
            <div className="info-title">Groww export</div>
            <div className="info-body">Go to Portfolios → Mutual Funds → Export portfolio statement, then upload the downloaded CSV or XLSX.</div>
          </div>
          <div className="info-card">
            <div className="info-title">Keep it direct</div>
            <div className="info-body">This app is built for Groww statement layout only. Other brokers may not parse correctly.</div>
          </div>
          <div className="info-card">
            <div className="info-title">Sample data</div>
            <div className="info-body">A sample Groww-style portfolio is preloaded so you can switch to Holdings and Analysis tabs immediately.</div>
          </div>
        </div>
      </div>
    </>
  );
}
