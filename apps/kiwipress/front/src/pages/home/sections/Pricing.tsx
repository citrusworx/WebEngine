export function Pricing() {
    return (
        <section type="pricing" id="pricing" paddingY="roomy">
            <div container>
                <div section-header>
                    <h2>Plan the cost of a client site.</h2>
                    <p>Start with a local evaluation. For a live site, budget for the services you choose to run.</p>
                </div>

                <div grid="3x1" gap="comfortable">
                    <div card="pricing">
                        <div plan>
                            <div plan-header>
                                <div>Local evaluation</div>
                                <div plan-price>
                                    <span plan-currency></span>
                                    <span plan-amount>Local</span>
                                    <span plan-period></span>
                                </div>
                                <p plan-description>Try the dashboard on your computer with a test site.</p>
                            </div>

                            <ul plan-features>
                                <li>One test installation</li>
                                <li>Posts and pages</li>
                                <li>Custom collections</li>
                                <li>Local content storage</li>
                                <li>Optional WordPress connection</li>
                                <li>Docker setup</li>
                            </ul>

                            <button btn="outline" full type="button">Review local setup</button>
                        </div>
                    </div>

                    <div card="pricing" featured>
                        <span badge="ribbon">Self-hosting</span>
                        <div plan>
                            <div plan-header>
                                <div>Self-hosted</div>
                                <div plan-price>
                                    <span plan-currency></span>
                                    <span plan-amount>Custom</span>
                                    <span plan-period></span>
                                </div>
                                <p plan-description>Run KiwiPress on infrastructure you manage.</p>
                            </div>

                            <ul plan-features>
                                <li>Server or hosting costs</li>
                                <li>Storage and media</li>
                                <li>Domain and certificates</li>
                                <li>Access for editors</li>
                                <li>Test environment</li>
                                <li>Updates and maintenance</li>
                                <li>Backup and recovery</li>
                            </ul>

                            <button full type="button">Review self-hosting</button>
                        </div>
                    </div>

                    <div card="pricing">
                        <div plan>
                            <div plan-header>
                                <div>Hosted</div>
                                <div plan-price>
                                    <span plan-currency></span>
                                    <span plan-amount>TBD</span>
                                    <span plan-period></span>
                                </div>
                                <p plan-description>Hosted plans and pricing are in development.</p>
                            </div>

                            <ul plan-features>
                                <li>Sites in your rollout</li>
                                <li>Expected traffic</li>
                                <li>Storage needs</li>
                                <li>Access requirements</li>
                                <li>Hosting region</li>
                                <li>Backup requirements</li>
                                <li>Support needs</li>
                            </ul>

                            <button btn="outline" full type="button">Review hosted setup</button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
