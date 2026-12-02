import "../jsdom-register.js";
import { test, expect } from "@playwright/test";
import { SigRouter } from "./sig-router.js";

test("SigRouter registers a route", () => {
    const router = new SigRouter();
    router.set("/home", null);
    expect(router.has("/home")).toBe(true);
});

test("SigRouter registers routes from an object map", () => {
    const router = new SigRouter();
    router.set({
        home: null,
        dashboard: null,
        "/": null,
    });

    expect(router.has("/")).toBe(true);
    expect(router.has("/home")).toBe(true);
    expect(router.has("/dashboard")).toBe(true);
    expect(router.get("home")).toBe("/home");
});

test("SigRouter registers a named route", () => {
    const router = new SigRouter();
    router.set("/about", null, "about");
    expect(router.get("about")).toBe("/about");
});

test("SigRouter re-renders routes from factories after navigation cleanup", () => {
    document.body.innerHTML = '<div id="app"></div>';
    window.history.pushState({}, "", "/");

    const router = new SigRouter("#app");
    let homeRenders = 0;

    router.set({
        "/": () => {
            homeRenders++;
            const el = document.createElement("div");
            el.textContent = `home-${homeRenders}`;
            return el;
        },
        about: () => {
            const el = document.createElement("div");
            el.textContent = "about";
            return el;
        },
    });

    router.start();
    router.navigate("/about");
    router.navigate("/");

    expect(homeRenders).toBe(2);
    expect(document.querySelector("#app")?.textContent).toBe("home-2");
    router.stop();
});

test("SigRouter.navigate normalizes paths the same way as set and has", () => {
    document.body.innerHTML = '<div id="app"></div>';
    window.history.pushState({}, "", "/");

    const router = new SigRouter("#app");
    router.set({
        "/": () => {
            const el = document.createElement("div");
            el.textContent = "home";
            return el;
        },
        about: () => {
            const el = document.createElement("div");
            el.textContent = "about";
            return el;
        },
    });

    router.start();
    router.navigate("about");

    expect(window.location.pathname).toBe("/about");
    expect(document.querySelector("#app")?.textContent).toBe("about");
    router.stop();
});

test("SigRouter follows links to sections on another route and on the same page", () => {
    document.body.innerHTML = '<a href="/#features">Features</a><a href="#pricing">Pricing</a><div id="app"></div>';
    window.history.replaceState({}, "", "/about");
    const router = new SigRouter("#app");
    const scrolled: string[] = [];
    let homeRenders = 0;
    router.set("/about", document.createTextNode("about"));
    router.set("/", () => {
        homeRenders++;
        const home = document.createElement("main");
        for (const id of ["features", "pricing"]) {
            const section = document.createElement("section");
            section.id = id;
            section.scrollIntoView = () => { scrolled.push(id); };
            home.append(section);
        }
        return home;
    });

    router.start();
    try {
        document.querySelector<HTMLAnchorElement>('a[href="/#features"]')!.click();
        expect(window.location.pathname).toBe("/");
        expect(window.location.hash).toBe("#features");
        document.querySelector<HTMLAnchorElement>('a[href="#pricing"]')!.click();
        expect(window.location.hash).toBe("#pricing");
        expect(scrolled).toEqual(["features", "pricing"]);
        expect(homeRenders).toBe(1);
    } finally {
        router.stop();
    }
});

test("SigRouter scrolls to the fragment after direct loads and history navigation", () => {
    document.body.innerHTML = '<div id="app"></div>';
    window.history.replaceState({}, "", "/#price%20plans");
    const router = new SigRouter("#app");
    let scrollCount = 0;
    router.set("/", () => {
        const section = document.createElement("section");
        section.id = "price plans";
        section.scrollIntoView = () => { scrollCount++; };
        return section;
    });
    router.set("/about", document.createTextNode("about"));
    router.start();
    try {
        expect(window.location.hash).toBe("#price%20plans");
        expect(scrollCount).toBe(1);
        router.navigate("/about");
        window.history.replaceState({}, "", "/#price%20plans");
        window.dispatchEvent(new PopStateEvent("popstate"));
        expect(scrollCount).toBe(2);
    } finally {
        router.stop();
    }
});

test("SigRouter.navigate is a no-op for unknown paths without a fallback", () => {
    document.body.innerHTML = '<div id="app"></div>';
    window.history.pushState({}, "", "/");

    const router = new SigRouter("#app");
    router.set({
        "/": () => {
            const el = document.createElement("div");
            el.textContent = "home";
            return el;
        },
    });

    router.start();
    router.navigate("/missing");

    expect(window.location.pathname).toBe("/");
    expect(document.querySelector("#app")?.textContent).toBe("home");
    router.stop();
});

test("SigRouter renders a * fallback for unknown paths", () => {
    document.body.innerHTML = '<div id="app"></div>';
    window.history.pushState({}, "", "/");

    const router = new SigRouter("#app");
    router.set({
        "/": () => {
            const el = document.createElement("div");
            el.textContent = "home";
            return el;
        },
        "*": () => {
            const el = document.createElement("div");
            el.textContent = "not found";
            return el;
        },
    });

    router.start();
    router.navigate("/missing");

    expect(router.has("*")).toBe(true);
    expect(router.has("/missing")).toBe(false);
    expect(window.location.pathname).toBe("/missing");
    expect(document.querySelector("#app")?.textContent).toBe("not found");
    router.stop();
});

test("SigRouter matches a parametric route and passes params to the view", () => {
    document.body.innerHTML = '<div id="app"></div>';
    window.history.pushState({}, "", "/");

    const router = new SigRouter("#app");
    router.set("/user/:id", (params) => {
        const el = document.createElement("div");
        el.textContent = `user-${params.id}`;
        return el;
    });

    router.start();
    router.navigate("/user/42");

    expect(router.has("/user/:id")).toBe(true);
    expect(router.has("/user/42")).toBe(false);
    expect(window.location.pathname).toBe("/user/42");
    expect(document.querySelector("#app")?.textContent).toBe("user-42");
    router.stop();
});

test("SigRouter matches multiple params in one path", () => {
    document.body.innerHTML = '<div id="app"></div>';
    window.history.pushState({}, "", "/");

    const router = new SigRouter("#app");
    router.set("/user/:id/post/:postId", (params) => {
        const el = document.createElement("div");
        el.textContent = `${params.id}:${params.postId}`;
        return el;
    });

    router.start();
    router.navigate("/user/7/post/99");

    expect(window.location.pathname).toBe("/user/7/post/99");
    expect(document.querySelector("#app")?.textContent).toBe("7:99");
    router.stop();
});

test("SigRouter prefers an exact route over a colliding param pattern", () => {
    document.body.innerHTML = '<div id="app"></div>';
    window.history.pushState({}, "", "/");

    const router = new SigRouter("#app");
    router.set("/user/:id", (params) => {
        const el = document.createElement("div");
        el.textContent = `param-${params.id}`;
        return el;
    });
    router.set("/user/new", () => {
        const el = document.createElement("div");
        el.textContent = "exact-new";
        return el;
    });

    router.start();
    router.navigate("/user/new");
    expect(document.querySelector("#app")?.textContent).toBe("exact-new");

    router.navigate("/user/42");
    expect(document.querySelector("#app")?.textContent).toBe("param-42");
    router.stop();
});

test("SigRouter parametric matching still uses normalizePath", () => {
    document.body.innerHTML = '<div id="app"></div>';
    window.history.pushState({}, "", "/");

    const router = new SigRouter("#app");
    router.set("/user/:id", (params) => {
        const el = document.createElement("div");
        el.textContent = params.id;
        return el;
    });

    router.start();
    router.navigate("user/ada");

    expect(window.location.pathname).toBe("/user/ada");
    expect(document.querySelector("#app")?.textContent).toBe("ada");
    router.stop();
});

test("SigRouter uses * when a path matches neither exact nor param routes", () => {
    document.body.innerHTML = '<div id="app"></div>';
    window.history.pushState({}, "", "/");

    const router = new SigRouter("#app");
    router.set("/user/:id", (params) => {
        const el = document.createElement("div");
        el.textContent = `user-${params.id}`;
        return el;
    });
    router.set("*", () => {
        const el = document.createElement("div");
        el.textContent = "not found";
        return el;
    });

    router.start();
    router.navigate("/settings/nope");
    expect(window.location.pathname).toBe("/settings/nope");
    expect(document.querySelector("#app")?.textContent).toBe("not found");

    router.navigate("/user/1");
    expect(document.querySelector("#app")?.textContent).toBe("user-1");
    router.stop();
});

test("SigRouter popstate renders the * fallback for an unknown path", () => {
    document.body.innerHTML = '<div id="app"></div>';
    window.history.pushState({}, "", "/");

    const router = new SigRouter("#app");
    router.set({
        "/": () => {
            const el = document.createElement("div");
            el.textContent = "home";
            return el;
        },
        "*": () => {
            const el = document.createElement("div");
            el.textContent = "not found";
            return el;
        },
    });

    router.start();
    window.history.pushState({}, "", "/ghost");
    window.dispatchEvent(new PopStateEvent("popstate"));

    expect(document.querySelector("#app")?.textContent).toBe("not found");
    router.stop();
});
