import { useMutation } from '@tanstack/react-query';
import { useAuth } from '@/app/auth-context';
import { mockChangeCredential, mockLogin, mockRegister } from '@/mocks/auth';
import { api, apiOrMock } from './request';

// Free hosting can need up to a minute to wake up, so sign-in waits longer than other calls.
const AUTH_TIMEOUT = { timeout: 70_000 };

export function useLogin() {
  const { signIn } = useAuth();
  return useMutation({
    mutationFn: (values) =>
      apiOrMock(
        () => api.post('/auth/login/', values, AUTH_TIMEOUT),
        () => mockLogin(values),
      ),
    onSuccess: signIn,
  });
}

export function useRegister() {
  const { signIn } = useAuth();
  return useMutation({
    mutationFn: (values) =>
      apiOrMock(
        () => api.post('/auth/register/', values, AUTH_TIMEOUT),
        () => mockRegister(values),
      ),
    onSuccess: signIn,
  });
}

export function useChangeCredential() {
  const { user, signIn } = useAuth();
  return useMutation({
    mutationFn: (values) =>
      apiOrMock(
        () => api.post('/auth/password/change/', values),
        () => mockChangeCredential(values),
      ),
    onSuccess: (tokens) => signIn({ ...tokens, user: { ...user, must_change_credential: false } }),
  });
}

export function useUpdateMe() {
  const { user, updateUser } = useAuth();
  return useMutation({
    mutationFn: (changes) =>
      apiOrMock(
        () => api.patch('/auth/me/', changes),
        () => ({ ...user, ...changes }),
      ),
    onSuccess: updateUser,
  });
}

export { useAuth };
