'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/**
 * Restaurant Module Entry Point
 * Redirects to the main restaurant dashboard
 */
export default function RestaurantPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to the restaurant v2 dashboard
    router.replace('/restaurant/v2');
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-muted-foreground">Cargando módulo de restaurante...</p>
      </div>
    </div>
  );
}
