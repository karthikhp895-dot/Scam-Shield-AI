import { getUserStats } from '../services/statsService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getStats = asyncHandler(async (req, res) => {
  const stats = await getUserStats(req.user._id);

  res.status(200).json({
    success: true,
    data: stats,
  });
});
