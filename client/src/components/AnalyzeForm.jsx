import { useState } from 'react';
import { ErrorMessage } from './ErrorMessage.jsx';

const SAMPLE_CASES = [
  {
    label: 'Phishing SMS',
    inputText:
      'URGENT: Dear SBI customer, your KYC has expired. Share your OTP immediately to prevent account suspension.',
    inputUrl: 'http://sbi-kyc.xyz/login',
  },
  {
    label: 'Job Scam',
    inputText:
      'Part-time job on WhatsApp! Work from home and earn 5000 daily. Pay a small registration fee upfront to start.',
    inputUrl: '',
  },
  {
    label: 'Safe Message',
    inputText: 'Hi team, please review the project documentation before our 4 PM meeting.',
    inputUrl: 'https://developer.mozilla.org/en-US/',
  },
];

const isValidUrlInput = (value) => {
  const trimmed = value.trim();
  if (!trimmed) {
    return true;
  }
  if (/\s/.test(trimmed)) {
    return false;
  }
  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed);
  const candidate = hasScheme ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    return Boolean(parsed.hostname && (parsed.hostname.includes('.') || parsed.hostname.startsWith('[')));
  } catch {
    return false;
  }
};

export function AnalyzeForm({ onSubmit, loading = false, serverError = '' }) {
  const [inputText, setInputText] = useState('');
  const [inputUrl, setInputUrl] = useState('');
  const [validationError, setValidationError] = useState('');

  const handleSampleSelect = (sample) => {
    setInputText(sample.inputText);
    setInputUrl(sample.inputUrl);
    setValidationError('');
  };

  const handleClear = () => {
    setInputText('');
    setInputUrl('');
    setValidationError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const cleanText = inputText.trim();
    const cleanUrl = inputUrl.trim();

    if (!cleanText && !cleanUrl) {
      setValidationError('Please paste a message, email, or URL to analyze.');
      return;
    }

    if (cleanText.length > 5000) {
      setValidationError('Message text cannot exceed 5000 characters.');
      return;
    }

    if (cleanUrl.length > 2048) {
      setValidationError('URL cannot exceed 2048 characters.');
      return;
    }

    if (cleanUrl && !isValidUrlInput(cleanUrl)) {
      setValidationError('Please enter a valid URL without spaces.');
      return;
    }

    setValidationError('');
    await onSubmit({ inputText: cleanText, inputUrl: cleanUrl });
  };

  return (
    <div className="card">
      <div className="card-header-row">
        <div>
          <h1>Scam &amp; Phishing Analyzer</h1>
          <p className="subtitle">
            Paste a suspicious SMS, email, job offer, or link to check its risk score.
          </p>
        </div>
      </div>

      <div className="sample-bar">
        <span className="sample-label">Try a sample:</span>
        {SAMPLE_CASES.map((sample) => (
          <button
            key={sample.label}
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => handleSampleSelect(sample)}
            disabled={loading}
          >
            {sample.label}
          </button>
        ))}
      </div>

      <ErrorMessage message={validationError || serverError} />

      <form onSubmit={handleSubmit} noValidate className="form-stack">
        <div className="form-group">
          <label htmlFor="analyze-text">Message or Email Text</label>
          <textarea
            id="analyze-text"
            rows={5}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Paste the SMS, email, WhatsApp message, or job offer here..."
          />
        </div>

        <div className="form-group">
          <label htmlFor="analyze-url">Suspicious URL (optional)</label>
          <input
            id="analyze-url"
            type="text"
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            placeholder="https://example.com or http://bit.ly/..."
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Analyzing...' : 'Analyze Now'}
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={handleClear}
            disabled={loading}
          >
            Clear
          </button>
        </div>
      </form>
    </div>
  );
}
