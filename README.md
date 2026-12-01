# ioBroker.esera-ec2 0.3.4

## 0.3.4
- Added MSP203 decoding based on the compatible ESERA/FHEM 11132 record layout.
- MSP203 record 1: temperature / 100 °C.
- Record 2: supply voltage / 100 V.
- Record 3: relative humidity / 100 %, ignoring the known invalid raw value 10000.
- Record 4: dew point / 100 °C.
- Record 5: smoke / 100 µg/m³.
- Added `smokeWarning` and `smokeAlarm` states.
- Kept `rawChannel1` through `rawChannel5` for diagnostics.
- Added configurable `profile` column; use article number `11171` and profile `11132` for MSP203.
- Raw telegrams are also written to the debug log when diagnostics are enabled.

Developed with assistance from Microsoft Copilot. This is an independent open-source project and is not affiliated with, endorsed by, or sponsored by Microsoft.
