export function SiteFooter() {
  return (
    <footer paddingY="2.5rem">
      <div container row space="between" gap="2rem">
        <div stack gap="0.5rem">
          <a nav-brand href="/" aria-label="Grapevine home">
            <img src="/grape-mark.svg" alt="" width="32" height="32" />
            <span fontSize="lg" fontWeight="700" fontColor="white-100">
              Grapevine
            </span>
          </a>
          <p fontSize="sm" fontColor="white-100">
            A DigitalOcean client and apply engine for the WebEngine. Validate, plan, and apply a
            YAML config in a fixed order. DigitalOcean is the only provider.
          </p>
          <p fontSize="sm" fontColor="white-100">
            Part of <a href="https://www.kiwiengine.org">KiwiEngine</a> · by{" "}
            <a href="https://citrusworx.com">CitrusWorx</a> ·{" "}
            <a href="https://docs.kiwiengine.org">docs</a>
          </p>
        </div>

        <div role="navigation" aria-label="Footer" row gap="1.5rem">
          <a href="/" fontWeight="600" fontColor="white-100">
            Overview
          </a>
          <a href="/docs" fontWeight="600" fontColor="white-100">
            Docs
          </a>
          <a href="/examples" fontWeight="600" fontColor="white-100">
            Examples
          </a>
          <a
            href="https://www.npmjs.com/package/@citrusworx/grapevine"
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
