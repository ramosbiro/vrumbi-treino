# Vrumbi Treino: how it is made

[Português](TECNOLOGIA.md) · [Back to the README](README.en.md)

Vrumbi Treino records workouts with GPS, steps and heart rate on Android, with an app for Wear OS watches. It is made from the same code as [Vrumbi](https://github.com/ramosbiro/vrumbi). The hard part is to keep a reliable recording for hours, with the screen off, a sensor that errs and a system that closes apps to save battery.

The source code is closed. This document describes the architecture and the decisions. The published version is 0.2.0; the counts were made on the source of version 0.1.0.

## Stack

| Layer | Technology | Why |
|---|---|---|
| Interface and analysis | JavaScript (ES modules), Vite | The same workout screens as Vrumbi, with no copy |
| Android shell | Capacitor 8 | Joins the web screens to the native plugins |
| Recording | Foreground service in Java | Continues with the screen off and with the page closed |
| Health | Health Connect, in Kotlin | The standard Android store, with one permission per type of data |
| Heart rate | Bluetooth LE, standard Heart Rate profile | Works with chest straps of several brands |
| Watch | Kotlin, Health Services, Wearable Data Layer | Uses the sensors of the watch itself |
| Map | MapLibre GL JS with OpenFreeMap | Vector map, light and dark |
| Widgets and backup | Java, WorkManager | They work with the app closed |

## Architecture

```mermaid
flowchart LR
  GPS["Phone GPS"] --> SERVICE["Recording service (Java)"]
  STEP["Steps, barometer, accelerometer"] --> SERVICE
  BLE["Heart rate strap (Bluetooth)"] --> SERVICE
  WATCH["Wear OS app"] -->|"heart rate, position, distance"| SERVICE
  SERVICE --> FILE["Workout file"]
  SERVICE --> COACH["Voice coach"]
  SERVICE -->|"live state"| PAGE["Screens (WebView)"]
  FILE --> ANALYSIS["Analysis in JavaScript"]
  PAGE --> ANALYSIS
  ANALYSIS --> HC["Health Connect"]
  ANALYSIS --> HIST["History, goals and plan"]
```

The service is the owner of the workout. It receives the sensors, discards bad readings, adds up distance and time and writes each point to a file on the phone. The page asks for the state and draws it. If the page is closed or recreated, the workout does not notice.

When the workout ends, the JavaScript core reads the file and calculates splits, elevation, zones and records. If the person allows it, the activity is also saved to Health Connect.

## Engineering decisions

**1. The recording belongs to a service, not to the screen.**
Problem: Android can destroy the page at any moment to free memory. Solution: a foreground service records each accepted point in a text file and writes to storage at short intervals. When the app opens, it compares the files with the history and brings in what is missing. Consequence: if the app closes in the middle, the recorded part appears in the history afterwards. The same path serves workouts started on the watch with the phone app closed.

**2. A bad GPS point is refused before it becomes distance.**
Problem: GPS jumps between buildings, and some phones report zero speed while the person walks. Solution: readings with an error above 30 m are discarded, and so are jumps that are impossible for that activity. When the speed is missing or zero, it is calculated from the displacement. Auto pause acts after 6 seconds below the minimum speed of the activity. Consequence: distance and pace do not grow while the person is standing still, and running and cycling use different limits.

**3. The voice coach runs inside the service.**
Problem: pace, interval and heart rate instructions matter most with the phone in a pocket. Solution: before the start, the page delivers the configuration and the phrases already translated. The service checks targets every second and speaks, beeps or vibrates. Consequence: the coach works with the screen off, and the native code does not need its own translations.

**4. Phone and watch complete each other.**
Problem: with two sources of position and distance, the total could count twice. Solution: each value has an order of preference. The phone GPS prevails; the watch position is used when the phone has been silent for 4 seconds or the activity does not use the phone GPS. In indoor activities, the distance of the watch is worth more than the one estimated from steps. Consequence: the phone can stay at the edge of the pool while the watch measures.

**5. Automatic detection starts first and confirms later.**
Problem: waiting ten minutes to be sure loses the start of the walk; starting at any sign records trips by car. Solution: recording begins when Android notices the movement, and the first minute is a check. Accelerometer, step cadence and signs of a car confirm the activity or discard it with no trace in the history. Consequence: the start is kept, and the most common false positives disappear.

**6. The running plan comes from the person's own runs.**
Problem: a plan with fixed paces is easy for some and impossible for others. Solution: the best recent run gives an estimate of fitness (VDOT, by Jack Daniels), and the paces of easy, threshold and interval runs come from it. Without a run, there is a 12-minute test (Cooper). Consequence: paces are recalculated when fitness changes, and each day of the plan opens with target and steps ready in the coach.

**7. Two apps for the phone, one for the watch.**
Problem: Wear OS only lets watch and phone talk when both have the same identity and signature. Solution: the watch app is compiled twice from the same source, once for Vrumbi and once for Vrumbi Treino, without route and weather in the second. The phone app follows the same idea: another build with its own entry page and few swapped modules. Consequence: there is no parallel version to maintain.

## Numbers

| What was counted (source 0.1.0) | Value |
|---|---|
| Activities in the catalog | 45 |
| JavaScript modules reached by the app, without translations | 108, about 27,800 lines |
| Of these, written only for this app | 5, about 270 lines |
| Native classes shared with Vrumbi | 27, about 5,900 lines |
| Native classes only of this app | 10, about 170 lines |
| Watch app (Kotlin, common source) | 14 files, about 2,800 lines |
| Languages | 18 |
| Size of the APK 0.2.0 | 8.4 MB |

Lines include comments.

## Quality and publication

- **Import:** the app reads GPX, TCX, FIT and KML, also inside ZIP files. The FIT reader is its own.
- **Publication:** a script refuses to publish if the version in the code, in the build and in the APK is not the same. The phone app and the watch app go out together, in the same version.
- **Update:** the app checks the SHA-256, the package, the signature and the version of the file before installing, and does not install during a workout.
- **APK:** code and resources that are not used are removed from the phone app at compile time (R8).
- **Tests:** there is no automated test suite for the recording. It is checked by hand.

## Privacy and security

- There is no sign-up, no advertising and no usage analytics.
- Routes, heart rate and health data are not sent to any Vrumbi server.
- The map service receives the region shown and the IP address, as in any internet map. The satellite view uses images from Esri.
- The file backup goes to the place chosen by the person. Android backup, when active on the phone, stores settings and summaries in the person's Google account, without the route files.
- Imported names are cleaned before they appear on the screen, because a file from outside is not trusted.

| Permission | What it is for |
|---|---|
| Location | Route, pace and distance during the workout |
| Physical activity | Steps, cadence and automatic detection |
| Bluetooth | Heart rate strap; not used to find the location |
| Health Connect | Read and save workouts and health data, type by type; optional |
| Notifications | Live workout and controls |
| Camera | Photo for the workout; optional |
| Install packages | Update of the app itself |

## Known limits

- The watch app has not been checked on a real watch yet, and it is installed through developer mode.
- In automatic detection, Android does not release GPS in the background. The route starts only when the person opens the app.
- Calories, fitness level and predicted times are estimates, not medical measurements.
- The map needs internet. The recording does not.
- Health Connect requires Android 8 or later.
- Some manufacturers close background services even so; the app guides the person to release the battery restriction.
- The shared code still brings modules that this app does not show.

## License and credits

© 2026 Leandro Ramos. All rights reserved. The application is not open source. Third-party components keep their own licenses.

| Component or source | License or credit |
|---|---|
| Capacitor, Three.js, mp4-muxer | MIT |
| MapLibre GL JS, PMTiles, pbf, vector-tile | BSD 3-Clause |
| Sofia Sans, font of the website | [SIL Open Font License 1.1](docs/fontes) |
| Material icons | Apache 2.0 |
| Map | OpenFreeMap, © OpenMapTiles, © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (ODbL) |
| Satellite images | Esri, Maxar, Earthstar Geographics |
| Energy cost of the activities | Compendium of Physical Activities |

Also used, from Google: AndroidX, Health Connect, Health Services and Google Play services.
