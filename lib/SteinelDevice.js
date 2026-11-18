'use strict';

const { ZwaveDevice } = require('homey-zwavedriver');

/**
 * Shared device class of the Steinel Z-Wave lights and sensors: IS 140-2, L 810 LED iHF, RS LED D2 and XLED home 2.
 *
 * All four send motion (Notification, Home Security), luminance (Sensor Multilevel) and the lamp / relay state on the
 * root node via the Lifeline; the root maps the functions of the endpoints (Steinel manuals 04/2017, see
 * docs/developmentRoadmap.md, "Manual check").
 */
class SteinelDevice extends ZwaveDevice {

  /**
   * Command class of the lamp / relay. The L 810 LED iHF overrides it: it has no Switch Binary.
   */
  get onoffCommandClass() {
    return 'SWITCH_BINARY';
  }

  async onNodeInit() {
    // this.enableDebug();
    // this.printNode();

    this.registerCapability('onoff', this.onoffCommandClass);
    this.registerCapability('measure_luminance', 'SENSOR_MULTILEVEL', {
      reportOpts: { fn: luminance => this._onLuminanceReport(luminance) },
    });
    this.registerCapability('alarm_motion', 'NOTIFICATION', {
      reportOpts: { fn: motion => this._onMotionReport(motion) },
    });

    this.homey.flow
      .getConditionCard('sensor_alarm_motion_is_on')
      .registerRunListener(() => Promise.resolve(this.getCapabilityValue('alarm_motion')));
  }

  /**
   * Called once per parsed motion report, after alarm_motion is set.
   */
  _onMotionReport(motion) {
    this._triggerFlow(motion ? 'sensor_alarm_motion_on' : 'sensor_alarm_motion_off');
  }

  /**
   * Called once per parsed luminance report, after measure_luminance is set.
   */
  _onLuminanceReport(luminance) {
    this._triggerFlow('sensor_measure_luminance', { luminance });
  }

  _triggerFlow(cardId, tokens = {}) {
    this.homey.flow
      .getDeviceTriggerCard(cardId)
      .trigger(this, tokens)
      .catch(err => this.error(`Failed to trigger ${cardId}`, err));
  }

}

module.exports = SteinelDevice;
