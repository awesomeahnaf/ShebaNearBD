import { normalizeBdPhone } from '@/lib/validation';
import { mockUsers } from './users';
import { mockError, mockRequest } from './utils';

const MOCK_TOKENS = { access: 'mock-access-token', refresh: 'mock-refresh-token' };
const ACCOUNTS_KEY = 'skillpass.mockAccounts';

// Accounts created through the register form are kept in this browser, so a
// new user can log out and log in again while the app runs on fake data.
function readAccounts() {
  try {
    const stored = JSON.parse(localStorage.getItem(ACCOUNTS_KEY));
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {}
}

function findDemoUser(phone) {
  const normalized = normalizeBdPhone(phone);
  return Object.values(mockUsers).find((user) => user.phone === normalized);
}

function findRegistered(phone) {
  const normalized = normalizeBdPhone(phone);
  return readAccounts().find((account) => account.user.phone === normalized);
}

function invalidCredentials() {
  return mockError(
    401,
    'Phone number or PIN/password is incorrect.',
    {},
    { code: 'invalid_credentials' },
  );
}

export function mockLogin({ phone, password }) {
  const registered = findRegistered(phone);
  if (registered) {
    return registered.password === password
      ? mockRequest({ ...MOCK_TOKENS, user: registered.user })
      : invalidCredentials();
  }
  const user = findDemoUser(phone);
  if (!user || String(password).length < 6) return invalidCredentials();
  return mockRequest({ ...MOCK_TOKENS, user });
}

export function mockRegister({ role, full_name, phone, email, password, preferred_language }) {
  if (findDemoUser(phone) || findRegistered(phone)) {
    return mockError(400, 'Invalid input.', {
      phone: ['An account with this phone number already exists.'],
    });
  }
  const user = {
    id: Date.now(),
    phone: normalizeBdPhone(phone),
    email: email || null,
    full_name,
    role,
    preferred_language: preferred_language ?? 'bn',
    must_change_credential: false,
  };
  writeAccounts([...readAccounts(), { user, password }]);
  return mockRequest({ ...MOCK_TOKENS, user });
}

export function mockChangeCredential({ current_password }) {
  if (String(current_password).length < 6) {
    return mockError(400, 'Invalid input.', {
      current_password: ['The current PIN/password is incorrect.'],
    });
  }
  return mockRequest(MOCK_TOKENS);
}
