# Mount Quintaa: website design for Figma

Every page of the site, exported as editable SVG at desktop (1440 px) and phone (390 px) widths, plus a style guide.

```
00-style-guide.svg          colours, type scale, buttons, corners and spacing
desktop-1440/NN-page.svg    each page at 1440 px wide
mobile-390/NN-page.svg      each page at 390 px wide
*.preview.jpg               what each SVG looks like, for a quick look without Figma
```

Pages: 01 home · 02 about · 03 view plots · 04 plot page (Plot 5; every plot page uses this template) · 05 Phase 1 · 06 amenities · 07 gallery · 08 gallery album · 09 contact · 10 virtual tour · 11 legal documents · 12 blog · 13 privacy policy · 14 terms · 15 not found (404).

## Importing into Figma

1. Open a Figma design file.
2. Drag one or more `.svg` files onto the canvas. You can also use **File → Import…** or copy and paste. Each page arrives as one frame.
3. Fonts: the site uses **Montserrat** (headings) and **Poppins** (everything else). Both are Google Fonts and are built into Figma, so text imports as live, editable text in the right fonts.

### What is editable after import

- **Text:** every heading, paragraph, label and button is a text layer. Long paragraphs arrive as one text layer per line, the same way the browser wrapped them.
- **Shapes:** sections, cards, pills, borders, icons and the plot-map markers are vector layers with their real colours and corner radii.
- **Photos:** embedded image fills, cropped the way the site crops them, inside rounded masks. To swap a photo, select the image layer and replace the fill.

- **Interactive maps:** maps that the site draws turned or zoomed come in as a single picture instead of separate layers. These are the master plan on View Plots (desktop), the zoomed plan at the top of each plot page, and the zoomed plan in the home page's walk section. SVG import can't rebuild rotation or zoom as layers. Everything around them (titles, buttons, cards, tabs) is still editable, and the Phase 1 page map comes in as layers.

### What doesn't come across

- **Animations and interactions:** reveals, hover states, sliders, the moving plot-map layers, and forms opening. Each page shows its settled, static state.
- **Auto layout and components:** layers are positioned absolutely, as they appear on the page. If you want to reuse something (the header, buttons, cards), turn one copy into a component.
- **Some effects:** blurs (frosted-glass panels), blend modes and some soft shadows are flattened or dropped.
- **Floating widgets:** the WhatsApp button and other fixed overlays are left out of the page exports so they don't land mid-page.
- **Content shown on a page is one state:** the hero slideshow shows its first slide, the plot finder its first plot, the walk its first stop, and the forms are closed.

### Photo labels

The stock photos are representative or illustrative stand-ins, and are labelled that way on the pages ("Representative photo", "Illustrative villa design"). Keep those labels if you reuse the images in new designs.

## Regenerating

These files were exported from the site build of mid-November 2026. If the site changes, export them again rather than editing both by hand. The export tooling isn't part of this project yet. The code is still the source of truth: a change made only in Figma won't reach the website until someone codes it.
