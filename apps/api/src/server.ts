import Fastify from "fastify";
import cors from "@fastify/cors";

const app = Fastify({ logger: true });
const port = Number(process.env.API_PORT ?? 3000);
const host = process.env.API_HOST ?? "0.0.0.0";

await app.register(cors, { origin: true });

app.get("/api/health", async () => ({
  status: "ok",
  service: "market-structure-analyzer-api",
  timestamp: new Date().toISOString()
}));

app.get("/api", async () => ({
  name: "Market Structure Analyzer API",
  version: "0.1.0",
  mode: "analysis-only"
}));

try {
  await app.listen({ port, host });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}