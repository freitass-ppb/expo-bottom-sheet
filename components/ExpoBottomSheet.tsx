import { BottomSheet, Column, ScrollView as ExpoScrollView } from "@expo/ui";
import type { FunctionComponent } from "react";
import { useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

type Sport = { id: string; label: string };

const SPORTS: Sport[] = [
  { id: "1", label: "Football" },
  { id: "2", label: "Horse Racing" },
  { id: "3", label: "Tennis" },
  { id: "4", label: "Basketball" },
  { id: "5", label: "Golf" },
  { id: "6", label: "Cricket" },
  { id: "7", label: "Rugby Union" },
  { id: "8", label: "Boxing" },
  { id: "9", label: "Cycling" },
  { id: "10", label: "Darts" },
  { id: "11", label: "Snooker" },
  { id: "12", label: "Formula 1" },
  { id: "13", label: "Baseball" },
  { id: "14", label: "Ice Hockey" },
  { id: "15", label: "Volleyball" },
  { id: "16", label: "Table Tennis" },
  { id: "17", label: "Badminton" },
  { id: "18", label: "Swimming" },
  { id: "19", label: "Athletics" },
  { id: "20", label: "Handball" },
  { id: "21", label: "Football 2" },
  { id: "22", label: "Horse Racing 2" },
  { id: "23", label: "Tennis 2" },
  { id: "24", label: "Basketball 2" },
  { id: "25", label: "Golf 2" },
  { id: "26", label: "Cricket 2" },
  { id: "27", label: "Rugby Union 2" },
  { id: "28", label: "Boxing 2" },
  { id: "29", label: "Cycling 2" },
  { id: "30", label: "Darts 2" },
  { id: "31", label: "Snooker 2" },
  { id: "32", label: "Formula 1 2" },
  { id: "33", label: "Baseball 2" },
  { id: "34", label: "Ice Hockey 2" },
  { id: "35", label: "Volleyball 2" },
  { id: "36", label: "Table Tennis 2" },
  { id: "37", label: "Badminton 2" },
  { id: "38", label: "Swimming 2" },
  { id: "39", label: "Athletics 2" },
  { id: "40", label: "Handball 2" },
];

const ExpoBottomSheet: FunctionComponent = () => {
  const [isPresented, setIsPresented] = useState(false);
  const [selectedSport, setSelectedSport] = useState<Sport | null>(null);

  const handleSelect = (sport: Sport) => {
    setSelectedSport(sport);
    setIsPresented(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Expo BottomSheet PoC</Text>

      <View style={styles.selectionBox}>
        <Text style={styles.selectionLabel}>Selected sport</Text>
        <Text style={styles.selectionValue}>{selectedSport?.label ?? "—"}</Text>
      </View>

      <Pressable style={styles.button} onPress={() => setIsPresented(true)}>
        <Text style={styles.buttonText}>Select Sport</Text>
      </Pressable>

      <BottomSheet
        isPresented={isPresented}
        onDismiss={() => setIsPresented(false)}
        snapPoints={["half", "full"]}
        showDragIndicator
      >
        {Platform.OS === "android" ? (
          <ExpoScrollView>
            <Column spacing={0}>
              <Text style={styles.sheetTitle}>Select a Sport</Text>
              {SPORTS.map((sport) => (
                <Pressable
                  key={sport.id}
                  style={styles.sheetItem}
                  onPress={() => handleSelect(sport)}
                >
                  <Text style={styles.sheetItemLabel}>{sport.label}</Text>
                </Pressable>
              ))}
            </Column>
          </ExpoScrollView>
        ) : (
          <ScrollView contentContainerStyle={styles.sheetContentContainer}>
            <Text style={styles.sheetTitle}>Select a Sport</Text>
            {SPORTS.map((sport) => (
              <Pressable
                key={sport.id}
                style={styles.sheetItem}
                onPress={() => handleSelect(sport)}
              >
                <Text style={styles.sheetItemLabel}>{sport.label}</Text>
              </Pressable>
            ))}
          </ScrollView>
        )}
      </BottomSheet>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    gap: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
  },
  selectionBox: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    padding: 12,
  },
  selectionLabel: {
    fontSize: 12,
    color: "#888",
    marginBottom: 4,
  },
  selectionValue: {
    fontSize: 16,
    fontWeight: "500",
  },
  button: {
    backgroundColor: "#1a3d6e",
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  sheetContentContainer: {
    padding: 24,
    gap: 4,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
  },
  sheetItem: {
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "#eee",
  },
  sheetItemLabel: {
    fontSize: 16,
  },
});

export default ExpoBottomSheet;
