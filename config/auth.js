import path from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

export const AUTH_DIR = path.join(projectRoot, 'playwright', '.auth');

// Users the setup project logs in as. Add a key here to get a saved session for that user.
export const authenticatedUsers = ['standard'];

export function storageStatePath(userKey) {
  return path.join(AUTH_DIR, `${userKey}.json`);
}

export const loggedOutState = { cookies: [], origins: [] };
