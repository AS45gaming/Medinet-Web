import { Server } from 'socket.io';
import AreaAlert from '../chatbot/AreaAlert.js';

function initializeAlertSocket(server) {
  const io = new Server(server, {
    cors: {
      origin: ["http://localhost:4000", "http://localhost:5172", "http://localhost:5220"], // Added admin dashboard port
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket) => {
    console.log('🔔 Admin connected for real-time area alerts');

    // Send current active area alerts when admin connects
    socket.on('get_area_alerts', async () => {
      try {
        const alerts = await AreaAlert.find({ status: 'active' })
          .sort({ reportCount: -1, lastReported: -1 });
        socket.emit('current_area_alerts', alerts);
      } catch (error) {
        console.error('Error fetching area alerts:', error);
      }
    });

    // Handle area alert resolution
    socket.on('resolve_area_alert', async (alertId) => {
      try {
        const alert = await AreaAlert.findByIdAndUpdate(
          alertId,
          { status: 'resolved', resolvedAt: new Date() },
          { new: true }
        );
        io.emit('area_alert_resolved', alert);
        console.log(`✅ Area alert resolved: ${alertId}`);
      } catch (error) {
        console.error('Error resolving area alert:', error);
      }
    });

    // Get area-wise statistics
    socket.on('get_area_stats', async () => {
      try {
        const areaAlertService = await import('../services/AreaAlertService.js');
        const stats = await areaAlertService.default.getAreaWiseStats();
        socket.emit('area_stats_update', stats);
      } catch (error) {
        console.error('Error fetching area stats:', error);
      }
    });

    socket.on('disconnect', () => {
      console.log('🔔 Admin disconnected');
    });
  });

  // Function to broadcast new area alerts to all connected admins
  const broadcastAreaAlert = (alert) => {
    io.emit('new_area_alert', alert);
    console.log(`📢 Broadcasted new area alert: ${alert.area} - ${alert.primarySymptoms.join(', ')} (Level: ${alert.spikeLevel})`);
  };

  return { io, broadcastAreaAlert };
}

export default initializeAlertSocket;