# ioBroker.esera-ec2 0.3.6

## Änderungen

- Getrennte Konfigurationstabellen für Temperatursensoren und Multisensoren.
- Automatische Migration der bisherigen `devices`-Liste ohne Verlust von Klartextnamen.
- DS18B20, DS18S20 und DS1822 werden unter **Temperatursensoren** einsortiert.
- DS2438, MSP202/MSP203 und unbekannte Geräte werden unter **Multisensoren** einsortiert.
- MSP203-Messungen werden als kompletter Zyklus mit fünf Kanälen verarbeitet.
- Wenn alle fünf Rohkanäle `255` melden, werden die fachlichen Messwerte nicht überschrieben.
- Neue Diagnosewerte: `sensorValid`, `sensorError`, `consecutiveInvalidCycles`.
- Letzte gültige Messwerte bleiben bei einem ungültigen Zyklus erhalten.
- Optionale Entfernung alter `channel1` bis `channel5`; `rawChannel1` bis `rawChannel5` bleiben erhalten.

## MSP203

Konfiguration: Modell `MSP203`, Artikelnummer `11171`, Profil `11132`, fünf Kanäle.

Bei einem gültigen Zyklus gilt:

1. Temperatur = Rohwert / 100 °C
2. Spannung = Rohwert / 100 V
3. Luftfeuchte = Rohwert / 100 %
4. Taupunkt = Rohwert / 100 °C
5. Rauch/Dunst = Rohwert / 100 µg/m³

Developed with assistance from Microsoft Copilot. This is an independent open-source project and is not affiliated with, endorsed by, or sponsored by Microsoft.

## Version 0.3.7 Hotfix

- Behebt die zyklischen Neustarts aus Version 0.3.6.
- Das Instanzobjekt wird nur noch geschrieben, wenn sich die automatisch erkannte Gerätekonfiguration tatsächlich geändert hat.
- Beim Start erfolgt keine bedingungslose Speicherung mehr.
- Nach einer echten neuen Geräteerkennung oder der einmaligen Migration kann weiterhin genau ein Neustart auftreten.
