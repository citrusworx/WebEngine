export function SiteFooter() {
  return (
    <footer paddingY="2.5rem">
      <div container row space="between" gap="2rem">
        <div stack gap="0.5rem">
          <a nav-brand href="/" aria-label="Sig.js home">
            <img src="/sig-mark.svg" alt="" width="32" height="32" />
            <span fontSize="lg" fontWeight="700" fontColor="white-100">
              Sig.js
            </span>
          </a>
          <p fontSize="sm" fontColor="white-100">
            Signals, JSX, and a client router for the WebEngine. Juice owns the page. Sig owns the
            values that change.
          </p>
          <p fontSize="sm" fontColor="white-100">
            Part of <a href="https://www.kiwiengine.org">KiwiEngine</a> · by{" "}
            <a href="https://citrusworx.com">CitrusWorx</a> ·{" "}
            <a href="https://docs.kiwiengine.org">docs</a>
          </p>
        </div>

        <div role="navigation" aria-label="Footer" row gap="1.5rem">
          <a href="/learn" fontWeight="600" fontColor="white-100">
            Learn
          </a>
          <a href="/docs" fontWeight="600" fontColor="white-100">
            Docs
          </a>
          <a href="/examples" fontWeight="600" fontColor="white-100">
            Examples
          </a>
          <a href="/reference" fontWeight="600" fontColor="white-100">
            Reference
          </a>
          <a
            href="https://www.npmjs.com/package/@citrusworx/sigjs"
            fontWeight="600"
            fontColor="white-100"
          >
            npm
          </a>
        </div>
      </div>
    </footer>
  );
}
