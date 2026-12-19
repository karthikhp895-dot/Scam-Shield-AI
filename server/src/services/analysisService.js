import { Analysis } from '../models/Analysis.js';
import { AppError } from '../utils/AppError.js';
import { analyzeInput } from './detectionEngine.js';

export const createAnalysis = async ({ userId, inputText = '', inputUrl = '' }) => {
  const cleanText = inputText.trim();
  const cleanUrl = inputUrl.trim();
  const result = analyzeInput({ inputText: cleanText, inputUrl: cleanUrl });

  const analysis = await Analysis.create({
    user: userId,
    inputText: cleanText,
    inputUrl: cleanUrl,
    riskScore: result.riskScore,
    riskLevel: result.riskLevel,
    category: result.category,
    reasons: result.reasons,
    tips: result.tips,
  });

  return analysis;
};

export const getAnalyses = async ({ userId, page = 1, limit = 10, risk = '' }) => {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 10));
  const filter = { user: userId };

  if (risk) {
    filter.riskLevel = risk;
  }

  const skip = (safePage - 1) * safeLimit;
  const [analyses, total] = await Promise.all([
    Analysis.find(filter).sort({ createdAt: -1 }).skip(skip).limit(safeLimit),
    Analysis.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / safeLimit));

  return {
    analyses,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages,
    },
  };
};

export const getAnalysisById = async ({ userId, analysisId }) => {
  const analysis = await Analysis.findOne({ _id: analysisId, user: userId });

  if (!analysis) {
    throw new AppError('Analysis not found', 404);
  }

  return analysis;
};

export const deleteAnalysisById = async ({ userId, analysisId }) => {
  const deleted = await Analysis.findOneAndDelete({ _id: analysisId, user: userId });

  if (!deleted) {
    throw new AppError('Analysis not found', 404);
  }

  return deleted;
};

export const reportAnalysisAsScam = async ({
  userId,
  analysisId,
  reportNote = '',
  reportedAsScam = true,
}) => {
  const updated = await Analysis.findOneAndUpdate(
    { _id: analysisId, user: userId },
    {
      reportedAsScam: Boolean(reportedAsScam),
      reportNote: typeof reportNote === 'string' ? reportNote.trim() : '',
    },
    { new: true, runValidators: true }
  );

  if (!updated) {
    throw new AppError('Analysis not found', 404);
  }

  return updated;
};
