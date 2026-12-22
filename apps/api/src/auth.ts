/**
 * Passwords and session tokens.
 *
 * Passwords are hashed with argon2id, the winner of the Password Hashing Competition and
 * OWASP's first choice. It is deliberately slow and memory-hungry, so a leaked hash is
 * expensive to brute-force even on GPUs. The PHC string it produces records the algorithm,
 * parameters and salt, so parameters can be raised later without breaking old hashes.
 *
 * Session tokens are 256 random bits. The browser keeps the token; the database keeps only its
 * SHA-256. A fast hash is right here (unlike for passwords): the token is already
 * unguessable, so there is nothing to brute-force.
 */
import { createHash, randomBytes } from 'node:crypto';
import { hash, verify } from '@node-rs/argon2';

export const SESSION_COOKIE = 'rp_session';
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

/** OWASP's recommended minimum for argon2id: 19 MiB of memory, 2 passes, 1 lane. */
const ARGON2_OPTIONS = { memoryCost: 19_456, timeCost: 2, parallelism: 1 } as const;

export const hashPassword = (password: string) => hash(password, ARGON2_OPTIONS);

export async function verifyPassword(passwordHash: string, password: string): Promise<boolean> {
  try {
    return await verify(passwordHash, password);
  } catch {
    // A malformed stored hash: treat as a wrong password rather than a server error.
    return false;
  }
}

let dummyHash: Promise<string> | undefined;

/**
 * Spend the same time as checking a real password. Used when the username doesn't exist, so
 * response times can't reveal which usernames are registered.
 */
export async function verifyAgainstDummy(password: string): Promise<false> {
  dummyHash ??= hashPassword('not-a-real-password');
  await verifyPassword(await dummyHash, password);
  return false;
}

export const newSessionToken = () => randomBytes(32).toString('base64url');

export const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');
