# ExpoBottomSheet PoC — Findings

## Goal

Evaluate whether `@expo/ui`'s `BottomSheet` component provides a native UX/UI
comparable to `@gorhom/bottom-sheet`, by creating a dumb sandbox component
(`ExpoBottomSheet`) in the `tbd-components` repo.

---

## Part 1 — Why It Didn't Work with Expo SDK 54

### Root Cause

The `BottomSheet` component from `@expo/ui` **did not exist at Expo SDK 54**.
It was introduced in a later alpha/beta cycle targeting a newer SDK version.

### What Was Tried

#### `@expo/ui@57.0.8` (latest at time of PoC)

The `pnpm add @expo/ui` command resolved to `57.0.8`, which targets Expo SDK 57.
Two hard blockers prevented it from working:

- **iOS deployment target mismatch** — `ExpoUI.podspec` requires iOS 16.4+, but
  the project targets iOS 15.1. CocoaPods autolinking silently skips the pod when
  the deployment target is too low.
- **Missing `ExpoModulesWorklets` pod** — `@expo/ui@57` depends on
  `ExpoModulesWorklets`, which is not provided by the project's
  `react-native-worklets@0.6.1`.

#### `@expo/ui@0.2.0-beta.4` (last pre-v57 release)

The podspec requirement dropped to iOS 15.1 and the `ExpoModulesWorklets`
dependency was absent — so pod install succeeded and the app compiled. However,
at runtime `expo-modules-core@3.0.30` (the SDK 54 version) could not register
ExpoUI's native view managers, producing:

```
Cannot find native module 'ExpoUI'
TypeError: Cannot read property 'BottomSheet' of undefined
```

The native module compiled into the binary but the registration API it relied on
was not supported by the older `expo-modules-core`.

#### `@expo/ui@0.0.2` (original SDK 54-era release)

This version is contemporaneous with SDK 54 but the `BottomSheet` component had
not been added yet — the component directory does not exist in the package.

### SDK 54 Summary

| Version | iOS req. | ExpoModulesWorklets | BottomSheet exists | Works |
|---|---|---|---|---|
| `0.0.2` | 15.1 | No | No | — |
| `0.2.0-beta.4` | 15.1 | No | Yes | No — `expo-modules-core@3.0.30` incompatible |
| `57.0.8` | 16.4 | Yes | Yes | No — deployment target + missing worklets pod |

---

## Part 2 — Standalone PoC on Expo SDK 57

A fresh Expo SDK 57 project was created at `pocs/expo-bottom-sheet-poc` to fully
evaluate the `BottomSheet` component without the constraints of `tbd-components`.

### What Works

- `@expo/ui`'s `BottomSheet` works on **iOS and Android**
- Native snap points (`half` / `full`), drag-to-dismiss, and backdrop are all
  provided by the OS (SwiftUI on iOS, Jetpack Compose on Android)
- Scrollable content works on both platforms with a platform-specific
  implementation (see below)

### Build Blockers Encountered and Fixed

#### Swift 6 / Xcode 26 incompatibilities in `expo-modules-jsi@57.0.4`

`expo-modules-jsi@57.0.4` was written targeting Swift 5, but Xcode 26 ships with
Swift 6.2.1, which introduced strict concurrency checking. Some patterns that were
valid in Swift 5 are now compile errors in Swift 6, preventing the iOS app from
building at all. The specific violations were:

| File(s) | Error | Fix applied |
|---|---|---|
| All `.swift` files | `weak let` — Swift 6 requires weak references to be `var` | `weak let` → `weak var` |
| `JavaScriptValue.swift`, `JavaScriptError.swift`, `JavaScriptPropNameID.swift` | `Sendable`-conforming classes had mutable stored properties | Added `@unchecked Sendable` to class declarations |
| `JavaScriptCodable+Date.swift` | Ambiguous `abs()` overload under Swift 6 type inference | `abs(milliseconds)` → `milliseconds.magnitude` |

These patches are applied directly to `node_modules` and are lost on every
`pnpm install`. They are a temporary workaround — this is a known upstream issue
expected to be resolved in a future `expo-modules-jsi` release.

**Why not just force Swift 5?**

Setting `SWIFT_VERSION = '5'` in the Podfile's `post_install` hook was attempted
but did not resolve the errors. Xcode 26 backported several Swift 6 concurrency
rules into earlier language modes — the `weak let` restriction and `Sendable`
checks were introduced progressively from Swift 5.7 onwards and are enforced by
the Xcode 26 toolchain regardless of the `SWIFT_VERSION` setting.

**Why not downgrade Xcode?**

Using an older Xcode (e.g. the last pre-year-based-versioning release) would make
`expo-modules-jsi@57.0.4` compile without patches. However this is not a viable
solution because:

- Every developer would need to manage two Xcode installations and switch manually
- Apple's App Store submission pipeline and EAS Build use the latest Xcode, so CI/CD would still fail
- Pinning to an old Xcode means missing security fixes and Apple platform updates
- Other dependencies may already require Xcode 26 features

The patches are the least-friction workaround until Expo ships a compatible version.

#### `Host` must be placed at the app root

`@expo/ui`'s `Host` component acts as a portal root for the `BottomSheet` overlay.
Placing it inside a regular React Native component causes it to take over the
layout and break rendering on iOS. It must wrap the entire application in
`App.tsx`:

```tsx
// App.tsx
import { Host } from "@expo/ui";

export default function App() {
  return (
    <SafeAreaProvider>
      <Host style={{ flex: 1 }}>
        <SafeAreaView style={{ flex: 1 }}>
          {/* app content */}
        </SafeAreaView>
      </Host>
    </SafeAreaProvider>
  );
}
```

#### Platform-specific scroll inside the sheet

React Native's `ScrollView` crashes inside the Android `BottomSheet` with:

```
java.lang.AssertionError at RootViewUtil.getRootView
  at NativeGestureUtil.notifyNativeGestureStarted
  at ReactScrollView.handleInterceptedTouchEvent
```

The crash happens because `@expo/ui`'s Android `BottomSheet` renders its content
inside a Jetpack Compose `ModalBottomSheet` (a separate window), which breaks the
view hierarchy lookup that `ReactScrollView` performs on every scroll gesture.

The fix is to use `@expo/ui`'s own `ScrollView` and `Column` on Android, which are
Compose-native and do not have this issue:

```tsx
import { BottomSheet, Column, ScrollView as ExpoScrollView } from "@expo/ui";
import { Platform, ScrollView } from "react-native";

// Inside BottomSheet:
{Platform.OS === "android" ? (
  <ExpoScrollView>
    <Column spacing={0}>{/* items */}</Column>
  </ExpoScrollView>
) : (
  <ScrollView>{/* items */}</ScrollView>
)}
```

---

## Part 3 — What Is Required to Support `@expo/ui` in `tbd-components`

Bumping `@expo/ui` into `tbd-components` is not a simple package addition — it
requires a full **Expo SDK 54 → 57 migration**. Below is an assessment based on
the current state of `tbd-components`.

### Current versions (tbd-components)

| Package | Current |
|---|---|
| `expo` | `~54.0.33` |
| `react` | `19.1.4` |
| `react-native` | `0.81.6` |
| `react-native-reanimated` | `4.1.7` |
| `react-native-gesture-handler` | `2.28.0` |
| `react-native-worklets` | `0.6.1` |

### Required versions (Expo SDK 57)

| Package | Required |
|---|---|
| `expo` | `~57.0.x` |
| `react` | `19.2.x` *(already on 19 — minor update only)* |
| `react-native` | `0.86.x` |
| All `expo-*` packages | SDK 57 compatible versions |

### Hard requirements

| Requirement | Current state | Impact |
|---|---|---|
| `newArchEnabled: true` | Not enabled | All native modules must be validated against New Architecture |
| iOS deployment target ≥ 16.4 | Currently 15.1 | Drops support for devices on iOS 15.x |
| `ExpoModulesWorklets` pod | Provided by `react-native-worklets@0.6.1` (incompatible) | Requires replacing or upgrading the worklets package |
| Swift 6 `expo-modules-jsi` patches | N/A | Same patches as above needed; lost on every install |
| Sandbox `.app` rebuild | Pre-built binaries from Artifactory target SDK 54 | All sandbox binaries need rebuilding and re-uploading |

### What is already in a good state

- **React 19** is already on `19.1.4` — the biggest cross-cutting upgrade concern
  is already done
- `react-native-reanimated` and `react-native-gesture-handler` are already at
  modern versions likely compatible with RN 0.86

### Assessment

The migration is feasible but should be treated as a **dedicated SDK upgrade
initiative**, not bundled with a BottomSheet ticket. The React Native jump from
0.81 to 0.86 (5 minor versions) and the New Architecture requirement carry
meaningful risk across all existing components in the library and their consumers
in `tbd`.
