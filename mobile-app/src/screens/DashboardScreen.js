import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import axios from "axios";
import { API_BASE_URL } from "@/constants/api";
import { useDashboard } from "@/hooks/useDashboard";
import {
  COLORS,
  SIZES,
  FONTS,
  BORDER_WIDTH,
  BORDER_RADIUS,
} from "@/constants/theme";
import TraitsSection from "@/components/dashboard/TraitsSection";
import InsightsSection from "@/components/dashboard/InsightsSection";
import ActionsSection from "@/components/dashboard/ActionsSection";

const HARDCODED_CHILD_ID = "TEST_CHILD_123";

const DashboardScreen = () => {
  const { dashboardData, isLoading, error, refresh } =
    useDashboard(HARDCODED_CHILD_ID);
  const [detailedSummary, setDetailedSummary] = useState(null);
  const [isFetchingDetailed, setIsFetchingDetailed] = useState(false);
  const [selectedTab, setSelectedTab] = useState("overview");

  const handleGetAIInsight = async () => {
    setIsFetchingDetailed(true);
    try {
      const response = await axios.get(
        `${API_BASE_URL}/dashboard/${HARDCODED_CHILD_ID}/ai-insight`,
      );
      if (response.data.success) {
        setDetailedSummary(response.data.data.summary);
      }
    } catch (err) {
      console.error("Failed to fetch dashboard AI insight:", err);
    } finally {
      setIsFetchingDetailed(false);
    }
  };

  const renderContent = () => {
    if (isLoading && !dashboardData) {
      return (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      );
    }

    if (error && !dashboardData) {
      return (
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      );
    }

    if (!dashboardData) return null;

    const { child, insights, actions } = dashboardData;

    switch (selectedTab) {
      case "overview":
        return (
          <>
            <TraitsSection child={child} />
            {insights && insights.length > 0 && (
              <View style={styles.quickPreview}>
                <Text style={styles.quickPreviewTitle}>Recent Trends</Text>
                {insights.slice(0, 1).map((item, index) => (
                  <View
                    key={item.id || `insight-${index}`}
                    style={styles.previewItem}
                  >
                    <Text style={styles.previewTrait}>{item.trait}</Text>
                    <Text style={styles.previewStatus}>{item.type}</Text>
                  </View>
                ))}
                {insights.length > 1 && (
                  <Text
                    style={styles.viewAll}
                    onPress={() => setSelectedTab("trends")}
                  >
                    View all {insights.length} trends →
                  </Text>
                )}
              </View>
            )}
          </>
        );
      case "trends":
        return (
          <>
            {detailedSummary ? (
              <View style={styles.detailedSummaryContainer}>
                <Text style={styles.detailedSummaryTitle}>
                  ✨ AI Developmental Report
                </Text>
                <Text style={styles.detailedSummaryText}>
                  {detailedSummary}
                </Text>
                <TouchableOpacity
                  onPress={() => setDetailedSummary(null)}
                  style={styles.closeSummaryButton}
                >
                  <Text style={styles.closeSummaryText}>Hide Report</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.insightButton}
                onPress={handleGetAIInsight}
                disabled={isFetchingDetailed}
              >
                {isFetchingDetailed ? (
                  <ActivityIndicator color={COLORS.primary} />
                ) : (
                  <Text style={styles.insightButtonText}>
                    ✨ Get Comprehensive AI Growth Report
                  </Text>
                )}
              </TouchableOpacity>
            )}
            <InsightsSection insights={insights} />
          </>
        );
      case "recommendations":
        return <ActionsSection actions={actions} />;
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>Dashboard</Text>
          <Text style={styles.childName}>
            👤 {dashboardData?.child?.name || "Child"}
          </Text>
        </View>
      </View>

      <View style={styles.tabsContainer}>
        {[
          { id: "overview", label: "📊 Overview" },
          { id: "trends", label: "📈 Trends" },
          { id: "recommendations", label: "💡 Actions" },
        ].map((tab) => (
          <TouchableOpacity
            key={tab.id}
            style={[styles.tab, selectedTab === tab.id && styles.tabActive]}
            onPress={() => setSelectedTab(tab.id)}
          >
            <Text
              style={[
                styles.tabText,
                selectedTab === tab.id && styles.tabTextActive,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refresh} />
        }
      >
        {renderContent()}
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
    paddingHorizontal: SIZES.base,
    paddingVertical: SIZES.md,
    backgroundColor: COLORS.primaryDark,
    borderBottomWidth: 0,
    borderBottomColor: COLORS.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 5,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    ...FONTS.h1,
    color: "#fff",
    fontSize: 28,
    fontWeight: "700",
  },
  childName: {
    ...FONTS.body,
    color: "#fff",
    fontSize: 16,
    fontWeight: "500",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: SIZES.xl,
  },
  scrollContent: {
    padding: SIZES.md,
    paddingBottom: SIZES.xl,
  },
  errorText: {
    color: COLORS.regressing,
    ...FONTS.body,
    textAlign: "center",
  },
  detailedSummaryContainer: {
    backgroundColor: "#fff",
    padding: SIZES.md,
    borderRadius: BORDER_RADIUS.lg,
    marginBottom: SIZES.md,
    borderWidth: 1,
    borderColor: "#c8e6c9",
    elevation: 6,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  detailedSummaryTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: COLORS.primaryDark,
    marginBottom: SIZES.sm,
    letterSpacing: 0.3,
  },
  detailedSummaryText: {
    fontSize: 15,
    color: COLORS.text,
    lineHeight: 24,
    marginBottom: SIZES.md,
    fontWeight: "500",
  },
  closeSummaryButton: {
    alignSelf: "flex-end",
    paddingVertical: SIZES.xs,
    paddingHorizontal: SIZES.sm,
    backgroundColor: "#f1f8e9",
    borderRadius: BORDER_RADIUS.sm,
    marginTop: SIZES.xs,
  },
  closeSummaryText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "600",
    textDecorationLine: "none",
  },
  insightButton: {
    backgroundColor: COLORS.primaryLight,
    paddingVertical: SIZES.md,
    paddingHorizontal: SIZES.base,
    borderRadius: BORDER_RADIUS.md,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: SIZES.md,
    borderWidth: 0,
    borderColor: "transparent",
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  insightButtonText: {
    fontSize: 15,
    color: "#fff",
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  tabsContainer: {
    flexDirection: "row",
    backgroundColor: COLORS.surface,
    borderBottomWidth: BORDER_WIDTH.thin,
    borderBottomColor: COLORS.border,
  },
  tab: {
    flex: 1,
    paddingVertical: SIZES.base,
    paddingHorizontal: SIZES.sm,
    alignItems: "center",
    borderBottomWidth: 3,
    borderBottomColor: "transparent",
  },
  tabActive: {
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    ...FONTS.body,
    color: COLORS.textLight,
    fontWeight: "500",
  },
  tabTextActive: {
    color: COLORS.primary,
    fontWeight: "700",
  },
  quickPreview: {
    backgroundColor: COLORS.surface,
    borderRadius: BORDER_RADIUS.lg,
    paddingVertical: SIZES.md,
    paddingHorizontal: SIZES.base,
    marginBottom: SIZES.lg,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  quickPreviewTitle: {
    ...FONTS.h3,
    color: COLORS.primaryDark,
    marginBottom: SIZES.sm,
    fontWeight: "700",
  },
  previewItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: SIZES.sm,
  },
  previewTrait: {
    ...FONTS.body,
    color: COLORS.text,
    fontWeight: "500",
  },
  previewStatus: {
    ...FONTS.caption,
    color: COLORS.primary,
    fontWeight: "600",
    paddingHorizontal: SIZES.sm,
    paddingVertical: SIZES.xs,
    backgroundColor: "#e8f5e9",
    borderRadius: BORDER_RADIUS.sm,
  },
  viewAll: {
    ...FONTS.small,
    color: COLORS.primary,
    fontWeight: "600",
    marginTop: SIZES.sm,
    textDecorationLine: "underline",
  },
});

export default DashboardScreen;
