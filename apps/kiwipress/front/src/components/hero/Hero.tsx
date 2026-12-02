import { router } from "../../router";

export function Hero(){
    function startBuilding() { router.navigate("/wizard/welcome"); }
    function seeHowItWorks() { router.navigate("/how-it-works"); }

    return(
        <section hero>
            <div container>
                <span hero-eyebrow>
                    <span badge warm>For agencies building client sites</span>
                </span>

                <h1 hero-title>Build client sites. Make editing easy.</h1>

                <p hero-subtitle>
                    Give clients a clear place to write and edit. Connect the WordPress site they already use,
                    or start with KiwiPress&rsquo;s own content store.
                </p>

                <div hero-actions>
                    <button scale="lg" onclick={startBuilding}>Explore setup</button>
                    <button btn="outline" scale="lg" onclick={seeHowItWorks}>See how it works</button>
                </div>

                <div hero-meta>
                    <div stats>
                        <div stat>
                            <div stat-value>2</div>
                            <div stat-label>Content stores</div>
                        </div>
                        <div stat>
                            <div stat-value>1</div>
                            <div stat-label>Site to try first</div>
                        </div>
                        <div stat>
                            <div stat-value>3</div>
                            <div stat-label>Posts, pages, and types</div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}
