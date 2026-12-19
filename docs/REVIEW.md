# Life Calendar review

Reviewed against Satloff/Life-Calendar at `ef25cb4`. The changes are on the local `calendar-refresh` branch. Production has not changed.

**Recommendation**   Test a preview deployment on a real iPhone before promoting it. The biggest remaining change to validate is the move from an Edge function to a Node function with a native image library. Existing links have no version prefix, so a production rollout changes the wallpaper on the next run of every active Shortcut.

[Five rendered examples](wallpapers.png) · [Every daily message for 2027](2027.md) · [Source notes](../SOURCES.md)

## Findings and changes

| Risk | What the original did | What changed |
| --- | --- | --- |
| High | A request for January 1 always greeted 2026. The gallery always requested 2025. Thanksgiving always landed on November 27. | The greeting and preview follow the selected year. Thanksgiving follows the fourth Thursday. Holiday rules and daily notes share a single selection function. |
| High | The four PNG handlers fetched the font over HTTP. A failed fetch could stop all four wallpapers. Remote backgrounds had no app-level size or time limits. | Each handler reads the packaged font. The renderer uses local illustrations and paths. A remote photo has a 3.5 second download deadline, four redirects, 10 MiB input limit, 64 megapixel decode limit and a two second processing timeout. Public addresses are checked on each hop. Failures leave a plain theme. |
| High | Date parsing allowed invalid dates to roll into the next month. Server local time, UTC and elapsed milliseconds could disagree around midnight and daylight changes. | A calendar date has one internal representation. An explicit date wins, followed by the supplied time zone, then UTC. Legacy links have no reliable device zone. New links capture the browser zone at copy time. |
| High | The Life view assumed 90 times 52 weeks. Its 32,760 days end 111 to 113 days early for typical lifetimes. Percentages could go negative or over 100. | Age 90 uses the actual birthday. The final square can represent a partial week. The percentage stays within 0 to 100. |
| Medium | A leap birthday could be marked on March 1 in two views and disappear in another. Some months needed a sixth row. Banners covered progress. | February 28 is the selected convention in common years. All months have room for six rows. Today has an outline, so the birthday color can coincide with today. The caption and its illustration are centered below the grid. |
| Medium | Year progress rounded to 100% early. A holiday could show both a celebration and an unrelated novelty day. | Percentages round down. The wallpaper displays one message. The [2027 list](2027.md) contains 365 distinct messages, with rotating facts, historical events, wordplay and prompts. [Sources by caption](discoveries.md) cover the research behind the facts. |
| Medium | The iPhone 14 Pro and Pro Max were grouped with smaller displays. The homepage requested several full-size PNGs on each change. | Corrected the model picker. Old numeric dimensions still render. The page requests one selected preview and debounces photo edits. The daily link is built independently. |
| Medium | The project had no automated compatibility suite. A large part of the layout was duplicated across four handlers. | A shared renderer and URL parser serve the four original paths and the new Orbit dial. The Node tests run on pushes and pull requests with a production build. |

## Design changes

The [simulated lock screens](lockscreens.png) use the actual wallpaper renders with a sample clock and controls added for scale. Quarters keeps the original two by two arrangement with one dot per day and an open ring for today. The weekly chart follows birthday boundaries, with a break every decade. Orbit has one tick per calendar day and a longer tick every fifth day of a month. The dial shows progress through twelve equal month sectors. The year sits above a count of the days after today. On December 31 the clean dial reads “Year complete”. With daily notes enabled, [personal birthdays and holidays](orbit-holidays.png) and [other special days](orbit-treats.png) get artwork inside the ring and a small progress line below the greeting. Orbit shows the dial alone by default. The optional daily note moves it up within the same safe area.

All five layouts leave the top 28% clear. The bottom 18% is reserved for the controls, with a small centered countdown between the buttons on Quarters. The configurator, enlarged preview and gallery simulate the flashlight, camera and home indicator as separate overlays. The PNG contains only the wallpaper. Tests check the countdown and a two-line caption at 10% centered zoom against the simulated buttons on each of the seven phone sizes.

The [offline gallery](gallery.html) embeds the SVG paths and recolors them locally. Its six sample dates use a fictional August 12, 1992 birthday. The online configurator can enlarge the already downloaded PNG, preserving a random palette and avoiding another photo download.

## Verification

* A clean npm install from the lockfile, TypeScript checking, 22 tests and a production build passed locally with Node 22.15.1. GitHub Actions has not run yet.
* The 350-case raster matrix covers five routes, seven historical iPhone resolutions and nine themes plus random. It decodes each PNG, checks dimensions, ensures the central area has content and checks the reserved top and bottom bands. It also checks background colors for the named themes.
* Separate checks cover bare URLs, documented examples, the 400 by 870 gallery size, legacy cache busters, embedded photo data, failures and a simulated remote download and redirect. All five compiled wallpaper handlers returned status 200 and included the local font in their build traces.
* Day numbering and Sunday alignment run across 146,097 Gregorian dates. Calendar checks include explicit holidays, New Year across time zones, leap birthdays, 90th birthdays, milestones, word puzzles and unique default messages for each year from 2026 through 2036.
* The [Orbit preview](orbit.html) and the API share the dial, event selection, illustration and caption layout code. The preview starts with notes enabled. The Shortcut still defaults to a clean dial. A local simulation matched the SVG geometry across all 731 dates in 2027 and 2028, cycling through nine themes and seven resolutions. I also compared the 19 celebration previews against their PNG handlers, checking the reserved areas for the clock and controls. I verified the app build includes both local fonts. Browser export and physical device placement still need a device check.
* The checks cannot identify every private URL saved on a phone. The local environment prevented a listening HTTP server and a browser launch. Device behavior, browser interaction, real third-party photo downloads and Vercel runtime behavior remain unverified.

## Release checks

1. Create a preview from the branch with the same Node major and native Sharp packages enabled. Keep the current production deployment available for rollback.
2. Run one existing Shortcut unchanged against production for a baseline. Duplicate it and change only the hostname in the duplicate to the preview. Check that the preview returns image bytes directly without a login page, redirect or tap to confirm. Use a test phone or a spare lock screen.
3. On a small and large display, check normal and enlarged clocks, a widget row, home indicator, wallpaper zoom and the flashlight and camera controls. Check all five views with an ordinary date and a birthday.
4. Test a public photo with encoded query parameters, a broken photo, a missing birthdate, a random theme and an existing custom size. Check the iOS copy action. Pick a preview date, copy the daily URL and verify that the top-level query has no date.
5. Confirm December 31 and January 1, February 28 and 29, and Thanksgiving using the preview date input. Test around local midnight with and without a zone.
6. Keep the existing production hostname and route paths on promotion. Compare errors, response sizes and latency with the baseline. Roll back the deployment on any failed image fetch, HTML response or cropped layout. A rollback should not require anyone to edit a Shortcut.
