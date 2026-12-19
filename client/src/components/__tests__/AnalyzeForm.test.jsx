import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { AnalyzeForm } from '../AnalyzeForm.jsx';

describe('AnalyzeForm', () => {
  test('shows validation error when submitted with empty inputs', async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn();

    render(<AnalyzeForm onSubmit={handleSubmit} />);

    await user.click(screen.getByRole('button', { name: /analyze now/i }));

    expect(
      screen.getByRole('alert')
    ).toHaveTextContent('Please paste a message, email, or URL to analyze.');
    expect(handleSubmit).not.toHaveBeenCalled();
  });

  test('shows validation error for malformed URL', async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn();

    render(<AnalyzeForm onSubmit={handleSubmit} />);

    await user.type(screen.getByLabelText(/suspicious url/i), 'not a valid url');
    await user.click(screen.getByRole('button', { name: /analyze now/i }));

    expect(screen.getByRole('alert')).toHaveTextContent('Please enter a valid URL without spaces.');
    expect(handleSubmit).not.toHaveBeenCalled();
  });

  test('submits trimmed text and URL when form is valid', async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn().mockResolvedValue(undefined);

    render(<AnalyzeForm onSubmit={handleSubmit} />);

    await user.type(screen.getByLabelText(/message or email text/i), '  Share your OTP now  ');
    await user.type(screen.getByLabelText(/suspicious url/i), '  http://sbi-kyc.xyz  ');
    await user.click(screen.getByRole('button', { name: /analyze now/i }));

    expect(handleSubmit).toHaveBeenCalledWith({
      inputText: 'Share your OTP now',
      inputUrl: 'http://sbi-kyc.xyz',
    });
  });

  test('fills sample values and disables button while loading', async () => {
    const user = userEvent.setup();
    const { rerender } = render(<AnalyzeForm onSubmit={vi.fn()} loading={false} />);

    await user.click(screen.getByRole('button', { name: /phishing sms/i }));
    expect(screen.getByLabelText(/message or email text/i).value).toContain('SBI customer');

    rerender(<AnalyzeForm onSubmit={vi.fn()} loading={true} />);
    expect(screen.getByRole('button', { name: /analyzing.../i })).toBeDisabled();
  });
});
