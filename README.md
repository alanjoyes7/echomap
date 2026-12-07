# EchoMap

EchoMap is an Expo prototype that uses phone motion and foreground GPS to record candidate road-surface events. It classifies unusual vertical acceleration into pothole, speed-breaker, and rough-road candidates with transparent thresholds.

[Open the public ride replay](https://alanjoyes-echomap.onrender.com/)

The web replay visualizes a synthetic ride, steps through each motion sample, and shows the same classifier used on-device.

## Try a ride

Requires Node.js 22.13+ and a physical device with Expo SDK 56 support. Use a passenger or a securely mounted phone when collecting data.

```sh
npm ci
npx expo start
```

1. Open the app on your device and allow foreground location if you want coordinates in the recording.
2. Start a ride, collect motion samples, and stop the recording to review the event counts.
3. On Android or iOS, use **Share ride JSON** to export the session. The export includes timestamps, motion readings and location coordinates where available.

## How the data flows

Expo sensors sample acceleration and rotation. The recorder tracks a ten-sample window of vertical acceleration, checks the shock threshold, and classifies each candidate using window statistics. GPS is attached when available. Rides stay in memory until shared, and starting another ride clears the previous recording.

Run `npx tsc --noEmit` for type checking or `npx expo export --platform web` to build the web view. A real device is needed to validate motion and GPS behavior. The thresholds depend on phone orientation and mount, and the prototype does not include a shared road map, server, or calibrated accuracy results.

The hosted demo links to optional accounts. See the [portfolio account setup](https://github.com/alanjoyes7/alanjoyes7#optional-portfolio-accounts) to activate email/password authentication with Firebase Spark. The public demo remains available and does not share or sync its sample data with the account page.
