import type { Child } from "@citrusworx/sigjs";

export function DocPage(props: { children?: Child }) {
  return (
    <div container narrow stack gap="1.5rem" paddingY="3rem">
      {props.children}
    </div>
  );
}
