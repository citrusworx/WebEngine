import type { Child } from "@citrusworx/sigjs";

export function PageIntro(props: {
  eyebrow: string;
  title: string;
  lead: string;
  children?: Child;
}) {
  return (
    <header panel stack gap="1rem">
      <p>
        <span badge>{props.eyebrow}</span>
      </p>
      <h1>{props.title}</h1>
      <p fontSize="md" muted>
        {props.lead}
      </p>
      {props.children}
    </header>
  );
}
