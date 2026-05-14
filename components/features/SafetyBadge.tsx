'use client';

import { SAFETY_COLORS, getStatusLabel } from '@/utils/colors';
import { AlertTriangle, CheckCircle, AlertCircle } from 'lucide-react';

interface SafetyBadgeProps {
  status: 'safe' | 'caution' | 'danger';
  className?: string;
}

export default function SafetyBadge({ status, className = '' }: SafetyBadgeProps) {
  const colors = SAFETY_COLORS[status];
  const label = getStatusLabel(status);

  const Icon =
    status === 'safe' ? CheckCircle : status === 'caution' ? AlertCircle : AlertTriangle;

  return (
    <div className={`safety-badge ${colors.bg} ${colors.border} ${colors.text} ${className}`}>
      <Icon className="w-4 h-4" />
      <span>{label}</span>
    </div>
  );
}
