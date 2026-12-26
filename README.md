# A WAR OF DEATH

A mobile-friendly, offline-capable 3D arena action game built with Three.js, Vite, and Capacitor.

## Play and build

- Install dependencies: `npm install`
- Start the development server: `npm run dev`
- Build the web game: `npm run build`
- Preview the production build: `npm run preview`

The production web build is written to `dist/`.

## Android APK

The GitHub Actions workflow builds a debug Android APK automatically. Open the repository's **Actions** tab, select the latest successful workflow run, and download the **A-WAR-OF-DEATH-Android-APK** artifact. The downloaded artifact is a ZIP containing the APK.

For a local Android build, first run `npm install` and `npm run build`, then run `npx cap add android` (only for a new Android project), `npx cap sync android`, and from the `android/` directory run `./gradlew assembleDebug`.

## Controls

### Mobile
- Direction pad: move.
- ATTACK: normal melee attack.
- SPECIAL: character special attack.
- DODGE: quick evade.
- Pause button: pause or resume.

### Desktop
- WASD or arrow keys: move.
- Space: attack.
- Shift: dodge.

## Current game features

- Three selectable fighters: SAMURAI, PALE HERON, and SASUKE.
- 3D arena with pillars, lighting, shadows, and a top-down-style camera.
- Five enemy waves, including THE WARLORD boss wave.
- Health bar, healing pickups, combo counter, hit effects, special attacks, and dodge.
- Best-score saving in the browser.
- Offline support after the game has been loaded and cached.

## Project status

This is an actively developed game prototype. The Android artifact produced by GitHub Actions is a debug build for testing, not a store release.
