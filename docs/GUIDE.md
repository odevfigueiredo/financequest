# Developer guide

[Home](../README.en.md) · [Português](GUIA.md)

Use Node 22, Java 17, Android SDK 36 and Expo 55. Run `npm ci`, `npm test`, `npm run build:web`, `npx playwright install chromium --only-shell` and `npm run test:ui`. Start the browser preview with `npm run web`.

The app stores practice data and an independent investment journal in integer BRL cents on the device through AsyncStorage. Lesson IDs and the v4 storage key are stable. The web build keeps the previous localStorage history on the same origin. A monthly effective rate is calculated from the simulated effective annual rate. Payments occur at month-end, excluding taxes, costs and inflation.

For Android, run `npm run android:prepare` and then `./gradlew :app:lintRelease :app:bundleRelease :app:assembleRelease` in android. The release config deliberately removes Expo's debug signing fallback. Keep signing keys private. See the [release checklist](PUBLICACAO.md) for signing, Play products, QA and publication gates.
