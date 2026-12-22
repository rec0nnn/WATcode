import type { FastifyReply, FastifyRequest } from 'fastify';
import type { AuthUser } from '@rp/shared';

export type SessionUser = AuthUser & { id: string };

declare module 'fastify' {
  interface FastifyRequest {
    /** The signed-in user, from the session cookie (see app.ts); null when signed out. */
    user: SessionUser | null;
  }
}

/** preHandler for routes that need an account. */
export async function requireUser(request: FastifyRequest, reply: FastifyReply) {
  if (!request.user) await reply.code(401).send({ error: 'Please sign in first.' });
}

/** The signed-in user, in a route guarded by requireUser. */
export function currentUser(request: FastifyRequest): SessionUser {
  if (!request.user) throw new Error('currentUser() used on a route without requireUser');
  return request.user;
}
