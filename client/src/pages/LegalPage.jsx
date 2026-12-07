import React from 'react';
import { ArrowLeft, ArrowRight, BarChart3, ShieldCheck, FileText } from 'lucide-react';
import Button from '../components/Button.jsx';

const PRIVACY_SECTIONS = [
  {
    title: '1. Data We Process',
    body: 'SalesAnalyst processes only the CSV files you explicitly upload and the column-role selections or filter parameters you submit during an active session. No account registration, payment card, or personal profile is required to use the free tier.',
  },
  {
    title: '2. Ephemeral Storage & 1-Hour Auto-Deletion',
    body: 'Uploaded CSV files are ingested into an isolated, server-generated DuckDB table for analytical querying. A scheduled cleanup job automatically drops the database table and deletes the temporary CSV file 1 hour after upload. We do not permanently store your uploaded datasets.',
  },
  {
    title: '3. Security & Confidentiality',
    body: 'All SQL queries use strict column-name whitelisting and parameterized values (?) to prevent injection. Application logs never record uploaded file contents or full request payloads. API routes are protected by CORS restrictions and rate limiting.',
  },
  {
    title: '4. Third-Party Sharing',
    body: 'We do not sell, rent, or share your uploaded CSV data with third parties, advertisers, or external AI model training pipelines.',
  },
  {
    title: '5. Contact',
    body: 'For privacy questions or immediate data-removal requests before the 1-hour expiry window, contact the SalesAnalyst team via your deployment administrator.',
  },
];

const TERMS_SECTIONS = [
  {
    title: '1. Acceptance of Terms',
    body: 'By accessing or using SalesAnalyst, you agree to be bound by these Terms & Conditions. If you do not agree, do not upload files or use the service.',
  },
  {
    title: '2. Service Scope & Limits',
    body: 'The live SaaS workspace accepts tabular .csv files up to 10 MB and 100,000 rows per upload. Sessions are temporary and automatically expire after 1 hour. Service availability on free-tier infrastructure may include cold-start delays.',
  },
  {
    title: '3. Acceptable Use',
    body: 'You agree not to upload malicious files, executable payloads, unlawful content, or attempt to bypass rate limits, CORS policies, or SQL validation controls. Automated scraping or abusive traffic is prohibited.',
  },
  {
    title: '4. Heuristic Analytics Disclaimer',
    body: 'Column role detection (date, metric, dimension, id, text) and automated plain-English insights are heuristic. You are responsible for reviewing and confirming column roles before relying on dashboard outputs for business decisions.',
  },
  {
    title: '5. Limitation of Liability',
    body: 'SalesAnalyst is provided "as is" without warranties of any kind. To the maximum extent permitted by law, SalesAnalyst and its operators are not liable for data loss, business interruption, or decisions made from generated reports.',
  },
];

export default function LegalPage({ type = 'privacy', onBack, onLaunch }) {
  const isPrivacy = type === 'privacy';
  const sections = isPrivacy ? PRIVACY_SECTIONS : TERMS_SECTIONS;

  return (
    <div className="landing-page">
      <header className="landing-nav">
        <button
          type="button"
          className="landing-brand"
          onClick={onBack}
          style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
        >
          <div className="logo-mark" aria-hidden="true">
            <BarChart3 size={18} />
          </div>
          <span className="logo-text">SalesAnalyst</span>
        </button>

        <div className="top-bar-actions">
          <Button variant="secondary" onClick={onBack}>
            <ArrowLeft size={16} aria-hidden="true" />
            Back to Home
          </Button>
          <Button variant="primary" onClick={onLaunch}>
            Launch Analyst
            <ArrowRight size={16} aria-hidden="true" />
          </Button>
        </div>
      </header>

      <main style={{ maxWidth: 820, margin: '0 auto' }}>
        <div className="card" style={{ padding: '36px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 16 }}>
            <div className={`kpi-icon-circle ${isPrivacy ? 'green' : 'purple'}`} style={{ width: 48, height: 48 }}>
              {isPrivacy ? <ShieldCheck size={22} aria-hidden="true" /> : <FileText size={22} aria-hidden="true" />}
            </div>
            <div>
              <h1 style={{ margin: 0, fontSize: 28, fontWeight: 600 }}>
                {isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'}
              </h1>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
                Effective Date: December 2026 • SalesAnalyst SaaS
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginTop: 28 }}>
            {sections.map((sec) => (
              <section key={sec.title}>
                <h2 style={{ margin: '0 0 8px', fontSize: 17, fontWeight: 600, color: 'var(--text-primary)' }}>
                  {sec.title}
                </h2>
                <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                  {sec.body}
                </p>
              </section>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
