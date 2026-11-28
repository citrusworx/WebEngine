import { currentPath } from "../router";
import { Render } from "../render";

const tabs = [
  { href: "/", label: "Home" },
  { href: "/recipes", label: "Recipes" },
] as const;

function isCurrent(path: string, href: string): boolean {
  return href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`);
}

/** Touch navigation below the desktop breakpoint. */
export function BottomNav() {
  return (
    <nav class="mm-bottomnav" aria-label="Primary">
      <Render>
        {() => {
          const path = currentPath.get();
          return tabs.map((tab) => (
            <a href={tab.href} aria-current={isCurrent(path, tab.href) ? "page" : undefined}>
              <span class="mm-bottomnav-label">{tab.label}</span>
            </a>
          ));
        }}
      </Render>
    </nav>
  );
}
