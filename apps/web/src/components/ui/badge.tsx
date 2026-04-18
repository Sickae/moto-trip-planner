import { RoutingMode, TripStatus } from '@moto/types';
import { cn } from '@/lib/cn';

const colors: Partial<Record<string, string>> = {
  [RoutingMode.ON_ROAD]: 'bg-blue-900/50 text-blue-300',
  [RoutingMode.OFF_ROAD]: 'bg-green-900/50 text-green-300',
  [RoutingMode.MIXED]: 'bg-purple-900/50 text-purple-300',
  [TripStatus.DRAFT]: 'bg-slate-800 text-slate-400',
  [TripStatus.PLANNED]: 'bg-blue-900/50 text-blue-300',
  [TripStatus.COMPLETED]: 'bg-green-900/50 text-green-300',
  [TripStatus.ARCHIVED]: 'bg-slate-900 text-slate-600',
};

interface Props {
  value: string;
  className?: string;
}

export function Badge({ value, className }: Props) {
  return (
    <span
      className={cn(
        'inline-flex rounded px-1.5 py-0.5 text-xs font-medium capitalize',
        colors[value] ?? 'bg-slate-800 text-slate-400',
        className,
      )}
    >
      {value.replace(/_/g, ' ')}
    </span>
  );
}
