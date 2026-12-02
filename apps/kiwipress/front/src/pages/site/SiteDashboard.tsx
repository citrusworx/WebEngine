import { Signal, effect, type Child } from "@citrusworx/sigjs";
import { gatewayFetch } from "../../api";
import { router } from "../../router";
import { createCollectionItem, listCollection, updateCollectionItem } from "../app/collection/api";
import { draftPayload, formatItemDate } from "../app/collection/normalize";
import type { ContentItem } from "../app/collection/types";

const draftKinds = ["posts", "pages"] as const;
type DraftKind = typeof draftKinds[number];
const siteName = import.meta.env.VITE_KIWIPRESS_SITE_NAME?.trim() || "KiwiPress site";
const siteUrl = import.meta.env.VITE_KIWIPRESS_SITE_URL?.trim();

function draftPath(kind: DraftKind, id?: string): string {
    const path = `/site/drafts/${kind}`;
    return id ? `${path}/${encodeURIComponent(id)}` : path;
}

function SiteLayout({ children }: { children: Child }) {
    return (
        <main container stack gap="2">
            <nav aria-label="Site dashboard" panel="compact" row wrap gap="1">
                <strong>{siteName}</strong>
                <a href="/site">Overview</a>
                {siteUrl && /^https?:\/\//i.test(siteUrl) ? <a href={siteUrl}>View site</a> : null}
            </nav>
            {children}
        </main>
    );
}

function draftLabel(kind: DraftKind): string {
    return kind === "posts" ? "Post" : "Page";
}

type Draft = ContentItem & { kind: DraftKind };

async function loadDrafts(kind: DraftKind): Promise<Draft[]> {
    const items = await listCollection(kind);
    return items
        .filter(item => item.id && item.status === "draft")
        .map(item => ({ ...item, kind }));
}

async function loadContentSource(): Promise<string> {
    const response = await gatewayFetch("/__kiwipress/cms");
    if (!response.ok) {
        return "Content source unavailable";
    }
    const { mode } = await response.json() as { mode?: string };
    if (mode === "wordpress") return "Content source: WordPress";
    if (mode === "nectarine") return "Content source: KiwiPress";
    return "Content source unavailable";
}

function errorMessage(error: unknown, fallback: string): string {
    return error instanceof Error ? error.message : fallback;
}

export function SiteOverview() {
    const drafts = Signal<PromiseSettledResult<Draft[]>[] | null>(null);
    const source = Signal("Checking content source…");

    async function refreshDrafts() {
        drafts.set(null);
        drafts.set(await Promise.allSettled(draftKinds.map(loadDrafts)));
    }

    function mountDrafts(node: HTMLElement) {
        effect(() => {
            const results = drafts.get();
            if (!results) {
                node.replaceChildren(<p role="status">Loading drafts…</p>);
                return;
            }

            const recent = results.flatMap(result => result.status === "fulfilled" ? result.value : [])
                .sort((first, second) => (Date.parse(second.date) || 0) - (Date.parse(first.date) || 0))
                .slice(0, 8);
            const hasError = results.some(result => result.status === "rejected");
            node.replaceChildren(
                <>
                    {recent.length
                        ? <ul stack gap="1">
                            {recent.map(draft => (
                                <li>
                                    <a href={draftPath(draft.kind, draft.id)}>{draft.title}</a>
                                    <div>{draftLabel(draft.kind)}{draft.date ? ` · ${formatItemDate(draft.date)}` : ""}</div>
                                </li>
                            ))}
                        </ul>
                        : !hasError ? <p>No drafts yet. Start a post or page to see it here.</p> : null}
                    {hasError ? <div stack gap="1">
                        <p role="alert">Some drafts could not be loaded.</p>
                        <div><button type="button" btn="outline" onclick={() => void refreshDrafts()}>Try again</button></div>
                    </div> : null}
                </>
            );
        });
        void refreshDrafts();
        void loadContentSource().then(
            value => source.set(value),
            () => source.set("Content source unavailable")
        );
    }

    return (
        <SiteLayout>
            <header stack gap="1">
                <h1>Overview</h1>
                <p>{() => source.get()}</p>
                <div row wrap gap="1">
                    <button type="button" onclick={() => router.navigate(draftPath("posts"))}>New post</button>
                    <button type="button" btn="outline" onclick={() => router.navigate(draftPath("pages"))}>New page</button>
                </div>
            </header>
            <section panel aria-labelledby="recent-drafts">
                <h2 id="recent-drafts">Recent drafts</h2>
                <div ref={mountDrafts} />
            </section>
        </SiteLayout>
    );
}

function DraftForm({ kind, draft }: { kind: DraftKind; draft?: Draft }) {
    const saving = Signal(false);
    const message = Signal("");

    async function save(form: HTMLFormElement) {
        if (saving.get()) return;

        const fields = new FormData(form);
        const title = String(fields.get("title") ?? "").trim();
        const content = String(fields.get("content") ?? "");
        if (!title) {
            message.set("Enter a title before saving.");
            return;
        }

        saving.set(true);
        message.set("");
        try {
            if (draft) {
                await updateCollectionItem(kind, draft.id, { title, content });
                message.set("Draft saved.");
            } else {
                await createCollectionItem(kind, draftPayload({ title, content, slug: "", status: "draft" }));
                if (form.isConnected) router.navigate("/site");
            }
        } catch (error) {
            message.set(errorMessage(error, "Could not save the draft."));
        } finally {
            saving.set(false);
        }
    }

    return (
        <form panel stack gap="1" onsubmit={(event: SubmitEvent) => {
            event.preventDefault();
            void save(event.currentTarget as HTMLFormElement);
        }}>
            <div field stack label>
                <label for="site-draft-title">Title</label>
                <input id="site-draft-title" name="title" type="text" required value={draft?.title ?? ""} readOnly={() => saving.get()} />
            </div>
            <div field stack label>
                <label for="site-draft-content">Content</label>
                <textarea id="site-draft-content" name="content" rows={12} value={draft?.content ?? ""} readOnly={() => saving.get()} />
            </div>
            <div row wrap gap="1">
                <button type="submit" disabled={() => saving.get()}>
                    {() => saving.get() ? "Saving…" : "Save draft"}
                </button>
            </div>
            <p role="status">{() => message.get()}</p>
        </form>
    );
}

export function SiteDraftEditor({ kind, id }: { kind: string; id?: string }) {
    if (kind !== "posts" && kind !== "pages") {
        return <SiteLayout><h1>Draft not found</h1></SiteLayout>;
    }

    async function openDraft(node: HTMLElement) {
        if (!id) return;
        try {
            const draft = (await loadDrafts(kind as DraftKind)).find(item => item.id === id);
            node.replaceChildren(draft ? <DraftForm kind={draft.kind} draft={draft} /> : <p role="status">This draft is unavailable.</p>);
        } catch (error) {
            node.replaceChildren(<p role="alert">{errorMessage(error, "Could not open the draft.")}</p>);
        }
    }

    return (
        <SiteLayout>
            <h1>{id ? `Edit ${draftLabel(kind).toLowerCase()} draft` : `New ${draftLabel(kind).toLowerCase()}`}</h1>
            {id
                ? <div ref={(node: HTMLElement) => void openDraft(node)}><p role="status">Opening draft…</p></div>
                : <DraftForm kind={kind} />}
        </SiteLayout>
    );
}
