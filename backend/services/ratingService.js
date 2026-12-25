const mongoose = require('mongoose');
const Review = require('../models/Review');
const Worker = require('../models/Worker');

async function recalculateWorkerRating(workerId) {
  const stats = await Review.aggregate([
    { $match: { workerId: new mongoose.Types.ObjectId(workerId) } },
    {
      $group: {
        _id: '$workerId',
        averageRating: { $avg: '$rating' },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  const averageRating = stats.length ? Number(stats[0].averageRating.toFixed(2)) : 0;
  const reviewCount = stats.length ? stats[0].reviewCount : 0;

  await Worker.findByIdAndUpdate(workerId, { averageRating, reviewCount });
  return { averageRating, reviewCount };
}

module.exports = { recalculateWorkerRating };
