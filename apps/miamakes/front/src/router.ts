import { Signal, SigRouter } from "@citrusworx/sigjs";

export const currentPath = Signal(typeof window === "undefined" ? "/" : window.location.pathname);

export const router = new SigRouter("#page-content");

const navigate = router.navigate.bind(router);

router.navigate = (path: string) => {
  navigate(path);
  currentPath.set(window.location.pathname);
  window.scrollTo(0, 0);
};

window.addEventListener("popstate", () => {
  currentPath.set(window.location.pathname);
});
