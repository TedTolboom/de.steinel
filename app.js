'use strict';

const Homey = require('homey');

class SteinelZwave extends Homey.App {

  async onInit() {
    this._registerDeprecatedFlowCards();
    this.log('Steinel Z-wave is running...');
  }

  /**
   * The app flow cards are deprecated (v1.3.0): Homey adds the same cards for the system capabilities onoff and
   * alarm_motion to every Steinel device. These run listeners keep existing flows working.
   */
  _registerDeprecatedFlowCards() {
    this.homey.flow.getActionCard('onoff_turn_on')
      .registerRunListener(({ device }) => device.triggerCapabilityListener('onoff', true));

    this.homey.flow.getActionCard('onoff_turn_off')
      .registerRunListener(({ device }) => device.triggerCapabilityListener('onoff', false));

    this.homey.flow.getActionCard('onoff_turn_on_off')
      .registerRunListener(({ device }) => device.triggerCapabilityListener('onoff', !device.getCapabilityValue('onoff')));

    this.homey.flow.getConditionCard('sensor_alarm_motion_is_on')
      .registerRunListener(({ device }) => device.getCapabilityValue('alarm_motion') === true);
  }

}

module.exports = SteinelZwave;
