import React from 'react';
import { AdsterraIframeBanner, AdFillStatus } from './AdsterraIframeBanner';

export interface Banner728x90AdProps {
  className?: string;
  showLabel?: boolean;
  loading?: 'lazy' | 'eager';
  mountDelayMs?: number;
  onStatusChange?: (status: AdFillStatus) => void;
}

export const Banner728x90Ad: React.FC<Banner728x90AdProps> = ({
  className = '',
  showLabel = true,
  loading = 'lazy',
  mountDelayMs = 0,
  onStatusChange,
}) => {
  return (
    <AdsterraIframeBanner
      adKey="bbc77ec8a3b25a80ab8c32f45a41f201"
      width={728}
      height={90}
      title="Advertisement 728x90"
      ariaLabel="Leaderboard Advertisement"
      labelText="Advertisement"
      showLabel={showLabel}
      className={className}
      loading={loading}
      mountDelayMs={mountDelayMs}
      as="section"
      onStatusChange={onStatusChange}
    />
  );
};
