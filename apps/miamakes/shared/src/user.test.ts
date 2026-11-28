import { describe, expect, it } from "vitest";
import {
  authUserFromRow,
  normalizeEmail,
  parseLogin,
  parseRegistration,
  publicUserFromRow,
  UserInputError,
} from "./user.js";

describe("normalizeEmail", () => {
  it("trims and lowercases", () => {
    expect(normalizeEmail("  Mia@Example.COM ")).toBe("mia@example.com");
  });

  it("rejects missing and malformed addresses", () => {
    expect(() => normalizeEmail(undefined)).toThrow(UserInputError);
    expect(() => normalizeEmail("not-an-email")).toThrow(/valid address/);
    expect(() => normalizeEmail("a@b")).toThrow(/valid address/);
  });
});

describe("parseRegistration", () => {
  it("normalizes the email and display name", () => {
    expect(
      parseRegistration({
        email: " Mia@Example.com ",
        display_name: "  Mia  ",
        password: "a-long-enough-password",
      }),
    ).toEqual({
      email: "mia@example.com",
      display_name: "Mia",
      password: "a-long-enough-password",
      invite_code: undefined,
    });
  });

  it("keeps an invite code and rejects a non-string", () => {
    expect(
      parseRegistration({
        email: "a@b.co",
        display_name: "Mia",
        password: "a-long-enough-password",
        invite_code: "  family-table  ",
      }).invite_code,
    ).toBe("family-table");
    expect(() =>
      parseRegistration({
        email: "a@b.co",
        display_name: "Mia",
        password: "a-long-enough-password",
        invite_code: 42,
      }),
    ).toThrow(/invite_code/);
  });

  it("rejects a short password and a missing name", () => {
    expect(() => parseRegistration({ email: "a@b.co", password: "short" })).toThrow(UserInputError);
    expect(() =>
      parseRegistration({ email: "a@b.co", display_name: "   ", password: "a-long-enough-password" }),
    ).toThrow(/display_name/);
  });
});

describe("parseLogin", () => {
  it("normalizes the email and leaves a missing password empty", () => {
    expect(parseLogin({ email: "MIA@example.com" })).toEqual({
      email: "mia@example.com",
      password: "",
    });
  });
});

describe("user row mapping", () => {
  it("maps an auth user and hides the email in the public shape", () => {
    const row = {
      id: "usr_1",
      email: "mia@example.com",
      display_name: "Mia",
      password_hash: "secret",
      created_at: new Date("2026-10-01T00:00:00.000Z"),
    };

    expect(authUserFromRow(row)).toEqual({
      id: "usr_1",
      email: "mia@example.com",
      display_name: "Mia",
      created_at: "2026-10-01T00:00:00.000Z",
    });
    expect(publicUserFromRow(row)).toEqual({
      id: "usr_1",
      display_name: "Mia",
      created_at: "2026-10-01T00:00:00.000Z",
    });
    expect("email" in publicUserFromRow(row)).toBe(false);
  });
});
