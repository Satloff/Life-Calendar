# Life Calendar

Seven ways to track a year or a lifetime on your iPhone lock screen. Classic and Wear show an illustrated fact under the computer each day. You can toggle facts on those two layouts and Orbit.

![Simulated lock screens showing Days, Orbit and Months](docs/lockscreens.png)

[Try Orbit offline](docs/orbit.html) · [Compare all seven wallpapers](docs/wallpapers.png) · [Offline gallery](docs/gallery.html) · [2027 daily calendar](docs/2027.md)

Open the Orbit preview in a browser. Drag the slider or use the arrows to read daily facts and events. Use **Jump to** for [special days](docs/orbit-treats.png) and [birthday and holiday examples](docs/orbit-holidays.png). The preview starts with illustrated notes enabled. A birthday or milestone jump fills in August 12, 1992 if no birthdate is set. You can edit or clear it. The offline preview keeps the birthdate on your device. Turn off **Include on wallpaper** to save just the dial. Use a Shortcut for automatic daily updates. Open the gallery to switch between nine color palettes and six sample dates. The frame, date above the clock and time are just for the preview. They never appear in the downloaded wallpaper.

## Design status

**Orbit is done for now.** The design is frozen at `fd7a871`. Physical iPhone testing and deployment are separate release steps.

[Open the collection](docs/compare.html) and choose **Computers** to compare Classic and Wear. Use the date slider to explore **Daily facts**. Expand **Customize Classic and Wear** to pick a custom background or restore Mac blue. **Reset** follows the selected palette again. The computer screen keeps birthday and holiday greetings even when facts are hidden.

![Classic and Wear with daily facts and a birthday](docs/computer-facts.png)

[Open the two computers](docs/computers.html) to choose a PNG size or play through the year. Both computers show the date, year progress and special greetings on the CRT. Press **Play** to watch Wear fall apart and reboot on January 1. Choose **Birthday** to try the sample birthdate (August 12, 1992) or enter your own. The clock and controls stay out of saved PNGs. [Compare the screens](docs/computers.png) or [watch the time lapse](docs/Wear.mp4).

The Polaroid sits behind the top left corner of each case, opposite a pink rubber duck. Under **Polaroid**, click **Choose photo**, drag and zoom to frame it, then click **Use photo**. Both previews and saved PNGs include the crop. Your photo stays on your device and clears when you reload the gallery.

**Changing messages** mixes two handwritten messages with nine doodles. [The sticky note changes daily](docs/Changing-notes.png) and stays the same whenever you revisit a date. Birthdays and Valentine’s Day show “I love you.” If a birthday falls on February 13 or 15, Valentine’s Day gets the heart doodle instead. Choose **Sticky note** to keep one message, switch to monthly doodles or remove it. **Desk details on Wear** adds a mug of tea that refills on Mondays and a pencil that gets shorter over the year. On birthdays a cupcake takes the mug’s place.

[Open the core gallery](docs/compare.html). The core collection has twelve designs. It combines [Days, Months, Life, Orbit and Quarters](docs/calendars.png) with [Switchback, Portico, Cassette, Matches and Gondola](docs/favorites.png), plus Classic and Wear. Choose **All 33 designs** to revisit the other studies, including the [originals](docs/originals.png) and the horizontal quarter layout under **Bands**.

The iPhone date shows the month. The [small countdown](docs/footer.png) sits between the flashlight and camera. Life shows weeks and lifetime progress, and Orbit keeps its countdown inside the dial. Paper is the default palette. Enter a birthdate to personalize Life and the daily notes. With no birthdate, Life uses January 1, 1990 as a sample.

In **Matches**, select **Show birthday** to see the active match turn into a [striped birthday candle](docs/matches-birthday.png). It keeps the same flame height even with daily notes turned off. The button uses August 12, 1992 if you leave the birthdate blank.

The comparison uses the existing calendar grids with a shared typeface, a quiet progress line and illustrated daily notes. Orbit uses the same drawing and special occasions as the Shortcut. These previews do not change existing iPhone setups.

Preview [Vinyl, Labyrinth, Gondola and Library](docs/compare-1.png) and [Radio, Arcade, Candle and Zipper](docs/compare-2.png).

[Explore the earlier eight studies](docs/eight.html). See [Cassette, Portico, Cairn and Matches](docs/eight-1.png) or [Flight, Signal, Grove and Meter](docs/eight-2.png).

[Compare the previous four studies](docs/four.html) or see [Switchback, Ridgeline, Folio and Phase](docs/four.png).

All three comparison galleries work offline. Drag the slider through 2027, change the palette or toggle daily notes. Select a phone to enlarge it and save a 1206 × 2622 PNG for that date. The seven layouts below have Shortcut endpoints.

## iPhone setup

1. Choose a layout, phone and theme in the configurator. Add a birthday or public photo URL if desired. Copy the **Daily Shortcut URL**. The preview date never goes into this link.
2. In Shortcuts, create a daily Time of Day automation. Choose Run Immediately.
3. Add **Get Contents of URL** with your copied link, then **Set Wallpaper Photo** for the lock screen. Disable Crop to Subject and Show Preview if offered.
4. Run it once to check permissions and placement.

Existing automations can keep their URLs. A URL containing an explicit date will always show that date. A birthday or photo URL is visible to anyone with the link, including the hosting service. Avoid sharing personal links or using private photo credentials.

## API

The existing production hostname is [life-cal-theo.vercel.app](https://life-cal-theo.vercel.app). The branch preview above was generated locally. The root path serves the configurator and `/api` returns JSON documentation. Each image route accepts a GET and returns a PNG.

| Route | Display |
| --- | --- |
| `/api/classic` | A vintage computer with a progress bar, daily facts and birthday greetings. |
| `/api/wear` | The same computer ages through the year, then resets on January 1. |
| `/api/days` | 365 or 366 days in reading order, 18 per row |
| `/api/months` | 12 dot calendars, Sunday first. The current month and day are highlighted. |
| `/api/quarters` | [Four quarterly dot grids](docs/quarters.png) in a 2 by 2 layout. Weeks start on Sunday. A ring marks today. |
| `/api/life` | Nine decades of weeks. Each row starts with the first week beginning at that age, with 52 or 53 marks. A pointer identifies the current row. |
| `/api/orbit` | A clockwise dial with one tick per day. Each month gets an equal sector. The long marker is today. The year sits above a small countdown. On special days with notes enabled, the illustration moves into the center and the percentage and days left appear below the greeting. |

| Parameter | Default | Behavior |
| --- | --- | --- |
| width, height | 1179, 2556 | Pixel dimensions. An invalid axis falls back to its default. The maximum is 8192 per side and 16,777,216 pixels total. Above the area limit, both defaults apply. |
| theme | amber | amber, midnight, retro, terminal, paper, duck, blueprint, sage, rose, random. Random selects a theme per request. |
| date | Today | YYYY-MM-DD overrides the clock. An impossible date falls back to today. |
| tz | UTC | IANA zone such as America/Denver. New links use the browser zone at copy time. This stays fixed when traveling. Unknown zones use UTC. |
| birthdate | None | YYYY-MM-DD. Life uses 1990-01-01 for progress if absent. Only explicit birthdays trigger greetings. |
| color | Theme background | Classic and Wear accept six hex digits such as `809eb2`. Text adjusts to the background. |
| notes | Off for Orbit, on for Classic and Wear | Add `notes=1` to show facts on Orbit or `notes=0` to hide them on either computer. Other layouts ignore this setting. Include a birthdate to see age candles on birthdays and a rocket on personal 1,000 day milestones. |
| bg | None | URL-encoded public HTTP or HTTPS photo. Classic and Wear center a square crop in the Polaroid and fall back to the mountain scene. Other layouts use it as a background at 15% opacity. |

```text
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
