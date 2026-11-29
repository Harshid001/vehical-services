/**
 * Expo Router signup route delegating UI rendering to the auth feature view.
 */
import React from 'react';
import { SignUpView } from '@/features/auth';

export default function SignUpScreen() {
  return <SignUpView />;
}
