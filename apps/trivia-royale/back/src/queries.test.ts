import path from "node:path";
import { fileURLToPath } from "node:url";
import { compileSchemas } from "@citrusworx/nectarine/compiler";
import { loadNectarineConfig } from "@citrusworx/nectarine/config";
import { describe, expect, it } from "vitest";
import { compilePlaytestQueries } from "./db/named-queries.js";
import { normalizeEmail } from "./email.js";

const configPath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../nectarine.config.yaml"
);

describe("playtest waitlist YAML", () => {
  it("compiles the named read and INSERT queries", () => {
    const nectarine = loadNectarineConfig(configPath);
    const { joinWaitlist, listWaitlist } = compilePlaytestQueries(nectarine);

    expect(listWaitlist).toBe(
      "SELECT id, email, created_at FROM playtest_signups ORDER BY created_at DESC"
    );
    expect(joinWaitlist).toBe(
      "INSERT INTO playtest_signups (email) VALUES ($1) ON CONFLICT (email) DO NOTHING"
    );
  });

  it("compiles the schema with a unique email and server timestamp", () => {
    const nectarine = loadNectarineConfig(configPath);
    const ddl = compileSchemas(
      [nectarine.getResource("playtestSignup").schema],
      "postgres"
    );

    expect(ddl).toContain("CREATE TABLE IF NOT EXISTS playtest_signups");
    expect(ddl).toContain("id SERIAL PRIMARY KEY");
    expect(ddl).toContain("email TEXT NOT NULL UNIQUE");
    expect(ddl).toContain("created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()");
  });

  it("normalizes casing and surrounding spaces", () => {
    expect(normalizeEmail("  Mixed.Case+Tag@Example.COM  ")).toBe(
      "mixed.case+tag@example.com"
    );
    expect(normalizeEmail("not-an-email")).toBeNull();
    expect(normalizeEmail("")).toBeNull();
    expect(normalizeEmail(null)).toBeNull();
  });
});
