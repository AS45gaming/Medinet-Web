import express from 'express';
import SearchMonitoringService from '../services/SearchMonitoringService.js';
import OutbreakAlert from '../models/OutbreakAlert.js';
import SearchTracking from '../models/SearchTracking.js';

const router = express.Router();

/**
 * Track a user search
 * POST /api/search-monitoring/track
 */
router.post('/track', async (req, res) => {
  try {
    const { 
      userId, 
      searchQuery, 
      location, 
      source = 'search_bar' 
    } = req.body;

    if (!userId || !searchQuery) {
      return res.status(400).json({
        success: false,
        error: 'userId and searchQuery are required'
      });
    }

    const result = await SearchMonitoringService.trackSearch({
      userId,
      searchQuery,
      location,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent'),
      source
    });

    // If alerts were triggered, broadcast via Socket.IO
    if (result.alertsTriggered && req.app.get('io')) {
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

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('❌ Error tracking search:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Get all active alerts
 * GET /api/search-monitoring/alerts
 */
router.get('/alerts', async (req, res) => {
  try {
    const { status, severity, limit = 50 } = req.query;

    const filter = {};
    if (status) filter.status = status;
    if (severity) filter.severity = severity;
    if (status !== 'all') {
      filter.dismissed = false;
    }

    const alerts = await OutbreakAlert.find(filter)
      .sort({ severity: -1, lastUpdated: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: alerts
    });
  } catch (error) {
    console.error('❌ Error fetching alerts:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Get alert statistics
 * GET /api/search-monitoring/stats
 */
router.get('/stats', async (req, res) => {
  try {
    const stats = await SearchMonitoringService.getAlertStatistics();
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('❌ Error fetching stats:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Get search trends for an area
 * GET /api/search-monitoring/trends/:area
 */
router.get('/trends/:area', async (req, res) => {
  try {
    const { area } = req.params;
    const { hours = 24 } = req.query;

    const trends = await SearchMonitoringService.getSearchTrends(
      area, 
      parseInt(hours)
    );

    res.json({
      success: true,
      data: trends
    });
  } catch (error) {
    console.error('❌ Error fetching trends:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Dismiss an alert
 * PATCH /api/search-monitoring/alerts/:alertId/dismiss
 */
router.patch('/alerts/:alertId/dismiss', async (req, res) => {
  try {
    const { alertId } = req.params;

    const alert = await SearchMonitoringService.dismissAlert(alertId);

    if (!alert) {
      return res.status(404).json({
        success: false,
        error: 'Alert not found'
      });
    }

    // Broadcast via Socket.IO
    if (req.app.get('io')) {
      req.app.get('io').emit('alert-dismissed', {
        type: 'alert_dismissed',
        alertId: alert.alertId
      });
    }

    res.json({
      success: true,
      data: alert,
      message: 'Alert dismissed successfully'
    });
  } catch (error) {
    console.error('❌ Error dismissing alert:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Resolve an alert
 * PATCH /api/search-monitoring/alerts/:alertId/resolve
 */
router.patch('/alerts/:alertId/resolve', async (req, res) => {
  try {
    const { alertId } = req.params;
    const { resolvedBy = 'admin' } = req.body;

    const alert = await SearchMonitoringService.resolveAlert(alertId, resolvedBy);

    if (!alert) {
      return res.status(404).json({
        success: false,
        error: 'Alert not found'
      });
    }

    // Broadcast via Socket.IO
    if (req.app.get('io')) {
      req.app.get('io').emit('alert-resolved', {
        type: 'alert_resolved',
        alertId: alert.alertId
      });
    }

    res.json({
      success: true,
      data: alert,
      message: 'Alert resolved successfully'
    });
  } catch (error) {
    console.error('❌ Error resolving alert:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Get recent searches
 * GET /api/search-monitoring/searches
 */
router.get('/searches', async (req, res) => {
  try {
    const { 
      area, 
      type, 
      limit = 100,
      hours = 24 
    } = req.query;

    const filter = {
      timestamp: { 
        $gte: new Date(Date.now() - parseInt(hours) * 60 * 60 * 1000) 
      }
    };

    if (area) filter['location.area'] = area;
    if (type) filter.searchType = type;

    const searches = await SearchTracking.find(filter)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: searches
    });
  } catch (error) {
    console.error('❌ Error fetching searches:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * Get dashboard data
 * GET /api/search-monitoring/dashboard
 */
router.get('/dashboard', async (req, res) => {
  try {
    const [alerts, stats, recentSearches] = await Promise.all([
      SearchMonitoringService.getActiveAlerts(),
      SearchMonitoringService.getAlertStatistics(),
      SearchTracking.find({ 
        searchType: 'disease',
        timestamp: { 
          $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) 
        }
      })
      .sort({ timestamp: -1 })
      .limit(20)
    ]);

    // Get top affected areas
    const areaStats = await SearchTracking.aggregate([
      {
        $match: {
          searchType: 'disease',
          timestamp: { 
            $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) 
          }
        }
      },
      {
        $group: {
          _id: '$location.area',
          searchCount: { $sum: 1 },
          uniqueUsers: { $addToSet: '$userId' }
        }
      },
      {
        $project: {
          area: '$_id',
          searchCount: 1,
          userCount: { $size: '$uniqueUsers' },
          _id: 0
        }
      },
      {
        $sort: { searchCount: -1 }
      },
      {
        $limit: 10
      }
    ]);

    res.json({
      success: true,
      data: {
        alerts,
        stats,
        recentSearches,
        topAreas: areaStats
      }
    });
  } catch (error) {
    console.error('❌ Error fetching dashboard data:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

export default router;





