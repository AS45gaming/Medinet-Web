'use client';

import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
  { name: 'Mon', appointments: 240, revenue: 2400 },
  { name: 'Tue', appointments: 350, revenue: 2210 },
  { name: 'Wed', appointments: 280, revenue: 2290 },
  { name: 'Thu', appointments: 420, revenue: 2000 },
  { name: 'Fri', appointments: 380, revenue: 2500 },
  { name: 'Sat', appointments: 290, revenue: 2100 },
  { name: 'Sun', appointments: 310, revenue: 2800 },
];

export default function RecentActivityChart() {
  return (
    <div className="bg-gradient-to-br from-card to-muted border border-border rounded-xl p-6 shadow-lg shadow-blue-500/5">
      <h2 className="text-lg font-bold text-foreground mb-4">Weekly Activity</h2>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" opacity={0.5} />
          <XAxis stroke="var(--color-muted-foreground)" />
          <YAxis stroke="var(--color-muted-foreground)" />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: 'var(--color-card)', 
              border: '1px solid var(--color-border)',
              borderRadius: '8px'
            }}
          />
          <Line
            type="monotone"
            dataKey="appointments"
            stroke="#3b82f6"
            strokeWidth={3}
            dot={{ fill: '#3b82f6', r: 5 }}
            activeDot={{ r: 7 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
