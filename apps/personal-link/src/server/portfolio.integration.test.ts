import { randomUUID } from "node:crypto";
import { Client } from "pg";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { PortfolioEditor } from "../shared/portfolio.js";
import { initialPortfolio } from "../shared/seed.js";
import { createApp } from "./app.js";
import { hashPassword } from "./auth.js";
import { Database } from "./database.js";

const databaseUrl = process.env.TEST_DATABASE_URL;
const origin = "https://admin.example";
const siteOrigin = "https://portfolio.example";
const editor = "/api/admin/portfolio";
const published = "/api/public/portfolio";

// Unlike per-customer pages, the portfolio is a singleton. An isolated schema keeps
// these transitions independent of previous test runs and the browser suite.
describe.skipIf(!databaseUrl)("Portfolio API with PostgreSQL", () => {
  const schema = `test_${randomUUID().replaceAll("-", "")}`;
  let connection: Client;
  let database: Database;
  let app: Awaited<ReturnType<typeof createApp>>;
  let headers: { origin: string; cookie: string };

  beforeAll(async () => {
    if (!databaseUrl) throw new Error("Set TEST_DATABASE_URL to an isolated database.");
    const url = new URL(databaseUrl);
    connection = new Client({ connectionString: databaseUrl });
    await connection.connect();
    await connection.query(`CREATE SCHEMA ${schema}`);
    url.searchParams.set("options", `-csearch_path=${schema}`);
    database = new Database(url.href);
    await database.migrate();
    const password = "synthetic-portfolio-test-only";
    app = await createApp({
      database,
      origin,
      siteOrigin,
      passwordHash: await hashPassword(password),
      release: "test",
    });
    const session = await app.inject({
      method: "POST",
      url: "/api/admin/session",
      headers: { origin },
      payload: { password },
    });
    const cookie = session.cookies[0];
    headers = { origin, cookie: `${cookie.name}=${cookie.value}` };
  });

  afterAll(async () => {
    if (app) await app.close();
    else if (database) await database.close();
    if (connection) {
      try {
        await connection.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
      } finally {
        await connection.end();
      }
    }
  });

  it("only lets the owner read the draft and make same-origin writes", async () => {
    expect((await app.inject(editor)).statusCode).toBe(401);
    const read = await app.inject({ url: editor, headers });
    expect(read.headers["content-security-policy"]).toContain(`frame-src ${siteOrigin}`);
    expect(read.headers["cache-control"]).toContain("no-store");
    const { revision } = read.json<PortfolioEditor>();
    const foreign = await app.inject({
      method: "POST",
      url: `${editor}/publish`,
      headers: { ...headers, origin: siteOrigin },
      payload: { revision },
    });
    expect(foreign.statusCode).toBe(403);
    const invalid = await app.inject({
      method: "PUT",
      url: `${editor}/draft`,
      headers,
      payload: { draft: { ...initialPortfolio, portrait: "javascript:alert(1)" }, revision },
    });
    expect(invalid.statusCode).toBe(400);
  });

  it("keeps revisions atomic, drafts private and the previous publication recoverable", async () => {
    const read = async () => (await app.inject({ url: editor, headers })).json<PortfolioEditor>();
    const save = (revision: number, brand: string) =>
      app.inject({
        method: "PUT",
        url: `${editor}/draft`,
        headers,
        payload: { draft: { ...initialPortfolio, brand, privateNote: "private" }, revision },
      });
    const publish = (revision: number, action = "publish") =>
      app.inject({ method: "POST", url: `${editor}/${action}`, headers, payload: { revision } });

    expect(await read()).toEqual({
      draft: initialPortfolio,
      revision: 1,
      published: false,
      canRestore: false,
    });
    expect((await app.inject(published)).statusCode).toBe(404);
    expect((await publish(1, "restore")).statusCode).toBe(409);
    expect((await save(1, "First")).statusCode).toBe(200);
    expect((await app.inject(published)).statusCode).toBe(404);
    expect((await publish(1)).statusCode).toBe(409);
    expect((await publish(2)).json()).toMatchObject({
      revision: 3,
      published: true,
      canRestore: false,
    });
    const first = { ...initialPortfolio, brand: "First" };
    const writes = await Promise.all([save(3, "Second"), save(3, "Other")]);
    expect(writes.map((result) => result.statusCode).sort()).toEqual([200, 409]);
    await database.migrate();
    const second = (await read()).draft;
    expect(["Second", "Other"]).toContain(second.brand);
    const current = await app.inject(published);
    expect(current.headers["cache-control"]).toContain("no-store");
    expect(current.json()).toEqual(first);
    expect((await publish(4)).json()).toMatchObject({ revision: 5, canRestore: true });
    expect((await app.inject(published)).json()).toEqual(second);
    expect((await publish(5)).json()).toMatchObject({ revision: 6, canRestore: true });
    expect((await save(6, "Unpublished")).statusCode).toBe(200);
    expect((await publish(6, "restore")).statusCode).toBe(409);
    expect((await publish(7, "restore")).json()).toEqual({
      draft: first,
      revision: 8,
      published: true,
      canRestore: true,
    });
    expect((await app.inject(published)).json()).toEqual(first);
    expect((await publish(8, "restore")).json()).toMatchObject({ draft: second, revision: 9 });
    expect((await app.inject(published)).json()).toEqual(second);
  });
});
