import type { Child } from "@citrusworx/sigjs";

export function Section(props: {
  eyebrow?: string;
  title: string;
  lead?: string;
  surface?: "page" | "surface";
  id?: string;
  children?: Child;
}) {
  return (
    <section
      id={props.id}
      paddingY="4rem"
      surfaceTone={props.surface === "surface" ? "muted" : undefined}
    >
      <div container stack gap="2rem">
        <div stack gap="0.75rem">
          {props.eyebrow ? (
            <p>
              <span badge>{props.eyebrow}</span>
            </p>
          ) : null}
          <h2>{props.title}</h2>
          {props.lead ? (
            <p fontSize="md" muted>
              {props.lead}
            </p>
          ) : null}
        </div>
        {props.children}
      </div>
    </section>
  );
}
