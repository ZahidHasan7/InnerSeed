import React from "react";
import { View, Text, StyleSheet } from "react-native";
import {
  COLORS,
  SIZES,
  FONTS,
  BORDER_RADIUS,
  BORDER_WIDTH,
} from "@/constants/theme";

const ActionCard = ({ action = {} }) => {
  const { title, description } = action;

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    padding: SIZES.md,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SIZES.md,
    borderWidth: 0,
    borderColor: "transparent",
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    ...FONTS.h3,
    color: COLORS.primaryDark,
    marginBottom: SIZES.sm,
    fontWeight: "700",
    fontSize: 15,
  },
  description: {
    ...FONTS.body,
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: "500",
  },
});

export default ActionCard;
