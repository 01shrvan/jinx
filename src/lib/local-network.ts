import { networkInterfaces } from "node:os";

export function findLocalHosts(): string[] {
  if (process.env.NODE_ENV === "production") return [];
  return Object.values(networkInterfaces())
    .flatMap((addresses) => addresses ?? [])
    .filter((address) => address.family === "IPv4" && !address.internal)
    .map((address) => address.address);
}
