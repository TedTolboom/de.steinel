'use strict';

const SteinelDevice = require('../../lib/SteinelDevice');

// RS LED D2 Z-Wave: indoor light with HF motion sensor.
// Documentation: https://Products.Z-WaveAlliance.org/ProductManual/File?folder=&filename=Manuals/2243/RSLEDD2Z-Wave_5spr_110054844_11.04.17.pdf

class SteinelRSLEDD2 extends SteinelDevice {}

module.exports = SteinelRSLEDD2;
