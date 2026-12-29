# CodeCrew

A LeetCode journal with a seven-day calendar, a yearly activity heatmap, topic-based problem lists with member notes, day/night themes with interactive night snowfall, difficulty statistics and Markdown export.

[Visit CodeCrew](https://xinyudg.github.io/CodeCrew/)

## Check-ins
Day 1 is December 29, 2026 in Hong Kong. Each seven-day period starts on the anniversary of that weekday. A study day counts toward a streak after at least one problem is saved. The sample board is read-only and opens only on request.

## Hosting
Serve docs/ as a static directory, or select main and /docs under GitHub Pages. Without cloud settings this is a browser-only preview; sample records are separate and are never uploaded.

For a shared site, run supabase/setup.sql in a dedicated Supabase project. Enable GitHub OAuth using the callback URL shown in Supabase, set the project's site and redirect URLs to the published Pages URL including the trailing slash, and configure docs/config.js with only your project URL and publishable key. Never commit the OAuth secret, database password, or a privileged server key.

In cloud mode anyone can read profiles and submitted records including notes. Signing in creates a public GitHub handle on the board. Database policies restrict edits to the owner. No automatic import of local records.

The browser distribution of @supabase/supabase-js 2.121.0 is included under its MIT license.
