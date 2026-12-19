import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { ResultCard } from '../ResultCard.jsx';

const sampleAnalysis = {
  _id: 'abc123',
  riskScore: 84,
  riskLevel: 'High',
  category: 'Phishing / Credential Theft',
  reasons: [
    {
      rule: 'SENSITIVE_DATA_REQUEST',
      description: 'Requests sensitive credentials such as OTP or PIN',
      weight: 34,
    },
    {
      rule: 'URL_RISKY_TLD',
      description: 'Uses a top-level domain frequently abused in phishing campaigns',
      weight: 20,
    },
  ],
  tips: [
    'Never share OTPs or PINs over SMS.',
    'Open your official banking app directly.',
    'Report suspicious messages immediately.',
  ],
  reportedAsScam: false,
  reportNote: '',
};

describe('ResultCard', () => {
  test('renders risk score, level, category, reasons, and safety tips', () => {
    render(<ResultCard analysis={sampleAnalysis} />);

    expect(screen.getByText('High Risk')).toBeInTheDocument();
    expect(screen.getByText('Phishing / Credential Theft')).toBeInTheDocument();
    expect(screen.getByText('84')).toBeInTheDocument();
    expect(screen.getByText('+34')).toBeInTheDocument();
    expect(screen.getByText('Requests sensitive credentials such as OTP or PIN')).toBeInTheDocument();
    expect(screen.getByText('Never share OTPs or PINs over SMS.')).toBeInTheDocument();
  });

  test('renders fallback message when no suspicious triggers exist', () => {
    render(
      <ResultCard
        analysis={{
          ...sampleAnalysis,
          riskScore: 0,
          riskLevel: 'Low',
          category: 'Safe / Low Risk',
          reasons: [],
        }}
      />
    );

    expect(screen.getByText('Low Risk')).toBeInTheDocument();
    expect(
      screen.getByText('No suspicious text or link indicators were triggered.')
    ).toBeInTheDocument();
  });

  test('submits confirmed scam report with note', async () => {
    const user = userEvent.setup();
    const handleReport = vi.fn().mockResolvedValue(undefined);

    render(<ResultCard analysis={sampleAnalysis} onReport={handleReport} />);

    await user.click(screen.getByRole('button', { name: /report as confirmed scam/i }));
    await user.type(
      screen.getByPlaceholderText(/optional note/i),
      'Received on WhatsApp'
    );
    await user.click(screen.getByRole('button', { name: /confirm scam/i }));

    expect(handleReport).toHaveBeenCalledWith('abc123', 'Received on WhatsApp');
  });

  test('displays confirmed scam banner when already reported', () => {
    render(
      <ResultCard
        analysis={{
          ...sampleAnalysis,
          reportedAsScam: true,
          reportNote: 'Confirmed by user',
        }}
      />
    );

    expect(screen.getByText(/marked as confirmed scam/i)).toHaveTextContent('Confirmed by user');
  });
});
