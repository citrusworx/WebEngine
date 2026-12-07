import { router } from "../router";

export function ActionButton(props: {
  href: string;
  label: string;
  size?: "sm" | "md";
  onActivate?: () => void;
}) {
  return (
    <button
      type="button"
      scale={props.size === "sm" ? "sm" : undefined}
      onClick={() => {
        props.onActivate?.();
        router.navigate(props.href);
      }}
    >
      {props.label}
    </button>
  );
}

export function ActionLink(props: {
  href: string;
  label: string;
  onActivate?: () => void;
}) {
  return (
    <a
      href={props.href}
      fontWeight="600"
      onClick={() => {
        props.onActivate?.();
      }}
    >
      {props.label}
    </a>
  );
}
