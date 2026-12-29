'use strict';

const SteinelDevice = require('../../lib/SteinelDevice');

// IS 140-2 Z-Wave: PIR motion detector with relay.
// Documentation: https://Products.Z-WaveAlliance.org/ProductManual/File?folder=&filename=Manuals/2310/IS140-2Z-Wave_5spr_110050437_11.04.17.pdf

class SteinelIS1402 extends SteinelDevice {}

module.exports = SteinelIS1402;
