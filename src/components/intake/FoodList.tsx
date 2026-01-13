import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FoodItem } from '../../types/food';
import { Picker } from '@react-native-picker/picker';
import { Platform } from 'react-native';

interface FoodListProps {
  foods: FoodItem[];
  onUpdate: (index: number, food: FoodItem) => void;
  onDelete: (index: number) => void;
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

const FoodList: React.FC<FoodListProps> = ({ foods, onUpdate, onDelete, onAdd }) => {
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editQuantity, setEditQuantity] = useState('');
  const [editUnit, setEditUnit] = useState('Grm');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newQuantity, setNewQuantity] = useState('');
  const [newUnit, setNewUnit] = useState('Grm');

  const handleEdit = (index: number, food: FoodItem) => {
    setEditingIndex(index);
    setEditName(food.name);
    setEditQuantity(food.quantity.toString());
    setEditUnit(food.unit);
  };

  const handleSaveEdit = (index: number) => {
    if (!editName.trim() || !editQuantity.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const quantity = parseFloat(editQuantity);
    if (isNaN(quantity) || quantity <= 0) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return;
    }

    const updatedFood: FoodItem = {
      ...foods[index],
      name: editName.trim(),
      quantity,
      unit: editUnit,
      // Reset nutrition values - will be recalculated on Calculate
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
    };

    onUpdate(index, updatedFood);
    setEditingIndex(null);
  };

  const handleCancelEdit = () => {
    setEditingIndex(null);
  };

  const handleDelete = (index: number) => {
    Alert.alert(
      'Delete Item',
      `Are you sure you want to delete "${foods[index].name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => onDelete(index),
        },
      ]
    );
  };

  const handleAddNew = () => {
    if (!newName.trim() || !newQuantity.trim()) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    const quantity = parseFloat(newQuantity);
    if (isNaN(quantity) || quantity <= 0) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return;
    }

    onAdd({
      name: newName.trim(),
      quantity,
      unit: newUnit,
    });

    setNewName('');
    setNewQuantity('');
    setNewUnit('Grm');
    setShowAddForm(false);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Detected Items</Text>
        {!showAddForm && (
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddForm(true)}
          >
            <Ionicons name="add-circle" size={24} color="#007AFF" />
            <Text style={styles.addButtonText}>Add Item</Text>
          </TouchableOpacity>
        )}
      </View>

      {showAddForm && (
        <View style={styles.addForm}>
          <Text style={styles.addFormTitle}>Add New Item</Text>
          <TextInput
            style={styles.input}
            placeholder="Food name"
            value={newName}
            onChangeText={setNewName}
          />
          <View style={styles.quantityRow}>
            <TextInput
              style={[styles.input, styles.quantityInput]}
              placeholder="Quantity"
              value={newQuantity}
              onChangeText={setNewQuantity}
              keyboardType="numeric"
            />
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={newUnit}
                onValueChange={setNewUnit}
                style={styles.picker}
              >
                {UNIT_OPTIONS.map((option) => (
                  <Picker.Item
                    key={option.value}
                    label={option.label}
                    value={option.value}
                  />
                ))}
              </Picker>
            </View>
          </View>
          <View style={styles.addFormButtons}>
            <TouchableOpacity
              style={[styles.button, styles.cancelButton]}
              onPress={() => {
                setShowAddForm(false);
                setNewName('');
                setNewQuantity('');
                setNewUnit('Grm');
              }}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.button, styles.saveButton]}
              onPress={handleAddNew}
            >
              <Text style={styles.saveButtonText}>Add</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <ScrollView style={styles.listContainer}>
        {foods.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="restaurant-outline" size={48} color="#ccc" />
            <Text style={styles.emptyText}>No items detected</Text>
            <Text style={styles.emptySubtext}>
              Upload an image or add items manually
            </Text>
          </View>
        ) : (
          foods.map((food, index) => (
            <View key={index} style={styles.foodItem}>
              {editingIndex === index ? (
                <View style={styles.editForm}>
                  <TextInput
                    style={styles.input}
                    value={editName}
                    onChangeText={setEditName}
                    placeholder="Food name"
                  />
                  <View style={styles.quantityRow}>
                    <TextInput
                      style={[styles.input, styles.quantityInput]}
                      value={editQuantity}
                      onChangeText={setEditQuantity}
                      placeholder="Quantity"
                      keyboardType="numeric"
                    />
                    <View style={styles.pickerContainer}>
                      <Picker
                        selectedValue={editUnit}
                        onValueChange={setEditUnit}
                        style={styles.picker}
                      >
                        {UNIT_OPTIONS.map((option) => (
                          <Picker.Item
                            key={option.value}
                            label={option.label}
                            value={option.value}
                          />
                        ))}
                      </Picker>
                    </View>
                  </View>
                  {food.detected && (
                    <View style={styles.detectedBadge}>
                      <Ionicons name="camera" size={12} color="#007AFF" />
                      <Text style={styles.detectedText}>
                        Detected {food.confidence ? `(${Math.round(food.confidence * 100)}%)` : ''}
                      </Text>
                    </View>
                  )}
                  <View style={styles.editButtons}>
                    <TouchableOpacity
                      style={[styles.button, styles.cancelButton]}
                      onPress={handleCancelEdit}
                    >
                      <Text style={styles.cancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.button, styles.saveButton]}
                      onPress={() => handleSaveEdit(index)}
                    >
                      <Text style={styles.saveButtonText}>Save</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <>
                  <View style={styles.foodInfo}>
                    <Text style={styles.foodName}>{food.name}</Text>
                    <Text style={styles.foodQuantity}>
                      {food.quantity} {food.unit}
                    </Text>
                    {food.detected && (
                      <View style={styles.detectedBadge}>
                        <Ionicons name="camera" size={12} color="#007AFF" />
                        <Text style={styles.detectedText}>
                          Auto-detected
                          {food.confidence
                            ? ` (${Math.round(food.confidence * 100)}%)`
                            : ''}
                        </Text>
                      </View>
                    )}
                    {food.calories > 0 && (
                      <Text style={styles.foodCalories}>
                        {food.calories} cal • {food.protein}g protein •{' '}
                        {food.carbs}g carbs • {food.fat}g fat
                      </Text>
                    )}
                  </View>
                  <View style={styles.foodActions}>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleEdit(index, food)}
                    >
                      <Ionicons name="create-outline" size={20} color="#007AFF" />
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => handleDelete(index)}
                    >
                      <Ionicons name="trash-outline" size={20} color="#ff4444" />
                    </TouchableOpacity>
                  </View>
                </>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  addButtonText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
  addForm: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  addFormTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 10,
    color: '#333',
  },
  listContainer: {
    maxHeight: 300,
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyText: {
    marginTop: 10,
    fontSize: 16,
    color: '#999',
  },
  emptySubtext: {
    marginTop: 5,
    fontSize: 12,
    color: '#ccc',
  },
  foodItem: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  foodInfo: {
    flex: 1,
  },
  foodName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  foodQuantity: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  foodCalories: {
    fontSize: 12,
    color: '#999',
    marginTop: 5,
  },
  detectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 5,
    gap: 4,
  },
  detectedText: {
    fontSize: 11,
    color: '#007AFF',
    fontStyle: 'italic',
  },
  foodActions: {
    flexDirection: 'row',
    gap: 10,
  },
  actionButton: {
    padding: 5,
  },
  editForm: {
    flex: 1,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    padding: 10,
    marginBottom: 10,
    backgroundColor: '#fff',
    fontSize: 14,
  },
  quantityRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 10,
  },
  quantityInput: {
    flex: 1,
  },
  pickerContainer: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    backgroundColor: '#fff',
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
  editButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  addFormButtons: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  button: {
    flex: 1,
    padding: 12,
    borderRadius: 6,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f0f0f0',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '600',
  },
  saveButton: {
    backgroundColor: '#007AFF',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
});

export default FoodList;