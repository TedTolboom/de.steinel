# Steinel Z-Wave

Z-Wave motion detectors and sensor lights made by [Steinel](https://www.steinel.de/) for Homey Pro.

- **App Store:** [Steinel Z-Wave](https://homey.app/a/de.steinel/) — the current version is in
  [test](https://homey.app/a/de.steinel/test/) first
- **Requires:** Homey Pro with Homey v12.9.0 or newer
- **Issues and requests:** [GitHub](https://github.com/TedTolboom/de.steinel/issues) or this topic
- **Languages:** English, German, Dutch

---

## Supported devices

| Device | Type | Capabilities |
| --- | --- | --- |
| IS 140-2 Z-Wave | PIR motion detector with relay | on / off (relay), motion, luminance |
| L 810 LED iHF Z-Wave | outdoor light with HF sensor | on / off, dim, motion, luminance |
| RS LED D2 Z-Wave | indoor light with HF sensor | on / off, motion, luminance |
| XLED home 2 Z-Wave | LED floodlight with PIR sensor | on / off, motion, luminance |

Use the standard Homey flow cards of the device (*The motion alarm turned on*, *The luminance changed*, *Turn on*, …).

---

## Pairing

- **Include the device close to Homey.** Homey can't include a Z-Wave device through other devices; once included,
  the device can be mounted at its place and routes through the mesh.
- **IS 140-2 and XLED home 2:** turn the control dial to *Set* and back to *0* (the middle position, not the left
  end) within 5 seconds.
- **L 810 LED iHF and RS LED D2:** briefly press the Z-Wave button on the device.
- **Still in another Z-Wave network?** Exclude it first (Homey: *Settings → Z-Wave → Remove a device*), or reset it
  (manual: only when the old controller is gone): IS 140-2 and XLED home 2: dial to *Set* and then to *Reset* within
  5 seconds; L 810 LED iHF and RS LED D2: briefly press the Z-Wave button and directly afterwards keep it pressed for
  5 seconds.

---

## Good to know

- The **motion alarm** in Homey turns off about 5 seconds after the last motion. *Light duration after motion* only
  sets how long the light stays on.
- The **potentiometers** on the device overwrite the light threshold, sensitivity and range settings when they are
  turned, and after a power cut the device starts from the potentiometer positions.
- **Associations:** Homey only needs to be in group 1 (Lifeline). Adding Homey to groups 2 or 3 makes the device send
  extra commands that the app does not use.
- **Light behaviour** *External control* stops the device's own sensor from switching the light (motion is still
  reported), so Homey flows can control the light; *Permanently on* keeps the light on.
- **Reports stop after a while?** Some users see motion and luminance stop reaching Homey while the light keeps
  working. A power cycle or re-adding Homey to association group 1 restores it; a fix in the app is planned (v1.4.0).
