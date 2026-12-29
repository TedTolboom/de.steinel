## Steinel Z-Wave v1.3.0 (test)

> Requires **Homey v12.9.0** or newer.

---

### Fixed

- **L 810 LED iHF:** on / off from Homey and flows ("Missing Capability Listener: onoff"). Dimming already worked.
- **App flow cards:** *Turn on*, *Turn off* and *Toggle on or off* always failed; *The motion alarm is on* checked
  the wrong device when you have more than one Steinel device; none of the cards could be used with the L 810 LED iHF.
- **Motion and luminance triggers** of the app ran on every report: *The motion alarm turned on* every minute during
  motion, *The luminance changed* also without a change. They now only run on a change.

---

### Flow cards

Every Steinel device already has the standard Homey cards (*Turned on / off*, *The motion alarm turned on / off*,
*The motion alarm is on*, *The luminance changed*, *Turn on / off*, *Dim to*). The app's own cards were copies of these,
which is why you saw every card twice. The app cards are now hidden from the card list; **your existing flows keep
working**. Use the standard cards when you build or edit a flow.

---

### Settings

- **Light behaviour** (was *Disable local control*): clearer names and hint. *Slave mode* is now *External control*,
  *Stupid mode* is *Permanently on*. Your setting is kept.
- **Light duration after motion** (was *Motion detection ON*): the motion alarm in Homey does not follow this setting;
  it turns off about 5 seconds after the last motion.
- Number settings only accept whole numbers.

---

### Other

- Updated to the latest Homey Z-Wave driver library and Node.js 22.
- New device images and icons.
- Pairing instructions of the IS 140-2: the dial goes from *Set* back to *0* (the middle position, not the left end).

Feedback is welcome in this topic, especially from owners of the **L 810 LED iHF**.
