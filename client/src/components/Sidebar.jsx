import React from 'react';
import {
  LayoutDashboard,
  UploadCloud,
  SlidersHorizontal,
  ShieldCheck,
  Sparkles,
  Download,
  BarChart3,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, requiresDataset: true },
  { id: 'upload', label: 'Upload', icon: UploadCloud, requiresDataset: false },
  { id: 'roles', label: 'Roles', icon: SlidersHorizontal, requiresDataset: true },
  { id: 'quality', label: 'Quality', icon: ShieldCheck, requiresDataset: true },
  { id: 'insights', label: 'Insights', icon: Sparkles, requiresDataset: true },
  { id: 'export', label: 'Export', icon: Download, requiresDataset: true },
];

export default function Sidebar({ activePage, onNavigate, dataset, onExport }) {
  return (
    <aside className="sidebar-wrap" aria-label="Primary navigation">
      <div className="sidebar">
        <div>
          <button
            type="button"
            className="sidebar-logo"
            onClick={() => onNavigate('landing')}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', width: '100%' }}
            title="Back to Home"
          >
            <div className="logo-mark" aria-hidden="true">
              <BarChart3 size={18} />
            </div>
            <span className="logo-text">SalesAnalyst</span>
          </button>

          <nav className="nav-list">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const disabled = item.requiresDataset && !dataset;
              const isActive = activePage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-item ${isActive ? 'active' : ''}`}
                  disabled={disabled}
                  onClick={() => (item.id === 'export' ? onExport() : onNavigate(item.id))}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon size={20} aria-hidden="true" />
                  <span className="nav-label">{item.label}</span>
                  {isActive && <span className="nav-dot" aria-hidden="true" />}
                </button>
              );
            })}
          </nav>
        </div>

        {dataset ? (
          <div className="dataset-chip">
            <div className="dataset-chip-label">Current dataset</div>
            <div className="dataset-chip-name" title={dataset.fileName}>
              {dataset.fileName}
            </div>
            <div className="dataset-chip-meta">
              {dataset.rowCount?.toLocaleString()} rows • {dataset.columns?.length} cols
            </div>
          </div>
        ) : (
          <div className="dataset-chip">
            <div className="dataset-chip-label">No dataset</div>
            <div className="dataset-chip-meta">Upload a CSV to begin</div>
          </div>
        )}
      </div>
    </aside>
  );
}
