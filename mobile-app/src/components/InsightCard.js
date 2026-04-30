import React from "react";
import { View, Text, StyleSheet } from "react-native";
import {
  COLORS,
  SIZES,
  FONTS,
  BORDER_RADIUS,
  BORDER_WIDTH,
  SHADOW,
} from "@/constants/theme";
import { INSIGHT_TYPES } from "@/constants/enums";

const InsightCard = ({ insight = {} }) => {
  const {
    type = INSIGHT_TYPES.STABLE,
    message = "",
    trait = "",
    observationCount = 0,
  } = insight;

  let cardStyle = styles.cardStable;
  let typeStyle = styles.typeStable;

  switch (type) {
    case INSIGHT_TYPES.IMPROVING:
      cardStyle = styles.cardImproving;
      typeStyle = styles.typeImproving;
      break;
    case INSIGHT_TYPES.REGRESSING:
      cardStyle = styles.cardRegressing;
      typeStyle = styles.typeRegressing;
      break;
    case INSIGHT_TYPES.STABLE:
    default:
      cardStyle = styles.cardStable;
      typeStyle = styles.typeStable;
      break;
  }

  return (
    <View style={cardStyle}>
      <View style={styles.header}>
        <Text style={styles.trait}>{trait}</Text>
        <Text style={[styles.type, typeStyle]}>{type}</Text>
      </View>
      <Text style={styles.message}>{message}</Text>
      {observationCount > 0 && (
        <Text style={styles.obsCount}>
          📊 Based on {observationCount} observation
          {observationCount !== 1 ? "s" : ""}
        </Text>
      )}
    </View>
  );
};

const baseCard = {
  padding: SIZES.md,
  borderLeftWidth: BORDER_WIDTH.thick,
  borderRadius: BORDER_RADIUS.lg,
  marginBottom: SIZES.md,
  shadowColor: SHADOW.color,
  shadowOffset: SHADOW.offset,
  shadowOpacity: 0.12,
  shadowRadius: 4,
  elevation: 3,
};

const styles = StyleSheet.create({
  cardStable: {
    ...baseCard,
    borderLeftColor: COLORS.stable,
    backgroundColor: "#fafafa",
    borderTopRightRadius: BORDER_RADIUS.lg,
    borderBottomRightRadius: BORDER_RADIUS.lg,
  },
  cardImproving: {
    ...baseCard,
    borderLeftColor: COLORS.improving,
    backgroundColor: "#f1f8e9",
    borderTopRightRadius: BORDER_RADIUS.lg,
    borderBottomRightRadius: BORDER_RADIUS.lg,
  },
  cardRegressing: {
    ...baseCard,
    borderLeftColor: COLORS.regressing,
    backgroundColor: "#ffebee",
    borderTopRightRadius: BORDER_RADIUS.lg,
    borderBottomRightRadius: BORDER_RADIUS.lg,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SIZES.sm,
  },
  trait: {
    ...FONTS.h3,
    textTransform: "capitalize",
    color: COLORS.text,
    fontWeight: "700",
    fontSize: 16,
  },
  type: {
    ...FONTS.caption,
    fontWeight: "700",
    paddingHorizontal: SIZES.sm,
    paddingVertical: SIZES.xs,
    borderRadius: BORDER_RADIUS.sm,
    overflow: "hidden",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  typeStable: {
    color: COLORS.stable,
    backgroundColor: "#f5f5f5",
  },
  typeImproving: {
    color: COLORS.improving,
    backgroundColor: "#e8f5e9",
  },
  typeRegressing: {
    color: COLORS.regressing,
    backgroundColor: "#ffebee",
  },
  message: {
    ...FONTS.body,
    color: COLORS.text,
    fontSize: 14,
    lineHeight: 21,
    fontWeight: "500",
  },
  obsCount: {
    ...FONTS.caption,
    color: COLORS.textLight,
    marginTop: SIZES.sm,
    fontStyle: "italic",
  },
});

export default InsightCard;
