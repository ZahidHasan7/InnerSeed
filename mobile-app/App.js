import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import LogObservationScreen from "@/screens/LogObservationScreen";
import DashboardScreen from "@/screens/DashboardScreen";
import QuestionnaireScreen from "@/screens/QuestionnaireScreen";
import { COLORS } from "@/constants/theme";

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="dark" />
        <Tab.Navigator
          screenOptions={{
            tabBarActiveTintColor: COLORS.primary,
            tabBarInactiveTintColor: COLORS.textLight,
            tabBarStyle: {
              backgroundColor: COLORS.surface,
              borderTopColor: COLORS.border,
            },
            headerShown: true, // Only show for LogObservation, Dashboard has custom header
            headerStyle: {
              backgroundColor: COLORS.surface,
            },
            headerTintColor: COLORS.primaryDark,
          }}
        >
          <Tab.Screen
            name="Dashboard"
            component={DashboardScreen}
            options={{
              headerShown: false,
              tabBarLabel: "Dashboard",
              tabBarIcon: ({ color, size }) => (
                <MaterialCommunityIcons
                  name="view-dashboard"
                  color={color}
                  size={size}
                />
              ),
            }}
          />
          <Tab.Screen
            name="Log"
            component={LogObservationScreen}
            options={{
              title: "Log Behavior",
              tabBarLabel: "Add Log",
              tabBarIcon: ({ color, size }) => (
                <MaterialCommunityIcons
                  name="plus-circle"
                  color={color}
                  size={size}
                />
              ),
            }}
          />
          <Tab.Screen
            name="CheckIn"
            component={QuestionnaireScreen}
            options={{
              headerShown: false,
              tabBarLabel: "Check-In",
              tabBarIcon: ({ color, size }) => (
                <MaterialCommunityIcons
                  name="clipboard-check"
                  color={color}
                  size={size}
                />
              ),
            }}
          />
        </Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
