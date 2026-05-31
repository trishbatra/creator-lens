'use client';

import { useContext, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider, AuthContext } from '@/components/providers/AuthProvider';
import Dashboard from '@/components/Dashboard';

function DashboardGuard() {
  const { user, loading } = useContext(AuthContext);
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/');
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-black text-white">
        <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
      </div>
    );
  }

  if (!user) return null;

  return <Dashboard />;
}

export default function DashboardPage() {
  return (
    <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? 'placeholder'}>
      <AuthProvider>
        <DashboardGuard />
      </AuthProvider>
    </GoogleOAuthProvider>
  );
}
