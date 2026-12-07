export function SiteFooter() {
  return (
    <footer paddingY="2.5rem">
      <div container row space="between" gap="2rem">
        <div stack gap="0.5rem">
          <a nav-brand href="/" aria-label="Seltzer home">
            <img src="/seltzer-mark.svg" alt="" width="32" height="32" />
            <span fontSize="lg" fontWeight="700" fontColor="white-100">Seltzer</span>
          </a>
          <p fontSize="sm" fontColor="white-100">
            Small Node HTTP runtime. Object routes, ResponseData handlers, and a named request pipeline.
          </p>
          <p fontSize="sm" fontColor="white-100">
            Part of <a href="https://www.kiwiengine.org">KiwiEngine</a> · by{" "}
            <a href="https://citrusworx.com">CitrusWorx</a> ·{" "}
            <a href="https://docs.kiwiengine.org">docs</a>
          </p>
        </div>
        <div role="navigation" aria-label="Footer" row gap="1.5rem">
          <a href="/" fontWeight="600" fontColor="white-100">Overview</a>
          <a href="/docs" fontWeight="600" fontColor="white-100">Docs</a>
          <a href="/examples" fontWeight="600" fontColor="white-100">Examples</a>
          <a href="https://www.npmjs.com/package/@citrusworx/seltzer" fontWeight="600" fontColor="white-100">npm</a>
        </div>
      </div>
    </footer>
  );
}
