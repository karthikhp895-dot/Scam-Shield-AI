import { useState } from 'react';

const getRiskClass = (riskLevel) => {
  if (riskLevel === 'High') {
    return 'risk-high';
  }
  if (riskLevel === 'Medium') {
    return 'risk-medium';
  }
  return 'risk-low';
};

export function ResultCard({ analysis, onReport, reporting = false }) {
  const [showReportBox, setShowReportBox] = useState(false);
  const [reportNote, setReportNote] = useState(analysis?.reportNote || '');

  if (!analysis) {
    return null;
  }

  const riskClass = getRiskClass(analysis.riskLevel);

  const handleReportSubmit = async (event) => {
    event.preventDefault();
    if (!onReport) {
      return;
    }
    await onReport(analysis._id, reportNote.trim());
    setShowReportBox(false);
  };

  return (
    <article className="card result-card" aria-label="Analysis Result">
      <div className="result-header">
        <div>
          <span className={`risk-badge ${riskClass}`}>{analysis.riskLevel} Risk</span>
          <h2 className="result-category">{analysis.category}</h2>
        </div>
        <div className="score-box">
          <span className="score-value">{analysis.riskScore}</span>
          <span className="score-max">/ 100</span>
        </div>
      </div>

      <div className="progress-track" aria-label={`Risk score ${analysis.riskScore} out of 100`}>
        <div
          className={`progress-fill ${riskClass}`}
          style={{ width: `${analysis.riskScore}%` }}
        />
      </div>

      {analysis.reportedAsScam && (
        <div className="alert alert-success">
          Marked as confirmed scam
          {analysis.reportNote ? `: "${analysis.reportNote}"` : '.'}
        </div>
      )}

      <div className="result-section">
        <h3>Detected Signals</h3>
        {analysis.reasons && analysis.reasons.length > 0 ? (
          <ul className="reasons-list">
            {analysis.reasons.map((reason, index) => (
              <li key={`${reason.rule}-${index}`} className="reason-item">
                <span>{reason.description}</span>
                <span className="weight-pill">+{reason.weight}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted-text">No suspicious text or link indicators were triggered.</p>
        )}
      </div>

      <div className="result-section">
        <h3>Safety Advice</h3>
        <ul className="tips-list">
          {(analysis.tips || []).map((tip, index) => (
            <li key={index}>{tip}</li>
          ))}
        </ul>
      </div>

      {onReport && !analysis.reportedAsScam && (
        <div className="result-footer">
          {!showReportBox ? (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setShowReportBox(true)}
            >
              Report as Confirmed Scam
            </button>
          ) : (
            <form onSubmit={handleReportSubmit} className="inline-report-form">
              <input
                type="text"
                value={reportNote}
                onChange={(e) => setReportNote(e.target.value)}
                placeholder="Optional note (e.g., Received via SMS from unknown number)"
                maxLength={500}
              />
              <button type="submit" className="btn btn-danger btn-sm" disabled={reporting}>
                {reporting ? 'Saving...' : 'Confirm Scam'}
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setShowReportBox(false)}
                disabled={reporting}
              >
                Cancel
              </button>
            </form>
          )}
        </div>
      )}
    </article>
  );
}
