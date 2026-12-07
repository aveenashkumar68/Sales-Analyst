import React, { useRef, useState } from 'react';
import { UploadCloud, AlertCircle } from 'lucide-react';
import Card from '../components/Card.jsx';
import { uploadCsv, getErrorMessage } from '../api/client.js';

export default function UploadPage({ onUploaded }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleFile(file) {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const data = await uploadCsv(file);
      onUploaded(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card title="Upload Sales Data">
      <div
        className={`drop-zone ${dragging ? 'dragging' : ''}`}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const file = e.dataTransfer.files?.[0];
          handleFile(file);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
        }}
        aria-label="Drop a sales data file here or press Enter to browse"
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.tsv,.xlsx,.xls,.json,text/csv,text/tab-separated-values,application/json,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
          hidden
          onChange={(e) => handleFile(e.target.files?.[0])}
        />

        <div
          className="kpi-icon-circle purple"
          style={{ margin: '0 auto 16px', width: 64, height: 64 }}
        >
          <UploadCloud size={28} aria-hidden="true" />
        </div>

        <div style={{ fontSize: 18, fontWeight: 500, marginBottom: 8 }}>
          {loading ? 'Cleaning & profiling data with Pandas...' : 'Drop your sales file here, or click to browse'}
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          CSV, TSV, Excel (.xlsx/.xls), JSON • Max 10 MB • Up to 100,000 rows • Auto-deleted after 1 hour
        </div>
      </div>

      {error && (
        <div
          role="alert"
          style={{
            marginTop: 16,
            padding: '12px 16px',
            borderRadius: 'var(--radius-control)',
            background: 'rgba(255, 74, 28, 0.12)',
            border: '1px solid var(--accent-orange)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            color: 'var(--text-primary)',
          }}
        >
          <AlertCircle size={18} color="var(--accent-orange)" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </Card>
  );
}
