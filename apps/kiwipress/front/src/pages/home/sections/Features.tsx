export function Features() {
    return (
        <section type="features" id="features" paddingY="roomy">
            <div container>
                <div section-header>
                    <h2>From first draft to client handoff.</h2>
                    <p>
                        Choose where content lives, then walk your clients through the work they&rsquo;ll do after launch.
                    </p>
                </div>

                <div grid="2x2" gap="comfortable">
                    <div card="feature">
                        <i icon="bolt" lib="solid" iconSize="lg"></i>
                        <h3>Keep working with WordPress</h3>
                        <p>
                            Connect an existing WordPress site. Edits to its posts and pages save back to WordPress.
                        </p>
                    </div>

                    <div card="feature" warm>
                        <i icon="shield" lib="solid" iconSize="lg"></i>
                        <h3>Give clients a place to edit</h3>
                        <p>
                            Write drafts, update pages, and set up collections for content such as case studies or events.
                        </p>
                    </div>

                    <div card="feature">
                        <i icon="server" lib="solid" iconSize="lg"></i>
                        <h3>Start fresh or bring content over</h3>
                        <p>
                            Use KiwiPress&rsquo;s own content store for a new project, or rehearse a WordPress import on a test copy.
                        </p>
                    </div>

                    <div card="feature" warm>
                        <i icon="headphones" lib="solid" iconSize="lg"></i>
                        <h3>Practice the handoff together</h3>
                        <p>
                            Ask a client to make a draft and revise it. Agree on who will manage the installation and its backups.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
}
