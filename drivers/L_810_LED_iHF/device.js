'use strict';

const SteinelDevice = require('../../lib/SteinelDevice');

// L 810 LED iHF Z-Wave: dimmable outdoor light with HF motion sensor.
// Documentation: https://Products.Z-WaveAlliance.org/ProductManual/File?folder=&filename=Manuals/2309/110050438 BDAL L 810 LED IHF SMARTHOME D-GB-F-I-NL.pdf

class SteinelL810LED extends SteinelDevice {

  /**
   * The L 810 LED iHF has no Switch Binary: the root and the lamp endpoint only have Switch Multilevel v4
   * (device type "Light Dimmer Switch", manual 110056913). On sends 0xFF: the lamp turns on at its last level.
   */
  get onoffCommandClass() {
    return 'SWITCH_MULTILEVEL';
  }

  async onNodeInit() {
    await super.onNodeInit();
    this.registerCapability('dim', 'SWITCH_MULTILEVEL');
  }

}

module.exports = SteinelL810LED;
