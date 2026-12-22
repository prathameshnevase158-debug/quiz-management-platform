import {
  getAnalyticsService,
} from "../services/analyticsService.js";

//////////////////////////////////////////////////////
// Get Analytics
//////////////////////////////////////////////////////

export const getAnalytics = async (req, res) => {
  try {
    const analytics =
      await getAnalyticsService();

    return res.status(200).json({
      success: true,
      analytics,
    });
  } catch (error) {
    console.error(
      "Get Analytics Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Failed to fetch analytics",
    });
  }
};
