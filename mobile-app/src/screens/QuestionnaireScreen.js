import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useQuestionnaire } from "@/hooks/useQuestionnaire";
import { COLORS, SIZES, FONTS, BORDER_RADIUS } from "@/constants/theme";
import QuestionItem from "@/components/questionnaire/QuestionItem";
import ObservationResult from "@/components/log_observation/ObservationResult";

const HARDCODED_CHILD_ID = "TEST_CHILD_123";

const QuestionnaireScreen = () => {
  const {
    questions,
    ratings,
    isLoadingQuestions,
    isSubmitting,
    result,
    error,
    setRating,
    handleSubmit,
    handleReset,
  } = useQuestionnaire();

  const isButtonDisabled = isSubmitting || isLoadingQuestions;
  const buttonStyle = [
    styles.button,
    isButtonDisabled && styles.buttonDisabled,
  ];

  const answeredCount = Object.keys(ratings).filter(
    (id) => ratings[id] !== null && ratings[id] !== undefined,
  ).length;
  const totalQuestions = questions.length;
  const progressPercent =
    totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  const renderBody = () => {
    if (isLoadingQuestions) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading questions...</Text>
        </View>
      );
    }

    if (result) {
      return (
        <ObservationResult
          result={result}
          onReset={handleReset}
          childId={HARDCODED_CHILD_ID}
        />
      );
    }

    return (
      <>
        {!isLoadingQuestions && totalQuestions > 0 && (
          <View style={styles.progressContainer}>
            <View style={styles.progressInfo}>
              <Text style={styles.progressText}>
                Question {answeredCount + 1} of {totalQuestions}
              </Text>
              <Text style={styles.progressPercent}>
                {progressPercent}% Complete
              </Text>
            </View>
            <View style={styles.progressBar}>
              <View
                style={[styles.progressFill, { width: `${progressPercent}%` }]}
              />
            </View>
          </View>
        )}
        {questions.map((question) => (
          <QuestionItem
            key={question.id}
            question={question}
            selectedRating={ratings[question.id]}
            onSelect={setRating}
          />
        ))}

        {error && <Text style={styles.errorText}>{error}</Text>}

        <TouchableOpacity
          style={buttonStyle}
          onPress={handleSubmit}
          disabled={isButtonDisabled}
        >
          {isSubmitting ? (
            <ActivityIndicator color={COLORS.surface} />
          ) : (
            <Text style={styles.buttonText}>Submit Check-In</Text>
          )}
        </TouchableOpacity>
      </>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Daily Check-In</Text>
        <Text style={styles.headerSubtitle}>
          Rate your child's behaviour today.
        </Text>
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {renderBody()}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    padding: SIZES.base,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    ...FONTS.h1,
    color: COLORS.primaryDark,
  },
  headerSubtitle: {
    ...FONTS.body,
    color: COLORS.textLight,
  },
  scrollContent: {
    padding: SIZES.base,
    paddingBottom: SIZES.xl,
  },
  centerContainer: {
    alignItems: "center",
    paddingTop: SIZES.xl,
  },
  loadingText: {
    ...FONTS.body,
    color: COLORS.textLight,
    marginTop: SIZES.sm,
  },
  errorText: {
    color: COLORS.regressing,
    ...FONTS.small,
    marginBottom: SIZES.base,
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: SIZES.base,
    borderRadius: BORDER_RADIUS.md,
    alignItems: "center",
    marginTop: SIZES.base,
  },
  buttonDisabled: {
    backgroundColor: COLORS.secondaryLight,
  },
  buttonText: {
    ...FONTS.h3,
    color: COLORS.surface,
  },
  progressContainer: {
    marginBottom: SIZES.lg,
    backgroundColor: COLORS.surface,
    padding: SIZES.base,
    borderRadius: BORDER_RADIUS.md,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
  },
  progressInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: SIZES.sm,
  },
  progressText: {
    ...FONTS.small,
    color: COLORS.primaryDark,
    fontWeight: "600",
  },
  progressPercent: {
    ...FONTS.small,
    color: COLORS.primary,
    fontWeight: "700",
  },
  progressBar: {
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: BORDER_RADIUS.sm,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: COLORS.primary,
  },
});

export default QuestionnaireScreen;
