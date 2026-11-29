# ioBroker.esera-ec2 0.3.2

Development adapter for ESERA EC2 gateways.

## Supported devices
- DS18B20, DS18S20 and DS1822 1-Wire temperature sensors
- DS2401/iButton presence identifiers
- DS2423 counters
- DS2408/DS2413 style digital I/O as generic digital channels
- DS2450 style analog I/O as generic analog channels
- MSP100, MSP200, MSP202 and MSP203
- EC2 internal digital inputs, relay outputs and 0-10 V output
- Unknown 1-Wire devices as generic raw channels

Temperature telegrams are expected as controller-formatted integer values. The default divisor is 100 and can be changed per device.

## 0.3.2
- Added ROM-family based automatic device detection.
- Added direct parsing of `1_<ROM-ID>_<record>|<value>` and `1_OWD<n>_<record>|<value>` telegrams.
- Added configurable 1-Wire device list and generic fallback channels.
- Retained MSP203 smoke handling and EC2 system I/O control from 0.3.1.

Developed with assistance from Microsoft Copilot. This is an independent open-source project and is not affiliated with, endorsed by, or sponsored by Microsoft.
