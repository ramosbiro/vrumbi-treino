![Vrumbi Treino](docs/img/capa.jpg)

# Vrumbi Treino

**GPS workouts, running plan and heart rate.** · **[Website](https://ramosbiro.github.io/vrumbi-treino/?lang=en)** · [Português](README.md)

### [⬇️ Download for Android](https://github.com/ramosbiro/vrumbi-treino/releases/latest)
Android 7 or newer, 8 MB, 18 languages. No ads, no sign-up. Once installed, it updates itself. [Version history](CHANGELOG.md)

Vrumbi Treino is the workout side of [Vrumbi](https://ramosbiro.github.io/vrumbi/?lang=en) in an app of its own. Both share the same code: what gets better in one gets better in the other.

| | |
|---|---|
| 📍 **GPS recording** | Route, pace, elevation, cadence and splits, with auto pause |
| 🏃 **45 activities** | From running and cycling to swimming and weights |
| 📅 **Running plan** | 5 km, 10 km, half and full marathon, with paces taken from your own runs |
| ❤️ **Heart rate** | Wear OS watch or Bluetooth strap, with time in each zone |
| 🏅 **Goals and medals** | By day, week and distance |
| 😴 **Health** | Steps, sleep, weight, water and what your apps keep in Health Connect (Android 8 or newer) |
| 📱 **Widgets** | Today's training, steps, weekly workouts and start a workout |
| 🔒 **Data on the device** | Health Connect and GPX to bring or take your history |

The `VrumbiTreino-Relogio` file is the Wear OS app (live heart rate; start, pause and finish from the wrist). For now it is installed through the watch's developer mode, and this first version has not been checked on a real watch yet.

## Technology
JavaScript and Capacitor on the screen; Java and Kotlin in the recording, the widgets, Health Connect and the watch; MapLibre GL in the map.

Recording does not depend on the screen: an Android service receives GPS, steps and heart rate, decides the auto pause, speaks the instructions and writes the route to a file during the workout. The screen only shows it. The app is a separate build of the Vrumbi source, and so is the watch app.

Architecture, decisions, numbers and limits: **[TECHNOLOGY.md](TECHNOLOGY.md)**

## The website

The [website](https://ramosbiro.github.io/vrumbi-treino/?lang=en) is a 5 km run on an athletics track: scrolling is running, and the clock is real. The screens show a sample profile.

## Support
This project is made by one person, in free time, and it is free, with no ads and no accounts. If it was useful to you, your support, of any amount, helps the work to go on. **[Support](https://ramosbiro.github.io/apoio/?lang=en)** (Pix, for Brazilian banks). A star or a report also helps.

---
By [Leandro Ramos](https://github.com/ramosbiro) · [LinkedIn](https://www.linkedin.com/in/ramosbiro)

© 2026 Leandro Ramos. All rights reserved.
