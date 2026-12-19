import { Redirect } from 'expo-router';

// No home screen exists yet, so the app opens on sign-in.
// Replace this redirect when the post-login home screen is built.
export default function Index() {
  return <Redirect href="/login" />;
}
