import { startNavigationRuntime } from "@citrusworx/juiceui";
import { currentPath } from "../router";
import { ActionButton } from "./ActionButton";

function closeMobileNav() {
  if (window.innerWidth > 960) {
    return;
  }
  startNavigationRuntime()?.closeSidebar();
}

const links = [
  { href: "/learn", label: "Learn" },
  { href: "/docs", label: "Docs" },
  { href: "/examples", label: "Examples" },
  { href: "/reference", label: "Reference" }
] as const;

function isCurrent(path: string, href: string): boolean {
  return path === href || path.startsWith(`${href}/`);
}

function NavLinks(props: { vertical?: boolean }) {
  const items = links.map((link) => (
    <a
      href={link.href}
      aria-current={() => (isCurrent(currentPath.get(), link.href) ? "page" : undefined)}
      fontWeight={() => (isCurrent(currentPath.get(), link.href) ? "700" : "500")}
      onClick={props.vertical ? closeMobileNav : undefined}
    >
      {link.label}
    </a>
  ));

  return props.vertical ? (
    <div stack gap="0.5rem">{items}</div>
  ) : (
    <div nav-links>{items}</div>
  );
}

export function SiteHeader() {
  return (
    <nav sticky aria-label="Primary">
      <div container>
        <a nav-brand href="/" aria-label="Sig.js home">
          <img src="/sig-mark.svg" alt="" width="32" height="32" />
          <span fontSize="lg" fontWeight="700">
            Sig.js
          </span>
        </a>

        <nav type="mobile" aria-label="Toggle navigation"></nav>

        <NavLinks />

        <div nav-actions>
          <ActionButton href="/learn" label="Get started" size="sm" />
        </div>
      </div>

      <nav type="sidebar" hidden aria-label="Primary mobile">
        <div stack gap="1rem" padding="1rem">
          <a nav-brand href="/" aria-label="Sig.js home" onClick={closeMobileNav}>
            <img src="/sig-mark.svg" alt="" width="32" height="32" />
            <span fontSize="lg" fontWeight="700">
              Sig.js
            </span>
          </a>
          <NavLinks vertical />
          <ActionButton
            href="/learn"
            label="Get started"
            size="sm"
            onActivate={closeMobileNav}
          />
        </div>
      </nav>
    </nav>
  );
}
