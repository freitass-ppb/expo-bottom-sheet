# Expo BottomSheet PoC

A proof of concept evaluating [`@expo/ui`](https://docs.expo.dev/versions/latest/sdk/ui/universal/bottomsheet/)'s `BottomSheet` component as a native alternative to `@gorhom/bottom-sheet`.

## Context

This project was created using Expo SDK 57 specifically because `@expo/ui` requires:

- Expo SDK 57+
- New Architecture enabled (`newArchEnabled: true` in `app.json`)
- iOS 16.4+ deployment target

These requirements are incompatible with the current `tbd-components` repo (Expo SDK 54), which is why a standalone project was needed.

## Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [Xcode](https://developer.apple.com/xcode/) 26+ (for iOS)
- [Android Studio](https://developer.android.com/studio) with an AVD configured (for Android)
- [CocoaPods](https://cocoapods.org/) managed via `asdf` with Ruby 3.2.2

## Install

```sh
pnpm install
```

## iOS

### 1. Install CocoaPods dependencies

```sh
cd ios && pod install && cd ..
```

> Make sure `asdf` is using Ruby 3.2.2. The `.tool-versions` file at the project root handles this automatically.

### 2. Build and run

```sh
pnpm ios
# or
npx expo run:ios
```

This compiles the native iOS project and installs it on the booted simulator (or a connected device).

> **Note:** `expo-modules-jsi@57.0.4` ships Swift code that is incompatible with Swift 6.2.1 (Xcode 26). The following source files under `node_modules/expo-modules-jsi/apple/` have been patched manually to fix the build:
>
> - `weak let` → `weak var` across all Swift files
> - `JavaScriptValue`, `JavaScriptError`, `JavaScriptPropNameID` → marked `@unchecked Sendable`
> - `JavaScriptCodable+Date.swift` → `abs(milliseconds)` → `milliseconds.magnitude` (ambiguous overload in Swift 6)
>
> These patches are applied directly to `node_modules` and will be lost on `pnpm install`. If you need to re-apply them, run `pod install` again after patching (the patches only affect the Xcode build, not JS).

### 3. Start Metro (if not already running)

```sh
pnpm start
# or
npx expo start --port 8081
```

## Android

### 1. Start an emulator

Open Android Studio → Device Manager → start your AVD, or run:

```sh
emulator -avd <AVD_NAME> -no-snapshot-load &
```

List available AVDs with:

```sh
emulator -list-avds
```

### 2. Build and run

```sh
pnpm android
# or
npx expo run:android
```

This compiles the native Android project, installs the APK on the running emulator, and starts Metro automatically.

## Project structure

```
.
├── App.tsx                  # Root component — mounts Host from @expo/ui
├── components/
│   └── ExpoBottomSheet.tsx  # BottomSheet PoC component
├── app.json                 # Expo config (newArchEnabled: true)
├── ios/                     # Generated iOS native project
└── android/                 # Generated Android native project
```

## Implementation notes

### Host

`@expo/ui`'s `Host` component must wrap the entire app in `App.tsx`. It acts as a portal root that the `BottomSheet` overlay attaches to. Placing `Host` inside a regular React Native component (instead of at the app root) causes it to take over the layout and break rendering on iOS.

### Cross-platform scroll inside the sheet

React Native's `ScrollView` crashes on Android when placed inside `@expo/ui`'s `BottomSheet`. This is because the BottomSheet renders its content inside a Jetpack Compose `ModalBottomSheet` (a separate window), which breaks the view hierarchy lookup that `ReactScrollView` performs on every scroll gesture (`RootViewUtil.getRootView` assertion failure).

The fix is platform-specific:

- **iOS** — uses React Native's `ScrollView` directly (works correctly with the SwiftUI sheet)
- **Android** — uses `ScrollView` and `Column` from `@expo/ui` (Compose-native, avoids the crash)

```tsx
{Platform.OS === "android" ? (
  <ExpoScrollView>
    <Column spacing={0}>{/* items */}</Column>
  </ExpoScrollView>
) : (
  <ScrollView>{/* items */}</ScrollView>
)}
```

## What is being tested

The `ExpoBottomSheet` component renders a scrollable list of 40 sports inside an `@expo/ui` `BottomSheet`. It demonstrates:

- Opening the sheet via a button press
- Two snap points (`half` and `full`)
- Drag indicator
- Scrollable content inside the sheet (platform-specific implementation)
- Dismissing the sheet by dragging down or selecting an item
