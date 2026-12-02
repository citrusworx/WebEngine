import { SiteFooter, SiteHeader } from "./SiteChrome";

type LegalSection = {
  heading: string;
  paragraphs: readonly string[];
};

type LegalPageProps = {
  title: string;
  updated: string;
  intro: string;
  sections: readonly LegalSection[];
};

export function LegalPage(props: LegalPageProps) {
  document.title = `${props.title} | It's Not Trivial!`;

  return (
    <>
      <SiteHeader />
      <main>
        <div paddingY="roomy">
          <div container narrow>
            <div section-header>
              <h1 fontSize="xl">{props.title}</h1>
              <p>Last updated {props.updated}.</p>
            </div>

            <article card="feature" width="100%">
              <div card-body>
                <div stack gap="comfortable">
                  <p>{props.intro}</p>
                  {props.sections.map((section) => (
                    <div stack gap="cozy">
                      <h2 fontSize="md">{section.heading}</h2>
                      {section.paragraphs.map((paragraph) => (
                        <p>{paragraph}</p>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </article>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
