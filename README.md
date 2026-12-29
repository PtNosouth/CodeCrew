# CodeCrew

A LeetCode journal with a collaborative seven-day calendar, difficulty statistics, Markdown export and a buildable pixel workshop.

[Visit CodeCrew](https://xinyudg.github.io/CodeCrew/)

## Workshop
One distinct study date earns one brick. Every third consecutive date earns a bonus. Nine bricks complete one build. Changing the current model keeps the earned bricks. Deleting or backdating entries recalculates rewards. Dates follow Hong Kong time.

## Hosting
Serve docs/ as a static directory, or select main and /docs under GitHub Pages. Without cloud settings this is a browser-only preview; sample records are separate and are never uploaded.

For a shared site, run supabase/setup.sql in a dedicated Supabase project. Enable GitHub OAuth using the callback URL shown in Supabase, set the project's site and redirect URLs to the published Pages URL including the trailing slash, and configure docs/config.js with only your project URL and publishable key. Never commit the OAuth secret, database password, or a privileged server key.

Anyone can read profiles, models, and submitted records including notes. Signing in creates a public GitHub handle on the board. Database policies restrict edits to the owner. No automatic import of local records.

The browser distribution of @supabase/supabase-js 2.121.0 is included under its MIT license.
