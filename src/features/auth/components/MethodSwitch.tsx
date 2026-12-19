import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from './ui';

export type LoginMethod = 'email' | 'phone';

const OPTIONS: { value: LoginMethod; label: string; accessibleName: string }[] = [
  { value: 'email', label: 'Email', accessibleName: 'Sign in with email' },
  { value: 'phone', label: 'Phone number', accessibleName: 'Sign in with phone number' },
];

type Props = {
  value: LoginMethod;
  onChange: (value: LoginMethod) => void;
};

export function MethodSwitch({ value, onChange }: Props) {
  return (
    <View accessibilityRole="tablist" style={styles.container}>
      {OPTIONS.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityLabel={option.accessibleName}
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            style={[styles.tab, selected && styles.tabSelected]}
          >
            <Text style={[styles.label, selected && styles.labelSelected]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 10,
    backgroundColor: '#f0f0f0',
    padding: 4,
    marginBottom: 18,
  },
  tab: {
    flex: 1,
    minHeight: 40,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabSelected: {
    backgroundColor: colors.surface,
  },
  label: {
    color: colors.muted,
    fontSize: 15,
    fontWeight: '500',
  },
  labelSelected: {
    color: colors.text,
    fontWeight: '600',
  },
});
