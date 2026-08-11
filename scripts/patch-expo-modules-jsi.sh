#!/bin/sh
# Patches expo-modules-jsi Swift sources for Xcode 26 / Swift 6 compatibility.
# Automatically run via the postinstall hook. Safe to run multiple times (idempotent).
set -eu

patch_sources() {
  SOURCES="$1"
  CONTEXTS="$SOURCES/ExpoModulesJSI/Contexts"
  RUNTIME="$SOURCES/ExpoModulesJSI/Runtime"
  CODING="$SOURCES/ExpoModulesJSI/Coding"

  # 1. weak let → weak var  (Swift 6: weak references must be var)
  grep -rl "weak let" "$SOURCES" 2>/dev/null | while IFS= read -r f; do
    sed -i '' 's/weak let /weak var /g' "$f"
  done

  # 2. Sendable → @unchecked Sendable on classes with mutable stored properties
  sed -i '' \
    's/class HostFunctionContext: Sendable/class HostFunctionContext: @unchecked Sendable/' \
    "$CONTEXTS/HostFunctionContext.swift"
  sed -i '' \
    's/class UnownedThisHostFunctionContext: Sendable/class UnownedThisHostFunctionContext: @unchecked Sendable/' \
    "$CONTEXTS/HostFunctionContext.swift"
  sed -i '' \
    's/class HostObjectContext: Sendable/class HostObjectContext: @unchecked Sendable/' \
    "$CONTEXTS/HostObjectContext.swift"
  sed -i '' \
    's/class CleanupContext: Sendable/class CleanupContext: @unchecked Sendable/' \
    "$CONTEXTS/CleanupContext.swift"
  sed -i '' \
    's/class JavaScriptValue: JavaScriptType, Equatable, Escapable/class JavaScriptValue: JavaScriptType, @unchecked Sendable, Equatable, Escapable/' \
    "$RUNTIME/Values/JavaScriptValue.swift"
  sed -i '' \
    's/class JavaScriptError: Error, Sendable/class JavaScriptError: Error, @unchecked Sendable/' \
    "$RUNTIME/Values/JavaScriptError.swift"
  sed -i '' \
    's/class JavaScriptPropNameID: JavaScriptType {/class JavaScriptPropNameID: JavaScriptType, @unchecked Sendable {/' \
    "$RUNTIME/JavaScriptPropNameID.swift"

  # 3. Ambiguous abs() overload → .magnitude  (Swift 6 type-inference fix)
  sed -i '' \
    's/abs(milliseconds)/milliseconds.magnitude/' \
    "$CODING/JavaScriptCodable+Date.swift"
}

LOCATIONS=$(
  find node_modules/.pnpm -maxdepth 8 \
    -name "HostFunctionContext.swift" \
    -path "*/expo-modules-jsi/apple/Sources/*" \
    2>/dev/null | sed 's|/ExpoModulesJSI/Contexts/HostFunctionContext.swift||'
)

if [ -z "$LOCATIONS" ]; then
  echo "patch-expo-modules-jsi: sources not found, skipping"
  exit 0
fi

echo "$LOCATIONS" | while IFS= read -r sources; do
  patch_sources "$sources"
  echo "patch-expo-modules-jsi: patched $sources"
done
