import { Host } from "@expo/ui";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import ExpoBottomSheet from "./components/ExpoBottomSheet";

export default function App() {
  return (
    <SafeAreaProvider>
      <Host style={{ flex: 1 }}>
        <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
          <ExpoBottomSheet />
          <StatusBar style="auto" />
        </SafeAreaView>
      </Host>
    </SafeAreaProvider>
  );
}
