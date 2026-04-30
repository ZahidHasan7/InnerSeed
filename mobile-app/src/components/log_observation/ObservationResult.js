import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import axios from "axios";
import { API_BASE_URL } from "@/constants/api";
import {
  COLORS,
  SIZES,
  FONTS,
  BORDER_RADIUS,
  BORDER_WIDTH,
} from "@/constants/theme";

const ObservationResult = ({
  result = null,
  onReset = () => {},
  childId = "TEST_CHILD_123",
}) => {
  const [detailedSummary, setDetailedSummary] = useState(null);
  const [isFetchingDetailed, setIsFetchingDetailed] = useState(false);

  if (!result) return null;

  const handleGetDetailedInsight = async () => {
    setIsFetchingDetailed(true);
    try {
      const response = await axios.get(
        `${API_BASE_URL}/dashboard/${childId}/ai-insight`,
      );
      if (response.data.success) {
        setDetailedSummary(response.data.data.summary);
      }
    } catch (error) {
      console.error("Error fetching detailed insight:", error);
    } finally {
      setIsFetchingDetailed(false);
    }
  };

  const hasImpactfulDeltas =
    result?.impactfulDeltas && result.impactfulDeltas.length > 0;

  const impactContent = hasImpactfulDeltas ? (
    result.impactfulDeltas.map((item, index) => (
      <View key={index} style={styles.traitRow}>
        <Text style={styles.impactText}>
          • {item.trait}: {item.delta > 0 ? "+" : ""}
          {item.delta}
        </Text>
      </View>
    ))
  ) : (
    <Text style={styles.impactText}>
      No significant trait impacts detected.
    </Text>
  );

  const summaryContent = result?.summary ? (
    <View style={styles.summaryContainer}>
      <Text style={styles.summaryTitle}>Observation Summary:</Text>
      <Text style={styles.summaryText}>{result.summary}</Text>
    </View>
  ) : null;

  const detailedSummaryContent = detailedSummary ? (
    <View style={styles.detailedSummaryContainer}>
      <Text style={styles.detailedSummaryTitle}>Comprehensive AI Insight:</Text>
      <Text style={styles.detailedSummaryText}>{detailedSummary}</Text>
    </View>
  ) : null;

  return (
    <View style={styles.resultContainer}>
      <View style={styles.successHeader}>
        <Text style={styles.checkmark}>✅</Text>
        <Text style={styles.resultTitle}>Observation Logged!</Text>
      </View>

      <View style={styles.observationInput}>
        <Text style={styles.observationLabel}>What you logged:</Text>
        <Text style={styles.observationText}>
          &quot;{result?.observation || "N/A"}&quot;
        </Text>
      </View>

      <Text style={styles.resultSubtitle}>📊 Inferred Traits:</Text>

      {impactContent}

      {summaryContent}

      {detailedSummaryContent}

      {!detailedSummary && (
        <TouchableOpacity
          style={styles.insightButton}
          onPress={handleGetDetailedInsight}
          disabled={isFetchingDetailed}
        >
          {isFetchingDetailed ? (
            <ActivityIndicator color={COLORS.primary} />
          ) : (
            <Text style={styles.insightButtonText}>
              ✨ Get Comprehensive AI Insight
            </Text>
          )}
        </TouchableOpacity>
      )}

      <TouchableOpacity style={styles.resetButton} onPress={onReset}>
        <Text style={styles.resetButtonText}>Log Another</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  resultContainer: {
    backgroundColor: COLORS.surface,
    padding: SIZES.base,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: BORDER_WIDTH.thin,
    borderColor: COLORS.border,
    marginTop: SIZES.lg,
  },
  summaryContainer: {
    backgroundColor: "#f0f7f4",
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: "#2e7d32",
  },
  summaryTitle: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#2e7d32",
    marginBottom: 4,
  },
  summaryText: {
    fontSize: 14,
    color: "#333",
    lineHeight: 20,
    fontStyle: "italic",
  },
  detailedSummaryContainer: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#e8f5e9",
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  detailedSummaryTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1b5e20",
    marginBottom: 8,
  },
  detailedSummaryText: {
    fontSize: 14,
    color: "#222",
    lineHeight: 22,
  },
  insightButton: {
    backgroundColor: "#f1f8e9",
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.primary,
    borderStyle: "dashed",
  },
  insightButtonText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: "bold",
  },
  traitRow: {
    marginBottom: 4,
  },
  impactText: {
    ...FONTS.body,
    color: COLORS.textLight,
    marginLeft: SIZES.sm,
    marginBottom: SIZES.xs,
    textTransform: "capitalize",
  },
  resetButton: {
    marginTop: SIZES.base,
    padding: SIZES.sm,
    alignItems: "center",
    borderWidth: BORDER_WIDTH.thin,
    borderColor: COLORS.primary,
    borderRadius: BORDER_RADIUS.sm,
  },
  resetButtonText: {
    ...FONTS.body,
    color: COLORS.primary,
    fontWeight: "bold",
  },
  successHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: SIZES.md,
    paddingBottom: SIZES.md,
    borderBottomWidth: BORDER_WIDTH.thin,
    borderBottomColor: COLORS.improving,
  },
  checkmark: {
    fontSize: 24,
    marginRight: SIZES.sm,
  },
  resultTitle: {
    ...FONTS.h2,
    color: COLORS.improving,
    flex: 1,
  },
  observationInput: {
    backgroundColor: "#f1f8e9",
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
    padding: SIZES.base,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SIZES.md,
  },
  observationLabel: {
    ...FONTS.small,
    color: COLORS.textLight,
    marginBottom: SIZES.xs,
    fontWeight: "600",
  },
  observationText: {
    ...FONTS.body,
    color: COLORS.text,
    fontStyle: "italic",
    lineHeight: 22,
  },
  resultSubtitle: {
    ...FONTS.h3,
    color: COLORS.primaryDark,
    marginBottom: SIZES.base,
    fontWeight: "700",
  },
});

export default ObservationResult;
