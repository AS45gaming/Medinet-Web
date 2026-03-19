interface StatCardProps {
  label: string;
  value: string;
  change: string;
  icon: React.ReactNode;
  trend: 'up' | 'down';
}

export default function StatCard({ label, value, change, icon, trend }: StatCardProps) {
  const bgGradients = [
    'from-blue-500/10 to-blue-600/5',
    'from-purple-500/10 to-purple-600/5',
    'from-cyan-500/10 to-cyan-600/5',
  ];
  const randomGradient = bgGradients[Math.floor(Math.random() * bgGradients.length)];

  return (
    <div className={`bg-gradient-to-br ${randomGradient} bg-card border border-border rounded-xl p-6 hover:border-blue-500/50 hover:shadow-lg hover:shadow-blue-500/10 transition-all`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-muted-foreground text-sm font-medium">{label}</p>
          <p className="text-3xl font-bold text-foreground mt-2">{value}</p>
          <p className={`text-xs mt-2 font-semibold ${trend === 'up' ? 'text-emerald-400' : 'text-red-400'}`}>
            {change}
          </p>
        </div>
        <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/20">
          {icon}
        </div>
      </div>
    </div>
  );
}
