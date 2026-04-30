import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import {
  COLORS,
  SIZES,
  FONTS,
  BORDER_RADIUS,
  BORDER_WIDTH,
} from "@/constants/theme";

const RATINGS = [1, 2, 3, 4, 5];
const RATING_LABELS = {
  1: "Never",
  2: "Rarely",
  3: "Sometimes",
  4: "Often",
  5: "Always",
};

const QuestionItem = ({
  question = {},
  selectedRating = 3,
  onSelect = () => {},
}) => {
  const { id = "", text = "" } = question;

  return (
    <View style={styles.container}>
      <Text style={styles.questionText}>{text}</Text>
      <View style={styles.ratingsRow}>
        {RATINGS.map((rating) => {
          const isSelected = selectedRating === rating;
          const buttonStyle = isSelected
            ? styles.ratingButtonSelected
            : styles.ratingButton;
          const labelStyle = isSelected
            ? styles.ratingLabelSelected
            : styles.ratingLabel;
          const valueStyle = isSelected
            ? styles.ratingValueSelected
            : styles.ratingValue;

          return (
            <TouchableOpacity
              key={`${id}-${rating}`}
              style={buttonStyle}
              onPress={() => onSelect(id, rating)}
            >
              <Text style={valueStyle}>{rating}</Text>
              <Text style={labelStyle}>{RATING_LABELS[rating]}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: BORDER_WIDTH.thin,
    borderColor: COLORS.border,
    padding: SIZES.base,
    marginBottom: SIZES.base,
  },
  questionText: {
    ...FONTS.body,
    color: COLORS.text,
    marginBottom: SIZES.sm,
    lineHeight: 22,
  },
  ratingsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: SIZES.xs,
  },
  ratingButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: SIZES.sm,
    paddingHorizontal: SIZES.xs,
    marginHorizontal: 0,
    minHeight: 56,
    justifyContent: "center",
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: BORDER_WIDTH.thin,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  ratingButtonSelected: {
    flex: 1,
    alignItems: "center",
    paddingVertical: SIZES.sm,
    paddingHorizontal: SIZES.xs,
    marginHorizontal: 0,
    minHeight: 56,
    justifyContent: "center",
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: BORDER_WIDTH.thin,
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary,
  },
  ratingValue: {
    ...FONTS.small,
    fontWeight: "bold",
    color: COLORS.text,
  },
  ratingValueSelected: {
    ...FONTS.small,
    fontWeight: "bold",
    color: COLORS.surface,
  },
  ratingLabel: {
    ...FONTS.caption,
    color: COLORS.textLight,
    textAlign: "center",
  },
  ratingLabelSelected: {
    ...FONTS.caption,
    color: COLORS.surface,
    textAlign: "center",
  },
});

export default QuestionItem;
