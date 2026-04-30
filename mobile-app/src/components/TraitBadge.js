import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { COLORS, SIZES, FONTS, BORDER_RADIUS } from "@/constants/theme";

const TraitBadge = ({ trait = "", score = 0 }) => {
  let containerStyle = styles.containerStable;
  let textStyle = styles.textStable;
  let direction = "→";

  switch (true) {
    case score >= 10:
      containerStyle = styles.containerImproving;
      textStyle = styles.textWhite;
      direction = "↑";
      break;
    case score < 0:
      containerStyle = styles.containerRegressing;
      textStyle = styles.textWhite;
      direction = "↓";
      break;
    default:
      direction = "→";
      break;
  }

  return (
    <View style={containerStyle}>
      <Text style={[styles.traitText, textStyle]}>{trait}</Text>
      <Text style={[styles.scoreText, textStyle]}>
        {direction} {Math.abs(score)}
      </Text>
    </View>
  );
};

const baseContainer = {
  flexDirection: "row",
  alignItems: "center",
  paddingVertical: SIZES.sm,
  paddingHorizontal: SIZES.md,
  borderRadius: BORDER_RADIUS.round,
  marginRight: SIZES.sm,
  marginBottom: SIZES.sm,
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.1,
  shadowRadius: 2,
  elevation: 2,
};

const styles = StyleSheet.create({
  containerStable: {
    ...baseContainer,
    backgroundColor: "#eceff1",
    borderWidth: 1,
    borderColor: "#b0bec5",
  },
  containerImproving: {
    ...baseContainer,
    backgroundColor: COLORS.primaryLight,
  },
  containerRegressing: {
    ...baseContainer,
    backgroundColor: COLORS.regressing,
  },
  textStable: {
    color: COLORS.primaryDark,
  },
  textWhite: {
    color: "#fff",
  },
  traitText: {
    ...FONTS.small,
    fontWeight: "700",
    marginRight: SIZES.xs,
    textTransform: "capitalize",
    fontSize: 13,
  },
  scoreText: {
    ...FONTS.small,
    fontWeight: "700",
    fontSize: 12,
  },
});

export default TraitBadge;
