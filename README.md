# ioBroker.esera-ec2 0.3.5

Development adapter for ESERA EC2 gateways, 1-Wire temperature sensors, MSP203 and EC2 system I/O.

## Version 0.3.5

- Automatically adds newly discovered 1-Wire sensors to the adapter configuration table.
- Migrates legacy `owd` configuration entries to `identifier`.
- Preserves clear-text names and all manually configured device settings.
- Automatically detects DS18B20, DS18S20, DS1822 and DS2438 family codes at either end of ESERA ROM IDs.
- Selects the MSP203 decoder when either `model=MSP203` or `articleNumber=11171` is configured.
- Adds `configuredModel` and `decodedAs` diagnostic states.
- Updates the detected channel count in the configuration.
- Optionally removes obsolete `channel1` through `channel5` states for MSP203 devices.
- Keeps `rawChannel1` through `rawChannel5` for diagnostics.
- Writes detailed MSP203 decoding information to the debug log.

## MSP203 configuration

Use the following values:

- Model: `MSP203`
- Article number: `11171`
- Evaluation profile: `11132`
- Channels: `5`

The compatible 11132 record layout is interpreted as follows:

1. Temperature: raw value / 100 °C
2. Supply voltage: raw value / 100 V
3. Relative humidity: raw value / 100 %; raw value 10000 is ignored
4. Dew point: raw value / 100 °C
5. Smoke: raw value / 100 µg/m³

The adapter creates `temperature`, `voltage`, `humidity`, `dewPoint`, `smoke`, `smokeWarning` and `smokeAlarm` states.

Developed with assistance from Microsoft Copilot. This is an independent open-source project and is not affiliated with, endorsed by, or sponsored by Microsoft.
