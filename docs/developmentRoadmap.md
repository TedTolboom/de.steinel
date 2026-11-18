# Development roadmap

Plan for the Steinel Z-Wave app after the code review of v1.2.0 (branch `SDK3`, 2026-11-17): dependency and Node.js
update, robustness, and the open PR #18. Checked against the source of `homey-zwavedriver` 2.1.10 (lockfile), 2.2.0 and
2.2.6, the Z-Wave JS device files of Steinel (`packages/config/config/devices/0x0271/`: `is140-2`, `l_810_led_ihf`,
`rs_led_d2_z-wave`, `xled_home_2`, `motionswitch_led` and `templates/steinel_template.json`), the Steinel manuals
(see [Manual check](#manual-check-2026-11-17)), the GitHub issues and PR #18. No device has been tested yet.

This is a **Z-Wave** app: it uses `homey-zwavedriver`, not `zigbee-clusters` / `homey-zigbeedriver`. The 802.15.4
sniffers cannot capture Z-Wave, so validation on a device uses the Homey driver log (`enableDebug()`, `printNode()`)
instead of captures.

## How priorities are set

1. **Broken functions first.** Flow cards that always fail or act on the wrong device, settings the device cannot accept.
2. **Reported issues.** Open GitHub issues (#9, #16, #19) and the community topic (#167).
3. **No risk for existing users.** Flow card ids, capability ids, setting ids and device ids stay the same; cards that
   are no longer needed are marked `deprecated` (existing flows keep working), not removed.
4. **Same structure as the Aqara app.** Shared base class in `lib/`, `driver.implementation.md` per validated driver,
   translations in all Homey languages, concise changelogs with model numbers.

Legend: ✅ done, 🚧 in progress, ❗ open GitHub issue, 💡 feature request, 🔍 to verify on a device.

## Current state (v1.2.0)

| Item | State |
| --- | --- |
| SDK | 3, `compatibility >=5.0.0`, platform `local` |
| `homey-zwavedriver` | 2.1.10 (lockfile, 2022-05); latest 2.2.6 (2026-09-07) |
| Node.js | no `engines`; Homey runs apps on Node.js 22 from v12.9.0 (see the DoorBird app) |
| Other dependencies | `homey-log` 1.0.6: not used anywhere in the code; pulls in `raven` / `uuid` (`npm audit`: 4 vulnerabilities, 2 moderate) |
| Dev tooling | no eslint, no `lint` script; `run` script calls the old `athom` CLI; `package.json` version 0.0.0 (app is 1.2.0) |
| Lint | 396 errors with the eslint config of the Aqara app (216 auto-fixable, mostly indentation) |
| `homey app validate --level publish` | passes |
| Drivers | `IS_140_2` IS 140-2 (PIR sensor with relay), `L_810_LED_iHF` L 810 LED iHF (HF outdoor light, dimmable), `RS_LED_D2` RS LED D2 (HF indoor light), `XLED_home_2` XLED home 2 (PIR floodlight) |
| Code | the four `device.js` files are copies; the only difference is `dim` on the L 810 LED iHF |
| Translations | en, de; nl for most settings and the flow cards only |
| Open PRs | #18 "SDKv3 fixes" (bckp, 2023-03-21, base `SDK3`) |
| Open issues | #19 second IS 140-2 not included (`TRANSMIT_COMPLETE_NO_ROUTE`), #16 settings cannot be saved (IS 140-2), #9 luminance / motion not reported (IS 140-2) |

### What changed in `homey-zwavedriver` 2.1.10 → 2.2.6

2.1.10 → 2.2.0: only `meterReset()` (options for Meter CC v6+); this app does not use it. `lib/` is identical in
2.2.0 – 2.2.6 (see the Remotec roadmap); the differences are `engines.node >=22`, an `.nvmrc` (24), `require()` paths
and dev dependencies. Low risk, no behaviour change for this app; the value is staying on the supported release line
and Node 22.

## Implementation plan (agreed 2026-11-18)

Release 1 makes the app work and puts the SDK3 version live; the shared base class and the setting ranges are moved
from release 2 into release 1 (the flow card fixes touch all four `device.js` files anyway; the ranges only change the
compose files). One commit per step, on a branch from `SDK3`.

| Step | Release 1 — v1.3.0 |
| ---: | --- |
| 1 | Dependencies and tooling: `homey-zwavedriver` 2.2.6, remove `homey-log`, `compatibility >=12.9.0`, `engines.node >=22`, `package.json` (version, `lint` / `start`), eslint as the Aqara app |
| 2 | Lint: `eslint --fix` in its own commit, then the rest by hand |
| 3 | Shared base class `lib/SteinelDevice.js`; the drivers become thin subclasses, the L 810 adds `dim` |
| 4 | L 810 LED iHF: `onoff` on `SWITCH_MULTILEVEL` |
| 5 | Flow cards: `deprecated`, driver filter, run listeners once in `app.js` with `args.device`, triggers once and only on a change, `.catch()` |
| 6 | Setting ranges: the `attr` min / max of all number settings already match the manuals (correction of the review); add `step: 1` (integers only) |
| 7 | Small fixes: `slave_mode` hint, class name, IS 140-2 pairing text, hint of parameter 1, `wakeUpInterval` removed |
| 8 | Changelog, version 1.3.0, `homey app validate --level publish`, publish to test, testers in topic 167, then live; close PR #18 |

Release 2 (v1.4.0) in this order: lifeline watchdog (1 h without any report, agreed 2026-11-18; adjustable after the test), stale motion
alarm (2 min), Basic → `onoff`, initial values and system notifications, translations and FAQ, `driver.implementation.md`
per driver (needs a device). Release 3: optional items.

Test without a device after every step: validate, lint, the app starts on Node 22 on the Homey Pro 2023. With a device
(or testers): `printNode()`, on / off and dim (L 810), motion begin / end, a flow with a deprecated card, the watchdog
(remove the association in the developer tools and check it comes back).

## Release 1 — v1.3.0: bug fixes, dependencies, Node.js 22

| Item | Status | Notes |
| --- | --- | --- |
| L 810 LED iHF: `onoff` on a command class the device does not have | open | the manual lists no `SWITCH_BINARY` on the L 810 (root and lamp endpoint: `SWITCH_MULTILEVEL` v4 only, device type "Light Dimmer Switch"); `registerCapability('onoff', 'SWITCH_BINARY')` logs "Invalid commandClass" and on / off from Homey does nothing. PR #1 (cbho, 2018-01-09) had changed it to `BASIC`; "Update drivers" (2018-03-23) put `SWITCH_BINARY` back. Use `SWITCH_MULTILEVEL` for `onoff` (system mapping in `homey-zwavedriver`, with duration on v4) 🔍 |
| Device filter typo in all flow cards | open | the 7 app flow cards filter on `driver_id=IS_140_2\|L_810L_810_LED_iHF\|RS_LED_D2\|XLED_home_2`: the L 810 LED iHF can never be selected in them. Fix to `L_810_LED_iHF` |
| Action cards "Turn on / off / Toggle" always fail | open | `onoff_turn_on`, `onoff_turn_off`, `onoff_turn_on_off` have no run listener anywhere: a flow with one of these cards ends with an error. They duplicate the system `onoff` cards. Add run listeners (`args.device.triggerCapabilityListener('onoff', …)`) so existing flows work again, and mark them `deprecated` |
| Condition "The motion alarm is on" checks the wrong device | open | the run listener is registered in every `onNodeInit` and uses the closure `this`: the card returns `alarm_motion` of the last initialised device, not of `args.device`. Register once in the app / driver `onInit` and use `args.device`. Duplicates the system `alarm_motion` condition: mark `deprecated` |
| Luminance trigger fires twice, once without a value | open | `registerCapability('measure_luminance', 'SENSOR_MULTILEVEL')` and `registerReportListener('SENSOR_MULTILEVEL', …)` share one listener slot in `homey-zwavedriver`: every report calls `_onCapabilityMeasureLuminance` twice, once with the parsed value and once with `undefined` (the number token fails). It also fires when the value did not change. The motion triggers are called twice as well (the second call is filtered by `parsedReport != undefined`) |
| Custom triggers duplicate the system cards (see [Custom flow cards vs. system flow cards](#custom-flow-cards-vs-system-flow-cards)) | open | `sensor_alarm_motion_on` / `_off` and `sensor_measure_luminance` do the same as the system cards of `alarm_motion` and `measure_luminance`, so users see every card twice (PR #18 "duplicity flows"). They also fire on every report, not on a change: per the manuals MOTION_BEGIN is repeated **every minute** during continuous motion, and the luminance report comes at least every 15 minutes, also when unchanged. A flow on "The motion alarm turned on" therefore runs once a minute while someone is moving. Keep them working (trigger from a capability listener once, with the value), mark them `deprecated`. Removing them as PR #18 does breaks existing flows |
| Missing `.catch()` | open | all `trigger()` calls; an unhandled rejection can stop the app on Node 22 |
| `homey-zwavedriver` 2.1.10 → 2.2.6 | open | no relevant lib changes (see above) |
| Node.js 22 | open | `compatibility >=12.9.0` and `engines.node >=22`, as the DoorBird app. Excludes Homey versions below 12.9.0 |
| Remove `homey-log` | open | not required anywhere; removes `raven` / `uuid` and the `npm audit` findings |
| `package.json` | open | version in sync with the app, `lint` script (`eslint .`), `start` script as the Aqara app (`homey app run`), eslint 6 / `eslint-config-athom` 2.1 as dev dependencies, `.eslintrc.json` as the Aqara app |
| Lint clean | open | `--fix` first, then the rest (unused `Homey` imports, double quotes, missing semicolons) |
| Small fixes | open | class name `SteinhelRSLEDD2` → `SteinelRSLEDD2`; the English hint of `slave_mode` is Dutch ("Pas deze optie met beleid toe…") |
| **Publish to live** (community) | open | the App Store still has v1.1.0 (SDK2, "only compatible with Homey 2019 or earlier"); v1.2.0 (SDK3) is in test since 2023-02. Homey Pro 2023 / 2026 users must find the `/test` link; 9 posts in topic 167 (2023-02 – 2026-09) ask for a release, #101 (2026-06): RS LED D2 only on / off on a Homey Pro 2026. Release v1.3.0 to live after the test on Homey, and update the topic title and first post |

## Release 2 — v1.4.0: robustness

| Item | Status | Notes |
| --- | --- | --- |
| Shared base class `lib/SteinelDevice.js` | moved to release 1 | the four drivers are copies; one class with the common capabilities and flow handling, the L 810 LED iHF adds `dim`. Flow card handling moves to the app / driver `onInit` |
| Setting ranges ❗ #16 | ✅ release 1 | **Correction (2026-11-18):** the review missed the `attr` objects; every number setting has `attr.min` / `attr.max` since the decompose of 2019, and all ranges match the manuals: 1 light duration 5 – 900 s, 2 threshold 0 – 2000 lux (0 learn sequence; 1 not valid), 3 night dim −1 – 60 min, 4 range 100 – 500 cm, 5 sensitivity 2 – 100 %, 6 interval 0 – 120 min (1 – 4 not valid), 15 sequence time 10 – 50 (0.1 s), 10 – 14 / 16 0 – 255 (time code 1 – 100 s, 101 – 200 min, 201 – 209 h; 210 – 254 reserved). Only `step: 1` was missing (Homey accepted decimals). Signed (the default) is correct: every 1-byte value stays below 128 or is −1. Out-of-range values are therefore not the cause of #16 |
| Parameter set per model | ✅ checked | the parameter numbers, sizes and defaults of all four drivers match the manuals (see [Manual check](#manual-check-2026-11-17)); the differences with Z-Wave JS are errors in Z-Wave JS. No change needed |
| Light behaviour (parameter 9) | open | values 0 – 4 match the bit field of the manual (bit 0 slave, bit 1 central unit check, bit 2 "stupid" = permanently on). Labels "Slave mode" / "Stupid mode" → "External control" / "Permanently on"; the hint should say that the device stops using its own sensor in modes 1, 3 and 4 |
| Night dim "whole night" | open | −1 in the manual (signed byte, = 255 in Z-Wave JS); a dropdown "off / whole night / minutes" or a hint is clearer than a number field |
| Multi channel endpoints | ✅ checked | the manuals: the root maps all functions of the endpoints, and without a multi channel association all reports go via the root Lifeline. Using the root node, as the app does, is correct. Do not create multi channel associations |
| Motion notification format | ✅ checked | the manuals: Lifeline gets Home Security (0x07) Motion Begin event 0x08 and Motion End event 0x00 with parameter 0x08; the system parser of `alarm_motion` handles both. Lifeline gets them regardless of slave / local-disabled mode |
| System notifications | open | the Lifeline also sends System (0x09) hardware failure (0x03) and software failure (0x04). The app ignores them; log them, or show them as `alarm_generic` / device warning (`setWarning`) |
| Pairing texts | open | the IS 140-2 English inclusion text has a stray `\r\n` and a duplicated step; add the factory reset of the manual (dial / button) to the texts, useful for #19 (a device still in another network) |
| Lifeline watchdog (community) | open | reports to Homey stop after hours to weeks while the lamp keeps working and Homey can still switch it (XLED, RS LED D2, IS 140-2: topic 167 #35, #41, #50, #52, #61, #63, #67; topics 26396, 46282, 48136, FHEM 97729). Re-setting association group 1 to Homey brings the reports back (26396 #6, #16 – #23: a daily flow; FHEM: after 2 h without a message); suspected firmware fault that loses group 1 (FHEM, not confirmed by Steinel). The luminance report comes at least every 15 min (manual), so: no report for 1 h → `ASSOCIATION_GET` group 1, `ASSOCIATION_SET` group 1 → Homey when missing, log it; also check group 1 at init. Not when the lamp is permanently on (no luminance report then, manual) 🔍 |
| Stale motion alarm (community) | open | "motion stays on" (#26, #30, #41, #50): when Motion End is lost, `alarm_motion` stays true. Motion Begin repeats every minute during motion (manual), so reset `alarm_motion` when no Motion Begin came for 2 min, as the stale alarm check of the Aqara FP300 |
| Lamp state from Basic (community) | open | #35: with Homey in group 2 the device sends `BASIC_SET` 0xFF / 0x00 instead of a switch report, and `onoff` stays off when the motion switched the lamp. Map a received Basic Set / Report to `onoff` (root); hint that Homey must only be in group 1 (Homey in groups 2 / 3 "flooded the network", 26396 #25) |
| Motion alarm hint (community) | open | #32: the motion alarm ends ~10 s after the last motion whatever "Motion detection ON (s)" says; that is correct (Motion End 5 s after the last motion, manual), parameter 1 is the lamp time. Say so in the hint of parameter 1 |
| Luminance "frozen at 2000" (community) | open | #49, #62, 26396 #5, 46282: luminance stops changing until a power cycle. The device sends no luminance report while its light value is old (lamp permanently on, manual); otherwise the lifeline watchdog above. Explain in the hint / FAQ |
| Initial values | open | `measure_luminance` and `alarm_motion` stay empty after pairing until the first report; read them once (`getOnStart`, mains powered) |
| Compose clean-up | open | `wakeUpInterval: 3600` on mains-powered devices (no effect, misleading); hints for association groups 2 – 4 while only group 1 is set (keep, they explain the groups) |
| Luminance trigger only on change | open | if the deprecated trigger stays: trigger from the capability listener, so only on a change, as the system card |
| Translations | open | all Homey languages as the Aqara and DoorBird apps (da, de, es, fr, it, ko, nl, no, pl, ru, sv), including the pairing texts (now en / de) |
| `driver.implementation.md` per driver 🔍 | open | as the Aqara app: command classes and versions from `printNode()`, endpoints, parameters checked against the manual and Z-Wave JS, report behaviour |

## Custom flow cards vs. system flow cards

Checked against `homey-lib` 2.53.0 (capability definitions with their `$flow` cards) and the code of v1.2.0
(2026-11-17). `homey-zwavedriver` adds no flow cards. All capabilities of the four drivers are **system**
capabilities (`onoff`, `dim`, `measure_luminance`, `alarm_motion`), so Homey already adds their cards to every Steinel
device and runs the triggers itself on `setCapabilityValue()` when the value changes. Unlike the Remotec app, no
capability has to be migrated: the seven app cards (`.homeycompose/flow/`) are all copies of a system card, most with
the same title.

### Cards Homey already adds today

| Capability | Drivers | System cards (`homey-lib` 2.53.0) |
| --- | --- | --- |
| `onoff` | all four | triggers `onoff_true` "Turned on" / `onoff_false` "Turned off", condition `on` "Is turned on/off", actions `on` / `off` / `toggle` |
| `dim` | L 810 LED iHF | trigger `dim_changed` (token `dim`), actions `dim` "Dim to" / `dim_relative` |
| `measure_luminance` | all four | trigger `measure_luminance_changed` "The luminance changed" (token with the value) |
| `alarm_motion` | all four | triggers `alarm_motion_true` / `alarm_motion_false` "The motion alarm turned on / off", condition `alarm_motion` "The motion alarm is on/off" |

### Custom cards and the system card that replaces them

| Custom card | How the app uses it today | System card | Difference | Plan |
| --- | --- | --- | --- | --- |
| action `onoff_turn_on` "Turn on" | no run listener: **always fails** | `onoff` action `on` "Turn on" (same title) | — | deprecate; run listener → `args.device.triggerCapabilityListener('onoff', true)` so existing flows work again |
| action `onoff_turn_off` "Turn off" | no run listener: **always fails** | `onoff` action `off` "Turn off" (same title) | — | as above, `false` |
| action `onoff_turn_on_off` "Toggle on or off" | no run listener: **always fails** | `onoff` action `toggle` (same title) | — | as above, with `!getCapabilityValue('onoff')` |
| condition `sensor_alarm_motion_is_on` "The motion alarm is on/off" | run listener set in every `onNodeInit`, reads `this`: **returns the last initialised device** | `alarm_motion` condition (same title) | system card checks the chosen device | deprecate; one run listener in `app.js` with `args.device.getCapabilityValue('alarm_motion')` |
| trigger `sensor_alarm_motion_on` "The motion alarm turned on" | triggered from `registerReportListener('NOTIFICATION', …)` on every Motion Begin | `alarm_motion_true` (same title) | custom fires **every minute** during continuous motion (Motion Begin repeat, manual); system only on false → true | deprecate; trigger only on a change (keep the last value per device) |
| trigger `sensor_alarm_motion_off` "The motion alarm turned off" | as above, on Motion End | `alarm_motion_false` (same title) | system only on true → false | as above |
| trigger `sensor_measure_luminance` "The luminance changed" (token `luminance`) | from `registerReportListener('SENSOR_MULTILEVEL', …)`: twice per report, once with `undefined` | `measure_luminance_changed` (same title, token with the value) | custom also fires on an unchanged value (report every ≤ 15 min, manual) | deprecate; trigger once, only on a change, with the value |

All seven cards filter on `driver_id=IS_140_2|L_810L_810_LED_iHF|RS_LED_D2|XLED_home_2`: the L 810 LED iHF can not be
picked in any of them, so L 810 users only have flows on the system cards. Fix the filter anyway (deprecated cards
stay visible in existing flows).

Users therefore see every card twice in the card list today (PR #18 "duplicity flows"), and the custom version is
either broken or fires more often than its name says.

### Plan

1. **Release 1 (v1.3.0), no migration:** all seven cards get `"deprecated": true`. Homey hides them from the card
   list, so only the system cards are offered; existing flows keep running. The cards are repaired at the same time
   (run listeners, condition with `args.device`, triggers once and only on a change, `.catch()`), so a deprecated card
   behaves as its system twin. Card ids stay; the cards are not removed (removing them, as PR #18 does, breaks the
   flows of existing users).
2. **Changelog / community post:** "The Steinel flow cards are replaced by the standard Homey cards of the device;
   existing flows keep working." Advise users to rebuild flows on the system cards when they edit them.
3. **No new custom cards needed.** Optional later: cards for the device settings that users change by flow (e.g.
   light behaviour, parameter 9: "permanently on" / "external control"), which have no system card.
4. **To verify first 🔍:** on Homey Pro that a deprecated card still runs in an existing flow and is hidden in the card
   list, and that `alarm_motion_true` does not run again on a repeated Motion Begin.

## Manual check (2026-11-17)

The Z-Wave Alliance links in the driver composes (`productDocumentation`) are blocked (Cloudflare 403) from the
container; the manuals below are copies of the Steinel "Information" leaflets (04/2017) with the chapter "Advanced
Configuration" (endpoints, command classes, association groups, parameters). The "professional instructions" on
z-wave.steinel.de were not available.

| Driver | Manual | Source |
| --- | --- | --- |
| `IS_140_2` | 110056915 04/2017 | Onninen (Kesko) PIM document 2604304; same edition on hornbach.de |
| `L_810_LED_iHF` | 110056913 04/2017 | ELV `129630_leuchte_um.pdf` |
| `RS_LED_D2` | 110056912 04/2017 | hagebau `2000000000073176.pdf` |
| `XLED_home_2` | 110056914 04/2017 (and 110050436 03/2017) | eedomus `bedien_110043507.pdf`, `110050436_XLED home 2 Z-Wave_DEU-ENG.pdf` |

| Driver | Root device type | Switch CC | Endpoints | Parameters (manual = app) | Differences with Z-Wave JS |
| --- | --- | --- | --- | --- | --- |
| `IS_140_2` | Sensor - Notification | `SWITCH_BINARY` v1 ✅ | 1 motion, 2 light sensor, 3 relay | 1, 2, 5, 6, 8 – 16 ✅ | Z-Wave JS lacks 6 |
| `L_810_LED_iHF` | Light Dimmer Switch | `SWITCH_MULTILEVEL` v4 only ❌ (app: `SWITCH_BINARY` for `onoff`) | 1 lamp, 2 motion, 3 light sensor | 1 – 4, 6, 8 – 16 ✅ | Z-Wave JS adds 5, lacks endpoint 3 |
| `RS_LED_D2` | On/Off Power Switch | `SWITCH_BINARY` v1 ✅ | 1 lamp, 2 motion, 3 light sensor | 1, 2, 5, 6, 8 – 16 ✅ | Z-Wave JS adds 4 |
| `XLED_home_2` | On/Off Power Switch | `SWITCH_BINARY` v1 ✅ | 1 lamp, 2 motion, 3 light sensor | 1, 2, 5, 6, 8 – 16 ✅ | none |

Common to all four (manuals):

- Command classes: Notification v4, Sensor Multilevel v4, Configuration v1, Association v2, Multi Channel v4, Multi
  Channel Association v3, Firmware Update MD v3. Mains powered, always listening: `wakeUpInterval` does not apply.
- Lifeline (group 1, 1 node): Motion Begin / End, the switch report on every change, the luminance report at most once
  a minute (change ≥ 3 %) and at least every 15 minutes; no luminance report when the lamp is permanently on.
- MOTION_BEGIN is repeated every minute during continuous motion; MOTION_END comes 5 s after the last motion.
- Groups 2 (Basic Set on / off), 3 (notifications, only at night with the sensor enabled) and 4 (luminance) are for
  direct associations with other devices; the app only sets group 1, which is correct.
- Parameter defaults in the app equal the manual; parameters 2, 4 and 5 are overwritten when the potentiometer is
  turned (the hints say so).

## Homey community (2026-11-18)

App topic [167](https://community.homey.app/t/167) (100 posts, 2018-08 – 2026-09) and the separate Steinel topics found
with the forum search (2563, 9644, 11520, 13702, 15982, 17697, 18293, 18537, 22277, 26396, 27171, 27677, 40101, 46282,
48136, 82053, 100092, 138524). Most posts are support questions; the open items:

| Subject | Posts | Status / plan |
| --- | --- | --- |
| Release the SDK3 version to live | 167 #74, #84, #89 – #102; 82053, 100092, 48136 #5 | open since 2023; release 1 "Publish to live" |
| L 810 LED iHF: on / off does not work, dim does ("Missing Capability Listener: onoff") | 167 #40 (2020), #60, #83 (2023) | confirms the manual check: `onoff` on `SWITCH_BINARY`; release 1. #40 also: the dim slider jumps after a change 🔍 |
| Duplicate cards / "sensors twice" | 167 #22, #23, #24, #96 | release 1, [custom vs. system cards](#custom-flow-cards-vs-system-flow-cards) |
| Reports stop after a while (motion, luminance, lamp state), power cycle or new association fixes it | 167 #35, #41, #49, #50, #52, #61 – #63, #67; 26396; 46282; 48136 | release 2 "Lifeline watchdog"; Ted (2020-09): suspected the Z-Wave network, the meshdriver update of v1.1.0 did not solve it (#65, #67). Home Assistant users report no problem with the XLED (#54) |
| Motion alarm stays on ("freezes") | 167 #26, #30, #41, #50, #59, #61 | release 2 "Stale motion alarm"; #47: changing parameters 12 and 16 helped one user |
| Lamp state not updated when the motion switches the lamp | 167 #35 | release 2 "Lamp state from Basic" |
| Motion detected all the time / every 5 s (IS 140-2) | 167 #11, #68; 15982; 138524 (a spider on the sensor) | device / mounting; FAQ: sensitivity (parameter 5), the potentiometer overrides the setting |
| Settings overwritten by the potentiometer after a power cut | 167 #22; 18293 #5 – #6 | device behaviour (manual, Steinel answer in 18293 #6); in the hints already, add to the FAQ |
| Settings cannot be saved | 13702 (solved by the user), GitHub #16 | ranges were already correct; `step: 1` in release 1. Cause unknown, 🔍 with a device |
| Inclusion fails / "already added" / `TRANSMIT_COMPLETE_NO_ROUTE` | 167 #13, #69, #77, #79, #81, #82; 9644, 11520, 40101, 48136 | include next to Homey (no network wide inclusion), exclude first, the dial: Set → 0 (middle), not the left end (48136 #4); IS 140-2 black / brown wires swapped (11520). Pairing texts and FAQ (release 2) |
| Turn motion detection on / off by flow | 167 #23, #51; 27171 | optional, action cards for parameter 9 / 16 |
| MotionSwitch LED | 167 #28, #29, #70 | optional, needs a device |
| XLED recognised as IS 140-2 | 167 #60 | 🔍 |
| Out of scope | 167 #27 L 600 CAM, 27677 XLED CAM 1 (Wi-Fi cameras), #76 Steinel Bluetooth / Connect lights, #72 Homey Bridge (needs the manufacturer), 2713 #177 Smart Friends box | not Z-Wave, or not possible without Steinel |

The first post of topic 167 still says "Supported languages: English German Dutch" and links to the Athom forum and
Slack; update it with the release.

## PR #18 (bckp, "SDKv3 fixes")

Adopt critically, in the app's structure (see the Aqara rule for reference code), and credit the author.

| Change in the PR | Adopt? | Reason |
| --- | --- | --- |
| Remove the 7 app flow cards | no | breaks the flows of existing users; mark them `deprecated` and fix them instead (release 1) |
| `onoff` only registered when the device has it | yes | needed if `onoff` can be removed (below); harmless otherwise |
| `onSettings()` that removes `onoff` and sets class `sensor` in "permanently on" mode | no, not as is | the override does not call `super.onSettings()`, so **no setting is written to the device any more**. Removing a capability also breaks flows that use it. If wanted: keep `onoff`, call `super.onSettings()` first, and only show a hint |
| Close PR #18 | open | with a reference to the commit that adopts the duplicate-card fix |

## Optional and open

| Item | Notes |
| --- | --- |
| 💡 MotionSwitch LED | in Z-Wave JS (`0x0002` / `0x19fb`, endpoints motion / light sensor / LED / button, parameters 17 – 19); not in the app. Requested 3 × in topic 167 (#28, #29, #70; Digitalysator offered to help, 2021). Needs a device or a tester |
| 💡 Motion detection on / off by flow | topic 167 #23, #51, topic 27171: switch the device between automatic and Homey control at a time of day. Action cards "Set light behaviour" (parameter 9: normal / external control / permanently on) and "Disable the motion sensor for …" (Basic Set 0x00 to the motion endpoint with parameter 16). Today only possible in the device settings |
| 🔍 XLED home 2 paired as IS 140-2 | topic 167 #60 (2020): the app recognised an XLED home 2 as IS 140-2. The ids differ (IS 140-2 type 2 / id 6770, XLED type 1 / id 6771); check the manufacturer specific report of an XLED (an XLED with product type 2?) |
| ❗ #19 second IS 140-2 not included | `TRANSMIT_COMPLETE_NO_ROUTE` is a mesh / inclusion problem (no route to the node), not the app. Answer with: include close to Homey, exclude first (a device that was in another network), heal |
| ❗ #9 luminance / motion missing on an IS 140-2 | the reporter checked with another controller and blames the device (2023-10-31); close after release 2 (reports, endpoints) |
| ❗ #16 settings cannot be saved | the same problem in forum topic 13702 was solved by the user; ask the reporter (2019) whether it still occurs on Homey Pro 2023 with v1.3.0, otherwise close |
| `homey-log` / Sentry | if crash reporting is wanted later: the current Homey way, not `homey-log` 1.x |
| Homey CLI | 4.4.0 installed, 4.6.3 latest |
| eslint 9 / `eslint-config-athom` 4 | together with the other apps, not per app (Frient: peer dependency conflict) |
