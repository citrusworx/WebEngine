export function LinkButton(props: {
  href: string;
  label: string;
  tone?: "coral" | "purple" | "ghost";
  size?: "sm" | "md";
}) {
  const tone = props.tone ?? "coral";
  const size = props.size === "sm" ? " mm-button-sm" : "";
  return (
    <a class={`mm-button mm-button-${tone}${size}`} href={props.href}>
      {props.label}
    </a>
  );
}
