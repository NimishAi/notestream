import { router } from 'expo-router';

import { LoginScreen } from '../features/auth';

export default function LoginRoute() {
  return (
    <LoginScreen
      onSignedIn={() => router.replace('/home')}
      onForgotPassword={() => router.push('/forgot-password')}
    />
  );
}
