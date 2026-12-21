# MMM-OrbitalReentry

A [MagicMirror²](https://magicmirror.builders/) module by TouaregWarrior that shows when satellites, spent rocket bodies and space debris are expected to re-enter Earth’s atmosphere.

## Example

![MMM-OrbitalReentry showing the default view](MMM-OrbitalReentry.png)

Five predictions at the default 450px width, captured on 15 December 2026. The flags show the catalogue country and the icons identify the object type.

## Features

- See the earliest estimates first, with a countdown that refreshes every minute.
- Highlight approaching re-entries in amber and red at times you choose.
- Switch between local time and UTC, hide Starlink entries or turn off the flags and icons.
- Keep the last successful forecasts on screen for up to 24 hours during an outage, with an offline notice.

## Requirements

- MagicMirror² with its Node helper running
- Node.js 20 or later, compatible with your MagicMirror² version
- Internet access to Sat Trackr

No API key, account or extra npm packages are needed to run the module.

## Installation

Choose one installation method, then follow [Configuration](#configuration).

### Using Git

```shell
cd ~/MagicMirror/modules
git clone https://github.com/TouaregWarrior/MMM-OrbitalReentry.git
```

### Using a ZIP file

Download the ZIP from the [repository](https://github.com/TouaregWarrior/MMM-OrbitalReentry) and extract it into `~/MagicMirror/modules`. Rename the extracted folder to `MMM-OrbitalReentry` if necessary.

Check that the main file is directly inside the module folder at `~/MagicMirror/modules/MMM-OrbitalReentry/MMM-OrbitalReentry.js`.

## Configuration

### Minimal configuration

Open `~/MagicMirror/config/config.js` and add the module object below to your existing `modules` array. Keep your other modules in place.

```js
{
  module: "MMM-OrbitalReentry",
  position: "top_right",
  config: {}
},
```

### Full configuration example

Use this object in place of the minimal entry to customise the display and refresh interval.

```js
{
  module: "MMM-OrbitalReentry",
  position: "top_right",
  header: "Orbital Re-entry",
  config: {
    width: "450px",
    maxEntries: 5,
    updateInterval: 3600000,
    showFlags: true,
    showType: true,
    useColour: true,
    amberHours: 24,
    redHours: 6,
    useUTC: false,
    hideStarlink: false
  }
},
```

### Apply your changes

Save `config.js` and restart MagicMirror². If you use PM2 and your process is named `MagicMirror`, run the following command.

```shell
pm2 restart MagicMirror
```

## Configuration Options

The included `config.schema.json` describes the options inside `config` for validation and compatible editor support.

Set `position` and `header` alongside `module`. Put the remaining options inside `config`.

| Option | Default | Description |
| --- | --- | --- |
| `position` | Required for display | MagicMirror² region, for example `"top_right"`. |
| `header` | `"Orbital Re-entry"` | Custom title alongside position, outside config. |
| `width` | `"450px"` | CSS width. Pixel values recommended. |
| `maxEntries` | `5` | Positive integer limiting rows after filtering. |
| `updateInterval` | `3600000` | Feed polling interval in milliseconds, minimum 900000 (15 minutes). |
| `showFlags` | `true` | Show catalogue country flags where available. |
| `showType` | `true` | Show satellite, rocket body or debris icons. |
| `useColour` | `true` | Enable countdown colours. Red takes precedence when both thresholds apply. |
| `amberHours` | `24` | Hours before the estimate to turn amber. Set to 0 to disable amber. |
| `redHours` | `6` | Hours before the estimate to turn red. Set to 0 to disable red. |
| `useUTC` | `false` | Use UTC instead of the display device’s time zone. |
| `hideStarlink` | `false` | Exclude names beginning with STARLINK. |

Use non-negative numbers for both thresholds. With the defaults, the countdown turns amber at 24 hours and red at six hours. The flag colours are independent of `useColour`.

## Data Sources

Flags use the Sat Trackr satellite catalogue country field and [SATCAT codes](https://celestrak.org/satcat/sources.php). Unknown and multinational entries have no flag. Catalogue lookups are cached per session. Local SVG flags come from [flag-icons](https://github.com/lipis/flag-icons) under its [MIT licence](flags/LICENSE). A satellite represents a payload, a rocket represents a rocket body and fragments represent debris. Unrecognised types have no icon.

[Sat Trackr](https://sat.trackr.live/api/v1/reentries/upcoming) supplies upcoming forecasts, including Space-Track TIP predictions. The module checks hourly by default. The provider may revise predictions between checks. The module treats timestamps without an offset as UTC. **Window** shows the feed’s confidence window in hours as supplied. A dash means no positive window was provided.

**Remaining** counts down to the estimate. Forecasts can shift by hours. A row disappears when its estimate passes, which does not confirm re-entry. The table gives no impact location or visibility prediction.

## Notifications

This module does not send or receive public MagicMirror² notifications. `SR_REQUEST` and `SR_DATA` are internal socket messages between the display and its Node helper.

## Updating

Back up any local changes to the module before updating.

### Using Git

```shell
cd ~/MagicMirror/modules/MMM-OrbitalReentry
git pull
```

### Using a ZIP file

Move the existing module folder outside `~/MagicMirror/modules` as a backup, then follow the [ZIP installation instructions](#using-a-zip-file).

Check the [changelog](CHANGELOG.md) for configuration changes, then [restart MagicMirror²](#apply-your-changes).

## Troubleshooting

| Problem | What to check |
| --- | --- |
| The module does not appear | Check that the folder, main JavaScript file and module entry use the same name and capitalisation. Check that you set a display position. |
| MagicMirror² stops loading after a change | Check the commas and brackets around the new entry in `config.js`. |
| No matching forecasts | Turn off `hideStarlink` and check whether the feed contains upcoming predictions. |
| Forecast unavailable | Check the mirror’s internet connection and look for `[MMM-OrbitalReentry]` in the logs. The next scheduled poll retries automatically. |
| Flags missing | Some catalogue entries have no single country. Check that the `flags` directory is present and `showFlags` is enabled. |
| Countdown stays grey | Check `useColour` and enter the hour thresholds as numbers without quotes. |

If the problem persists, [open an issue](https://github.com/TouaregWarrior/MMM-OrbitalReentry/issues) with your module, MagicMirror² and Node.js versions, steps to reproduce the problem and any relevant logs. Remove passwords, API keys and personal details first.

## Development

Run the syntax checks and offline tests from the module directory.

```shell
cd ~/MagicMirror/modules/MMM-OrbitalReentry
npm test
```

The tests cover UTC parsing, sorting, forecast revisions, missing windows, invalid responses and countdown thresholds.

## Support

If you find this module useful, please consider buying me a coffee to support its continued development.

All my MagicMirror modules are developed and maintained in my spare time.

[![Buy Me a Coffee](https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png)](https://buymeacoffee.com/touaregwarrior)

## License

Released under the [MIT License](LICENSE).

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for the changes in each release.
