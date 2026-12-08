import React from 'react';
import { AdsterraIframeBanner, AdFillStatus } from './AdsterraIframeBanner';

export interface Banner160x300AdProps {
  className?: string;
  showLabel?: boolean;
  loading?: 'lazy' | 'eager';
  mountDelayMs?: number;
  onStatusChange?: (status: AdFillStatus) => void;
}

export const Banner160x300Ad: React.FC<Banner160x300AdProps> = ({
  className = '',
  showLabel = true,
  loading = 'eager',
  mountDelayMs = 0,
  onStatusChange,
}) => {
  return (
    <AdsterraIframeBanner
      adKey="bc5e69de8ae2c467aac21d2e72af7bab"
      width={160}
      height={300}
      title="Advertisement 160x300"
      ariaLabel="Skyscraper Advertisement"
      labelText="Ad"
      showLabel={showLabel}
      className={className}
      loading={loading}
      mountDelayMs={mountDelayMs}
      as="div"
      onStatusChange={onStatusChange}
    />
  );
};
