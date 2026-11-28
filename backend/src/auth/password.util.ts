import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

// Hache un mot de passe avec un sel aléatoire (scrypt).
// On ne stocke JAMAIS un mot de passe en clair dans la base.
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

// Vérifie qu'un mot de passe correspond au hash stocké.
export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(':');
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, 'hex');
  return candidate.length === expected.length && timingSafeEqual(candidate, expected);
}
