import { cn } from '../../utils/cn';
import type { CollectionStatus } from '../../types/database';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'green' | 'yellow' | 'blue' | 'red' | 'gray';
  className?: string;
}

const variants = {
  green: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  yellow: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  blue: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  red: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  gray: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
};

export function Badge({ children, variant = 'gray', className }: BadgeProps) {
  return (
    <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium', variants[variant], className)}>
      {children}
    </span>
  );
}

export const statusLabels: Record<CollectionStatus, string> = {
  have: 'Tenho',
  want: 'Quero',
  repeated: 'Repetida',
};

export const statusVariants: Record<CollectionStatus, 'green' | 'yellow' | 'blue'> = {
  have: 'green',
  want: 'yellow',
  repeated: 'blue',
};
