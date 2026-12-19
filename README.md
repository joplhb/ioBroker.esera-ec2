# ioBroker.esera-ec2 v0.3.8

**Wichtig:** Diese Version behebt die Zuordnung zwischen ESERA OWD-Nummern und 1-Wire ROM-IDs. Dadurch werden die bestehenden `devices.<ROM-ID>.temperature`-Datenpunkte aktualisiert statt verwaiste `devices.OWDxx`-Objekte zu verwenden.

## Änderungen

- OWD-Nummern werden anhand der LST-Geräteliste auf ROM-IDs abgebildet.
- Die im Config Tool gezeigten 21 OWD-Positionen der Anlage von Joachim sind als anfängliche Zuordnung hinterlegt. Bei geänderter OWD-Belegung müssen diese im Admin unter **OWD-Zuordnung** angepasst werden.
- Neue LST-Zeilen im Format `LST|1_OWD18|4506226147583B28|DS18B20` aktualisieren die Zuordnung im Arbeitsspeicher.
- Unbekannte OWD-Nummern werden gemeldet und **nicht** als eigene Geräte angelegt.
- Optionale, firmwareabhängige LST-Abfrage über ein frei konfigurierbares Kommando. Ohne bestätigte Befehlssyntax wird kein Kommando automatisch gesendet.
- Die Tabs **Temperatursensoren** und **Multisensoren** bleiben getrennt.
- Die MSP203-Prüfung auf fünfmal Rohwert 255 bleibt bestehen. Letzte gültige Werte werden nicht überschrieben.
- Bereits konfigurierte ROM-IDs, Klartextnamen und Objektpfade bleiben erhalten.
- Konfiguration wird nur bei tatsächlichen Änderungen gespeichert, um zyklische Neustarts zu vermeiden.

## Kontrolle

Bei `1_OWD18|5581` wird der Sensor `4506226147583B28` mit `55,81 °C` aktualisiert.

## Hinweis

Die Zuordnungen stammen aus der vom Benutzer bereitgestellten ESERA-Geräteliste. Es fand kein Live-Test am EC2 statt.

