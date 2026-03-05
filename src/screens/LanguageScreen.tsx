import { useState } from 'react';
import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { AppLanguage } from '../shared/i18n';
import { colors } from '../shared/theme/colors';

interface LanguageScreenProps {
  onContinue: (language: AppLanguage) => void;
}

export function LanguageScreen({ onContinue }: LanguageScreenProps): React.JSX.Element {
  const [selectedLanguage, setSelectedLanguage] = useState<AppLanguage>('ar');

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>GUTECH Smart Parking</Text>
        <Text style={styles.subtitle}>اختر اللغة | Choose your language</Text>

        <Pressable
          style={[
            styles.languageButton,
            selectedLanguage === 'ar' ? styles.languageButtonSelected : undefined
          ]}
          onPress={() => setSelectedLanguage('ar')}
        >
          <Text style={styles.languageLabel}>العربية</Text>
        </Pressable>

        <Pressable
          style={[
            styles.languageButton,
            selectedLanguage === 'en' ? styles.languageButtonSelected : undefined
          ]}
          onPress={() => setSelectedLanguage('en')}
        >
          <Text style={styles.languageLabel}>English</Text>
        </Pressable>

        <Pressable style={styles.guestButton} onPress={() => onContinue(selectedLanguage)}>
          <Text style={styles.guestButtonText}>الدخول كضيف | Continue as guest</Text>
        </Pressable>

        <Text style={styles.hint}>Guest mode only for MVP</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    gap: 14
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    textAlign: 'center',
    color: colors.textPrimary,
    marginBottom: 4
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    color: colors.textSecondary,
    marginBottom: 18
  },
  languageButton: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center'
  },
  languageButtonSelected: {
    borderColor: colors.primary,
    borderWidth: 2
  },
  languageLabel: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary
  },
  guestButton: {
    marginTop: 8,
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center'
  },
  guestButtonText: {
    color: '#ffffff',
    fontWeight: '800'
  },
  hint: {
    marginTop: 10,
    textAlign: 'center',
    color: colors.textSecondary
  }
});
