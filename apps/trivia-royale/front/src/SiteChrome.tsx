import { scrollToSection } from "./scroll";
import { SOCIAL_LINKS } from "./site-links";

function enterArena() {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  if (path === "/") {
    scrollToSection("apply");
    return;
  }
  window.location.assign("/#apply");
}

export function SiteHeader() {
  return (
    <header>
      <div content paddingX="comfortable" paddingY="cozy">
        <div row space="between" gap="comfortable" wrap width="100%">
          <a href="/" nav-brand>
            <img
              src="/trivia-royale-favicon.png"
              width={32}
              height={32}
              alt=""
              rounded="md"
            />
            <span fontSize="lg" fontWeight="700">It's Not Trivial!</span>
          </a>
          <div role="navigation" aria-label="Primary" row centered gap="cozy" wrap>
            <a href="/#modes">The Modes</a>
            <a href="/#rankings">The Rankings</a>
            <a href="/#code">The Code</a>
            <button type="button" onClick={enterArena}>
              Enter the Arena
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  const hasSocialLinks = SOCIAL_LINKS.some((link) => link.href.length > 0);

  return (
    <footer paddingY="roomy">
      <div container>
        <div grid="3x1" gap="comfortable">
          <div stack gap="cozy">
            <a href="/" nav-brand>
              <img
                src="/trivia-royale-favicon.png"
                width={24}
                height={24}
                alt=""
                rounded="md"
              />
              <span fontWeight="700">It's Not Trivial!</span>
            </a>
            <p><small>© 2026 Winkles Interactive</small></p>
          </div>

          <div row gap="cozy" wrap centered>
            <a href="/manual">Manual</a>
            <a href="/terms">Terms</a>
            <a href="/privacy">Privacy</a>
            <a href="/#code">The Sovereign's Code</a>
          </div>

          <div role="group" aria-label="Social channels" row gap="cozy" centered>
            {SOCIAL_LINKS.map((link) =>
              link.href ? (
                <a
                  href={link.href}
                  aria-label={link.label}
                  target="_blank"
                  rel="noreferrer"
                >
                  <i icon={link.icon} lib="brands" iconSize="sm" aria-hidden="true"></i>
                </a>
              ) : (
                <span title={`${link.label} coming soon`}>
                  <i icon={link.icon} lib="brands" iconSize="sm" aria-hidden="true"></i>
                </span>
              )
            )}
          </div>
        </div>

        <p center>
          <small>
            <em>Coming soon to mobile, PC, and the living room table.</em>
          </small>
        </p>
        {!hasSocialLinks ? (
          <p center>
            <small>Social channels coming soon.</small>
          </p>
        ) : null}
      </div>
    </footer>
  );
}
