import dns from "node:dns/promises";
import http from "node:http";
import net, { type AddressInfo } from "node:net";
import ipaddr from "ipaddr.js";

const ALLOWED_PORTS = new Set([80, 443]);

function unwrapNat64(address: ipaddr.IPv4 | ipaddr.IPv6) {
  if (address.range() !== "rfc6052") return address;
  return ipaddr.fromByteArray(address.toByteArray().slice(-4));
}

export function isPublicIp(ip: string): boolean {
  if (!ipaddr.isValid(ip)) return false;
  return unwrapNat64(ipaddr.process(ip)).range() === "unicast";
}

export async function isDeadAddress(url: string): Promise<boolean> {
  try {
    await dns.lookup(new URL(url).hostname);
    return false;
  } catch (error) {
    return (error as NodeJS.ErrnoException).code === "ENOTFOUND";
  }
}

export async function resolvePublicIp(hostname: string): Promise<string> {
  const host = hostname.replace(/^\[|\]$/g, "");
  const addresses = net.isIP(host)
    ? [{ address: host, family: net.isIP(host) }]
    : await dns.lookup(host, { all: true });

  const allPublic = addresses.every((entry) => isPublicIp(entry.address));
  const first =
    addresses.find((entry) => entry.family === 4) ?? addresses.at(0);
  if (!first || !allPublic) throw new Error(`${host} is not a public address`);
  return first.address;
}

async function forwardRequest(
  request: http.IncomingMessage,
  response: http.ServerResponse,
) {
  const url = new URL(request.url ?? "");
  const port = Number(url.port || 80);
  if (url.protocol !== "http:" || !ALLOWED_PORTS.has(port)) {
    throw new Error("Port not allowed");
  }

  const { "proxy-connection": _, ...headers } = request.headers;

  const upstream = http.request(
    {
      host: await resolvePublicIp(url.hostname),
      port,
      method: request.method,
      path: url.pathname + url.search,
      headers: { ...headers, host: url.host },
      setHost: false,
    },
    (reply) => {
      response.writeHead(reply.statusCode ?? 502, reply.headers);
      reply.pipe(response);
    },
  );
  upstream.setTimeout(15_000, () => upstream.destroy());
  upstream.on("error", () => {
    if (response.headersSent) response.destroy();
    else response.writeHead(502).end();
  });
  request.pipe(upstream);
}

export async function startGuard() {
  const server = http.createServer((request, response) => {
    forwardRequest(request, response).catch(() => {
      response.writeHead(403).end();
    });
  });

  server.on("connect", async (request, socket, head) => {
    socket.on("error", () => socket.destroy());
    try {
      const { hostname } = new URL(`http://${request.url}`);
      const port = Number(request.url?.split(":").at(-1));
      if (!ALLOWED_PORTS.has(port)) throw new Error("Port not allowed");

      const upstream = net.connect(port, await resolvePublicIp(hostname));
      upstream.on("connect", () => {
        socket.write("HTTP/1.1 200 Connection Established\r\n\r\n");
        upstream.write(head);
        upstream.pipe(socket);
        socket.pipe(upstream);
      });
      upstream.on("error", () => socket.destroy());
      upstream.on("close", () => socket.destroy());
      socket.on("close", () => upstream.destroy());
      if (socket.destroyed) upstream.destroy();
    } catch {
      socket.end("HTTP/1.1 403 Forbidden\r\n\r\n");
    }
  });

  const connections = new Set<net.Socket>();
  server.on("connection", (socket) => {
    connections.add(socket);
    socket.on("close", () => connections.delete(socket));
  });

  await new Promise<void>((resolve) =>
    server.listen(0, "127.0.0.1", () => resolve()),
  );
  const { port } = server.address() as AddressInfo;

  async function close() {
    for (const socket of connections) socket.destroy();
    await new Promise((resolve) => server.close(resolve));
  }

  return { url: `http://127.0.0.1:${port}`, close };
}
