import { useState } from 'react';
import { analyzeContentRequest, reportScamRequest } from '../api/analysisApi.js';
import { getErrorMessage } from '../api/client.js';
import { AnalyzeForm } from '../components/AnalyzeForm.jsx';
import { LoadingSpinner } from '../components/LoadingSpinner.jsx';
import { ResultCard } from '../components/ResultCard.jsx';

export function AnalyzePage() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async (payload) => {
    setError('');
    setLoading(true);
    try {
      const analysis = await analyzeContentRequest(payload);
      setResult(analysis);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleReport = async (id, reportNote) => {
    setError('');
    setReporting(true);
    try {
      const updated = await reportScamRequest(id, {
        reportNote,
        reportedAsScam: true,
      });
      setResult(updated);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setReporting(false);
    }
  };

  return (
    <div className="page-stack">
      <AnalyzeForm onSubmit={handleAnalyze} loading={loading} serverError={error} />

      {loading && (
        <div className="card">
          <LoadingSpinner label="Scanning text and link patterns..." />
        </div>
      )}

      {!loading && result && (
        <ResultCard analysis={result} onReport={handleReport} reporting={reporting} />
      )}

      {!loading && !result && (
        <div className="card empty-state">
          <h2>Ready to scan</h2>
          <p className="muted-text">
            Enter a suspicious message or URL above to see its risk score, triggered rules, and
            safety tips.
          </p>
        </div>
      )}
    </div>
  );
}
