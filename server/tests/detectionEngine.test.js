import { analyzeInput } from '../src/services/detectionEngine.js';
import { analyzeUrl, extractUrlsFromText } from '../src/services/urlAnalyzer.js';

describe('urlAnalyzer', () => {
  test('detects raw IP address host and missing HTTPS', () => {
    const result = analyzeUrl('http://192.168.1.50/verify');
    const rules = result.reasons.map((item) => item.rule);
    expect(result.isValidUrl).toBe(true);
    expect(rules).toContain('URL_IP_HOST');
    expect(rules).toContain('URL_NO_HTTPS');
  });

  test('detects shortened URLs', () => {
    const result = analyzeUrl('https://bit.ly/3xScamLink');
    expect(result.reasons.map((item) => item.rule)).toContain('URL_SHORTENED');
  });

  test('detects @ symbol credential obfuscation in URL', () => {
    const result = analyzeUrl('https://google.com@evil-login.com/auth');
    expect(result.reasons.map((item) => item.rule)).toContain('URL_AT_SYMBOL');
  });

  test('detects excessive subdomains while allowing normal two-part country TLDs', () => {
    const suspicious = analyzeUrl('https://login.secure.verify.account.example.com/path');
    const normal = analyzeUrl('https://www.amazon.co.uk/orders');
    expect(suspicious.reasons.map((item) => item.rule)).toContain('URL_MANY_SUBDOMAINS');
    expect(normal.reasons).toHaveLength(0);
  });

  test('detects lookalike brands and risky TLDs', () => {
    const result = analyzeUrl('https://paypa1-security.xyz/update');
    const rules = result.reasons.map((item) => item.rule);
    expect(rules).toContain('URL_LOOKALIKE_BRAND');
    expect(rules).toContain('URL_RISKY_TLD');
  });

  test('does not flag official brand domains as lookalikes', () => {
    const result = analyzeUrl('https://www.paypal.com/signin');
    expect(result.reasons).toHaveLength(0);
  });

  test('extracts URLs embedded in message text', () => {
    const urls = extractUrlsFromText('Click http://bit.ly/abc123 or https://example.xyz/pay.');
    expect(urls).toEqual(['http://bit.ly/abc123', 'https://example.xyz/pay']);
  });
});

describe('detectionEngine - 10 scam and 5 safe samples', () => {
  const scamSamples = [
    {
      name: 'Bank KYC + OTP + lookalike HTTP URL',
      inputText:
        'URGENT: Dear SBI customer, your KYC expired. Account will be suspended within 24 hours. Share OTP now.',
      inputUrl: 'http://sbi-kyc.xyz/login',
      expectedMinLevel: 'High',
    },
    {
      name: 'Lottery winner + shortened link',
      inputText: 'Congratulations! You won a lottery cash prize of $50,000. Claim your prize immediately.',
      inputUrl: 'https://bit.ly/claim-prize-99',
      expectedMinLevel: 'High',
    },
    {
      name: 'Fake job registration fee',
      inputText:
        'Work from home part-time job on WhatsApp earn 5000 daily. Pay registration fee to confirm your slot.',
      inputUrl: '',
      expectedMinLevel: 'Medium',
    },
    {
      name: 'Courier parcel + IP host',
      inputText: 'FedEx parcel is on hold due to unpaid customs fee. Act now.',
      inputUrl: 'http://192.168.10.25/pay',
      expectedMinLevel: 'High',
    },
    {
      name: 'Government tax refund impersonation + risky TLD',
      inputText: 'Income tax refund notice: verify your bank details immediately to claim overdue refund.',
      inputUrl: 'http://tax-refund-claim.top/verify',
      expectedMinLevel: 'High',
    },
    {
      name: 'PayPal lookalike + @ symbol + many subdomains',
      inputText: 'Verify your card details now.',
      inputUrl: 'https://paypal.com@a.b.c.paypa1-support.click/signin',
      expectedMinLevel: 'High',
    },
    {
      name: 'Credential theft requesting PIN and Aadhaar',
      inputText: 'Please enter your ATM PIN, CVV, and Aadhaar number to keep your card active.',
      inputUrl: '',
      expectedMinLevel: 'Medium',
    },
    {
      name: 'Account suspension threat with URL shortener',
      inputText: 'Final warning: your service will be suspended today unless verified immediately.',
      inputUrl: 'https://tinyurl.com/verify-now',
      expectedMinLevel: 'Medium',
    },
    {
      name: 'Amazon lookalike prize link',
      inputText: 'You are a lucky winner! Claim reward now.',
      inputUrl: 'http://amaz0n-rewards.buzz/gift',
      expectedMinLevel: 'High',
    },
    {
      name: 'Police cyber crime impersonation threat',
      inputText: 'Cyber crime arrest warrant issued. Legal action within 12 hours unless you pay fine.',
      inputUrl: 'http://govt-challan.icu/pay',
      expectedMinLevel: 'High',
    },
  ];

  const safeSamples = [
    {
      name: 'Friendly coffee plan',
      inputText: 'Hey, are we still meeting for coffee tomorrow at 5 PM?',
      inputUrl: '',
    },
    {
      name: 'Work standup reminder',
      inputText: 'Please review the attached sprint notes before Friday morning standup.',
      inputUrl: '',
    },
    {
      name: 'Official MDN documentation link',
      inputText: 'Here is the JavaScript reference we discussed in class.',
      inputUrl: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
    },
    {
      name: 'Official Amazon order update',
      inputText: 'Your package has been delivered to your front porch.',
      inputUrl: 'https://www.amazon.in/orders',
    },
    {
      name: 'Official PayPal help center',
      inputText: 'Read the official security guidelines in the help center.',
      inputUrl: 'https://www.paypal.com/us/smarthelp/home',
    },
  ];

  test.each(scamSamples)('flags scam sample: $name', ({ inputText, inputUrl, expectedMinLevel }) => {
    const result = analyzeInput({ inputText, inputUrl });
    expect(result.riskScore).toBeGreaterThanOrEqual(30);
    expect(result.riskScore).toBeLessThanOrEqual(100);
    if (expectedMinLevel === 'High') {
      expect(result.riskLevel).toBe('High');
    } else {
      expect(['Medium', 'High']).toContain(result.riskLevel);
    }
    expect(result.reasons.length).toBeGreaterThan(0);
    expect(result.tips.length).toBeGreaterThanOrEqual(3);
    expect(result.tips.length).toBeLessThanOrEqual(5);
  });

  test.each(safeSamples)('treats safe sample as Low risk: $name', ({ inputText, inputUrl }) => {
    const result = analyzeInput({ inputText, inputUrl });
    expect(result.riskLevel).toBe('Low');
    expect(result.riskScore).toBeLessThan(30);
    expect(result.category).toBe('Safe / Low Risk');
    expect(result.tips.length).toBeGreaterThanOrEqual(3);
    expect(result.tips.length).toBeLessThanOrEqual(5);
  });
});
