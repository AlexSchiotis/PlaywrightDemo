import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Where saved login sessions (storage state files) live, and which users
 * get one. Used by playwright.config.ts, tests/setup/auth.setup.js and
 * specs that need a different user or no login at all.
 */

const projectRoot = fileURLToPath(new URL('..', import.meta.url));

/** Git-ignored: these files contain session cookies. */
export const AUTH_DIR = path.join(projectRoot, 'playwright', '.auth');

/**
 * Users the setup project logs in once per run. Add a key here (from
 * config/credentials.js) to get a saved session for that user too.
 * @type {import('./credentials.js').UserKey[]}
 */
export const authenticatedUsers = ['standard'];

/**
 * Path of the saved session for a user.
 * Use in a spec with: test.use({ storageState: storageStatePath('problem') })
 * @param {import('./credentials.js').UserKey} userKey
 */
export function storageStatePath(userKey) {
  return path.join(AUTH_DIR, `${userKey}.json`);
}

/**
 * An empty storage state: no cookies, no localStorage. For tests that must
 * start logged out, such as the ones that use the login form.
 * Use with: test.use({ storageState: loggedOutState })
 */
export const loggedOutState = { cookies: [], origins: [] };
