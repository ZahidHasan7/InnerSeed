import React, { useState } from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  View,
  ScrollView,
} from "react-native";
import {
  COLORS,
  SIZES,
  FONTS,
  BORDER_RADIUS,
  BORDER_WIDTH,
  LAYOUT,
} from "@/constants/theme";

const TEMPLATES = {
  social: {
    emoji: "👥",
    label: "Social",
    hints: ["Shared with...", "Helped...", "Cooperated with..."],
  },
  emotional: {
    emoji: "💭",
    label: "Emotional",
    hints: [
      "Stayed calm when...",
      "Showed courage by...",
      "Felt excited about...",
    ],
  },
  moral: {
    emoji: "⭐",
    label: "Moral",
    hints: ["Was honest about...", "Stood up for...", "Showed kindness by..."],
  },
};

const ObservationForm = ({
  text = "",
  setText = () => {},
  onSubmit = () => {},
  isLoading = false,
  error = null,
}) => {
  const [selectedCategory, setSelectedCategory] = useState(null);
  const isTextEmpty = !text.trim();
  const isButtonDisabled = isTextEmpty || isLoading;
  const buttonStyles = [
    styles.button,
    isButtonDisabled && styles.buttonDisabled,
  ];

  const handleHintPress = (hint) => {
    const newText = text ? `${text} ${hint}` : hint;
    setText(newText);
  };

  return (
    <>
      <Text style={styles.title}>Log Observation</Text>
      <Text style={styles.subtitle}>
        Describe your child's recent behavior below.
      </Text>

      <Text style={styles.templatesLabel}>📋 Quick Templates:</Text>
      <View style={styles.templatesContainer}>
        {Object.entries(TEMPLATES).map(([key, template]) => (
          <TouchableOpacity
            key={key}
            style={[
              styles.templateButton,
              selectedCategory === key && styles.templateButtonActive,
            ]}
            onPress={() =>
              setSelectedCategory(selectedCategory === key ? null : key)
            }
          >
            <Text style={styles.templateEmoji}>{template.emoji}</Text>
            <Text
              style={[
                styles.templateLabel,
                selectedCategory === key && styles.templateLabelActive,
              ]}
            >
              {template.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {selectedCategory && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.hintsScroll}
        >
          <View style={styles.hintsContainer}>
            {TEMPLATES[selectedCategory].hints.map((hint, idx) => (
              <TouchableOpacity
                key={idx}
                style={styles.hintChip}
                onPress={() => handleHintPress(hint)}
              >
                <Text style={styles.hintText}>{hint}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      )}

      <TextInput
        style={styles.input}
        placeholder="e.g. He shared his toys with his friends at the park today."
        placeholderTextColor={COLORS.textLight}
        multiline
        numberOfLines={4}
        value={text}
        onChangeText={setText}
      />

      {error && <Text style={styles.errorText}>{error}</Text>}

      <TouchableOpacity
        style={buttonStyles}
        onPress={onSubmit}
        disabled={isButtonDisabled}
      >
        {isLoading ? (
          <ActivityIndicator color={COLORS.surface} />
        ) : (
          <Text style={styles.buttonText}>Analyze Behavior</Text>
        )}
      </TouchableOpacity>
    </>
  );
};

const styles = StyleSheet.create({
  title: {
    ...FONTS.h1,
    color: COLORS.primaryDark,
    marginBottom: SIZES.xs,
  },
  subtitle: {
    ...FONTS.body,
    color: COLORS.textLight,
    marginBottom: SIZES.lg,
  },
  templatesLabel: {
    ...FONTS.small,
    color: COLORS.primaryDark,
    fontWeight: "600",
    marginBottom: SIZES.sm,
  },
  templatesContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: SIZES.md,
    gap: SIZES.xs,
  },
  templateButton: {
    flex: 1,
    alignItems: "center",
    paddingVertical: SIZES.sm,
    paddingHorizontal: SIZES.xs,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surface,
    borderWidth: BORDER_WIDTH.thin,
    borderColor: COLORS.border,
  },
  templateButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  templateEmoji: {
    fontSize: 20,
    marginBottom: SIZES.xs,
  },
  templateLabel: {
    ...FONTS.caption,
    color: COLORS.primaryDark,
    fontWeight: "600",
  },
  templateLabelActive: {
    color: "#fff",
  },
  hintsScroll: {
    marginBottom: SIZES.md,
  },
  hintsContainer: {
    flexDirection: "row",
    gap: SIZES.sm,
    paddingRight: SIZES.base,
  },
  hintChip: {
    backgroundColor: COLORS.primaryLight,
    paddingVertical: SIZES.xs,
    paddingHorizontal: SIZES.sm,
    borderRadius: BORDER_RADIUS.round,
  },
  hintText: {
    ...FONTS.small,
    color: "#fff",
    fontWeight: "500",
  },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: BORDER_WIDTH.thin,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    padding: SIZES.base,
    ...FONTS.body,
    color: COLORS.text,
    minHeight: LAYOUT.inputMinHeight,
    textAlignVertical: "top",
    marginBottom: SIZES.base,
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: SIZES.base,
    borderRadius: BORDER_RADIUS.md,
    alignItems: "center",
    marginBottom: SIZES.base,
  },
  buttonDisabled: {
    backgroundColor: COLORS.secondaryLight,
  },
  buttonText: {
    ...FONTS.h3,
    color: COLORS.surface,
  },
  errorText: {
    color: COLORS.regressing,
    marginBottom: SIZES.base,
    ...FONTS.small,
  },
});

export default ObservationForm;
