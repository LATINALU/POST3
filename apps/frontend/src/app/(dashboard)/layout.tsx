'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Sidebar } from '@/components/layout/sidebar';
import { useMultiAuthStore } from '@/store/multi-auth-store';
import { Toaster } from 'react-hot-toast';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const { authLevel, tenantAuth } = useMultiAuthStore();

  useEffect(() => {
    // If not authenticated at tenant level, redirect to appropriate page
    if (authLevel === 'none') {
      router.push('/master-login');
    } else if (authLevel === 'master' && !tenantAuth.isAuthenticated) {
      router.push('/select-tenant');
    }
  }, [authLevel, tenantAuth.isAuthenticated, router]);

  // Show nothing while checking auth
  if (authLevel !== 'tenant' || !tenantAuth.isAuthenticated) {
    return null;
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
      <Toaster position="top-right" />
    </div>
  );
}
