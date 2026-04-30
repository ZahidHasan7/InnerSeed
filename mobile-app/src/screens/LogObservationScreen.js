import React, { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, Platform, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COLORS, SIZES } from '@/constants/theme';
import ObservationForm from '@/components/log_observation/ObservationForm';
import ObservationResult from '@/components/log_observation/ObservationResult';
import { useLogObservation } from '@/hooks/useLogObservation';

const HARDCODED_CHILD_ID = 'TEST_CHILD_123';

const LogObservationScreen = () => {
  const [text, setText] = useState('');
  const { isLoading, result, error, handleLogObservation, setResult, setError } = useLogObservation();

  const onSubmit = () => {
    if (!text.trim()) return;
    handleLogObservation(HARDCODED_CHILD_ID, text);
  };

  const onReset = () => {
    setText('');
    setResult(null);
    setError(null);
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        style={styles.keyboardContainer} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={100}
      >
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <ObservationForm 
            text={text}
            setText={setText}
            onSubmit={onSubmit}
            isLoading={isLoading}
            error={error}
          />
          
          <ObservationResult 
            result={result}
            onReset={onReset}
            childId={HARDCODED_CHILD_ID}
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );

};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  keyboardContainer: {
    flex: 1,
  },

  scrollContent: {
    flexGrow: 1,
    padding: SIZES.base,
    justifyContent: 'center',
  },
});

export default LogObservationScreen;
