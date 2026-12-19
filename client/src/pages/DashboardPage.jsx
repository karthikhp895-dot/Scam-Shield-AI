import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getStatsRequest } from '../api/analysisApi.js';
import { getErrorMessage } from '../api/client.js';
import { ErrorMessage } from '../components/ErrorMessage.jsx';
import { LoadingSpinner } from '../components/LoadingSpinner.jsx';
import { RiskChart } from '../components/RiskChart.jsx';

export function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadStats = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getStatsRequest();
        if (isMounted) {
          setStats(data);
        }
      } catch (err) {
        if (isMounted) {
          setError(getErrorMessage(err));
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadStats();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="card">
        <LoadingSpinner label="Loading security dashboard..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="card">
        <h1>Security Dashboard</h1>
        <ErrorMessage message={error} />
      </div>
    );
  }

  if (!stats || stats.totalChecks === 0) {
    return (
      <div className="card empty-state">
        <h1>Security Dashboard</h1>
        <p className="muted-text">
          No scans recorded yet. Run your first check to unlock risk charts and category insights.
        </p>
        <Link to="/" className="btn btn-primary btn-sm">
          Start First Analysis
        </Link>
      </div>
    );
  }

  const maxCategoryCount = Math.max(
    1,
    ...(stats.topCategories || []).map((item) => item.count)
  );

  return (
    <div className="page-stack">
      <div className="card">
        <h1>Security Dashboard</h1>
        <p className="subtitle">Overview of your analyzed messages, links, and confirmed scams.</p>

        <div className="stats-grid">
          <div className="stat-box">
            <span className="stat-label">Total Checks</span>
            <strong className="stat-value">{stats.totalChecks}</strong>
          </div>
          <div className="stat-box">
            <span className="stat-label">High Risk Scams</span>
            <strong className="stat-value stat-danger">{stats.riskBreakdown?.High || 0}</strong>
          </div>
          <div className="stat-box">
            <span className="stat-label">Average Score</span>
            <strong className="stat-value">{stats.averageScore} / 100</strong>
          </div>
          <div className="stat-box">
            <span className="stat-label">Confirmed Reports</span>
            <strong className="stat-value">{stats.reportedCount}</strong>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <section className="card">
          <h2>Risk Breakdown</h2>
          <p className="subtitle">Distribution of Low, Medium, and High risk checks.</p>
          <RiskChart riskBreakdown={stats.riskBreakdown} totalChecks={stats.totalChecks} />
        </section>

        <section className="card">
          <h2>Top Categories</h2>
          <p className="subtitle">Most frequent scam and message classifications.</p>
          {stats.topCategories && stats.topCategories.length > 0 ? (
            <div className="chart-bars">
              {stats.topCategories.map((item) => {
                const widthPercent = Math.round((item.count / maxCategoryCount) * 100);
                return (
                  <div key={item.category} className="chart-row">
                    <div className="chart-row-header">
                      <span>{item.category}</span>
                      <span>{item.count}</span>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill bar-primary"
                        style={{ width: `${widthPercent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="muted-text">No category data available yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}
