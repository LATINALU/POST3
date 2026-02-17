'use client';

import { useEffect } from 'react';
import { checkAndClearOldData } from '@/lib/clear-storage';

export function ClearOldData() {
  useEffect(() => {
    checkAndClearOldData();
  }, []);

  return null;
}
