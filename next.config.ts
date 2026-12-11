/** @type {import('next').NextConfig} */
// Pin the tracing root: a stray lockfile higher up would otherwise be picked.
const nextConfig = { outputFileTracingRoot: import.meta.dirname };
export default nextConfig;
