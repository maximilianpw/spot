import "reflect-metadata";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { afterAll, beforeAll, describe, expect, it } from "vite-plus/test";

import { AppModule } from "../src/app.module.ts";
import { configureApp } from "../src/configure-app.ts";

let app: INestApplication | undefined;

let baseUrl: string;

beforeAll(async () => {
  const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
  app = configureApp(moduleRef.createNestApplication({ logger: false }));
  await app.listen(0, "127.0.0.1");
  baseUrl = await app.getUrl();
});

afterAll(async () => {
  await app?.close();
});

describe("GET /api", () => {
  it("returns the API home", async () => {
    const response = await fetch(`${baseUrl}/api`);

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(await response.json()).toEqual({ name: "SPOT", message: "Bienvenue sur l’API SPOT" });
  });
});

describe("GET /api/health", () => {
  it("reports the service as up, ignoring query strings", async () => {
    const response = await fetch(`${baseUrl}/api/health?probe=1`);

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ status: "ok" });
  });

  it("answers HEAD without a body", async () => {
    const response = await fetch(`${baseUrl}/api/health`, { method: "HEAD" });

    expect(response.status).toBe(200);
    expect(await response.text()).toBe("");
  });
});

describe("unknown routes", () => {
  it("return JSON 404s rather than frontend HTML", async () => {
    const response = await fetch(`${baseUrl}/api/missing`);

    expect(response.status).toBe(404);
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(await response.json()).toMatchObject({ statusCode: 404 });
  });

  it("are not served outside the /api prefix", async () => {
    const response = await fetch(`${baseUrl}/health`);

    expect(response.status).toBe(404);
  });
});
