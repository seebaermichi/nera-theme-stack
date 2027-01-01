# Changelog

All notable changes to `@nera-static/theme-stack` are documented in this file. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and the theme follows [semantic versioning](https://semver.org/) over its contract (see the README).

## [3.1.0] - 2027-01-01

### Changed

-   The peer range of the optional `@nera-static/plugin-images` is `^1.1.1` (was `^1.0.3`), the first version without `cheerio`, whose current release depends on a vulnerable `domutils`. It requires Node.js 22.12 or later, like the theme. No change to views, styles, classes or `config/theme.yaml`.

## [3.0.1] - 2026-12-27

### Fixed

-   Screen readers no longer read out the arrow (`↗`) of a link that already says in words that it opens a new tab, that is, a link with the hidden `new_tab_hint` of `@nera-static/plugin-link-attributes` 3.2.0 or later. The arrow stays visible. Links without the hint, such as the footer's social media links, keep the arrow in their accessible name as before.

## [3.0.0] - 2026-12-02

The theme on the conventions every Nera theme shares, and on the current majors of the plugins it styles. Its look, markup, classes, tokens and `config/theme.yaml` keys are unchanged.

### Changed

-   **BREAKING**: the object that holds the theme's internal helpers is `neraTheme` (was `themeStack`), the name every Nera theme uses. It is not part of the contract, but a layout or partial your site copied from the theme and that calls `themeStack.…` fails the build until it says `neraTheme.…` (see Migration).
-   **BREAKING**: the stylesheet's own custom properties carry the theme's prefix `--stack-`: `--bg`, `--surface`, `--text`, `--ink`, `--muted`, `--accent`, `--accent-text`, `--border`, `--focus`, `--night`, `--night-2`, `--night-line`, `--night-text`, `--night-muted`, `--highlight`, `--paper`, `--blue`, `--mint`, `--sky`, `--salmon`, `--font-body`, `--font-heading`, `--font-mono`, `--base`, `--measure`, `--width`, `--radius`, `--space` and `--gutter` are now `--stack-bg`, `--stack-surface`, … `--stack-gutter`. They are internal, but a site's `custom.css` that read or set one of them (for example `color: var(--accent)`) no longer reaches the theme's value until it uses the new name (see Migration). They can no longer collide with a site's own properties of the same name. The public `--theme-*` tokens are unchanged.
-   **BREAKING**: the optional peers are `@nera-static/plugin-search` `^3.0.0` (was `^2.4.0`), `@nera-static/plugin-social-media-links` `^3.0.0` (was `^2.3.0`) and `@nera-static/plugin-code-blocks` `^2.0.0` (was `^1.2.1`). Their markup and classes are the same as before, so the theme styles them unchanged; a site still on an older major of one of them gets a peer conflict from npm until it updates that plugin.
-   `pageLang(page)` trims the page's and the site's `lang` and falls back to `en`, and `<html lang>` is now `pageLang({ meta })`: the page's trimmed `lang`, else the site's, else `en`, as before for every site that sets a `lang`. A page in a site without any `lang` used to get `undefined` from `pageLang`; it now counts as English, and such a site sees it: the home and archive lists and the language switch count its pages as English; dates are formatted in English instead of the build machine's locale (`19. November 2026` becomes `November 19, 2026`, the archive's `19. Nov.` becomes `Nov 19`); the brand link points to the English home page (`/index.html`) instead of `/`; and the footer's legal links and the home's "Read more" link to the author now render where `footer_links` or `author.href` give a `{ en: … }` map (a plain path rendered before too).
-   The README's "Search" section follows plugin-search 3.0.0: `npx nera-search` publishes the template only, and the `scripts-extra.pug` override loads `/_nera/search.js`, where every build puts the plugin's script.
-   The token defaults `color.surface` and `color.accent_text` are written `#fff` (were `#ffffff`): the same colour, so the page looks the same. Two rules of the narrow-screen block that repeated a selector are merged, with the same declarations.
-   `CHANGELOG.md` is in the package.
-   Internal: `npm run lint` runs `nera-stan`, the tests use the theme suites of `@nera-static/test-utils`, and `npm test` runs the suite once (`npm run test:watch` watches). No published file names an internal spec section any more.

### Migration from v2.x

1.  Search your site's `theme/views/` for the old name and rename it:

    ```bash
    grep -rn 'themeStack' theme/views
    ```

    ```pug
    //- before
    each href in themeStack.extraCss()
    //- after
    each href in neraTheme.extraCss()
    ```

    A site that only fills the seams and never copied a theme file has nothing to change.

2.  Search your own CSS for the theme's old property names and add the prefix:

    ```bash
    grep -rnE -- '--(bg|surface|text|ink|muted|accent|accent-text|border|focus|night|night-2|night-line|night-text|night-muted|highlight|paper|blue|mint|sky|salmon|font-body|font-heading|font-mono|base|measure|width|radius|space|gutter)([^a-z0-9-]|$)' theme/assets
    ```

    It finds both a property your CSS reads and one it sets:

    ```css
    /* before */
    :root { --accent: #006400; }
    .note { border-color: var(--accent); }
    /* after */
    :root { --stack-accent: #006400; }
    .note { border-color: var(--stack-accent); }
    ```

    Better still, read the public token (`var(--theme-color-accent)`), which no theme renames. To change a colour, font or size, set its token in `config/theme.yaml` as before.

3.  Update the plugins the theme styles, if your site uses them, to the majors it now names, and follow each plugin's own migration:

    ```bash
    npm install @nera-static/plugin-search@^3.0.0 @nera-static/plugin-social-media-links@^3.0.0 @nera-static/plugin-code-blocks@^2.0.0
    ```

    With plugin-search 3, publish its template again (`npx nera-search --force`), delete `theme/assets/js/search.js`, and load `/_nera/search.js` in your `scripts-extra.pug` instead of `/js/search.js` (the README's "Search" section shows the override).

## [2.2.0] - 2026-11-26

### Added

-   `theme.css` styles `search__empty`, the "no results" message `@nera-static/plugin-search` 2.4.0's client shows when a query matches nothing: muted text (`color.muted` on `color.bg`, 6.1:1) under the search input, in the text column. It sets no `display`, so the client's `hidden` attribute stays in charge, and takes no space while it is empty. Its text is the plugin's `t()` key `search_no_results`.

### Changed

-   The optional peer `@nera-static/plugin-search` rises from `^2.3.1` to `^2.4.0`, the version that renders the message. The README's "Search" section now sets `include_script: false` in `config/search.yaml` instead of deleting the script line from the published template, and names `search_no_results` among the plugin's `t()` keys.

## [2.1.0] - 2026-11-25

### Added

-   `@nera-static/plugin-search` `^2.3.1` is an optional peer, and `theme.css` styles its classes `search`, `search__input`, `search__results`, `search__item`, `search__link`, `search__description` and `search__highlight`: the input full width of the text column with a visible focus, the results as rows like the archive's, matches in lime (`color.highlight`) behind the text colour. An empty results list (before typing, or without a match) draws nothing. The theme still ships no search page and no JavaScript: the README shows how a site adds its own `pages/search.pug`, loads the plugin's script from the `scripts-extra.pug` seam on that page only, and links it from the menu.

## [2.0.0] - 2026-11-24

### Changed

-   **BREAKING**: `blog.home_posts` no longer counts the "Latest post" card. The card is always the newest post; "Recent posts" lists the next `home_posts` posts, and the default drops from `7` to `6`, so a site on the default shows the same seven posts as before. The key now means the same in all Nera blog themes, which do not count their large opening element either. `home_posts: 0` shows the card alone.

### Migration from v1.x

A site that sets `blog.home_posts` subtracts one to keep its home unchanged:

```yaml
# 1.x: the card plus four
blog:
    home_posts: 5

# 2.0: the card plus four
blog:
    home_posts: 4
```

A site on the default changes nothing. `home_posts: 1` in 1.x (the card alone) becomes `0`. `home_posts: 0` in 1.x (no posts on the home) has no 2.0 equivalent: the card is always shown, and a negative value falls back to the default.

## [1.1.0] - 2026-11-24

### Added

-   Links that open a new tab are marked with an arrow (`↗`, in CSS on `a[target="_blank"]`), so the change of context is visible (WCAG 3.2.5). The theme still sets no `target` itself: a site opens external links in a new tab with `@nera-static/plugin-link-attributes` (links in page content) and `open_in_new_tab: true` in plugin-social-media-links (footer). Such a site turns off `nera check`'s opt-in rule `a11y-target-blank`, which reports every `target="_blank"`; the README shows the setup.

### Fixed

-   The topics band (`.tag-cloud` on the home and the archive) stays on one line. plugin-tags lists every tag of the page's language, so a blog with many tags wrapped the band onto a second row; it now scrolls sideways instead, on every screen width.

## [1.0.1] - 2026-11-24

### Fixed

-   The `size.space` token now takes effect: it sets the space between the blocks of a post's or page's running text (paragraphs, headings, lists, code, tables). `theme.css` read the token but used it nowhere, so a site's `size.space` changed nothing. With the default (`1.5rem`) the gap is 24 px instead of the fixed 26 px before.

## [1.0.0] - 2026-11-24

### Added

-   The "Stack" blog theme for people who write about code: `views/`, `assets/css/theme.css`, `config/theme.yaml` and self-hosted webfonts, presentation only — no JavaScript, no third-party request.
-   Page types `pages/home.pug` (hero with the page body as a terminal card, the topics band, the newest post as a wide card, the next posts as cards, the featured series, the about block), `pages/post.pug` (series line, author line, facts, series list), `pages/archive.pug` (posts by year with a count), `pages/tag.pug` and `pages/default.pug` — the same page types as `@nera-static/theme-blog`.
-   The shell `layouts/layout.pug` with the blocks `head`, `header`, `main`, `footer` and `scripts`, and the partials `head.pug`, `tokens.pug`, `helpers.pug`, `header.pug`, `lang-switch.pug`, `footer.pug`, `scripts.pug`, `page-header.pug`, `post-card.pug`, `home-series.pug` and `home-about.pug`.
-   The seams `head-extra.pug`, `feed-link.pug`, `nav-main.pug`, `footer-extra.pug`, `scripts-extra.pug`, `post-media.pug`, `card-media.pug`, `post-tags.pug`, `post-pagination.pug`, `tag-overview.pug` and `tag-cloud.pug`.
-   Type covers: a card without an `image` shows its first tag in large type, on a colour that follows its place in the list.
-   Tokens: the sixteen of the Nera themes plus `color.night`, `color.night_text`, `color.night_muted` and `color.highlight`. Keys `blog.featured_series`, `blog.highlight_tag` (not rendered by Stack), `author.name`, `author.bio`, `author.href`. Frontmatter `series`, `series_part`, `facts`.
-   `t()` keys: `Skip to content`, `Main navigation`, `Language`, `Legal`, `Latest post`, `Recent posts`, `All posts`, `Published`, `Updated`, `Series`, `Part`, `About the author`, `Read more`, `posts`.
-   Fonts: Bricolage Grotesque, Inter (upright and italic) and JetBrains Mono, variable, Latin and Latin Extended, from the `@fontsource-variable` packages 5.3.0, under the SIL Open Font License 1.1, in `assets/fonts/stack/` with their licence texts.
-   Optional peers, styled when present: `@nera-static/plugin-code-blocks` `^1.2.1`, `plugin-images` `^1.0.3`, `plugin-navigation` `^3.1.0`, `plugin-page-pagination` `^2.4.0`, `plugin-social-media-links` `^2.3.0`, `plugin-tags` `^3.4.1`.
