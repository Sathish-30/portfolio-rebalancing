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
        <div className="ph">
          Import Groww portfolio report{" "}
          <span>XLSX or CSV — official Groww export only</span>
        </div>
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
          <div className="drop-hint">Supports Groww XLSX and CSV portfolio exports</div>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.txt,.xls,.xlsx"
            onChange={(e) => e.target.files?.[0] && onFileSelect(e.target.files[0])}
          />
        </div>
        {errorMessage && (
          <div className="info-row" style={{ color: "#f5d68a" }}>
            {errorMessage}
          </div>
        )}
        <div className="info-row">Only official Groww portfolio exports are supported.</div>
      </div>

      <div className="panel">
        <div className="ph">How to export your portfolio from Groww</div>
        <div className="info-grid">
          <div className="info-card">
            <div className="info-title">📱 Groww App (Mobile)</div>
            <div className="info-body">
              Open the <strong>Groww</strong> app and log in → Go to your <strong>Profile</strong> (tap 'You') →
              Select <strong>SIP & Reports</strong> or <strong>Reports</strong> → Under Mutual Funds or Holdings, choose <strong>Mutual Funds Holdings Statement</strong> →
              Select date range or financial year and tap <strong>Download</strong> (as Excel) → Upload it here.
            </div>
          </div>
          <div className="info-card">
            <div className="info-title">🖥️ Groww Web</div>
            <div className="info-body">
              Go to <strong>groww.in</strong> → Navigate to your <strong>Profile</strong> (tap 'You') →
              Select <strong>SIP & Reports</strong> or <strong>Reports</strong> → Under Mutual Funds or Holdings, choose <strong>Mutual Funds Holdings Statement</strong> →
              Select date range or financial year and tap <strong>Download</strong> (as Excel) → Upload it here.
            </div>
          </div>
          <div className="info-card">
            <div className="info-title">📄 What the file looks like</div>
            <div className="info-body">
              The Groww export contains your personal details, a holding summary (Total Invested,
              Current Value, XIRR), and a detailed holdings table with Scheme Name, AMC, Category,
              Units, Invested Value, Current Value, Returns and XIRR per fund.
            </div>
          </div>
          <div className="info-card">
            <div className="info-title">🧪 No file yet?</div>
            <div className="info-body">
              A sample portfolio is pre-loaded. Switch to the <strong>Holdings</strong> and{" "}
              <strong>Rebalance</strong> tabs to explore the app. Upload your Groww file when ready.
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
