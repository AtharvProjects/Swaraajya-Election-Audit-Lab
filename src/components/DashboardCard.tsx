
import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface DashboardCardProps {
  title: string;
  value: string | number;
  icon?: ReactNode;
  className?: string;
  valueClassName?: string;
}

const DashboardCard = ({ 
  title, 
  value, 
  icon, 
  className,
  valueClassName
}: DashboardCardProps) => {
  return (
    <div className={cn(
      "bg-card rounded-xl p-6 border border-border shadow-sm card-hover animate-fade-in",
      className
    )}>
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
        {icon && <div className="text-primary">{icon}</div>}
      </div>
      <div className={cn(
        "text-3xl font-bold tracking-tight",
        valueClassName
      )}>
        {value}
      </div>
    </div>
  );
};

export default DashboardCard;
