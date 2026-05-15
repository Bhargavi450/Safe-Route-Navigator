'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { LocationProvider } from '@/context/LocationContext';
import Navbar from '@/components/layout/Navbar';
import BottomNav from '@/components/layout/BottomNav';

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-2 border-accent border-t-transparent"></div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect
  }

  return (
    <LocationProvider>
      {/* CRITICAL: h-dvh + overflow-hidden makes flex-1 + overflow-y-auto actually scroll */}
      <div className="bg-background flex flex-col overflow-hidden" style={{ height: '100dvh' }}>
        <Navbar />
        <main
          className="flex-1 overflow-y-auto pb-[4.5rem] md:pb-0"
          style={{
            WebkitOverflowScrolling: 'touch',
            overscrollBehavior: 'contain',
            paddingBottom: undefined, /* handled by Tailwind responsive class above */
          }}
        >
          {children}
        </main>
        <BottomNav />
      </div>
    </LocationProvider>
  );
}
