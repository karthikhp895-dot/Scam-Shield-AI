export const RISK_THRESHOLDS = {
  HIGH: 60,
  MEDIUM: 30,
};

export const TEXT_RULES = [
  {
    id: 'SENSITIVE_DATA_REQUEST',
    category: 'Phishing / Credential Theft',
    weight: 34,
    description: 'Requests sensitive credentials such as OTP, PIN, password, card, or Aadhaar details',
    patterns: [
      /\botp\b/i,
      /\bone[\s-]?time[\s-]?password\b/i,
      /\b(atm\s*)?pin\b/i,
      /\bcvv\b/i,
      /\bpassword\b/i,
      /\bcard\s*(number|details)\b/i,
      /\baadh?aa?r\b/i,
      /\bpan\s*card\b/i,
      /\bbank\s*(account\s*)?details\b/i,
      /\bnet\s*banking\s*(id|password|pin)\b/i,
      /\bverify\s*(your\s*)?(card|account|identity)\b/i,
    ],
  },
  {
    id: 'URGENCY_THREAT',
    category: 'Urgency / Threat Scam',
    weight: 25,
    description: 'Uses urgent deadlines, threats, or fear of account suspension to pressure action',
    patterns: [
      /\burgent(ly)?\b/i,
      /\bimmediately\b/i,
      /\bact\s*now\b/i,
      /\bwithin\s*\d+\s*(hours?|hrs?|minutes?|mins?)\b/i,
      /\b(final|last)\s*(warning|notice|chance|reminder)\b/i,
      /\b(account|service|card|sim)\s*(will\s*be\s*)?(suspended|blocked|deactivated|terminated|closed|frozen)\b/i,
      /\blegal\s*action\b/i,
      /\barrest\s*warrant\b/i,
      /\bexpire(s|d)?\s*today\b/i,
    ],
  },
  {
    id: 'LOTTERY_PRIZE_SCAM',
    category: 'Lottery / Prize Scam',
    weight: 34,
    description: 'Promises unexpected lottery winnings, cash prizes, or free rewards',
    patterns: [
      /\b(won|winner)\b.*\b(lottery|prize|jackpot|reward|cash|gift)\b/i,
      /\b(lottery|jackpot|sweepstakes|bumper\s*prize)\b/i,
      /\bcongratulations[,!]?\s*(you('ve|\s*have)?\s*won|lucky\s*winner)\b/i,
      /\bclaim\s*(your\s*)?(prize|reward|winnings|cash|bonus)\b/i,
      /\bunclaimed\s*(funds|prize|money)\b/i,
      /\blucky\s*(draw|winner)\b/i,
    ],
  },
  {
    id: 'JOB_FEE_SCAM',
    category: 'Fake Job / Advance-Fee Scam',
    weight: 34,
    description: 'Offers unrealistic income or asks for upfront job registration or processing fees',
    patterns: [
      /\b(registration|processing|training|joining)\s*fee\b/i,
      /\bsecurity\s*deposit\b/i,
      /\brefundable\s*deposit\b/i,
      /\bpay\s*upfront\b/i,
      /\bguaranteed\s*(income|salary|earnings|job)\b/i,
      /\bearn\s*(rs\.?|inr|\$|usd)?\s*\d+[\d,]*\s*(daily|per\s*day|weekly|per\s*hour)\b/i,
      /\bwork\s*from\s*home\b.*\b(earn|salary|whatsapp|telegram)\b/i,
      /\bpart[\s-]?time\s*job\b.*\b(whatsapp|telegram|daily)\b/i,
    ],
  },
  {
    id: 'BANK_KYC_IMPERSONATION',
    category: 'Bank & KYC Impersonation',
    weight: 30,
    description: 'Impersonates a bank or payment service using KYC or account alert lures',
    patterns: [
      /\bkyc\s*(update|expired|pending|verification|suspended|incomplete)\b/i,
      /\bupdate\s*(your\s*)?kyc\b/i,
      /\b(sbi|hdfc|icici|axis\s*bank|kotak|rbi|paypal)\b.*\b(kyc|blocked|suspended|verify|alert|update|customer)\b/i,
      /\b(debit|credit)\s*card\s*(blocked|suspended|deactivated)\b/i,
    ],
  },
  {
    id: 'COURIER_IMPERSONATION',
    category: 'Courier / Delivery Scam',
    weight: 30,
    description: 'Impersonates a courier or postal service claiming a stuck parcel or delivery fee',
    patterns: [
      /\b(fedex|dhl|india\s*post|bluedart|delhivery|ups|usps)\b.*\b(parcel|package|customs|delivery|fee|hold|stuck)\b/i,
      /\b(parcel|package)\s*(is\s*)?(on\s*hold|stuck|detained|returned)\b/i,
      /\bcustoms\s*(clearance|duty|fee)\b/i,
      /\bdelivery\s*(failed|attempt)\b.*\b(reschedule|fee|address)\b/i,
    ],
  },
  {
    id: 'GOVT_IMPERSONATION',
    category: 'Government Impersonation',
    weight: 32,
    description: 'Impersonates government, tax, police, or regulatory authorities',
    patterns: [
      /\b(income\s*tax|tax\s*refund|irs|hmrc)\b.*\b(refund|notice|penalty|verify|claim|overdue)\b/i,
      /\b(cyber\s*crime|police\s*department|narcotics|customs\s*department|uidai)\b/i,
      /\b(pending\s*challan|e-?challan|court\s*summon|arrest\s*notice)\b/i,
      /\bgovernment\s*(grant|subsidy|scheme)\b.*\b(claim|apply|fee)\b/i,
    ],
  },
];

export const SHORTENER_DOMAINS = [
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'buff.ly',
  'rb.gy',
  'cutt.ly',
  'shorturl.at',
  'rebrand.ly',
  'tiny.cc',
];

export const RISKY_TLDS = [
  '.xyz',
  '.top',
  '.click',
  '.tk',
  '.ml',
  '.ga',
  '.cf',
  '.gq',
  '.work',
  '.zip',
  '.buzz',
  '.loan',
  '.icu',
  '.vip',
  '.club',
];

export const LOOKALIKE_BRANDS = [
  {
    brand: 'PayPal',
    officialDomains: ['paypal.com'],
    tokens: ['paypal', 'paypa1', 'paypai'],
  },
  {
    brand: 'Google',
    officialDomains: ['google.com', 'googleapis.com', 'googleusercontent.com'],
    tokens: ['google', 'g00gle', 'goog1e'],
  },
  {
    brand: 'Amazon',
    officialDomains: ['amazon.com', 'amazon.in', 'amazon.co.uk'],
    tokens: ['amazon', 'amaz0n', 'amzon'],
  },
  {
    brand: 'Apple',
    officialDomains: ['apple.com', 'icloud.com'],
    tokens: ['apple', 'app1e', 'icloud'],
  },
  {
    brand: 'Microsoft',
    officialDomains: ['microsoft.com', 'live.com', 'outlook.com'],
    tokens: ['microsoft', 'micr0soft', 'mircosoft'],
  },
  {
    brand: 'Netflix',
    officialDomains: ['netflix.com'],
    tokens: ['netflix', 'netf1ix'],
  },
  {
    brand: 'SBI',
    officialDomains: ['sbi.co.in', 'onlinesbi.sbi', 'onlinesbi.com'],
    tokens: ['onlinesbi', 'sbi-kyc', 'sbikyc', 'sb1'],
  },
  {
    brand: 'HDFC',
    officialDomains: ['hdfcbank.com'],
    tokens: ['hdfcbank', 'hdfc-kyc', 'hdfckyc', 'hdfc-verify'],
  },
  {
    brand: 'ICICI',
    officialDomains: ['icicibank.com'],
    tokens: ['icicibank', 'icici-kyc', 'icicikyc', 'icic1'],
  },
  {
    brand: 'FedEx',
    officialDomains: ['fedex.com'],
    tokens: ['fedex', 'fed3x'],
  },
  {
    brand: 'DHL',
    officialDomains: ['dhl.com'],
    tokens: ['dhl-express', 'dh1', 'dhlparcel'],
  },
];

export const URL_RULE_DETAILS = {
  IP_HOST: {
    rule: 'URL_IP_HOST',
    weight: 32,
    description: 'Uses a raw IP address instead of a registered domain name',
  },
  AT_SYMBOL: {
    rule: 'URL_AT_SYMBOL',
    weight: 32,
    description: 'Contains an "@" symbol in the URL, often used to disguise the real destination',
  },
  LOOKALIKE_BRAND: {
    rule: 'URL_LOOKALIKE_BRAND',
    weight: 35,
    description: 'Mimics a trusted brand name on an unofficial domain',
  },
  SHORTENED_URL: {
    rule: 'URL_SHORTENED',
    weight: 22,
    description: 'Uses a URL shortener that hides the true destination website',
  },
  RISKY_TLD: {
    rule: 'URL_RISKY_TLD',
    weight: 20,
    description: 'Uses a top-level domain frequently abused in phishing campaigns',
  },
  MANY_SUBDOMAINS: {
    rule: 'URL_MANY_SUBDOMAINS',
    weight: 18,
    description: 'Contains excessive subdomains that can obscure the actual host',
  },
  NO_HTTPS: {
    rule: 'URL_NO_HTTPS',
    weight: 12,
    description: 'Uses unencrypted HTTP instead of HTTPS',
  },
};

export const SAFETY_TIPS = {
  'Phishing / Credential Theft': [
    'Never share OTPs, PINs, passwords, CVV, or Aadhaar numbers over SMS, email, or unknown links.',
    'Banks and legitimate services never ask for your full password or PIN to verify your account.',
    'Open the official app or type the official website address manually instead of clicking message links.',
    'Enable two-factor authentication using an authenticator app where supported.',
  ],
  'Bank & KYC Impersonation': [
    'Verify any KYC or account suspension alert directly inside your official banking app or by calling the number on your card.',
    'Do not click shortened or unfamiliar links claiming your bank account will be blocked.',
    'Check the sender address or SMS header carefully before taking any action.',
    'Report suspicious banking messages to your bank fraud helpline immediately.',
  ],
  'Lottery / Prize Scam': [
    'Treat unexpected lottery wins or cash prizes you never entered as scams.',
    'Never pay a processing fee, tax, or deposit to claim a prize.',
    'Do not share bank details or identity documents to receive giveaway winnings.',
    'Block and report the sender on your messaging or email platform.',
  ],
  'Fake Job / Advance-Fee Scam': [
    'Legitimate employers do not charge registration, training, or security fees before hiring.',
    'Be cautious of unsolicited job offers on WhatsApp or Telegram promising high daily pay.',
    'Verify job openings directly on the company official careers website.',
    'Never send money or personal ID copies to unverified recruiters.',
  ],
  'Courier / Delivery Scam': [
    'Track packages only on the official courier website using the tracking number you received at checkout.',
    'Ignore unexpected messages asking for small customs or redelivery fees via unfamiliar links.',
    'Verify the domain name carefully before entering any address or payment card details.',
    'Contact the merchant directly if you are unsure about an order status.',
  ],
  'Government Impersonation': [
    'Government agencies do not demand urgent payments or threaten arrest through random SMS or messaging links.',
    'Always verify tax notices, challans, or ID updates on official .gov portals.',
    'Never share Aadhaar, PAN, or banking details with unverified callers or links.',
    'Report impersonation attempts to your national cybercrime portal.',
  ],
  'Urgency / Threat Scam': [
    'Pause and verify before reacting to urgent deadlines or threats of immediate account closure.',
    'Contact the organization through an independent, verified channel rather than replying directly.',
    'Avoid clicking links or downloading attachments from high-pressure messages.',
    'Keep your device and browser updated to block known phishing pages.',
  ],
  'Suspicious Link / Phishing': [
    'Do not open shortened or unfamiliar links without verifying where they lead.',
    'Check that the website uses HTTPS and matches the exact official domain of the brand.',
    'Avoid entering login credentials or payment details on sites reached from unsolicited messages.',
    'Use a reputable browser with phishing protection enabled.',
  ],
  'Safe / Low Risk': [
    'No major scam indicators were found, but always stay cautious with unexpected requests.',
    'Verify the sender identity before sharing personal, financial, or login information.',
    'Double-check the domain spelling and HTTPS padlock before signing into any website.',
  ],
};
