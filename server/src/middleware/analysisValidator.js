import { body, param, query } from 'express-validator';

const isValidUrlFormat = (value) => {
  const trimmed = value.trim();
  if (!trimmed) {
    return true;
  }
  if (/\s/.test(trimmed)) {
    throw new Error('URL must not contain spaces');
  }
  const hasScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed);
  const candidate = hasScheme ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if (!parsed.hostname || (!parsed.hostname.includes('.') && !parsed.hostname.startsWith('['))) {
      throw new Error('Please provide a valid URL or domain');
    }
    return true;
  } catch {
    throw new Error('Please provide a valid URL');
  }
};

export const analyzeValidation = [
  body('inputText')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('Input text must be a string')
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Input text cannot exceed 5000 characters'),
  body('inputUrl')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('Input URL must be a string')
    .trim()
    .isLength({ max: 2048 })
    .withMessage('Input URL cannot exceed 2048 characters')
    .custom(isValidUrlFormat),
  body().custom((_value, { req }) => {
    const text = typeof req.body.inputText === 'string' ? req.body.inputText.trim() : '';
    const url = typeof req.body.inputUrl === 'string' ? req.body.inputUrl.trim() : '';
    if (!text && !url) {
      throw new Error('Please provide a message text or a URL to analyze');
    }
    return true;
  }),
];

export const listAnalysesValidation = [
  query('page')
    .optional({ values: 'falsy' })
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional({ values: 'falsy' })
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),
  query('risk')
    .optional({ values: 'falsy' })
    .isIn(['Low', 'Medium', 'High'])
    .withMessage('Risk filter must be Low, Medium, or High'),
];

export const analysisIdValidation = [
  param('id').isMongoId().withMessage('Invalid analysis ID'),
];

export const reportAnalysisValidation = [
  param('id').isMongoId().withMessage('Invalid analysis ID'),
  body('reportNote')
    .optional({ values: 'falsy' })
    .isString()
    .withMessage('Report note must be a string')
    .trim()
    .isLength({ max: 500 })
    .withMessage('Report note cannot exceed 500 characters'),
  body('reportedAsScam')
    .optional()
    .isBoolean()
    .withMessage('reportedAsScam must be a boolean'),
];
