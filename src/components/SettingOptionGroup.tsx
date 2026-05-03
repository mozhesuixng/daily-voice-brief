import { Pressable, StyleSheet, Text, View } from 'react-native';

type Option = {
  label: string;
  value: string;
};

type SettingOptionGroupProps = {
  title: string;
  options: Option[];
  selectedValue: string;
  onSelect: (value: string) => void;
};

export function SettingOptionGroup({
  title,
  options,
  selectedValue,
  onSelect,
}: SettingOptionGroupProps) {
  return (
    <View style={styles.group}>
      <Text style={styles.title}>{title}</Text>
      <View style={styles.options}>
        {options.map((opt) => {
          const isSelected = selectedValue === opt.value;
          return (
            <Pressable
              key={opt.value}
              onPress={() => onSelect(opt.value)}
              style={[styles.option, isSelected && styles.optionSelected]}
            >
              <View style={[styles.radio, isSelected && styles.radioSelected]}>
                {isSelected && <View style={styles.radioInner} />}
              </View>
              <Text style={[styles.optionLabel, isSelected && styles.optionLabelSelected]}>
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: 10,
  },
  title: {
    color: '#9a5317',
    fontSize: 15,
    fontWeight: '700',
  },
  options: {
    gap: 6,
  },
  option: {
    alignItems: 'center',
    backgroundColor: '#fffaf4',
    borderColor: '#eadcc8',
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  optionSelected: {
    backgroundColor: '#fdf3e4',
    borderColor: '#c4905a',
  },
  radio: {
    alignItems: 'center',
    borderColor: '#c8b898',
    borderRadius: 999,
    borderWidth: 2,
    height: 22,
    justifyContent: 'center',
    width: 22,
  },
  radioSelected: {
    borderColor: '#9a5317',
  },
  radioInner: {
    backgroundColor: '#9a5317',
    borderRadius: 999,
    height: 12,
    width: 12,
  },
  optionLabel: {
    color: '#40342a',
    fontSize: 15,
  },
  optionLabelSelected: {
    color: '#2f241b',
    fontWeight: '600',
  },
});
