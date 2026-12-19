import mongoose from 'mongoose';
import { Analysis } from '../models/Analysis.js';

export const getUserStats = async (userId) => {
  const objectUserId = new mongoose.Types.ObjectId(userId);

  const [aggregated] = await Analysis.aggregate([
    { $match: { user: objectUserId } },
    {
      $facet: {
        summary: [
          {
            $group: {
              _id: null,
              totalChecks: { $sum: 1 },
              reportedCount: {
                $sum: { $cond: ['$reportedAsScam', 1, 0] },
              },
              averageScore: { $avg: '$riskScore' },
            },
          },
        ],
        riskCounts: [
          {
            $group: {
              _id: '$riskLevel',
              count: { $sum: 1 },
            },
          },
        ],
        topCategories: [
          {
            $group: {
              _id: '$category',
              count: { $sum: 1 },
            },
          },
          { $sort: { count: -1, _id: 1 } },
          { $limit: 5 },
          {
            $project: {
              _id: 0,
              category: '$_id',
              count: 1,
            },
          },
        ],
      },
    },
  ]);

  const summary = aggregated?.summary?.[0] || {
    totalChecks: 0,
    reportedCount: 0,
    averageScore: 0,
  };

  const riskBreakdown = { Low: 0, Medium: 0, High: 0 };
  for (const item of aggregated?.riskCounts || []) {
    if (item._id in riskBreakdown) {
      riskBreakdown[item._id] = item.count;
    }
  }

  return {
    totalChecks: summary.totalChecks,
    reportedCount: summary.reportedCount,
    averageScore: Math.round(summary.averageScore || 0),
    riskBreakdown,
    topCategories: aggregated?.topCategories || [],
  };
};
