/**
 * The only place in the code that reads sensitive values.
 *
 * Values come from environment variables, loaded from .env locally
 * (see playwright.config.ts) and from the ENV_FILE secret on CI.
 * Nothing secret is written in this file, so it is safe to commit.
 */

/** Maps a user key used in tests to the env variable holding its username. */
const USER_ENV_VARS = {
  standard: 'STANDARD_USER',
  lockedOut: 'LOCKED_OUT_USER',
  problem: 'PROBLEM_USER',
  performanceGlitch: 'PERFORMANCE_GLITCH_USER',
  error: 'ERROR_USER',
  visual: 'VISUAL_USER',
};

/** @typedef {keyof typeof USER_ENV_VARS} UserKey */

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing environment variable ${name}. Copy .env.example to .env and fill it in.`,
    );
  }
  return value;
}

/**
 * Returns the credentials for one test user. Values are read when called,
 * so a missing variable only fails the tests that need that user.
 *
 * @param {UserKey} key
 * @returns {{ username: string, password: string }}
 */
export function getUser(key) {
  const envVar = USER_ENV_VARS[key];
  if (!envVar) {
    throw new Error(`Unknown user "${key}". Known users: ${Object.keys(USER_ENV_VARS).join(', ')}`);
  }
  return {
    username: requireEnv(envVar),
    password: requireEnv('SAUCE_PASSWORD'),
  };
}
