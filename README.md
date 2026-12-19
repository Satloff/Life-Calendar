# Life Calendar

A daily iPhone wallpaper that turns the year, or a lifetime, into squares. The open square marks today or the current week. A birthday gets its own color in the three year views.

![Four wallpapers showing New Year, the Moon landing, Halloween and Pi Day](docs/wallpapers.png)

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
| `/api/days` | 365 or 366 days in reading order, 15 per row |
| `/api/months` | 12 months in four rows, Sunday first, room for six weeks |
| `/api/quarters` | Four quarters in two rows, Sunday first |
| `/api/life` | Weeks from birth to the 90th birthday, 52 per row, including a partial final week when needed |

| Parameter | Default | Behavior |
| --- | --- | --- |
| width, height | 1179, 2556 | Pixel dimensions. An invalid axis falls back to its default. The maximum is 8192 per side and 16,777,216 pixels total. Above the area limit, both defaults apply. |
| theme | amber | amber, midnight, retro, terminal, paper, duck, blueprint, sage, rose, random. Random selects a theme per request. |
| date | Today | YYYY-MM-DD overrides the clock. An impossible date falls back to today. |
| tz | UTC | IANA zone such as America/Denver. New links use the browser zone at copy time. This stays fixed when traveling. Unknown zones use UTC. |
| birthdate | None | YYYY-MM-DD. Life uses 1990-01-01 for progress if absent. Only explicit birthdays trigger greetings. |
| bg | None | URL-encoded public HTTP or HTTPS photo, centered and cropped at 15% opacity. Unavailable or invalid images fall back to the theme. |

```text
/api/days?width=1179&height=2556&theme=amber
/api/months?theme=midnight&tz=America%2FDenver
/api/quarters?theme=retro&date=2027-11-25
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

Visit [localhost:3000](http://localhost:3000). Run `npm run typecheck`, `npm test` and `npm run build` before shipping. Run `npm start` for the production build and `npm run preview` to regenerate the four sample images offline.

The handlers share one Node renderer. It converts local Departure Mono glyphs to outlines, groups grid squares into SVG paths and uses Sharp to make the PNG. Only optional remote backgrounds need a network connection. The [review and release checks](docs/REVIEW.md) cover compatibility and deployment.

## Credits

Inspired by Tim Urban's [Your Life in Weeks](https://waitbutwhy.com/2014/05/life-weeks.html) and [Luis Batalha](https://www.linkedin.com/in/luis-batalha-90811838a/). [Departure Mono](https://departuremono.com) by Helena Zhang.

MIT License
