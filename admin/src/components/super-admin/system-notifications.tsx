import { AlertCircle, CheckCircle, Info } from 'lucide-react';

export default function SystemNotifications() {
  const notifications = [
    { id: 1, type: 'alert', title: 'System Maintenance', message: 'Scheduled for Sunday 2 AM' },
    { id: 2, type: 'success', title: 'Backup Complete', message: 'All data synced successfully' },
    { id: 3, type: 'info', title: 'New Requests', message: '23 pending doctor registrations' },
  ];

  return (
    <div className="bg-card border border-border rounded-lg p-6">
      <h2 className="text-lg font-bold text-foreground mb-4">System Notifications</h2>
      <div className="space-y-3">
        {notifications.map((notif) => (
          <div key={notif.id} className="flex gap-3 p-3 bg-muted rounded-lg">
            {notif.type === 'alert' && <AlertCircle className="text-amber-500 flex-shrink-0" size={20} />}
            {notif.type === 'success' && <CheckCircle className="text-green-500 flex-shrink-0" size={20} />}
            {notif.type === 'info' && <Info className="text-blue-500 flex-shrink-0" size={20} />}
            <div>
              <p className="text-sm font-medium text-foreground">{notif.title}</p>
              <p className="text-xs text-muted-foreground">{notif.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
