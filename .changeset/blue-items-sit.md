---
"@esnet/packets-ui-react": major
"@esnet/packets-ui-css": major
"@esnet/packets-ui-web": major
"@esnet/pkts-tokens": minor
---

This PR is a broad update across `ui-css`, `ui-web`, and `ui-react` packages to align components with the new Figma designs, move styling onto color tokens, and add machine-readable metadata for every component.

Light and dark color tokens now include component action colors. Color mode is driven by color tokens (via a new `color-mode.css`, included in the build) instead of `.dark` selectors. Surface, typography, button, and other component CSS now use token variables, and the `.dark` tags are removed. The old BLDS color tokens are deleted, and shared color variants were added to utilities so avatar and badge can use them. A disabled opacity token was added; the opacity directory will be refined in a later PR.

Most existing components got CSS and variant updates, including button, icon button, button group, link, divider, avatar, checkbox, switch, radio, chip, chip group, badge, datum, spinner, accordion, alert, breadcrumbs, title section, tabs, card, and the typography components (body, caption, code, quote, headings, display, footer). Notable changes:

- Input text, email, number, and password gained readonly states, a clear button (email), and minus events (number).
- Divider now renders as an `hr`.
- Badge has new offset and outline variants.
- Code typography is split from the code block component CSS.
- Alert now uses the icon button.
- Several React components were updated to match the web versions (button, checkbox, switch, avatar, input select, tooltip, code block, input radio).
- Over property name changes so that overall alignment in variant names and having variant property

- **CSS, web, and React:** input textarea, input select, input select multi (replaces input-typeahead), input date and date picker, tooltip, tree (replaces list-tree-view), table of contents, data grid, data table updates, label, input message, input row, input control wrapper, and `pkts-form-control`.
- **Web:** accordion, caption, title section, and code block.
- **React:** badge.

Every component now has a `meta.json`, validated against a new schema with a validation script. React-only components (mostly layout) have meta files flagged for review. The `ui-css` scripts and index were updated for the new per-component directory structure. meta.json files will be used to build the new packets_doc documentation system later down the line.

Screenshots were regenerated for `ui-css`, `ui-web`, and `ui-react`. Tests were added or updated for new variants and new components, and `ui-web`.

These renames may affect consumers:

- Variant names changed for avatar, badge, button, icon button, divider, link, chip, chip group, input radio, and input switch.
- `input-typeahead` is now `input-select-multi`.
- `list-tree-view` is now `pkts-tree`.
- The input label and input row responsibilities were split.
- BLDS color tokens were removed.
