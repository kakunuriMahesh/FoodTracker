import React, { useState } from 'react';
import { View, TextInput, StyleSheet, Platform } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import Button from '../common/Button';

interface FoodInputRowProps {
  onAdd: (food: { name: string; quantity: number; unit: string }) => void;
}

const UNIT_OPTIONS = [
  { label: 'Gram (Grm)', value: 'Grm' },
  { label: 'Kilogram (Kg)', value: 'Kg' },
  { label: 'Milliliter (Ml)', value: 'Ml' },
  { label: 'Liter (L)', value: 'L' },
  { label: 'Number (No.of)', value: 'No.of' },
  { label: 'Cup', value: 'Cup' },
  { label: 'Tablespoon (Tbsp)', value: 'Tbsp' },
  { label: 'Teaspoon (Tsp)', value: 'Tsp' },
  { label: 'Pound (Lb)', value: 'Lb' },
  { label: 'Ounce (Oz)', value: 'Oz' },
];

const FoodInputRow: React.FC<FoodInputRowProps> = ({ onAdd }) => {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('Grm');

  const handleAdd = () => {
    if (name && quantity) {
      onAdd({ name, quantity: parseFloat(quantity), unit });
      setName('');
      setQuantity('');
      setUnit('Grm'); // Reset to default
    }
  };

  return (
    <View style={styles.row}>
      <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Name" />
      <TextInput style={styles.input} value={quantity} onChangeText={setQuantity} placeholder="Quantity" keyboardType="numeric" />
      <View style={styles.pickerContainer}>
        {Platform.OS === 'ios' ? (
          <Picker
            selectedValue={unit}
            onValueChange={setUnit}
            style={styles.picker}
            itemStyle={styles.pickerItem}
          >
            {UNIT_OPTIONS.map((option) => (
              <Picker.Item key={option.value} label={option.label} value={option.value} />
            ))}
          </Picker>
        ) : (
          <Picker
            selectedValue={unit}
            onValueChange={setUnit}
            style={styles.picker}
          >
            {UNIT_OPTIONS.map((option) => (
              <Picker.Item key={option.value} label={option.label} value={option.value} />
            ))}
          </Picker>
        )}
      </View>
      <Button title="+" onPress={handleAdd} />
    </View>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', marginBottom: 10, alignItems: 'center' },
  input: { flex: 1, borderWidth: 1, borderColor: 'grey', padding: 5, marginRight: 5 },
  pickerContainer: { 
    flex: 1, 
    borderWidth: 1, 
    borderColor: 'grey', 
    marginRight: 5,
    backgroundColor: 'white',
    ...Platform.select({
      ios: {
        height: 40,
        justifyContent: 'center',
      },
      android: {
        height: 40,
      },
    }),
  },
  picker: {
    height: Platform.OS === 'ios' ? 40 : 40,
    width: '100%',
  },
  pickerItem: {
    height: 40,
  },
});

export default FoodInputRow;