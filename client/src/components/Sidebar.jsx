import React from 'react';
import {
  LayoutDashboard,
  UploadCloud,
  SlidersHorizontal,
  ShieldCheck,
  Sparkles,
  Download,
  BarChart3,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, requiresDataset: true },
  { id: 'upload', label: 'Upload', icon: UploadCloud, requiresDataset: false },
  { id: 'roles', label: 'Roles', icon: SlidersHorizontal, requiresDataset: true },
  { id: 'quality', label: 'Quality', icon: ShieldCheck, requiresDataset: true },
  { id: 'insights', label: 'Insights', icon: Sparkles, requiresDataset: true },
  { id: 'export', label: 'Export', icon: Download, requiresDataset: true },
];

export default function Sidebar({
  activePage,
  onNavigate,
  dataset,
  onExport,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  function handleItemClick(item) {
    if (item.id === 'export') {
      onExport();
    } else {
      onNavigate(item.id);
    }
    onCloseMobile?.();
  }

  return (
    <>
      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar-wrap ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}
        aria-label="Primary navigation"
      >
        <div className="sidebar">
          <div>
            <div className="sidebar-header">
              <button
                type="button"
                className="sidebar-logo"
                onClick={() => {
                  onNavigate('landing');
                  onCloseMobile?.();
                }}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
                title="Back to Home"
              >
                <div className="logo-mark" aria-hidden="true">
                  <BarChart3 size={18} />
                </div>
                <span className="logo-text">SalesAnalyst</span>
              </button>

              <button
                type="button"
                className="sidebar-toggle-btn desktop-only"
                onClick={onToggleCollapse}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
              </button>

              <button
                type="button"
                className="sidebar-toggle-btn mobile-only"
                onClick={onCloseMobile}
                aria-label="Close sidebar"
              >
                <X size={18} />
              </button>
            </div>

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
                    onClick={() => handleItemClick(item)}
                    aria-current={isActive ? 'page' : undefined}
                    title={collapsed ? item.label : undefined}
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
              <div className="dataset-chip-meta">Upload a file to begin</div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
