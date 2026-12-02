import { Signal, effect } from "@citrusworx/sigjs";
import { fetchPreviewContent } from "../app/bridge/api";

const PREVIEW_QUERY_PARAM = "kiwipress_preview";

type PreviewState =
    | { phase: "loading" }
    | { phase: "ready"; title: string; html: string; expires: string }
    | { phase: "error"; message: string };

function textFromHtml(value: string): string {
    return value
        .replace(/<[^>]*>/g, "")
        .replace(/&amp;/g, "&")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, "\"")
        .replace(/&#039;/g, "'");
}

function renderedField(value: { rendered?: string; raw?: string } | undefined): string {
    if (!value) {
        return "";
    }
    if (typeof value.rendered === "string" && value.rendered !== "") {
        return value.rendered;
    }
    return typeof value.raw === "string" ? value.raw : "";
}

function expiryClock(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return iso;
    }
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
}

export function PreviewPage() {
    const preview = Signal<PreviewState>({ phase: "loading" });

    function markNoIndex() {
        document.title = "Draft preview";
        let robots = document.querySelector('meta[name="robots"]');
        if (!robots) {
            robots = document.createElement("meta");
            robots.setAttribute("name", "robots");
            document.head.appendChild(robots);
        }
        robots.setAttribute("content", "noindex");
    }

    async function load(token: string) {
        try {
            const documentPreview = await fetchPreviewContent(token);
            preview.set({
                phase: "ready",
                title: textFromHtml(renderedField(documentPreview.post.title)),
                html: renderedField(documentPreview.post.content),
                expires: expiryClock(documentPreview.expires_at),
            });
        } catch (caught) {
            preview.set({
                phase: "error",
                message: caught instanceof Error ? caught.message : "This preview could not be opened.",
            });
        }
    }

    function mountPreview(panel: HTMLElement) {
        effect(() => {
            const state = preview.get();
            switch (state.phase) {
                case "loading":
                    panel.replaceChildren(<p subtle>Opening draft preview…</p>);
                    break;
                case "ready":
                    panel.replaceChildren(
                        <p subtle>Draft preview, expires {state.expires}</p>,
                        <h1>{state.title}</h1>,
                        <div ref={(node: HTMLElement) => { node.innerHTML = state.html; }} />,
                    );
                    break;
                case "error":
                    panel.replaceChildren(<p>{state.message}</p>);
                    break;
            }
        });

        markNoIndex();
        const token = new URLSearchParams(window.location.search).get(PREVIEW_QUERY_PARAM)?.trim();
        if (!token) {
            preview.set({ phase: "error", message: "This preview link is missing a token." });
            return;
        }
        void load(token);
    }

    return (
        <main paddingY="roomy">
            <section container narrow>
                <div panel-card ref={mountPreview} />
            </section>
        </main>
    );
}
