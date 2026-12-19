import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  deleteAnalysisRequest,
  getAnalysesRequest,
  reportScamRequest,
} from '../api/analysisApi.js';
import { getErrorMessage } from '../api/client.js';
import { ErrorMessage } from '../components/ErrorMessage.jsx';
import { LoadingSpinner } from '../components/LoadingSpinner.jsx';
import { ResultCard } from '../components/ResultCard.jsx';

const RISK_OPTIONS = [
  { label: 'All Risks', value: '' },
  { label: 'High Risk', value: 'High' },
  { label: 'Medium Risk', value: 'Medium' },
  { label: 'Low Risk', value: 'Low' },
];

const formatDate = (isoDate) => {
  return new Date(isoDate).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
};

const getRiskClass = (riskLevel) => {
  if (riskLevel === 'High') {
    return 'risk-high';
  }
  if (riskLevel === 'Medium') {
    return 'risk-medium';
  }
  return 'risk-low';
};

export function HistoryPage() {
  const [analyses, setAnalyses] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 6, total: 0, totalPages: 1 });
  const [riskFilter, setRiskFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [reportingId, setReportingId] = useState(null);
  const [reportNote, setReportNote] = useState('');
  const [busyId, setBusyId] = useState(null);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getAnalysesRequest({
        page,
        limit: 6,
        risk: riskFilter,
      });
      setAnalyses(data.analyses);
      setPagination(data.pagination);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [page, riskFilter]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const handleFilterChange = (event) => {
    setRiskFilter(event.target.value);
    setPage(1);
    setExpandedId(null);
  };

  const handleDelete = async (id) => {
    setBusyId(id);
    setError('');
    try {
      await deleteAnalysisRequest(id);
      if (analyses.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await fetchHistory();
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const openReportForm = (item) => {
    setReportingId(item._id);
    setReportNote(item.reportNote || '');
  };

  const handleReportSubmit = async (event, id) => {
    event.preventDefault();
    setBusyId(id);
    setError('');
    try {
      const updated = await reportScamRequest(id, {
        reportNote: reportNote.trim(),
        reportedAsScam: true,
      });
      setAnalyses((prev) => prev.map((item) => (item._id === id ? updated : item)));
      setReportingId(null);
      setReportNote('');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="page-stack">
      <div className="card">
        <div className="history-toolbar">
          <div>
            <h1>Scan History</h1>
            <p className="subtitle">
              Review past checks, filter by risk level, or confirm scams with a note.
            </p>
          </div>

          <div className="filter-group">
            <label htmlFor="risk-filter">Filter by Risk</label>
            <select id="risk-filter" value={riskFilter} onChange={handleFilterChange}>
              {RISK_OPTIONS.map((opt) => (
                <option key={opt.label} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <ErrorMessage message={error} />

        {loading ? (
          <LoadingSpinner label="Loading scan history..." />
        ) : analyses.length === 0 ? (
          <div className="empty-state">
            <h2>No checks found</h2>
            <p className="muted-text">
              {riskFilter
                ? `No ${riskFilter} risk checks match your filter.`
                : 'You have not analyzed any messages or links yet.'}
            </p>
            <Link to="/" className="btn btn-primary btn-sm">
              Analyze a Message
            </Link>
          </div>
        ) : (
          <>
            <div className="history-list">
              {analyses.map((item) => {
                const isExpanded = expandedId === item._id;
                const isReporting = reportingId === item._id;
                const isBusy = busyId === item._id;

                return (
                  <article key={item._id} className="history-item">
                    <div className="history-item-top">
                      <div className="history-meta">
                        <span className={`risk-badge ${getRiskClass(item.riskLevel)}`}>
                          {item.riskLevel} ({item.riskScore}/100)
                        </span>
                        <span className="history-category">{item.category}</span>
                        {item.reportedAsScam && (
                          <span className="reported-pill">Confirmed Scam</span>
                        )}
                      </div>
                      <span className="history-date">{formatDate(item.createdAt)}</span>
                    </div>

                    {item.inputText && <p className="history-snippet">{item.inputText}</p>}
                    {item.inputUrl && (
                      <p className="history-url">
                        <strong>URL:</strong> {item.inputUrl}
                      </p>
                    )}
                    {item.reportedAsScam && item.reportNote && (
                      <p className="history-note">
                        <strong>Report Note:</strong> {item.reportNote}
                      </p>
                    )}

                    <div className="history-actions">
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => setExpandedId(isExpanded ? null : item._id)}
                      >
                        {isExpanded ? 'Hide Details' : 'View Details'}
                      </button>

                      {!item.reportedAsScam && (
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => openReportForm(item)}
                          disabled={isBusy}
                        >
                          Report Scam
                        </button>
                      )}

                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => handleDelete(item._id)}
                        disabled={isBusy}
                      >
                        {isBusy ? 'Working...' : 'Delete'}
                      </button>
                    </div>

                    {isReporting && (
                      <form
                        onSubmit={(event) => handleReportSubmit(event, item._id)}
                        className="inline-report-form"
                      >
                        <input
                          type="text"
                          value={reportNote}
                          onChange={(e) => setReportNote(e.target.value)}
                          placeholder="Add a note about how this scam reached you..."
                          maxLength={500}
                        />
                        <button type="submit" className="btn btn-danger btn-sm" disabled={isBusy}>
                          Save Report
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline btn-sm"
                          onClick={() => setReportingId(null)}
                          disabled={isBusy}
                        >
                          Cancel
                        </button>
                      </form>
                    )}

                    {isExpanded && (
                      <div className="history-details">
                        <ResultCard analysis={item} />
                      </div>
                    )}
                  </article>
                );
              })}
            </div>

            <div className="pagination-bar">
              <span className="muted-text">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </span>
              <div className="pagination-buttons">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                >
                  Previous
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  disabled={page >= pagination.totalPages || loading}
                  onClick={() => setPage((prev) => prev + 1)}
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
