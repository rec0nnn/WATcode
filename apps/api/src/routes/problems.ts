import type { FastifyInstance } from 'fastify';
import type { AppDeps } from '../app.ts';

export function problemRoutes(app: FastifyInstance, { store }: AppDeps): void {
  /** Every problem, in teaching order. */
  app.get('/api/problems', () => store.listProblems());

  /** One problem: its description, starter code and public examples. Never the solution. */
  app.get<{ Params: { slug: string } }>('/api/problems/:slug', async (request, reply) => {
    const problem = await store.getProblem(request.params.slug);
    if (!problem) return reply.code(404).send({ error: 'Problem not found' });
    return problem;
  });
}
