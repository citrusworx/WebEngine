import { describe, expect, it } from "vitest";
import { MemoryInputError, memoryFromRow, parseMemoryWrite } from "./memory.js";

describe("parseMemoryWrite", () => {
  it("trims the body", () => {
    expect(parseMemoryWrite({ body: "  Grandma always doubled the cinnamon.  " })).toEqual({
      body: "Grandma always doubled the cinnamon.",
    });
  });

  it("rejects a missing or empty body", () => {
    expect(() => parseMemoryWrite({})).toThrow(MemoryInputError);
    expect(() => parseMemoryWrite({ body: "   " })).toThrow(/body/);
  });

  it("caps the body length", () => {
    expect(() => parseMemoryWrite({ body: "x".repeat(4001) })).toThrow(/4000/);
  });
});

describe("memoryFromRow", () => {
  it("maps the stored row and timestamps", () => {
    expect(
      memoryFromRow({
        id: "mem_1",
        recipe_id: "rec_1",
        author_id: "usr_1",
        author_name: "Mia",
        body: "We made this every summer.",
        created_at: new Date("2026-10-01T00:00:00.000Z"),
        updated_at: "2026-10-02T00:00:00.000Z",
      }),
    ).toEqual({
      id: "mem_1",
      recipe_id: "rec_1",
      author_id: "usr_1",
      author_name: "Mia",
      body: "We made this every summer.",
      created_at: "2026-10-01T00:00:00.000Z",
      updated_at: "2026-10-02T00:00:00.000Z",
    });
  });
});
