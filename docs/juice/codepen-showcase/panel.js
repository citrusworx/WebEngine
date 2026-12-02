(() => {
  const routes = ["overview", "components", "example"];
  const views = Array.from(document.querySelectorAll("main > section[id]"));
  const navButtons = Array.from(document.querySelectorAll("nav[aria-label='Showcase views'] button[data-route]"));

  function render() {
    const hash = location.hash.slice(1);
    const route = routes.includes(hash) ? hash : "overview";

    if (location.hash !== `#${route}`) {
      history.replaceState(null, "", `#${route}`);
    }

    for (const view of views) {
      view.hidden = view.id !== route;
    }

    for (const button of navButtons) {
      const active = button.dataset.route === route;
      button.setAttribute("btn", active ? "flat" : "outline");
      if (active) {
        button.setAttribute("aria-current", "page");
      } else {
        button.removeAttribute("aria-current");
      }
    }
  }

  for (const button of navButtons) {
    button.addEventListener("click", () => {
      location.hash = button.dataset.route;
    });
  }

  addEventListener("hashchange", () => {
    render();
    window.scrollTo(0, 0);
  });

  render();

  const form = document.getElementById("juice-form");
  const status = document.getElementById("juice-status");

  if (form && status) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!form.checkValidity()) {
        status.textContent = "Check the form fields before continuing.";
        form.reportValidity();
        return;
      }

      status.textContent =
        "You're on the local update list. This demo did not send or store your email.";
      form.reset();
    });

    form.addEventListener("input", () => {
      status.textContent = "";
    });
  }
})();
