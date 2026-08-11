import { Host } from "@expo/ui";
import { StatusBar } from "expo-status-bar";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

import ExpoBottomSheet from "./components/ExpoBottomSheet";
import GorhomBottomSheet from "./components/GorhomBottomSheet";

export default function App() {
  return (
    <SafeAreaProvider>
      {/* Expo UI implementation — unchanged */}
      <Host style={{ flex: 1 }}>
        <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
          <ExpoBottomSheet />
          <StatusBar style="auto" />
        </SafeAreaView>
      </Host>

      {/* Gorhom implementation — isolated sibling with its own gesture root */}
      <GestureHandlerRootView style={StyleSheet.absoluteFillObject} pointerEvents="box-none">
        <GorhomBottomSheet />
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}
