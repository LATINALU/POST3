'use client';

import { useState, useEffect, ReactNode } from 'react';
import { useBusinessTypesStore } from '@/store/business-types-store';
import { Loader2 } from 'lucide-react';

interface FeatureGateProps {
  feature: string;
  children: ReactNode;
  fallback?: ReactNode;
  showLoading?: boolean;
}

export function FeatureGate({
  feature,
  children,
  fallback = null,
  showLoading = true,
}: FeatureGateProps) {
  const { hasFeature, currentTenantConfig } = useBusinessTypesStore();
  const [loading, setLoading] = useState(true);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const checkFeature = () => {
      setEnabled(hasFeature(feature));
      setLoading(false);
    };
    
    // Small delay to ensure store is hydrated
    const timer = setTimeout(checkFeature, 50);
    return () => clearTimeout(timer);
  }, [feature, hasFeature, currentTenantConfig]);

  if (loading && showLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!enabled) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

interface UseFeatureResult {
  hasFeature: boolean;
  loading: boolean;
}

export function useFeature(featureCode: string): UseFeatureResult {
  const { hasFeature: checkFeature, currentTenantConfig } = useBusinessTypesStore();
  const [loading, setLoading] = useState(true);
  const [hasFeatureState, setHasFeatureState] = useState(false);

  useEffect(() => {
    const check = () => {
      setHasFeatureState(checkFeature(featureCode));
      setLoading(false);
    };
    
    const timer = setTimeout(check, 50);
    return () => clearTimeout(timer);
  }, [featureCode, checkFeature, currentTenantConfig]);

  return { hasFeature: hasFeatureState, loading };
}

export function useFeatures(featureCodes: string[]): {
  hasAllFeatures: boolean;
  hasAnyFeature: boolean;
  featureStatus: Record<string, boolean>;
  loading: boolean;
} {
  const { hasFeature: checkFeature, currentTenantConfig } = useBusinessTypesStore();
  const [loading, setLoading] = useState(true);
  const [featureStatus, setFeatureStatus] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const check = () => {
      const status: Record<string, boolean> = {};
      featureCodes.forEach((code) => {
        status[code] = checkFeature(code);
      });
      setFeatureStatus(status);
      setLoading(false);
    };
    
    const timer = setTimeout(check, 50);
    return () => clearTimeout(timer);
  }, [featureCodes, checkFeature, currentTenantConfig]);

  const hasAllFeatures = featureCodes.every((code) => featureStatus[code]);
  const hasAnyFeature = featureCodes.some((code) => featureStatus[code]);

  return { hasAllFeatures, hasAnyFeature, featureStatus, loading };
}

export default FeatureGate;
