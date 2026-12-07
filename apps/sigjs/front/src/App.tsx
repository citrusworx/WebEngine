import { SiteFooter } from "./components/SiteFooter";
import { SiteHeader } from "./components/SiteHeader";

export function App() {
  const skip = (event: Event) => {
    event.preventDefault();
    event.stopPropagation();

    const main = document.getElementById("view");
    if (!main) {
      return;
    }

    history.replaceState({}, "", window.location.pathname + window.location.search);
    main.focus();
    main.scrollIntoView();
  };

  return (
    <>
      <div container paddingY="0.25rem">
        <a href="#view" badge fontSize="sm" onClick={skip}>
          Skip to content
        </a>
      </div>
      <SiteHeader />
      <main id="view" tabindex="-1"></main>
      <SiteFooter />
    </>
  );
}
