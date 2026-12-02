// Builds of the fixture site (test/site) in temporary copies, shared by every
// test file through vitest's globalSetup (test/global-setup.js).
//
// A copy lives in `<tmp>/test/site`, next to symlinks to the repo's `views/`,
// `assets/`, `config/`, `package.json` and `node_modules/`, so the fixture's
// `theme: ../..` and its plugin lookups resolve exactly as in the repo, and
// `test/site/public/` is never touched.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
export const SITE = path.join(ROOT, 'test', 'site')

const NERA = path.join(ROOT, 'node_modules', '@nera-static', 'nera', 'bin', 'nera.js')
const LINKED = ['views', 'assets', 'config', 'package.json', 'node_modules']
const NOT_COPIED = new Set(['public', '.nera-cache', 'node_modules'])

// The theme's peers (§S11.1). The fixture also uses plugin-feed (Revision
// R2: the feed-link seam and the "Feed" menu item), which styles nothing.
export const PLUGINS = [
    '@nera-static/plugin-code-blocks',
    '@nera-static/plugin-images',
    '@nera-static/plugin-navigation',
    '@nera-static/plugin-page-pagination',
    '@nera-static/plugin-search',
    '@nera-static/plugin-social-media-links',
    '@nera-static/plugin-tags',
]

// Copy the fixture into a fresh temporary mirror of the repo; `mutate(site)`
// may change the copy before it is built.
export function makeSite(name, mutate) {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), `nera-theme-stack-${name}-`))
    for (const entry of LINKED) {
        fs.symlinkSync(path.join(ROOT, entry), path.join(base, entry))
    }
    const site = path.join(base, 'test', 'site')
    fs.cpSync(SITE, site, {
        recursive: true,
        filter: (src) => !NOT_COPIED.has(path.relative(SITE, src).split(path.sep)[0]),
    })
    if (mutate) mutate(site)
    return { base, site }
}

// Run the installed `nera` CLI in a site. Resolves with the exit code and
// both output streams; never rejects on a non-zero exit.
export function nera(site, args) {
    return new Promise((resolve, reject) => {
        const child = spawn(process.execPath, [NERA, ...args], {
            cwd: site,
            env: { ...process.env, NO_COLOR: '1', FORCE_COLOR: '0' },
        })
        let stdout = ''
        let stderr = ''
        child.stdout.on('data', (chunk) => (stdout += chunk))
        child.stderr.on('data', (chunk) => (stderr += chunk))
        child.on('error', reject)
        child.on('close', (code) => resolve({ code, stdout, stderr }))
    })
}

// Edit a YAML file of a copied site by appending lines (later keys win).
export function appendYaml(site, file, text) {
    fs.appendFileSync(path.join(site, 'config', file), `\n${text}\n`)
}

// The fixture variants of §S7, each built once per test run.
export const VARIANTS = {
    // The fixture as committed.
    default: null,
    // Tokens: a changed accent and a site token with `}`; Same origin only:
    // `extra_css` entries pointing at other hosts; a shorter home list.
    overrides: (site) =>
        fs.writeFileSync(
            path.join(site, 'config', 'theme.yaml'),
            YAML.stringify({
                tokens: { color: { accent: '#006400', injected: 'red}body{display:none' } },
                extra_css: [
                    '/_nera/code-blocks.css',
                    'https://example.org/x.css',
                    '//example.org/y.css',
                    '/\\example.org/z.css',
                    '/\t/example.org/t.css',
                    '/\r/example.org/r.css',
                    '/\n/example.org/n.css',
                    'css/relative.css',
                ],
                blog: { home_posts: 2 },
                footer_links: loadYaml(path.join(SITE, 'config', 'theme.yaml')).footer_links,
            }),
        ),
    // Without plugins: no plugin dependency, no vendor copies, no seam
    // overrides — every seam at the theme's default — and no search page,
    // whose page type includes plugin-search's template.
    noplugins: (site) => {
        const pkgFile = path.join(site, 'package.json')
        const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf-8'))
        delete pkg.dependencies
        fs.writeFileSync(pkgFile, `${JSON.stringify(pkg, null, 4)}\n`)
        for (const dir of [['theme', 'views', 'vendor'], ['theme', 'views', 'partials'], ['theme', 'views', 'pages'], ['theme', 'assets', 'js']]) {
            fs.rmSync(path.join(site, ...dir), { recursive: true, force: true })
        }
        for (const file of [['pages', 'search.md'], ['pages', 'de', 'suche.md']]) fs.rmSync(path.join(site, ...file))
    },
    // Every post on the home, so a card with a picture is in the list.
    allposts: (site) => {
        const file = path.join(site, 'config', 'theme.yaml')
        fs.writeFileSync(file, fs.readFileSync(file, 'utf-8').replace('blog:\n', 'blog:\n    home_posts: 20\n'))
    },
    // Subdirectory deploy.
    sub: (site) => appendYaml(site, 'app.yaml', 'base_path: /sub'),
    // Two translations entries but pages in one language only (what
    // `nera new --lang` leaves behind): no other language to link.
    onelang: (site) => fs.rmSync(path.join(site, 'pages', 'de'), { recursive: true, force: true }),
}

// Build one variant: copy, mutate, `nera build`, then `nera validate --json`
// and `nera check --json` on the result.
export async function buildVariant(name) {
    const { base, site } = makeSite(name, VARIANTS[name])
    const build = await nera(site, ['build'])
    const validate = await nera(site, ['validate', '--json'])
    const check = await nera(site, ['check', '--json'])
    return { name, base, site, public: path.join(site, 'public'), build, validate, check }
}

// The YAML parser core itself reads config with, resolved from core's own
// location (core depends on `yaml` directly), so the tests need no extra
// dependency and parse exactly as the build does.
const coreRequire = createRequire(createRequire(path.join(ROOT, 'package.json')).resolve('@nera-static/core'))
const YAML = coreRequire('yaml')

export const parseYaml = (text) => YAML.parse(text)
export const loadYaml = (file) => YAML.parse(fs.readFileSync(file, 'utf-8'))

// A page's frontmatter (core's options: YAML dates become Date objects).
export function frontmatter(file) {
    const match = /^---\n([\s\S]*?)\n---/.exec(fs.readFileSync(file, 'utf-8'))
    return match ? YAML.parse(match[1], { customTags: ['timestamp'] }) || {} : {}
}
