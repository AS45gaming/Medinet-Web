import express from 'express';
import AreaAlert from './models/AreaAlert.js';
import Conversation from './Conversation.js';
import SymptomReport from './SymptomReport.js';

const router = express.Router();

// Get area alert statistics  
router.get('/stats', async (req, res) => {
  try {
    const activeAlerts = await AreaAlert.find({ status: 'active' });
    const areaStats = await getAreaWiseStats();
    const totalConversations = await Conversation.countDocuments();
    
    res.json({
      success: true,
      data: {
        active_area_alerts: activeAlerts.length,
        total_conversations: totalConversations,
        area_stats: areaStats,
        alerts: activeAlerts
      }
    });
  } catch (error) {
    console.error('Error fetching area alert stats:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get all area alerts with optional status filter
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    
    const alerts = await AreaAlert.find(filter).sort({ lastReported: -1 });
    
    res.json({
      success: true,
      data: alerts
    });
  } catch (error) {
    console.error('Error fetching area alerts:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Dismiss an area alert
router.patch('/:id/dismiss', async (req, res) => {
  try {
    const alert = await AreaAlert.findByIdAndUpdate(
      req.params.id,
      {
        dismissed: true,
        dismissedAt: new Date()
      },
      { new: true }
    );

    if (!alert) {
      return res.status(404).json({
        success: false,
        error: 'Alert not found'
      });
    }

    // Broadcast dismissal via WebSocket
    if (req.app.get('io')) {
      req.app.get('io').emit('alert_dismissed', {
        type: 'area_alert_dismissed',
        alertId: alert._id
      });
    }

    res.json({
      success: true,
      data: alert,
      message: 'Alert dismissed successfully'
    });
  } catch (error) {
    console.error('Error dismissing area alert:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Resolve an area alert
router.patch('/:id/resolve', async (req, res) => {
  try {
    const alert = await AreaAlert.findByIdAndUpdate(
      req.params.id,
      {
        status: 'resolved',
        resolved: true,
        resolvedAt: new Date()
      },
      { new: true }
    );

    if (!alert) {
      return res.status(404).json({
        success: false,
        error: 'Alert not found'
      });
    }

    // Broadcast resolution via WebSocket
    if (req.app.get('io')) {
      req.app.get('io').emit('alert_resolved', {
        type: 'area_alert_resolved',
        alertId: alert._id
      });
    }

    res.json({
      success: true,
      data: alert,
      message: 'Alert resolved successfully'
    });
  } catch (error) {
    console.error('Error resolving area alert:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get area-wise conversation history
router.get('/conversations', async (req, res) => {
  try {
    const { area, limit = 50 } = req.query;
    
    let filter = {};
    if (area) {
      filter['location.area'] = area;
    }
    
    const conversations = await Conversation.find(filter)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit));
      
    res.json({
      success: true,
      data: conversations
    });
  } catch (error) {
    console.error('Error fetching area conversations:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Helper function to get area-wise statistics
async function getAreaWiseStats() {
  try {
    const stats = await Conversation.aggregate([
      {
        $match: {
          'location.area': { $exists: true, $ne: null }
        }
      },
      {
        $group: {
          _id: '$location.area',
          totalReports: { $sum: 1 },
          uniqueUserCount: { $addToSet: '$userId' },
          lastReport: { $max: '$timestamp' }
        }
      },
      {
        $project: {
          area: '$_id',
          totalReports: 1,
          uniqueUserCount: { $size: '$uniqueUserCount' },
          lastReport: 1,
          _id: 0
        }
      },
      {
        $sort: { totalReports: -1 }
      }
    ]);

    // Enhance with spike level calculation
    const enhancedStats = stats.map(stat => {
      let spikeLevel = 'NO_SPIKE';
      if (stat.totalReports > 20) spikeLevel = 'HIGH_SPIKE';
      else if (stat.totalReports > 10) spikeLevel = 'MEDIUM_SPIKE';
      else if (stat.totalReports > 5) spikeLevel = 'LOW_SPIKE';
      
      return {
        ...stat,
        spikeLevel
      };
    });

    return enhancedStats;
  } catch (error) {
    console.error('Error calculating area stats:', error);
    return [];
  }
}

export default router;