// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type Autolink = typeof import("./autolink.js");

let autolink: Autolink;

function stylesheets(): string[] {
    return [...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')].map(
        (link) => link.getAttribute("href") ?? ""
    );
}

function preconnects(): string[] {
    return [...document.querySelectorAll<HTMLLinkElement>('link[rel="preconnect"]')].map(
        (link) => link.getAttribute("href") ?? ""
    );
}

beforeEach(async () => {
    vi.resetModules();
    document.head.innerHTML = "";
    document.body.innerHTML = "";
    autolink = await import("./autolink.js");
});

afterEach(() => {
    autolink.stopFontAutolink();
});

describe("font autolink", () => {
    it("loads the face for a font attribute", () => {
        document.body.innerHTML = '<span font="lato">Hi</span>';
        autolink.startFontAutolink();

        const links = stylesheets();
        expect(links).toHaveLength(1);
        expect(links[0]).toContain("family=Lato");
        expect(preconnects()).toEqual([
            "https://fonts.googleapis.com",
            "https://fonts.gstatic.com"
        ]);
    });

    it("loads each family once, including aliases", () => {
        document.body.innerHTML =
            '<span font="lato">A</span><span font="lato">B</span><span font="poppins-light">C</span>';
        autolink.startFontAutolink();

        const poppins = stylesheets().filter((href) => href.includes("family=Poppins"));
        expect(poppins).toHaveLength(1);
        expect(stylesheets().filter((href) => href.includes("family=Lato"))).toHaveLength(1);
    });

    it("ignores empty and unknown values", () => {
        document.body.innerHTML = '<span font="">A</span><span font="not-a-face">B</span>';
        autolink.startFontAutolink();
        expect(stylesheets()).toEqual([]);
    });

    it("respects an existing link for the same family", () => {
        document.head.innerHTML =
            '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lato:wght@400;700&display=swap">';
        document.body.innerHTML = '<span font="lato">A</span>';
        autolink.startFontAutolink();
        expect(stylesheets()).toHaveLength(1);
    });

    it("reads every family in a multi-family link", () => {
        document.head.innerHTML =
            '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;700&family=Lato:wght@400;700&display=swap">';
        document.body.innerHTML = '<span font="lato">A</span>';
        autolink.startFontAutolink();
        expect(stylesheets()).toHaveLength(1);
    });

    it("loads the Typekit kit once for Adobe values", () => {
        document.body.innerHTML =
            '<span font="korolev-rounded">A</span><span font="korolev-rounded-light">B</span>';
        autolink.startFontAutolink();

        const kits = stylesheets().filter((href) => href.startsWith("https://use.typekit.net/"));
        expect(kits).toHaveLength(1);
    });

    it("picks up elements added after start", async () => {
        autolink.startFontAutolink();
        const span = document.createElement("span");
        span.setAttribute("font", "lato");
        document.body.append(span);

        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(stylesheets().some((href) => href.includes("family=Lato"))).toBe(true);
    });

    it("picks up a font attribute change", async () => {
        const span = document.createElement("span");
        document.body.append(span);
        autolink.startFontAutolink();

        span.setAttribute("font", "lato");
        await new Promise((resolve) => setTimeout(resolve, 0));
        expect(stylesheets().some((href) => href.includes("family=Lato"))).toBe(true);
    });
});
