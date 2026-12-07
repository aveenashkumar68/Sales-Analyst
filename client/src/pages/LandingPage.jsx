import React from 'react';
import {
  BarChart3,
  ArrowRight,
  UploadCloud,
  SlidersHorizontal,
  Sparkles,
  ShieldCheck,
  DollarSign,
  TrendingUp,
  Activity,
  Filter,
  Database,
  Lock,
  Download,
} from 'lucide-react';
import Button from '../components/Button.jsx';

const FEATURES = [
  {
    icon: Database,
    color: 'purple',
    title: 'Pandas Auto-Clean & Profiling',
    desc: 'Python & Pandas automatically trim whitespace, drop empty rows, deduplicate records, parse dates, and infer column types on upload.',
  },
  {
    icon: TrendingUp,
    color: 'yellow',
    title: 'Capsule & Stepped Visualizations',
    desc: 'Interactive grouped stacked capsule bar charts, segmented share bars, and stepped category blocks with accessible table views.',
  },
  {
    icon: Filter,
    color: 'green',
    title: 'SQL-Powered Filter Engine',
    desc: 'Every dimension becomes multi-select chips, dates become range pickers, and metrics get min/max bounds—compiled into safe SQL.',
  },
  {
    icon: ShieldCheck,
    color: 'orange',
    title: 'Data Quality Auditing',
    desc: 'Inspect completeness percentages, missing cells, dropped empty rows, and duplicate counts before making decisions.',
  },
  {
    icon: Sparkles,
    color: 'purple',
    title: 'Plain-English Insights',
    desc: 'Rule-based findings highlight top revenue drivers, peak periods, and period-over-period trend direction automatically.',
  },
  {
    icon: Lock,
    color: 'green',
    title: 'Zero-Trust SQL Safety',
    desc: 'Column names are strictly whitelisted and double-quoted, values use ? parameters, and temporary sessions auto-delete after 1 hour.',
  },
];

const STEPS = [
  {
    num: '01',
    icon: UploadCloud,
    color: 'orange',
    title: 'Upload Any Sales CSV',
    desc: 'Drop any tabular .csv file up to 10 MB and 100,000 rows. Pandas cleans and loads it into an isolated SQL table in seconds.',
  },
  {
    num: '02',
    icon: SlidersHorizontal,
    color: 'yellow',
    title: 'Confirm Column Roles',
    desc: 'Review heuristic role assignments (date, metric, dimension, id, text) alongside a 5-row preview and override anything.',
  },
  {
    num: '03',
    icon: Download,
    color: 'green',
    title: 'Analyze & Export',
    desc: 'Slice KPIs, trends, quality metrics, and insights in real time via parameterized SQL, then export filtered data to CSV.',
  },
];

const TRUST_METRICS = [
  { label: 'Cleaning Engine', value: 'Python + Pandas' },
  { label: 'Query Layer', value: 'Parameterized SQL' },
  { label: 'Max Upload', value: '10 MB / 100k Rows' },
  { label: 'Data Retention', value: '1-Hr Auto-Expiry' },
];

const FAQS = [
  {
    q: 'What file formats and sizes are supported?',
    a: 'Tabular .csv, .tsv, Excel (.xlsx / .xls), and .json files up to 10 MB and 100,000 rows are supported.',
  },
  {
    q: 'How does automatic data cleaning work?',
    a: 'Upon upload, Python/Pandas trims whitespace, strips currency symbols on numeric columns, normalizes dates, drops empty rows, and removes exact duplicates.',
  },
  {
    q: 'How do you prevent SQL injection on dynamic columns?',
    a: 'Every column name is validated against the profiled column whitelist and double-quoted, while all filter values are passed via ? parameters.',
  },
  {
    q: 'What happens to my uploaded sales data?',
    a: 'Your CSV is stored in an isolated temporary session and automatically deleted after 1 hour. We never sell or permanently store your data.',
  },
];

export default function LandingPage({ onLaunch, onOpenLegal, health }) {
  const scrollToSection = (e, id) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="saas-shell">
      <header className="saas-navbar">
        <div className="saas-container saas-navbar-inner">
          <div className="landing-brand">
            <div className="logo-mark" aria-hidden="true">
              <BarChart3 size={18} />
            </div>
            <span className="logo-text">SalesAnalyst</span>
          </div>

          <nav className="landing-nav-links" aria-label="Landing navigation">
            <a href="/features" onClick={(e) => scrollToSection(e, 'features')}>Features</a>
            <a href="/how-it-works" onClick={(e) => scrollToSection(e, 'how-it-works')}>How It Works</a>
            <a href="/faq" onClick={(e) => scrollToSection(e, 'faq')}>FAQ</a>
          </nav>

          <div className="top-bar-actions">
            {health?.checked && !health?.ok && (
              <span className="badge-pill" title="Backend API status">
                <span className="status-dot error" aria-hidden="true" />
                {health.label}
              </span>
            )}
            <Button variant="primary" onClick={onLaunch}>
              Open Analyst
              <ArrowRight size={16} aria-hidden="true" />
            </Button>
          </div>
        </div>
      </header>

      <main>
        <section className="saas-hero-band">
          <div className="saas-container landing-hero">
            <div className="landing-hero-copy">
              <span className="badge-pill" style={{ marginBottom: 20 }}>
                <ShieldCheck size={14} color="var(--accent-purple-light)" aria-hidden="true" />
                SaaS CSV Intelligence • Pandas + SQL
              </span>
              <h1 className="landing-headline">
                Turn raw sales CSVs into{' '}
                <span className="headline-accent">executive dashboards</span>{' '}
                in seconds.
              </h1>
              <p className="landing-subhead">
                No manual pivot tables, no fixed schemas, no BI setup. Upload any sales export—Pandas
                cleans it automatically, and parameterized SQL powers instant KPIs, trends, quality
                audits, and plain-English insights.
              </p>
              <div className="landing-cta-row">
                <Button variant="primary" onClick={onLaunch} style={{ padding: '14px 28px', fontSize: 15 }}>
                  Start Free Analysis
                  <ArrowRight size={18} aria-hidden="true" />
                </Button>
                <a
                  href="/how-it-works"
                  onClick={(e) => scrollToSection(e, 'how-it-works')}
                  className="btn btn-secondary"
                  style={{ textDecoration: 'none', padding: '14px 24px', fontSize: 15 }}
                >
                  How It Works
                </a>
              </div>
            </div>

            <div className="card landing-preview" aria-hidden="true">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <span style={{ fontSize: 16, fontWeight: 500 }}>Sales Statistic</span>
                <span className="badge-pill">Pandas Cleaned • SQL Live</span>
              </div>

              <div className="landing-preview-kpis">
                <div className="kpi-item">
                  <div className="kpi-icon-circle orange" style={{ width: 44, height: 44 }}>
                    <DollarSign size={20} />
                  </div>
                  <div>
                    <div className="kpi-label">Total Sales</div>
                    <div className="kpi-value" style={{ fontSize: 22 }}>$2.29M</div>
                  </div>
                </div>
                <div className="kpi-item">
                  <div className="kpi-icon-circle yellow" style={{ width: 44, height: 44 }}>
                    <TrendingUp size={20} />
                  </div>
                  <div>
                    <div className="kpi-label">Profit</div>
                    <div className="kpi-value" style={{ fontSize: 22 }}>$286K</div>
                  </div>
                </div>
                <div className="kpi-item">
                  <div className="kpi-icon-circle green" style={{ width: 44, height: 44 }}>
                    <Activity size={20} />
                  </div>
                  <div>
                    <div className="kpi-label">Avg Order</div>
                    <div className="kpi-value" style={{ fontSize: 22 }}>$229</div>
                  </div>
                </div>
              </div>

              <div className="share-track" style={{ margin: '22px 0' }}>
                <div className="share-segment" style={{ width: '42%', backgroundColor: 'var(--accent-yellow)' }} />
                <div className="share-segment" style={{ width: '33%', backgroundColor: 'var(--accent-green)' }} />
                <div className="share-segment" style={{ width: '25%', backgroundColor: 'var(--accent-purple)' }} />
              </div>

              <div className="landing-preview-bars">
                {[68, 92, 54, 84, 96, 72].map((h, i) => (
                  <div key={i} className="landing-bar-pair">
                    <div className="landing-bar-capsule purple" style={{ height: `${h}%` }} />
                    <div className="landing-bar-capsule yellow" style={{ height: `${Math.max(36, h - 18)}%` }} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="saas-container">
            <div className="saas-trust-strip">
              {TRUST_METRICS.map((m) => (
                <div key={m.label} className="saas-trust-item">
                  <div className="saas-trust-label">{m.label}</div>
                  <div className="saas-trust-val">{m.value}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="features" className="saas-band saas-band-alt">
          <div className="saas-container">
            <div className="saas-section-head">
              <span className="badge-pill">Capabilities</span>
              <h2 className="landing-section-title">Everything you need for instant CSV analytics</h2>
              <p className="saas-section-sub">
                Built for analysts, operators, and founders who want answers from raw exports without writing boilerplate queries.
              </p>
            </div>
            <div className="landing-steps-grid">
              {FEATURES.map((feat) => {
                const Icon = feat.icon;
                return (
                  <div key={feat.title} className="card saas-feature-card">
                    <div className={`kpi-icon-circle ${feat.color}`} style={{ marginBottom: 16, width: 48, height: 48 }}>
                      <Icon size={22} aria-hidden="true" />
                    </div>
                    <h3 style={{ margin: '0 0 8px', fontSize: 17, fontWeight: 500 }}>{feat.title}</h3>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 }}>
                      {feat.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="saas-band">
          <div className="saas-container">
            <div className="saas-section-head">
              <span className="badge-pill">Workflow</span>
              <h2 className="landing-section-title">From raw CSV to live dashboard in 3 steps</h2>
            </div>
            <div className="landing-steps-grid">
              {STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div key={step.title} className="card saas-feature-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                      <div className={`kpi-icon-circle ${step.color}`}>
                        <Icon size={24} aria-hidden="true" />
                      </div>
                      <span className="saas-step-num">{step.num}</span>
                    </div>
                    <h3 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 500 }}>{step.title}</h3>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 }}>
                      {step.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="faq" className="saas-band saas-band-alt">
          <div className="saas-container">
            <div className="saas-section-head">
              <span className="badge-pill">FAQ</span>
              <h2 className="landing-section-title">Frequently Asked Questions</h2>
            </div>
            <div className="faq-grid">
              {FAQS.map((item) => (
                <div key={item.q} className="card">
                  <h3 style={{ margin: '0 0 8px', fontSize: 16, fontWeight: 500 }}>{item.q}</h3>
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: 14, lineHeight: 1.6 }}>
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

      </main>

      <footer className="saas-footer-band">
        <div className="saas-container">
          <div className="saas-footer-grid">
            <div className="saas-footer-brand">
              <div className="landing-brand" style={{ marginBottom: 12 }}>
                <div className="logo-mark" aria-hidden="true">
                  <BarChart3 size={18} />
                </div>
                <span className="logo-text">SalesAnalyst</span>
              </div>
              <p style={{ margin: '0 0 16px', color: 'var(--text-secondary)', fontSize: 13, lineHeight: 1.6, maxWidth: 280 }}>
                Instant self-serve sales analytics for CSV, TSV, Excel, and JSON files—cleaned by Pandas and queried via safe SQL.
              </p>
              <span className="badge-pill">
                <ShieldCheck size={13} color="var(--accent-green)" aria-hidden="true" />
                1-Hour Ephemeral Privacy
              </span>
            </div>

            <div className="saas-footer-col">
              <div className="saas-footer-heading">Product</div>
              <button type="button" className="footer-link-btn" onClick={(e) => scrollToSection(e, 'features')}>
                Features
              </button>
              <button type="button" className="footer-link-btn" onClick={(e) => scrollToSection(e, 'how-it-works')}>
                How It Works
              </button>
              <button type="button" className="footer-link-btn" onClick={(e) => scrollToSection(e, 'faq')}>
                FAQ
              </button>
              <button type="button" className="footer-link-btn" onClick={onLaunch}>
                Launch Analyst
              </button>
            </div>

            <div className="saas-footer-col">
              <div className="saas-footer-heading">Capabilities</div>
              <span className="saas-footer-text">CSV, TSV &amp; JSON</span>
              <span className="saas-footer-text">Excel (.xlsx / .xls)</span>
              <span className="saas-footer-text">Data Quality Audit</span>
              <span className="saas-footer-text">Filtered CSV Export</span>
            </div>

            <div className="saas-footer-col">
              <div className="saas-footer-heading">Legal</div>
              <button type="button" className="footer-link-btn" onClick={() => onOpenLegal('privacy')}>
                Privacy Policy
              </button>
              <button type="button" className="footer-link-btn" onClick={() => onOpenLegal('terms')}>
                Terms &amp; Conditions
              </button>
            </div>
          </div>

          <div className="saas-footer-bottom">
            <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>
              © {new Date().getFullYear()} SalesAnalyst. All rights reserved.
            </div>
            <div className="landing-footer-links">
              <button type="button" className="footer-link-btn" onClick={() => onOpenLegal('privacy')}>
                Privacy Policy
              </button>
              <button type="button" className="footer-link-btn" onClick={() => onOpenLegal('terms')}>
                Terms &amp; Conditions
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
