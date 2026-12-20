import http from 'node:http';
import type Docker from 'dockerode';

/** The connection settings dockerode resolved (from DOCKER_HOST or the platform default). */
interface ModemConnection {
  /**
   * A string (e.g. Windows' named pipe), or, on Linux with no DOCKER_HOST, a function that
   * resolves to the default socket path once it has checked which one exists.
   */
  socketPath?: string | (() => string | Promise<string>);
  host?: string;
  port?: string | number;
  protocol?: string;
}

/**
 * Deliver `payload` on a container's stdin, then close stdin.
 *
 * This is a "hijacked" HTTP request: we POST /containers/{id}/attach asking to upgrade the
 * connection; Docker answers 101 Switching Protocols and the socket becomes a raw pipe into the
 * container's stdin. We write the payload and close the socket. Because the container was
 * created with StdinOnce, closing this (only) stdin client closes the program's stdin, so it
 * sees end-of-file.
 *
 * Written directly on node:http instead of dockerode because dockerode's hijack mode sends its
 * own options as the request body (which would land on stdin) and, when overridden, copies the
 * body into the URL, which would put student code and hidden tests into request logs.
 */
export async function writeStdin(
  docker: Docker,
  containerId: string,
  payload: string,
): Promise<void> {
  const conn = docker.modem as ModemConnection;
  if (conn.protocol === 'https' || conn.protocol === 'ssh') {
    throw new Error(`writeStdin: unsupported Docker connection protocol "${conn.protocol}"`);
  }
  const socketPath =
    typeof conn.socketPath === 'function' ? await conn.socketPath() : conn.socketPath;
  const target = socketPath
    ? { socketPath }
    : { host: conn.host ?? 'localhost', port: Number(conn.port ?? 2375) };

  return new Promise((resolve, reject) => {
    const req = http.request({
      ...target,
      method: 'POST',
      path: `/containers/${encodeURIComponent(containerId)}/attach?stream=1&stdin=1`,
      headers: { Connection: 'Upgrade', Upgrade: 'tcp', 'Content-Length': 0 },
    });
    req.on('upgrade', (_res, socket) => {
      socket.on('error', reject);
      socket.end(payload, () => {
        resolve();
      });
    });
    req.on('response', (res) => {
      // Anything other than an upgrade means Docker refused the attach.
      reject(new Error(`attach stdin failed: HTTP ${res.statusCode ?? '?'}`));
      res.resume();
    });
    req.on('error', reject);
    req.end();
  });
}
