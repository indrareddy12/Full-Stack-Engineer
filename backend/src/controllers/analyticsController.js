const db = require('../db');

/**
 * Fetch dashboard KPIs and aggregated metrics
 */
async function getKPIs(req, res, next) {
  try {
    // Run an aggregation query in PostgreSQL
    const queryText = `
      SELECT 
        COUNT(*) AS total_calls,
        COALESCE(SUM(duration), 0) AS total_duration,
        COALESCE(ROUND(AVG(CASE WHEN status = 'completed' THEN duration ELSE NULL END)), 0) AS avg_duration,
        COUNT(CASE WHEN sentiment = 'Positive' THEN 1 END) AS positive_count,
        COUNT(CASE WHEN sentiment = 'Neutral' THEN 1 END) AS neutral_count,
        COUNT(CASE WHEN sentiment = 'Negative' THEN 1 END) AS negative_count
      FROM calls
    `;

    const result = await db.query(queryText);
    const stats = result.rows[0];

    // Format fields for frontend integration
    res.json({
      success: true,
      data: {
        totalCalls: parseInt(stats.total_calls || '0', 10),
        totalDurationMinutes: Math.round(parseInt(stats.total_duration || '0', 10) / 60),
        averageDurationSeconds: parseInt(stats.avg_duration || '0', 10),
        sentimentBreakdown: {
          positive: parseInt(stats.positive_count || '0', 10),
          neutral: parseInt(stats.neutral_count || '0', 10),
          negative: parseInt(stats.negative_count || '0', 10),
        }
      }
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getKPIs
};
