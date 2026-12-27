<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Portfolio conventions

- Write site copy and documentation in English. Verify personal details, project claims and links against the owner's supplied material or the relevant repository.
- Reuse the components in `src/components/` and the data in `src/data/`. Preserve existing section anchors, navigation and interactions unless the requested change affects them.
- Keep each feature's documentation in `docs/<feature>/` with a `README.md` as its entry point. Add or update its link in [the feature index](docs/README.md) when creating, moving or renaming a guide.
- Check UI changes on desktop and mobile in both light and dark mode. Run ESLint on changed source files and `npm run build` for application changes.
- Develop each new feature on its own local branch and run a local preview for the owner. Keep the branch until the owner approves the feature. After approval, merge into `master`, push `master`, verify the remote commit and delete the merged feature branch.

## Required theme documentation

Read [the theme guide](docs/theme/README.md) and [the seasonal specification](docs/theme/seasonal-themes.md) before changing themes. **Every theme change must include the corresponding documentation update in the same commit.** This includes additions, fixes, renames and removals, even for changes limited to styles, assets or configuration.

- Update `docs/theme/README.md` for changes to what visitors can use, how it works or where the code lives. Cover colour modes, the logo, portrait, backgrounds, cursor and reactions. Clearly distinguish available features from proposed behaviour.
- Update `docs/theme/seasonal-themes.md` for every seasonal change. Keep theme IDs, event dates, calendar rules, priority, effects, reactions, preview URLs and examples consistent. When a seasonal feature ships, update the guide as well.
- Update the root `README.md` if its feature descriptions or links change. Keep documentation focused on behaviour and usage. Omit progress logs, task lists and commit history.

Before committing, check the diff for the required documentation, verify relative links and compare examples with the implementation. For calendar changes, check Vietnam time, date boundaries and overlapping events. Report any checks you could not run.
