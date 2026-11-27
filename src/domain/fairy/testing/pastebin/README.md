# VhxNkbAQ refresh-path reference

Source: https://pastebin.com/VhxNkbAQ, retrieved 2026-10-20. The guide links nine
path tables for eight starting groups. `refresh-paths.json` preserves their factual
path data; the prose is not copied. Original raw-file SHA-256 values and URLs are
included in `sources`. Termina parts 1 and 2 are combined without renumbering paths.
The source's Becka path IDs start at 447; these are likewise retained.

Each phase is `[activeTraitMask, removeTraitIndex, addTraitIndex, announcedSkillMask]`.
Bit positions and trait indices use the explicit `traits` / `notableSkills` arrays.
`[-1, -1]` denotes the terminal phase without a following refresh. A row's skill
announcement belongs to that row's current traits; the swap belongs to the next
refresh. Announcements do not mean the skill is available at the fresh base values.

## Tests and limits

`fairy-pastebin-reference.spec.ts` checks all 3,248 paths, each advertised skill,
legal trait swaps, source refresh counts, and coverage of the current 39-skill
catalog at sufficient trait values. It also replays the first source path per
starting group with 33 matching gold crystals per phase, using the real fresh
preset and finite stock. This is deliberately an ample-resource feeding
completion of the exact source swaps, not the original author's food optimization.
The replay uses the standard feeding rules, including the threshold food’s contribution
when choosing the strongest element.

The guide's minimum-refresh claim is based on its author's restricted enumeration;
these tests neither reproduce that search nor establish a global optimum. The
reported lightning-Termina run with only 16 crystals has no exact food list in
this Pastebin and is not validated by the all-crystal completion.

`npm run benchmark:fairy-reference` separately asks our actual planner to find
all-skills plans under the source refresh limits and the supplied finite crystal
stock, without giving it the published paths. With 1,000 expansions per group,
the current guided planner finds all eight cases inside their source refresh limits.
Every generated route is replayed and goal-checked. Neris takes twelve phase
candidates, eleven refreshes and 378 matching gold crystals. These are ample-stock
heuristic solutions, not a claim to reproduce the author’s low-crystal food route
or to prove global training optimality.
