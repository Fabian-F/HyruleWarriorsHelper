import type { ProgressKeyMigration } from '../../domain/progress/progress-migrations';

/** Add an explicit old/new mapping here whenever a persisted key genuinely changes.
 * Keep historical mappings, including chains.
 */
export const progressKeyMigrations: readonly ProgressKeyMigration[] = [
  {
    from: 'fairy-clothing:decoration-fierce-diety-facepaint', // cspell:disable-line
    to: 'fairy-clothing:decoration-fierce-deity-facepaint',
    reason: 'Correct Fierce Deity spelling',
  },
  {
    from: 'outfit:link:fierce-diety-link-costume', // cspell:disable-line
    to: 'outfit:link:fierce-deity-link-costume',
    reason: 'Correct Fierce Deity spelling',
  },
];
