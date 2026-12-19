import {
  LOOKALIKE_BRANDS,
  RISKY_TLDS,
  SHORTENER_DOMAINS,
  URL_RULE_DETAILS,
} from './rules.js';

const TWO_PART_SUFFIX_PATTERN = /\.(co|com|org|net|gov|edu|ac)\.[a-z]{2}$/;
const URL_IN_TEXT_PATTERN = /https?:\/\/[^\s<>"')]+/gi;

const isIpAddress = (hostname) => {
  const ipv4Pattern = /^(\d{1,3}\.){3}\d{1,3}$/;
  if (ipv4Pattern.test(hostname)) {
    return hostname.split('.').every((octet) => Number(octet) >= 0 && Number(octet) <= 255);
  }
  return hostname.startsWith('[') && hostname.endsWith(']');
};

const countSubdomains = (hostname) => {
  const labels = hostname.split('.').filter(Boolean);
  if (labels.length <= 2) {
    return 0;
  }
  const hasTwoPartSuffix = TWO_PART_SUFFIX_PATTERN.test(hostname);
  const rootLabelCount = hasTwoPartSuffix ? 3 : 2;
  return Math.max(0, labels.length - rootLabelCount);
};

const findLookalikeBrand = (hostname) => {
  for (const entry of LOOKALIKE_BRANDS) {
    const isOfficial = entry.officialDomains.some(
      (domain) => hostname === domain || hostname.endsWith(`.${domain}`)
    );
    if (isOfficial) {
      continue;
    }
    const matchedToken = entry.tokens.some((token) => hostname.includes(token));
    if (matchedToken) {
      return entry.brand;
    }
  }
  return null;
};

export const extractUrlsFromText = (text) => {
  if (!text || typeof text !== 'string') {
    return [];
  }
  const matches = text.match(URL_IN_TEXT_PATTERN) || [];
  return matches.map((url) => url.replace(/[.,!?;:]+$/, ''));
};

export const analyzeUrl = (rawUrl) => {
  if (!rawUrl || typeof rawUrl !== 'string' || !rawUrl.trim()) {
    return { isValidUrl: false, normalizedUrl: '', reasons: [] };
  }

  const trimmed = rawUrl.trim();
  const hasHttpScheme = /^http:\/\//i.test(trimmed);
  const hasAnyScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed);
  const candidate = hasAnyScheme ? trimmed : `https://${trimmed}`;

  let parsed;
  try {
    parsed = new URL(candidate);
  } catch {
    return { isValidUrl: false, normalizedUrl: trimmed, reasons: [] };
  }

  const hostname = parsed.hostname.toLowerCase();
  if (!hostname) {
    return { isValidUrl: false, normalizedUrl: trimmed, reasons: [] };
  }

  const reasons = [];

  if (parsed.username || parsed.password) {
    reasons.push({ ...URL_RULE_DETAILS.AT_SYMBOL });
  }

  if (isIpAddress(hostname)) {
    reasons.push({ ...URL_RULE_DETAILS.IP_HOST });
  } else {
    const lookalikeBrand = findLookalikeBrand(hostname);
    if (lookalikeBrand) {
      reasons.push({
        ...URL_RULE_DETAILS.LOOKALIKE_BRAND,
        description: `Mimics ${lookalikeBrand} on an unofficial domain (${hostname})`,
      });
    }

    const isShortener = SHORTENER_DOMAINS.some(
      (domain) => hostname === domain || hostname.endsWith(`.${domain}`)
    );
    if (isShortener) {
      reasons.push({ ...URL_RULE_DETAILS.SHORTENED_URL });
    }

    const hasRiskyTld = RISKY_TLDS.some((tld) => hostname.endsWith(tld));
    if (hasRiskyTld) {
      reasons.push({ ...URL_RULE_DETAILS.RISKY_TLD });
    }

    if (countSubdomains(hostname) >= 3) {
      reasons.push({ ...URL_RULE_DETAILS.MANY_SUBDOMAINS });
    }
  }

  if (hasHttpScheme) {
    reasons.push({ ...URL_RULE_DETAILS.NO_HTTPS });
  }

  return {
    isValidUrl: true,
    normalizedUrl: parsed.href,
    reasons,
  };
};
