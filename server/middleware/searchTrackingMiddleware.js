import SearchMonitoringService from '../services/SearchMonitoringService.js';

/**
 * Middleware to automatically track searches
 * Can be applied to any search endpoint
 */
export const trackSearch = async (req, res, next) => {
  // Store original json method
  const originalJson = res.json.bind(res);

  // Override res.json to intercept response
  res.json = function(data) {
    // Track the search asynchronously (don't block response)
    if (req.body.query || req.body.searchQuery || req.query.q || req.query.search) {
      const searchQuery = req.body.query || req.body.searchQuery || req.query.q || req.query.search;
      const userId = req.user?.id || req.user?._id || req.body.userId || req.headers['x-user-id'] || req.ip;
      const location = req.body.location || req.body.userLocation || null;

      // Track in background
      SearchMonitoringService.trackSearch({
        userId,
        searchQuery,
        location,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
        source: req.body.source || 'search_bar'
      })
      .then(result => {
        if (result.alertsTriggered && req.app.get('io')) {
          // Broadcast new alerts
          result.alerts.forEach(alert => {
            req.app.get('io').emit('outbreak-alert', {
              type: 'new_outbreak_alert',
              alert: {
                id: alert._id,
                alertId: alert.alertId,
                title: alert.title,
                severity: alert.severity,
                time: 'Just now',
                timestamp: Date.now(),
                desc: alert.desc,
                dismissed: false,
                resolved: false,
                location: alert.location.area,
                affectedUsers: alert.affectedUsers.length,
                source: alert.source,
                type: alert.type,
                disease: alert.diseaseKeyword,
                riskLevel: alert.riskLevel,
                state: alert.location.state,
                district: alert.location.district,
                recommendations: alert.recommendations
              }
            });
          });
        }
      })
      .catch(err => {
        console.error('⚠️ Background search tracking failed:', err.message);
        // Don't throw error - tracking should not break the main request
      });
    }

    // Call original json method
    return originalJson(data);
  };

  next();
};

export default trackSearch;






