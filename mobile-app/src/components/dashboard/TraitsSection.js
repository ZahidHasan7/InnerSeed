import React from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { COLORS, SIZES, FONTS, LAYOUT, BORDER_RADIUS } from "@/constants/theme";
import TraitBadge from "@/components/TraitBadge";

const TraitsSection = ({ child = {} }) => {
  const hasTraits = Object.keys(child.traits || {}).length > 0;

  const traitsContent = hasTraits ? (
    Object.entries(child.traits).map(([trait, score]) => (
      <TraitBadge key={trait} trait={trait} score={score} />
    ))
  ) : (
    <Text style={styles.emptyText}>No traits logged yet.</Text>
  );

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{child.name}'s Trait Profile</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.traitsScrollView}
      >
        <View style={styles.traitsContainer}>{traitsContent}</View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginBottom: SIZES.lg,
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SIZES.md,
    paddingHorizontal: SIZES.base,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  sectionTitle: {
    ...FONTS.h2,
    color: COLORS.primaryDark,
    marginBottom: SIZES.md,
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  traitsScrollView: {
    flexGrow: 0,
  },
  traitsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    width: LAYOUT.maxTraitsWidth,
    gap: SIZES.xs,
  },
  emptyText: {
    ...FONTS.body,
    color: COLORS.textLight,
    fontStyle: "italic",
    textAlign: "center",
    paddingVertical: SIZES.base,
  },
});

export default TraitsSection;
