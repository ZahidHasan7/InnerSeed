import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS, SIZES, FONTS, BORDER_RADIUS } from "@/constants/theme";
import ActionCard from "@/components/ActionCard";

const ActionsSection = ({ actions = [] }) => {
  const hasActions = actions && actions.length > 0;

  const actionsContent = hasActions ? (
    actions.map((item, index) => (
      <ActionCard key={item.id || `action-${index}`} action={item} />
    ))
  ) : (
    <Text style={styles.emptyText}>
      No specific actions recommended at this time.
    </Text>
  );

  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>Recommended Actions</Text>
      {actionsContent}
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
  emptyText: {
    ...FONTS.body,
    color: COLORS.textLight,
    fontStyle: "italic",
    textAlign: "center",
    paddingVertical: SIZES.base,
  },
});

export default ActionsSection;
