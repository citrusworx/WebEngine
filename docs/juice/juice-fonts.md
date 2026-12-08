# Juice fonts

`[font="…"]` loads its face automatically. Importing `@citrusworx/juiceui` starts
an autolinker that reads every `[font]` value in the page, injects one
stylesheet per family, dedupes against stylesheets you already have, and keeps
watching for added markup and `font` changes. No `<link>` is required.

The build-time half is `scripts/vite-plugin-font-links.mjs`: the site apps use it
to put the same links in `<head>` during the build, so the first paint does not
wait for JavaScript. The runtime then finds them already present.

Still supported, all optional:

- Linking a family yourself from HTML. The autolinker sees it and skips that
  family, even when your link asks for different weights.
- Loading the whole vocabulary eagerly with
  `@import "@citrusworx/juiceui/styles/fonts";` (`dist/fonts.css`). It carries 35
  Google Fonts imports and the Typekit kit — a chain of its own, best reserved
  for showcases.
- `startFontAutolink()` / `stopFontAutolink()` when you need manual control.

This covers `[font]` values only. Theme body and heading faces are separate;
they come from the theme CSS and the font links the theme expects.

Self-host the two or three faces a product actually uses when privacy or
offline behaviour matters; the display faces are not worth shipping.

<!-- font-catalog:start -->
### Google Fonts

| Attribute | Family | Load with |
|---|---|---|
| `[font="abril-fatface"]` | Abril Fatface | [Google CSS](https://fonts.googleapis.com/css2?family=Abril+Fatface&display=swap) |
| `[font="acme"]` | Acme | [Google CSS](https://fonts.googleapis.com/css2?family=Acme&display=swap) |
| `[font="anton"]` | Anton | [Google CSS](https://fonts.googleapis.com/css2?family=Anton&display=swap) |
| `[font="architects-daughter"]` | Architects Daughter | [Google CSS](https://fonts.googleapis.com/css2?family=Architects+Daughter&display=swap) |
| `[font="archivo-black"]` | Archivo Black | [Google CSS](https://fonts.googleapis.com/css2?family=Archivo+Black&display=swap) |
| `[font="bebas-neue"]` | Bebas Neue | [Google CSS](https://fonts.googleapis.com/css2?family=Bebas+Neue&display=swap) |
| `[font="caveat"]` | Caveat | [Google CSS](https://fonts.googleapis.com/css2?family=Caveat:wght@400..700&display=swap) |
| `[font="comfortaa"]` | Comfortaa | [Google CSS](https://fonts.googleapis.com/css2?family=Comfortaa:wght@300..700&display=swap) |
| `[font="dancing-script"]` | Dancing Script | [Google CSS](https://fonts.googleapis.com/css2?family=Dancing+Script:wght@400..700&display=swap) |
| `[font="google-sans"]` | Google Sans | [Google CSS](https://fonts.googleapis.com/css2?family=Google+Sans:ital,opsz,wght@0,17..18,400..700;1,17..18,400..700&display=swap) |
| `[font="homemade-apple"]` | Homemade Apple | [Google CSS](https://fonts.googleapis.com/css2?family=Homemade+Apple&display=swap) |
| `[font="indie-flower"]` | Indie Flower | [Google CSS](https://fonts.googleapis.com/css2?family=Indie+Flower&display=swap) |
| `[font="josefin-sans"]` | Josefin Sans | [Google CSS](https://fonts.googleapis.com/css2?family=Josefin+Sans:wght@100..700&display=swap) |
| `[font="lato"]` | Lato | [Google CSS](https://fonts.googleapis.com/css2?family=Lato:ital,wght@0,100;0,300;0,400;0,700;0,900;1,100;1,300;1,400;1,700;1,900&display=swap) |
| `[font="lilita-one"]` | Lilita One | [Google CSS](https://fonts.googleapis.com/css2?family=Lilita+One&display=swap) |
| `[font="lobster"]` | Lobster | [Google CSS](https://fonts.googleapis.com/css2?family=Lobster&display=swap) |
| `[font="luckiest-guy"]` | Luckiest Guy | [Google CSS](https://fonts.googleapis.com/css2?family=Luckiest+Guy&display=swap) |
| `[font="macondo"]` | Macondo | [Google CSS](https://fonts.googleapis.com/css2?family=Macondo&display=swap) |
| `[font="montserrat"]` | Montserrat | [Google CSS](https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,100..900;1,100..900&display=swap) |
| `[font="open-sans"]` | Open Sans | [Google CSS](https://fonts.googleapis.com/css2?family=Open+Sans:ital,wght@0,300..800;1,300..800&display=swap) |
| `[font="oswald"]` | Oswald | [Google CSS](https://fonts.googleapis.com/css2?family=Oswald:wght@200..700&display=swap) |
| `[font="pacifico"]` | Pacifico | [Google CSS](https://fonts.googleapis.com/css2?family=Pacifico&display=swap) |
| `[font="play"]` | Play | [Google CSS](https://fonts.googleapis.com/css2?family=Play:wght@400;700&display=swap) |
| `[font="playfair-display"]` | Playfair Display | [Google CSS](https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..900;1,400..900&display=swap) |
| `[font="poppins"]` | Poppins | [Google CSS](https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap) |
| `[font="poppins-light"]` | Poppins (300) | [Google CSS](https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap) |
| `[font="raleway"]` | Raleway | [Google CSS](https://fonts.googleapis.com/css2?family=Raleway:ital,wght@0,100..900;1,100..900&display=swap) |
| `[font="reenie-beanie"]` | Reenie Beanie | [Google CSS](https://fonts.googleapis.com/css2?family=Reenie+Beanie&display=swap) |
| `[font="roboto"]` | Roboto | [Google CSS](https://fonts.googleapis.com/css2?family=Roboto:ital,wght@0,100..900;1,100..900&display=swap) |
| `[font="satisfy"]` | Satisfy | [Google CSS](https://fonts.googleapis.com/css2?family=Satisfy&display=swap) |
| `[font="sekuya"]` | Sekuya | [Google CSS](https://fonts.googleapis.com/css2?family=Sekuya&display=swap) |
| `[font="source-code-pro"]` | Source Code Pro | [Google CSS](https://fonts.googleapis.com/css2?family=Source+Code+Pro:ital,wght@0,200..900;1,200..900&display=swap) |
| `[font="titillium-web"]` | Titillium Web | [Google CSS](https://fonts.googleapis.com/css2?family=Titillium+Web:wght@200;300;400;600;700;900&display=swap) |
| `[font="ubuntu"]` | Ubuntu | [Google CSS](https://fonts.googleapis.com/css2?family=Ubuntu:ital,wght@0,300;0,400;0,500;0,700;1,300;1,400;1,500;1,700&display=swap) |
| `[font="yanone-kaffeesatz"]` | Yanone Kaffeesatz | [Google CSS](https://fonts.googleapis.com/css2?family=Yanone+Kaffeesatz:wght@200..700&display=swap) |
| `[font="Inter"]` | Inter (400) | [Google CSS](https://fonts.googleapis.com/css2?family=Inter:wght@100..900&display=swap) |

### Adobe Fonts

These families come from Typekit kit `iuv1iky` and cannot be redistributed.

| Attribute | Family | Load with |
|---|---|---|
| `[font="korolev-rounded-light"]` | korolev-rounded (300) | Adobe kit |
| `[font="korolev-rounded"]` | korolev-rounded (500) | Adobe kit |
| `[font="korolev-rounded-bold"]` | korolev-rounded (700) | Adobe kit |
| `[font="alientz"]` | tt-alientz-serif | Adobe kit |
| `[font="darka"]` | darka | Adobe kit |
| `[font="grange"]` | grange | Adobe kit |
| `[font="p22-sting"]` | p22-sting | Adobe kit |
| `[font="private-sans"]` | private-sans | Adobe kit |
<!-- font-catalog:end -->
