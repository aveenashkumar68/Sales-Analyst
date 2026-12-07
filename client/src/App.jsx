import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { Download, ArrowLeft, Menu } from 'lucide-react';
import Sidebar from './components/Sidebar.jsx';
import Button from './components/Button.jsx';
import LandingPage from './pages/LandingPage.jsx';
import LegalPage from './pages/LegalPage.jsx';
import UploadPage from './pages/UploadPage.jsx';
import RolesPage from './pages/RolesPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import QualityPage from './pages/QualityPage.jsx';
import InsightsPage from './pages/InsightsPage.jsx';
import { useFilters } from './hooks/useFilters.js';
import { useReport } from './hooks/useReport.js';
import { checkHealth, exportCsv } from './api/client.js';

const PAGE_TITLES = {
  upload: 'Upload Dataset',
  roles: 'Confirm Column Roles',
  dashboard: 'Dashboard',
  quality: 'Data Quality',
  insights: 'Insights',
};

const VALID_PUBLIC_PAGES = new Set(['landing', 'upload', 'privacy', 'terms']);

function getInitialPage() {
  if (typeof window === 'undefined') return 'landing';
  const slug = window.location.pathname.replace(/^\/+|\/+$/g, '');
  return VALID_PUBLIC_PAGES.has(slug) ? slug : 'landing';
}

export default function App() {
  const [page, setPage] = useState(getInitialPage);
  const [dataset, setDataset] = useState(null);
  const [health, setHealth] = useState({ checked: false, ok: true, label: '' });
  const [exporting, setExporting] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigateTo = useCallback((nextPage) => {
    setPage(nextPage);
    if (typeof window !== 'undefined') {
      const targetPath = nextPage === 'landing' ? '/' : `/${nextPage}`;
      window.history.pushState({ page: nextPage }, '', targetPath);
    }
  }, []);

  useEffect(() => {
    const onPopState = (e) => {
      const target = e.state?.page || getInitialPage();
      setPage(target);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    checkHealth()
      .then(() => setHealth({ checked: true, ok: true, label: '' }))
      .catch(() => setHealth({ checked: true, ok: false, label: 'Server unreachable' }));
  }, []);

  const filterState = useFilters(dataset);
  const queryPayload = useMemo(() => ({
    metric: filterState.metric,
    dimension: filterState.dimension,
    dateColumn: filterState.dateColumn,
    granularity: filterState.granularity,
    filters: filterState.filters,
  }), [
    filterState.metric,
    filterState.dimension,
    filterState.dateColumn,
    filterState.granularity,
    filterState.filters,
  ]);

  const report = useReport(page === 'dashboard' || page === 'insights' ? dataset?.id : null, queryPayload);

  function handleUploaded(data) {
    setDataset(data);
    navigateTo('roles');
  }

  function handleRolesConfirmed(updatedColumns) {
    setDataset((prev) => (prev ? { ...prev, columns: updatedColumns } : prev));
    navigateTo('dashboard');
  }

  async function handleExport() {
    if (!dataset?.id) return;
    setExporting(true);
    try {
      await exportCsv(dataset.id, queryPayload, dataset.fileName);
    } finally {
      setExporting(false);
    }
  }

  if (page === 'landing') {
    return (
      <LandingPage
        health={health}
        onLaunch={() => navigateTo(dataset ? 'dashboard' : 'upload')}
        onOpenLegal={(legalType) => navigateTo(legalType)}
      />
    );
  }

  if (page === 'privacy' || page === 'terms') {
    return (
      <LegalPage
        type={page}
        onBack={() => navigateTo('landing')}
        onLaunch={() => navigateTo(dataset ? 'dashboard' : 'upload')}
      />
    );
  }

  return (
    <div className="app-shell">
      <Sidebar
        activePage={page}
        onNavigate={navigateTo}
        dataset={dataset}
        onExport={handleExport}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <main className="main-content">
        <header className="top-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              type="button"
              className="sidebar-mobile-trigger"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <Button variant="ghost" onClick={() => navigateTo('landing')} title="Back to Home">
              <ArrowLeft size={16} aria-hidden="true" />
              Home
            </Button>
            <h1 className="page-title">{PAGE_TITLES[page] || 'SalesAnalyst'}</h1>
          </div>
          <div className="top-bar-actions">
            {health.checked && !health.ok && (
              <span className="badge-pill" title="Backend API status">
                <span className="status-dot error" aria-hidden="true" />
                {health.label}
              </span>
            )}
            {dataset && (
              <>
                <span className="badge-pill">{dataset.fileName}</span>
                <Button variant="secondary" onClick={handleExport} disabled={exporting}>
                  <Download size={14} aria-hidden="true" />
                  {exporting ? 'Exporting...' : 'Export CSV'}
                </Button>
              </>
            )}
          </div>
        </header>

        {page === 'upload' && <UploadPage onUploaded={handleUploaded} />}
        {page === 'roles' && dataset && <RolesPage dataset={dataset} onRolesConfirmed={handleRolesConfirmed} />}
        {page === 'dashboard' && dataset && (
          <DashboardPage dataset={dataset} report={report} filterState={filterState} />
        )}
        {page === 'quality' && dataset && <QualityPage dataset={dataset} />}
        {page === 'insights' && dataset && <InsightsPage report={report} />}
      </main>
    </div>
  );
}
