import { RISK_THRESHOLDS, SAFETY_TIPS, TEXT_RULES } from './rules.js';
import { analyzeUrl, extractUrlsFromText } from './urlAnalyzer.js';

const evaluateTextRules = (text) => {
  if (!text) {
    return [];
  }

  const matched = [];
  for (const rule of TEXT_RULES) {
    const hasMatch = rule.patterns.some((pattern) => pattern.test(text));
    if (hasMatch) {
      matched.push({
        rule: rule.id,
        description: rule.description,
        weight: rule.weight,
        category: rule.category,
      });
    }
  }
  return matched;
};

const evaluateUrls = (inputUrl, inputText) => {
  const urlsToCheck = [];
  if (inputUrl) {
    urlsToCheck.push(inputUrl);
  }
  for (const extracted of extractUrlsFromText(inputText)) {
    if (!urlsToCheck.includes(extracted)) {
      urlsToCheck.push(extracted);
    }
  }

  const uniqueByRule = new Map();
  for (const url of urlsToCheck) {
    const { reasons } = analyzeUrl(url);
    for (const reason of reasons) {
      const existing = uniqueByRule.get(reason.rule);
      if (!existing || reason.weight > existing.weight) {
        uniqueByRule.set(reason.rule, {
          ...reason,
          category: 'Suspicious Link / Phishing',
        });
      }
    }
  }

  return Array.from(uniqueByRule.values());
};

const determineRiskLevel = (score) => {
  if (score >= RISK_THRESHOLDS.HIGH) {
    return 'High';
  }
  if (score >= RISK_THRESHOLDS.MEDIUM) {
    return 'Medium';
  }
  return 'Low';
};

const determineCategory = (riskLevel, textMatches, urlMatches) => {
  if (riskLevel === 'Low') {
    return 'Safe / Low Risk';
  }
  if (textMatches.length > 0) {
    const sorted = [...textMatches].sort((a, b) => b.weight - a.weight);
    return sorted[0].category;
  }
  if (urlMatches.length > 0) {
    return 'Suspicious Link / Phishing';
  }
  return 'Safe / Low Risk';
};

export const analyzeInput = ({ inputText = '', inputUrl = '' }) => {
  const cleanText = typeof inputText === 'string' ? inputText.trim() : '';
  const cleanUrl = typeof inputUrl === 'string' ? inputUrl.trim() : '';

  const textMatches = evaluateTextRules(cleanText);
  const urlMatches = evaluateUrls(cleanUrl, cleanText);
  const allMatches = [...textMatches, ...urlMatches];

  const totalWeight = allMatches.reduce((sum, item) => sum + item.weight, 0);
  const riskScore = Math.min(100, Math.max(0, totalWeight));
  const riskLevel = determineRiskLevel(riskScore);
  const category = determineCategory(riskLevel, textMatches, urlMatches);
  const reasons = allMatches.map(({ rule, description, weight }) => ({
    rule,
    description,
    weight,
  }));
  const tips = SAFETY_TIPS[category] || SAFETY_TIPS['Safe / Low Risk'];

  return {
    riskScore,
    riskLevel,
    category,
    reasons,
    tips,
  };
};
