import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing } from '../theme/theme';

type Option = { label: string; value: string };

type SettingOptionGroupProps = {
  title: string;
  options: Option[];
  selectedValue: string;
  onSelect: (value: string) => void;
};

export function SettingOptionGroup({ title, options, selectedValue, onSelect }: SettingOptionGroupProps) {
  return (
    <View style={styles.group}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.options}>
        {options.map((opt) => {
          const isSelected = selectedValue === opt.value;
          return (
            <Pressable key={opt.value} onPress={() => onSelect(opt.value)} style={[styles.option, isSelected && styles.optionSelected]}>
              <View style={[styles.radio, isSelected && styles.radioSelected]}>
                {isSelected && <View style={styles.radioInner} />}
              </View>
              <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>{opt.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: spacing.sm },
  title: { fontSize: 14, fontWeight: '700', color: colors.accent },
  options: { gap: spacing.xs },
  option: {
    flexDirection: 'row', alignItems: 'center', gap: spacing.md,
    backgroundColor: colors.background, borderRadius: radius.sm,
    borderWidth: 1.5, borderColor: colors.background,
    paddingHorizontal: spacing.md, paddingVertical: 13,
  },
  optionSelected: { backgroundColor: colors.accentLight, borderColor: colors.accent },
  radio: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 2, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  radioSelected: { borderColor: colors.accent },
  radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.accent },
  optionLabel: { fontSize: 14, color: colors.text, flex: 1 },
  optionLabelSelected: { fontWeight: '600' },
});
