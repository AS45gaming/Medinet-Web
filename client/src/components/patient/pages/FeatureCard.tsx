
import React from 'react';
import { LucideIcon } from 'lucide-react';
import { cn } from '../../../lib/utils';

interface FeatureCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  className?: string;
  delay?: number;
}

const FeatureCard: React.FC<FeatureCardProps> = ({ 
  title, 
  description, 
  icon: Icon,
  className,
  delay = 0
}) => {
  const animationDelay = { animationDelay: `${delay}ms` };
  
  return (
    <div 
      className={cn(
        "feature-card animate-entrance flex flex-col items-center text-center p-6", 
        className
      )}
      style={animationDelay}
    >
      <div className="h-14 w-14 rounded-full bg-wellify-100 flex items-center justify-center mb-4">
        <Icon className="h-7 w-7 text-wellify-600" strokeWidth={1.5} />
      </div>
      <h3 className="text-lg font-semibold mb-2 text-gray-900">{title}</h3>
      <p className="text-gray-600">{description}</p>
    </div>
  );
};

export default FeatureCard;
