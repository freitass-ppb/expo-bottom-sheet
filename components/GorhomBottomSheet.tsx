import GorhomSheet, {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
  BottomSheetScrollView,
} from "@gorhom/bottom-sheet";
import type { FunctionComponent } from "react";
import { useCallback, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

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

const SNAP_POINTS = ["50%", "92%"];

const GorhomBottomSheet: FunctionComponent = () => {
  const insets = useSafeAreaInsets();
  const [isPresented, setIsPresented] = useState(false);
  const [selectedSport, setSelectedSport] = useState<Sport | null>(null);

  const handleSelect = (sport: Sport) => {
    setSelectedSport(sport);
    setIsPresented(false);
  };

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1}
        appearsOnIndex={1}
        onPress={() => setIsPresented(false)}
      />
    ),
    [],
  );

  return (
    // Transparent full-screen container — passes touches through to Expo content above
    <View style={styles.overlay} pointerEvents="box-none">

      {/* Trigger panel anchored to the bottom of the screen */}
      <View style={[styles.triggerPanel, { paddingBottom: insets.bottom + 16 }]}>
        <Text style={styles.title}>Gorhom BottomSheet PoC</Text>

        <View style={styles.selectionBox}>
          <Text style={styles.selectionLabel}>Selected sport</Text>
          <Text style={styles.selectionValue}>{selectedSport?.label ?? "—"}</Text>
        </View>

        <Pressable style={styles.button} onPress={() => setIsPresented(true)}>
          <Text style={styles.buttonText}>Select Sport</Text>
        </Pressable>
      </View>

      <GorhomSheet
        index={isPresented ? 1 : -1}
        snapPoints={SNAP_POINTS}
        enablePanDownToClose
        onClose={() => setIsPresented(false)}
        backdropComponent={renderBackdrop}
        backgroundStyle={styles.sheetBackground}
        handleIndicatorStyle={styles.handleIndicator}
      >
        <BottomSheetScrollView contentContainerStyle={styles.sheetContentContainer}>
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
        </BottomSheetScrollView>
      </GorhomSheet>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "flex-end",
  },
  triggerPanel: {
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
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
  sheetBackground: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  handleIndicator: {
    backgroundColor: "#ccc",
    width: 40,
    height: 4,
    borderRadius: 2,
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

export default GorhomBottomSheet;
