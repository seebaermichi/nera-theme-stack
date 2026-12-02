// Per-page guarantees of §S2.7 on every built page of every variant: no
// script (but the fixture's own search pages, test/search.test.js), the right
// <html lang>, one <h1>, one main#main, a skip link first; and no JavaScript
// in the package.
import path from 'node:path'
import { describe, expect, inject, it } from 'vitest'
import { attr, countTags, listFiles, page, pages, tags } from '@nera-static/test-utils'
import { ROOT } from './variants.js'

const builds = inject('builds')
// The fixture loads plugin-search's script on its search pages, through the
// scripts-extra.pug seam; the theme itself adds none.
const SEARCH_PAGES = new Set(['search.html', path.join('de', 'suche.html')])

describe('Every built page', () => {
    for (const name of ['default', 'overrides', 'noplugins', 'sub', 'lang']) {
        it(`${name}: has no <script> but on the search pages, one <h1>, one main#main and the skip link first`, () => {
            for (const { file, html } of pages(builds[name].public)) {
                expect(countTags(html, 'script'), file).toBe(SEARCH_PAGES.has(file) ? 1 : 0)
                expect(countTags(html, 'h1'), file).toBe(1)
                expect(countTags(html, 'main'), file).toBe(1)
                expect(html, file).toMatch(/<main class="site-main" id="main">/)
                expect(html, file).toMatch(/<body><a class="skip-link" href="#main">/)
                // only external links open a new tab, and always with rel="noopener noreferrer"
                for (const attrs of tags(html, 'a').filter((a) => /target="_blank"/.test(a))) {
                    expect(attr(attrs, 'href'), file).toMatch(/^https?:\/\//)
                    expect(attr(attrs, 'rel'), file).toMatch(/noopener/)
                }
            }
        })

        it(`${name}: carries the page language in <html lang>`, () => {
            for (const { file, html } of pages(builds[name].public)) {
                expect(html, file).toMatch(file.startsWith(`de${path.sep}`) ? /<html lang="de">/ : /<html lang="en">/)
            }
        })
    }

    it('has a language switch with hreflang and a matching lang on every link', () => {
        const html = page(builds.default.public, 'posts/streaming-reverb.html')
        const links = tags(html, 'a').filter((a) => /lang-switch__link/.test(a))
        expect(links.length).toBe(1)
        expect(attr(links[0], 'href')).toBe('/de/posts/streaming-reverb.html')
        expect(attr(links[0], 'hreflang')).toBe('de')
        expect(attr(links[0], 'lang')).toBe('de')
        expect(html).toContain('<span class="lang-switch__link" aria-current="true" lang="en">English</span>')
        // a tag page has no slug twin: the switch falls back to the other home
        const tagLinks = tags(page(builds.default.public, 'tags/queues.html'), 'a').filter((a) => /lang-switch__link/.test(a))
        expect(attr(tagLinks[0], 'href')).toBe('/de/index.html')
    })

    it('shows no language switch when no other language has a page', () => {
        for (const { file, html } of pages(builds.onelang.public)) {
            expect(html, file).not.toContain('lang-switch')
        }
    })

    it('labels every <nav>, and translates the theme\'s strings on German pages', () => {
        for (const { file, html } of pages(builds.default.public)) {
            for (const attrs of tags(html, 'nav')) expect(attr(attrs, 'aria-label'), file).toBeTruthy()
        }
        const de = page(builds.default.public, 'de/index.html')
        for (const text of ['Zum Inhalt springen', 'aria-label="Hauptnavigation"', 'aria-label="Sprache"', 'aria-label="Rechtliches"', 'Neuester Beitrag', 'Neueste Beiträge', 'Alle Beiträge', '>Serie<', 'Weiterlesen', 'Über den Autor', '>Impressum<', '>Datenschutz<']) {
            expect(de).toContain(text)
        }
        const post = page(builds.default.public, 'de/posts/streaming-reverb.html')
        for (const text of ['Veröffentlicht', 'Aktualisiert', 'Serie: Chat, der sich sofort anfühlt · Teil 2', 'aria-label="Blätternavigation"']) expect(post).toContain(text)
        expect(page(builds.default.public, 'de/archiv.html')).toMatch(/<span class="post-archive__count">\d+ Beiträge<\/span>/)
    })

    it('ships no .js file in the package folders', () => {
        for (const dir of ['views', 'assets', 'config']) {
            expect(listFiles(path.join(ROOT, dir), ['.js', '.mjs', '.cjs']), dir).toEqual([])
        }
    })
})
