'use client';

import { GoogleOAuthProvider } from '@react-oauth/google';
import { AuthProvider } from '@/components/providers/AuthProvider';
import AuthPage from '@/components/AuthPage';

export default function LoginPage() {
  return (
    <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? 'placeholder'}>
      <AuthProvider>
        <AuthPage mode="login" />
      </AuthProvider>
    </GoogleOAuthProvider>
  );
}
