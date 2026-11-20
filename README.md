# Steinel Z-Wave

Adds support for the Z-Wave Smart Home devices made by [Steinel](https://www.steinel.de/) to Homey Pro.

- **App Store:** [Steinel Z-Wave](https://homey.app/a/de.steinel/)
- **Requires:** Homey v12.9.0 or newer
- **Community topic:** [Steinel Smart Home app](https://community.homey.app/t/167)
- **Issues:** [GitHub](https://github.com/TedTolboom/de.steinel/issues)

## Supported devices

| Device | Driver | Capabilities |
| --- | --- | --- |
| IS 140-2 Z-Wave motion detector | `IS_140_2` | onoff (relay), measure_luminance, alarm_motion |
| L 810 LED iHF Z-Wave outdoor light | `L_810_LED_iHF` | onoff, dim, measure_luminance, alarm_motion |
| RS LED D2 Z-Wave indoor light | `RS_LED_D2` | onoff, measure_luminance, alarm_motion |
| XLED home 2 Z-Wave floodlight | `XLED_home_2` | onoff, measure_luminance, alarm_motion |

## Development

- Homey compose (`.homeycompose/`, `drivers/*/driver*.compose.json`); `app.json` is generated.
- `npm run lint`, `npm run validate`, `npm start` (`homey app run`).
- The four drivers share `lib/SteinelDevice.js`.
- Plans and the review against the device manuals: [docs/developmentRoadmap.md](docs/developmentRoadmap.md).

## Languages

English, German, Dutch.

## Acknowledgements

- [Robbshop](https://www.robbshop.nl/) for providing the devices for debugging.
- Martin Pussamsies for the German translations.

## Change log

See [.homeychangelog.json](.homeychangelog.json) for the versions after 1.1.0.

### v 1.1.0
* Update Homey meshdriver to latest version to prevent false positives

### v 1.0.3
* Add German inclusion; contribution by Martin Pussamsies

### v 1.0.2
* Add German language support; contribution by Martin Pussamsies
* Update Homey meshdriver to 1.2.32

### v 1.0.1
* Add link to the Steinel app topic on the community forum
* Update Homey meshdriver to 1.2.25

### v 1.0.0
* App store release

### v 0.1.0
* Update devices to light class (re-inclusion required)
* Add sensor capability (custom) flow cards for motion alarm and measure_luminance
* Update Homey meshdriver to 1.2.10

### v 0.0.4
* Administrative update; add link to community forum topic

### v 0.0.3
* Removed dimming capability for all but L810 LED iHF device (updated mobile cards)
* Check and update all parameters for all devices

### v 0.0.2
* ~Added dimming capability for all devices~ (update incorrect)
* Updated onoff capability to BASIC CC

### v 0.0.1
* Initial release for testing
