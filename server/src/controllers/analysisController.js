import {
  createAnalysis,
  deleteAnalysisById,
  getAnalyses,
  getAnalysisById,
  reportAnalysisAsScam,
} from '../services/analysisService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const analyzeContent = asyncHandler(async (req, res) => {
  const { inputText = '', inputUrl = '' } = req.body;
  const analysis = await createAnalysis({
    userId: req.user._id,
    inputText,
    inputUrl,
  });

  res.status(201).json({
    success: true,
    data: { analysis },
  });
});

export const getHistory = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, risk = '' } = req.query;
  const result = await getAnalyses({
    userId: req.user._id,
    page,
    limit,
    risk,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getSingleAnalysis = asyncHandler(async (req, res) => {
  const analysis = await getAnalysisById({
    userId: req.user._id,
    analysisId: req.params.id,
  });

  res.status(200).json({
    success: true,
    data: { analysis },
  });
});

export const removeAnalysis = asyncHandler(async (req, res) => {
  await deleteAnalysisById({
    userId: req.user._id,
    analysisId: req.params.id,
  });

  res.status(200).json({
    success: true,
    message: 'Analysis deleted successfully',
  });
});

export const markReportedScam = asyncHandler(async (req, res) => {
  const { reportNote = '', reportedAsScam = true } = req.body;
  const analysis = await reportAnalysisAsScam({
    userId: req.user._id,
    analysisId: req.params.id,
    reportNote,
    reportedAsScam,
  });

  res.status(200).json({
    success: true,
    data: { analysis },
  });
});
