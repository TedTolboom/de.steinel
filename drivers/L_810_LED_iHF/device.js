'use strict';

const SteinelDevice = require('../../lib/SteinelDevice');

// L 810 LED iHF Z-Wave: dimmable outdoor light with HF motion sensor.
// Documentation: https://Products.Z-WaveAlliance.org/ProductManual/File?folder=&filename=Manuals/2309/110050438 BDAL L 810 LED IHF SMARTHOME D-GB-F-I-NL.pdf

class SteinelL810LED extends SteinelDevice {

  async onNodeInit() {
    await super.onNodeInit();
    this.registerCapability('dim', 'SWITCH_MULTILEVEL');
  }

}

module.exports = SteinelL810LED;
