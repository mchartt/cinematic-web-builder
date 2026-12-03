# Contributing

Thanks for helping. Issues, ideas and pull requests are all welcome.

## Before you open a pull request

```bash
node tests/validate-plugin.mjs        # manifests, skill and agent frontmatter, links, hooks
node --test "tests/*.test.mjs"        # hooks, knowledge search, library builder
```

Both must pass. CI runs them on Ubuntu and Windows.

## How things are written

- **Language.** Skills, agents, docs and code are in English. Skills reply in the user's language.
  Italian trigger phrases in descriptions are welcome.
- **Skills** (`skills/<name>/SKILL.md`): `name` equals the folder name; the description says what the
  skill does and lists trigger phrases (≤ 1024 characters); the body stays under 500 lines. Move
  detail to `references/` and link it, so the skill loads only what a decision needs.
- **Agents** (`agents/<name>.md`): `name` equals the file name. Reviewers do not edit files and
  return findings ordered by severity, with file and line.
- **Hooks** run with Node only: no `sh` or `bash`, so they work on Windows.
- **Scripts**: English flags and messages. Keep v2 Italian flags as aliases when you rename one.
- **Writing style**: short sentences, active voice, one term per thing. Explain choices to a
  non-expert in guided mode.

## Knowledge files

- `knowledge/topics/` holds **original** notes. Follow the existing format: frontmatter with
  `title`, `area` and `aliases`, then Principles, Do/Don't, Checklist, Numbers and Sources. Cite books
  and articles, but do not copy them. Keep any quote under 15 words.
- `knowledge/open/` holds only openly licensed material with a `LICENSE-NOTE.md` (licence, source
  URL, changes). Use `scripts/import-open.mjs`.
- Never commit full copyrighted books, anywhere. `private/library/` is gitignored for this reason.

## Adding a site type, a recipe or a showcase site

- Site type: add a profile in `skills/site-type/references/` (sections, features, legal duties) and a row in
  the router table if people ask for it by a new name.
- Showcase: put a desktop screenshot in `tools/render/shots/`, add an entry to
  `tools/render/showcases.json`, run `python3 tools/render/render.py`, and add the image to both READMEs.

## Upstream components

`skills/cinematic-ui/` tracks [Cinematic UI](https://github.com/akseolabs-seo/cinematic-ui)
(`node scripts/sync-upstream.mjs`). `skills/impeccable/` is bundled unmodified. Propose changes to
those upstream first.

By contributing you agree that your contribution is licensed under the MIT License.
