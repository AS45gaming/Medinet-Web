import { useState, useEffect, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

interface Alert {
  id: number | string;
  alertId?: string;
  title: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  time: string;
  timestamp: number;
  desc: string;
  dismissed: boolean;
  resolved: boolean;
  location: string;
  affectedUsers: number;
  source: string;
  type: 'health' | 'security' | 'system';
  disease?: string;
  riskLevel?: string;
  state?: string;
  district?: string;
  recommendations?: string[];
}

interface UseOutbreakAlertsReturn {
  alerts: Alert[];
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
  refreshAlerts: () => void;
  dismissAlert: (alertId: string) => Promise<void>;
  resolveAlert: (alertId: string) => Promise<void>;
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export function useOutbreakAlerts(autoConnect = true): UseOutbreakAlertsReturn {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);

  // Fetch initial alerts from API
  const fetchAlerts = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch(`${API_URL}/api/search-monitoring/alerts`);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch alerts: ${response.status}`);
      }

      const result = await response.json();
      
      if (result.success) {
        // Transform backend alerts to frontend format
        const transformedAlerts = result.data.map((alert: any) => ({
          id: alert._id || alert.alertId,
          alertId: alert.alertId,
          title: alert.title,
          severity: alert.severity,
          time: formatTimeAgo(new Date(alert.lastUpdated || alert.createdAt)),
          timestamp: new Date(alert.lastUpdated || alert.createdAt).getTime(),
          desc: alert.desc,
          dismissed: alert.dismissed || false,
          resolved: alert.resolved || false,
          location: alert.location?.area || 'Unknown Location',
          affectedUsers: alert.affectedUsers?.length || alert.searchCount || 0,
          source: alert.source,
          type: alert.type,
          disease: alert.diseaseKeyword,
          riskLevel: alert.riskLevel,
          state: alert.location?.state,
          district: alert.location?.district,
          recommendations: alert.recommendations || []
        }));

        setAlerts(transformedAlerts);
      } else {
        throw new Error(result.message || 'Failed to load alerts');
      }
    } catch (err: any) {
      console.error('❌ Error fetching alerts:', err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Setup Socket.IO connection
  useEffect(() => {
    if (!autoConnect) return;

    const newSocket = io(API_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });

    newSocket.on('connect', () => {
      console.log('✅ Connected to outbreak alert system');
      setIsConnected(true);
      newSocket.emit('join-admin-alerts', 'admin');
      newSocket.emit('request-alerts');
    });

    newSocket.on('disconnect', () => {
      console.log('🔌 Disconnected from outbreak alert system');
      setIsConnected(false);
    });

    // Listen for new outbreak alerts
    newSocket.on('outbreak-alert', (data: any) => {
      console.log('🚨 New outbreak alert received:', data);
      
      if (data.type === 'new_outbreak_alert' && data.alert) {
        const newAlert = {
          id: data.alert.id || data.alert.alertId,
          ...data.alert
        };

        setAlerts(prev => {
          // Check if alert already exists
          const exists = prev.some(a => 
            a.id === newAlert.id || a.alertId === newAlert.alertId
          );
          
          if (exists) {
            // Update existing alert
            return prev.map(a => 
              (a.id === newAlert.id || a.alertId === newAlert.alertId) 
                ? newAlert 
                : a
            );
          } else {
            // Add new alert
            return [newAlert, ...prev];
          }
        });

        // Show browser notification if permitted
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('🚨 New Outbreak Alert', {
            body: newAlert.title,
            icon: '/alert-icon.png'
          });
        }
      }
    });

    // Listen for alert dismissals
    newSocket.on('alert-dismissed', (data: any) => {
      console.log('Alert dismissed:', data.alertId);
      setAlerts(prev => prev.map(a => 
        a.alertId === data.alertId ? { ...a, dismissed: true } : a
      ));
    });

    // Listen for alert resolutions
    newSocket.on('alert-resolved', (data: any) => {
      console.log('Alert resolved:', data.alertId);
      setAlerts(prev => prev.map(a => 
        a.alertId === data.alertId ? { ...a, resolved: true, status: 'resolved' } : a
      ));
    });

    // Listen for current alerts response
    newSocket.on('current-alerts', (alertsData: any[]) => {
      console.log('📊 Received current alerts:', alertsData.length);
      const transformedAlerts = alertsData.map((alert: any) => ({
        id: alert._id || alert.alertId,
        alertId: alert.alertId,
        title: alert.title,
        severity: alert.severity,
        time: formatTimeAgo(new Date(alert.lastUpdated || alert.createdAt)),
        timestamp: new Date(alert.lastUpdated || alert.createdAt).getTime(),
        desc: alert.desc,
        dismissed: alert.dismissed || false,
        resolved: alert.resolved || false,
        location: alert.location?.area || 'Unknown Location',
        affectedUsers: alert.affectedUsers?.length || alert.searchCount || 0,
        source: alert.source,
        type: alert.type,
        disease: alert.diseaseKeyword,
        riskLevel: alert.riskLevel,
        state: alert.location?.state,
        district: alert.location?.district,
        recommendations: alert.recommendations || []
      }));
      
      setAlerts(transformedAlerts);
      setIsLoading(false);
    });

    newSocket.on('connect_error', (err: Error) => {
      console.error('❌ Socket connection error:', err);
      setError('Failed to connect to alert system');
    });

    setSocket(newSocket);

    // Also fetch initial alerts via HTTP
    fetchAlerts();

    // Cleanup
    return () => {
      newSocket.close();
    };
  }, [autoConnect, fetchAlerts]);

  // Dismiss alert
  const dismissAlert = useCallback(async (alertId: string) => {
    try {
      const response = await fetch(
        `${API_URL}/api/search-monitoring/alerts/${alertId}/dismiss`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' }
        }
      );

      if (!response.ok) {
        throw new Error('Failed to dismiss alert');
      }

      // Update local state
      setAlerts(prev => prev.map(a => 
        a.alertId === alertId ? { ...a, dismissed: true } : a
      ));
    } catch (err: any) {
      console.error('❌ Error dismissing alert:', err);
      throw err;
    }
  }, []);

  // Resolve alert
  const resolveAlert = useCallback(async (alertId: string) => {
    try {
      const response = await fetch(
        `${API_URL}/api/search-monitoring/alerts/${alertId}/resolve`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ resolvedBy: 'admin' })
        }
      );

      if (!response.ok) {
        throw new Error('Failed to resolve alert');
      }

      // Update local state
      setAlerts(prev => prev.map(a => 
        a.alertId === alertId ? { ...a, resolved: true } : a
      ));
    } catch (err: any) {
      console.error('❌ Error resolving alert:', err);
      throw err;
    }
  }, []);

  const refreshAlerts = useCallback(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  return {
    alerts,
    isConnected,
    isLoading,
    error,
    refreshAlerts,
    dismissAlert,
    resolveAlert
  };
}

// Helper function to format time ago
function formatTimeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  
  if (seconds < 60) return 'Just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  
  return date.toLocaleDateString();
}






