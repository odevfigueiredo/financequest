# Identidade visual do FinanceQuest

A Capi é uma capivara exploradora. O lenço violeta e a estrela ligam o ícone à capa da jornada e à figurinha de apoio. As ilustrações foram geradas com a ferramenta integrada ImageGen. As versões de distribuição foram dimensionadas a partir das imagens geradas. Os ícones de navegação usam Material Community Icons. A tipografia é Nunito.

## Arquivos

- [Mascote](../assets/capi.png), [marca](logo.png), [ícone](../assets/icon.png), [camada adaptativa](../assets/adaptive-icon.png), [abertura](../assets/splash-icon.png), [favicon](../assets/favicon.png) e [ícone da loja](../play/icon.png)
- [Capa](../assets/jornada.jpg) e [destaque da loja](../play/destaque.png). O comando `node scripts/feature-graphic.mjs` recompõe a tipografia sobre a capa.
- [Carteira](../assets/wallet.png), [escudo](../assets/shield.png), [crescimento](../assets/growth.png), [cofre](../assets/pig.png), [baú](../assets/chest.png) e [troféu](../assets/trophy.png)
- [Figurinha da Capi](../assets/apoio.png)

## Prompts de produção

### Mascote

> Use case: logo-brand. A single iconic cutout for the Android app icon of FinanceQuest, Brazilian educational adventure. Create a very bold adorable capybara explorer head in a 3/4 view facing left, round tiny ears, chunky amber caramel fur, chocolate muzzle, happy confident little smile, little shiny dark eye, violet purple triangular neckerchief below its chin with a tiny yellow gold four-point star clasp. Crisp vector sticker illustration with very thick deep plum contour, one cel shading layer, tiny coral cheek. Bold geometric friendly original character, clear even at 32px. The broad and distinctly capybara shaped muzzle is important. Compact almost square silhouette, centered, fills frame with a clear narrow margin. No hat, no body, no extra objects, no letters or text, no enclosing tile, no white border. Truly transparent background.

### Capa com o mascote de referência

> Use case: illustration-story. Create a stunning WIDE 2:1 landscape mobile game banner. Image 1 is our original capybara character reference. A cinematic high quality 2D adventure cartoon key art, cel shaded painted vector game illustration, for a Brazilian finance adventure app. Composition is crucial: on the RIGHT side only (at 77% of the width) draw that same happy caramel capybara explorer, with purple scarf, little golden star clasp, small green hiking backpack, holding a bright gold coin with embossed star in one paw and looking up proudly toward the left. Heroic three-quarter waist-up pose, show whole head in frame. A few golden coins among tropical leaves in lower right. Behind it, distant stylized Brazilian blue violet mountains and palm silhouettes and fluffy peach clouds, magical lilac dusk sky with a few tiny gold sparkles. On the left 54% of the image leave relatively EMPTY dark rich violet/purple sky for text overlay I'll add later, only a couple of distant deep purple mountain silhouettes near the bottom. Dynamic and very polished, clean contours, bright highlights, lush, fun, bold and readable, adorable. Art all the way to edges. No text or lettering, no numbers, no UI, no frame.

### Conjunto de ícones

> Use case: stylized-concept. One game asset sprite sheet, transparent PNG landscape in exact 3:2 aspect. STRICT invisible grid 3 columns x 2 rows, six individual glossy, vibrant, polished financial adventure cartoon game icons. Single centered object per square cell, each object floating with a generous transparent margin (occupy 70% of cell) and NOT touching the others. Consistent chunky dark plum outlines, bright cel shading and glossy highlights, cute angled 3/4 view, bold simplified silhouettes, premium Latin mobile game style. Row 1 from left: a chunky mint teal wallet containing green banknotes and a star coin, a violet round shield with a golden check mark, a green sapling growing from stacked gold coins. Row 2 from left: a plump rosy pink piggy bank with golden coin, an open treasure chest full of golden coins with purple trim, a golden trophy with a star and violet ribbons. No letters, no text or numbers, no boxes or tile backgrounds, no faces, no panels or visible grid. Transparent background.

### Figurinha com o mascote de referência

> Use case: illustration-story. Image 1 is our original capybara explorer logo. Create one new charming collectible supporter sticker featuring that same capybara with amber caramel fur, dark brown muzzle, purple triangular scarf with gold star clasp, round ears and pink cheek. Draw a happy 3/4 view full-body, seated capybara hugging a large glossy raspberry pink heart, eyes closed in a thankful smile, two tiny floating golden sparkles. Clean bold cel shading, deep plum contour, thin white die-cut border around sticker. Compact centered square composition. Transparent background. Nothing else, no words, no watermark.

## Diário e troféus

O ImageGen integrado produziu seis ilustrações originais em uma grade transparente. Cada célula foi recortada e dimensionada em 240 × 240 px. [Moeda](../assets/seed.png), [bússola](../assets/compass.png), [livro](../assets/ledger.png), [escudo](../assets/aegis.png), [coroa](../assets/crown.png) e [diário](../assets/journal.png).

### Prompt da grade

Create a TRANSPARENT sprite sheet of six isolated, completely original cartoon collectible mobile financial education game inventory objects. Canvas landscape exactly 3:2 aspect ratio. Think a perfectly regular 3 column by 2 row grid with NO drawn grid, equal square cells. Place the 6 icons centered precisely at (16.67%,25%), (50%,25%), (83.33%,25%), (16.67%,75%), (50%,75%), (83.33%,75%). Keep a generous transparent gutter and margin in each cell, each object should fill at most 76% width and height of its own cell. Extremely polished bright 2.5D glossy candy enamel cartoon illustration with thick dark eggplant purple keyline around each object, chunky friendly rounded shapes, sharp simple silhouettes, vivid jewel colors, crisp cel shading, white glints INSIDE silhouettes. Consistent style and camera. Top row left to right: a bronze coin token featuring a mint green sprout embossed on its face, a beautiful azure blue nautical pocket compass with gold trim and red needle, a closed magical purple financial ledger book with violet gemstone clasp and gold corners. Bottom row left to right: a majestic legendary golden shield with orange wings and amber star, an extravagant tycoon emperor's gold crown studded with a large hot pink diamond and turquoise jewels on rich magenta velvet, a teal and violet spiral investment notepad with a gold pencil attached on the right and a tiny rising chart on its cover. Each item is a single self-contained isolated object. No words, no letters, no numbers, no labels, no extra decorations, no floating pieces, no glow, no shadows outside silhouettes, no ground, no frames, no tile backgrounds. Transparent alpha everywhere outside the six silhouettes.

## Ícone temático Android

A versão monocromática da Capi foi gerada no ImageGen integrado a partir do ícone adaptativo. A luminosidade invertida do desenho fornece o canal alfa da [máscara do Android](../assets/monochrome.png).

### Prompt do ícone

Make an original very simple black-and-white stencil logo of this capybara mascot for an Android monochrome app launcher icon. Exactly two colors: flat pure ink BLACK for the capybara and flat solid paper WHITE for the background, facial cutouts and all negative space. Square composition. No transparency. Preserve the facing left 3/4 friendly capybara head silhouette and triangular neckerchief with four pointed star, rounded ears, rounded distinctive muzzle. One single BIG solid black silhouette. Use generous bold solid WHITE CUTOUT spaces for a smile, a large dot eye, two nostrils, inner ears and the star, plus a simple thick white curved line separating the scarf. No outlines, no shading, no color, no text, no texture, no container circle, no drop shadow. High contrast simple graphic vector logomark, designed to stay legible at 32px. Center the mark in the canvas, showing all edges of the head and scarf with ample white margin on all sides.
