// Credentials come from .env locally and from the ENV_FILE secret on CI.

const USER_ENV_VARS = {
  standard: 'STANDARD_USER',
  lockedOut: 'LOCKED_OUT_USER',
  problem: 'PROBLEM_USER',
  performanceGlitch: 'PERFORMANCE_GLITCH_USER',
  error: 'ERROR_USER',
  visual: 'VISUAL_USER',
};

function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}. Copy .env.example to .env and fill it in.`);
  }
  return value;
}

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
