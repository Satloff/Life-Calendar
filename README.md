# Life Calendar

Eleven iPhone wallpapers track the year or a lifetime. Pick a design in **Layout Style** or select a preview. All 11 previews appear together. The theme changes the site and wallpapers together. Drag the date slider to compare any day across the collection. Enlarge a preview to save a PNG for that day.

[Compare all 11 offline](docs/compare.html) · [Theo's Desk](docs/computers.html) · [Try Orbit](docs/orbit.html) · [2027 daily calendar](docs/2027.md)

Every date has a [sourced fact](docs/discoveries.md) tied to an anniversary or observance. Birthdays and holidays take priority.

The collection includes [Days, Months, Life, Orbit and Quarters](docs/calendars.png), [Switchback, Portico, Cassette, Matches and Gondola](docs/favorites.png), and Theo's Desk. The preview clock, flashlight and camera stay out of the saved image. The [countdown](docs/footer.png) sits between the two controls. If you use the iOS notification count, it can cover the countdown. Life tracks weeks and lifetime progress. Orbit keeps its countdown inside the dial.

In Matches, the active match becomes a [striped birthday candle](docs/matches-birthday.png) even when daily facts are off. See [Orbit on special days](docs/orbit-treats.png) and [birthday and holiday examples](docs/orbit-holidays.png). Enter a birthdate to preview birthday artwork and include it in your Shortcut.

## Theo's Desk

Choose **Classic** for a pristine computer or **Wear** to watch it age through December and reset on January 1. Both modes show birthday and holiday greetings on the screen, even when daily facts are off. Set a custom background or select Mac blue.

![Theo's Desk in Classic and Wear modes](docs/computer-facts.png)

In the [offline preview](docs/computers.html), select Wear and press **Play** to watch the year pass. Under **Polaroid**, choose a photo, drag and zoom to frame it, then click **Use photo**. The crop stays on your device and clears on reload. For daily Shortcuts use a public photo URL on the website. [Watch the time lapse](docs/Wear.mp4).

**Changing messages** mixes two handwritten messages with nine doodles. [The sticky note changes daily](docs/Changing-notes.png) and stays the same whenever you revisit a date. Birthdays and Valentine’s Day show “I love you.” If a birthday falls on February 13 or 15, Valentine’s Day gets the heart doodle instead. Choose **Sticky note** to keep one message, switch to monthly doodles or remove it. **Tea and desk details** in Wear adds a mug of tea that refills on Mondays and a pencil that gets shorter over the year. On birthdays a cupcake takes the mug’s place.

## iPhone setup

1. Choose a layout, phone and theme in the configurator. Add a birthday or public photo URL if desired. For **Theo's Desk**, turn on **Polaroid** and paste a public link into **Polaroid image URL**. The same `bg` parameter works across all layouts, including the original Classic and Wear links. Select **Copy URL** under **Create Shortcut**. The preview date never goes into this link.
2. In Shortcuts, create a daily Time of Day automation. Choose Run Immediately.
3. Add **Get Contents of URL** with your copied link, then **Set Wallpaper Photo** for the lock screen. Disable Crop to Subject and Show Preview if offered.
4. Run it once to check permissions and placement.

Existing automations can keep their URLs. A URL containing an explicit date will always show that date. A birthday or photo URL is visible to anyone with the link, including the hosting service. Avoid sharing personal links or using private photo credentials.

## API

The existing production hostname is [life-cal-theo.vercel.app](https://life-cal-theo.vercel.app). The branch preview above was generated locally. The root path serves the configurator and `/api` returns JSON documentation. Each image route accepts a GET and returns a PNG.

| Route | Display |
| --- | --- |
| `/api/collection/{design}` | All 11 wallpapers. Find the identifiers under `collection.designs` in `/api`. |
| `/api/classic` | Theo's Desk in Classic mode. Existing Shortcuts can keep this URL. |
| `/api/wear` | The same computer ages through the year, then resets on January 1. |
| `/api/days` | 365 or 366 days in reading order, 18 per row |
| `/api/months` | 12 dot calendars, Sunday first. The current month and day are highlighted. |
| `/api/quarters` | [Four quarterly dot grids](docs/quarters.png) in a 2 by 2 layout. Weeks start on Sunday. A ring marks today. |
| `/api/life` | Nine decades of weeks. Each row starts with the first week beginning at that age, with 52 or 53 marks. A pointer identifies the current row. |
| `/api/orbit` | A clockwise dial with one tick per day. Each month gets an equal sector. The long marker is today. The year sits above a small countdown. On special days with notes enabled, the illustration moves into the center and the percentage and days left appear below the greeting. |

| Parameter | Default | Behavior |
| --- | --- | --- |
| width, height | 1179, 2556 | Pixel dimensions. An invalid axis falls back to its default. The maximum is 8192 per side and 16,777,216 pixels total. Above the area limit, both defaults apply. |
| theme | amber | amber, midnight, retro, terminal, paper, duck, blueprint, sage, rose, mac-blue, random. Random selects a theme per request. |
| date | Today | YYYY-MM-DD overrides the clock. An impossible date falls back to today. |
| tz | UTC | IANA zone such as America/Denver. New links use the browser zone at copy time. This stays fixed when traveling. Unknown zones use UTC. |
| birthdate | None | YYYY-MM-DD. Life uses 1990-01-01 for progress if absent. Only explicit birthdays trigger greetings. |
| color | Theme background | Classic and Wear accept six hex digits such as `809eb2`. Text adjusts to the background. |
| notes | On in the collection | Use `notes=0` to hide facts. Legacy Orbit needs `notes=1` to show facts. Legacy Classic and Wear show them by default. The remaining legacy layouts ignore this setting. |
| wear, sticky, desk, print | Classic, rotate, on, on | For `/api/collection/theos-desk`, use `wear=1` to age the computer. Set `sticky` to rotate, love, great, doodles or off. Use `desk=0` to hide tea and desk details or `print=0` to hide the Polaroid. |
| bg | None | URL-encoded public HTTP or HTTPS photo. Classic and Wear center a square crop in the Polaroid and fall back to the mountain scene. Other layouts use it as a background at 15% opacity. |

```text
/api/collection/theos-desk?wear=1&theme=mac-blue&sticky=rotate
/api/collection/matches?theme=paper&birthdate=1992-08-12
/api/classic?color=809eb2&tz=America%2FDenver
/api/wear?theme=midnight&birthdate=1992-08-12
/api/days?width=1179&height=2556&theme=amber
/api/months?theme=midnight&tz=America%2FDenver
/api/quarters?theme=retro&date=2027-11-25
/api/orbit?theme=paper&tz=Europe%2FParis
/api/orbit?theme=midnight&notes=1
/api/life?width=1206&height=2622&theme=paper&birthdate=1990-05-15
```

Year progress includes today. Days left counts dates after today. Whole percentages round down so the year reaches 100% on December 31. Life counts completed seven-day periods from birth and computes the percentage from elapsed calendar days. Before birth the grid is empty. At 90 the grid fills and progress caps at 100%, while elapsed weeks can keep growing. February 29 birthdays use February 28 in common years.

Birthdays have priority over holidays. The calendar mixes US dates, selected international and religious observances, anniversaries and informal celebrations. See [SOURCES.md](SOURCES.md) for conventions and references.

## Development

Use Node.js 22.13 or newer with full ICU and npm. Keep optional native dependencies enabled.

```sh
npm ci
npm run dev
```

Visit [localhost:3000](http://localhost:3000). Run `npm run typecheck`, `npm test` and `npm run build` before shipping. Run `npm start` for the production build and `npm run preview` to regenerate the seven sample images offline. Run `npm run gallery` to refresh the offline gallery. Run `node --import tsx scripts/lockscreens.ts` with an optional local TTF path for the clock mockup.

Run `node --import tsx scripts/studies/generate.ts` to rebuild the standalone Orbit preview and design studies. The [Wear sequence](docs/Wear-progress.png) uses one fixed surface map for the plastic and exposed metal. If you edit the texture generator, run `node --import tsx scripts/studies/patina.ts` before rebuilding the previews. Run `node --import tsx scripts/studies/computer-proof.ts` to render the computer wallpapers and comparison. Add `--film` to generate the time lapse with ffmpeg.

The handlers share one Node renderer. It converts local Geist and Departure Mono glyphs to outlines, groups grid squares into SVG paths and uses Sharp to make the PNG. Only optional remote backgrounds need a network connection. The [review and release checks](docs/REVIEW.md) cover compatibility and deployment.

## Credits

Inspired by Tim Urban's [Your Life in Weeks](https://waitbutwhy.com/2014/05/life-weeks.html) and [Luis Batalha](https://www.linkedin.com/in/luis-batalha-90811838a/). [Departure Mono](https://departuremono.com) by Helena Zhang. Orbit uses Geist Regular from the pinned Next.js package, with Departure Mono as a fallback.

MIT License
