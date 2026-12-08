import React from 'react';
import { AdsterraIframeBanner, AdFillStatus } from './AdsterraIframeBanner';

export interface Banner320x50AdProps {
  className?: string;
  showLabel?: boolean;
  loading?: 'lazy' | 'eager';
  mountDelayMs?: number;
  onStatusChange?: (status: AdFillStatus) => void;
}

export const Banner320x50Ad: React.FC<Banner320x50AdProps> = ({
  className = '',
  showLabel = true,
  loading = 'lazy',
  mountDelayMs = 0,
  onStatusChange,
}) => {
  return (
    <AdsterraIframeBanner
      adKey="9f6b827cfa05aa4dad32773ba64ff559"
      width={320}
      height={50}
      title="Advertisement 320x50"
      ariaLabel="Mobile Advertisement"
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
