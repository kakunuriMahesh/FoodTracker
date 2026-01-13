import React, { useState, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { View, Text, ActivityIndicator, StyleSheet, Alert } from 'react-native';
import AppModal from '../../components/common/AppModal';
import FoodInputRow from '../../components/intake/FoodInputRow';
import FoodList from '../../components/intake/FoodList';
import IntakeSummary from '../../components/intake/IntakeSummary';
import CalculateButton from '../../components/intake/CalculateButton';
import ImagePickerComponent from '../../components/common/ImagePicker';
import { getNutrition, getNutritionBatch } from '../../services/nutritionApi';
import { detectFoodItems } from '../../services/yoloService';
import { saveIntake } from '../../services/intakeService';
import { getIntakeForDate } from '../../services/intakeService';
import { setCurrentIntake } from '../../store/intakeSlice';
import { calculateTotals } from '../../utils/calculationUtils';
import { formatDateDisplay, getDayName, formatTime } from '../../utils/dateUtils';
import { FoodItem, DetectedFoodItem } from '../../types/food';
import { DailyIntake } from '../../types/intake';

interface DayIntakeModalProps {
  isVisible: boolean;
  onClose: () => void;
  selectedDate: string;
  onDataSaved?: () => void; // Callback to refresh parent components
}

const DayIntakeModal: React.FC<DayIntakeModalProps> = ({ isVisible, onClose, selectedDate, onDataSaved }) => {
  const dispatch = useDispatch();
  const [foods, setFoods] = useState<FoodItem[]>([]);
  const [totals, setTotals] = useState({ totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFat: 0 });
  const [imageUri, setImageUri] = useState<string | string[]>('');
  const [detecting, setDetecting] = useState(false);
  const [calculating, setCalculating] = useState(false);

  useEffect(() => {
    const loadIntake = async () => {
      const intake = await getIntakeForDate(selectedDate);
      if (intake) {
        setFoods(intake.foods);
        setTotals(calculateTotals(intake.foods));
        setImageUri(intake.imageUri || '');
        dispatch(setCurrentIntake(intake));
      } else {
        setFoods([]);
        setTotals({ totalCalories: 0, totalProtein: 0, totalCarbs: 0, totalFat: 0 });
        setImageUri([]);
      }
    };
    loadIntake();
  }, [selectedDate, dispatch]);

  const handleImageSelected = async (uri: string | string[]) => {
    setImageUri(uri);
    
    // If single image, run YOLO detection
    if (typeof uri === 'string' && uri) {
      await handleYOLODetection(uri);
    } else if (Array.isArray(uri) && uri.length > 0) {
      // For multiple images, detect from the first one
      await handleYOLODetection(uri[0]);
    }
  };

  const handleYOLODetection = async (imageUri: string) => {
    setDetecting(true);
    try {
      const detectedItems: DetectedFoodItem[] = await detectFoodItems(imageUri);
      
      if (detectedItems.length > 0) {
        // Convert detected items to FoodItem format (without nutrition yet)
        const newFoods: FoodItem[] = detectedItems.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          unit: item.unit,
          calories: 0, // Will be calculated on Calculate button
          protein: 0,
          carbs: 0,
          fat: 0,
          detected: true,
          confidence: item.confidence,
        }));

        // Add to existing foods (don't replace, allow user to review)
        setFoods((prevFoods) => {
          const combined = [...prevFoods, ...newFoods];
          return combined;
        });
      } else {
        Alert.alert('No Items Detected', 'Could not detect any food items in the image. Please add items manually.');
      }
    } catch (error) {
      console.error('YOLO Detection Error:', error);
      Alert.alert(
        'Detection Error',
        'Failed to detect food items. You can still add items manually.'
      );
    } finally {
      setDetecting(false);
    }
  };

  const handleAddFood = ({ name, quantity, unit }: { name: string; quantity: number; unit: string }) => {
    // Add food item without nutrition (will be calculated on Calculate)
    const now = new Date();
    const timeString = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    const newFood: FoodItem = {
      name,
      quantity,
      unit,
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      time: timeString,
      detected: false,
    };
    
    const newFoods = [...foods, newFood];
    setFoods(newFoods);
    // Don't update totals yet - wait for Calculate
  };

  const handleUpdateFood = (index: number, food: FoodItem) => {
    const newFoods = [...foods];
    newFoods[index] = food;
    setFoods(newFoods);
    // Recalculate totals if nutrition is already calculated
    if (food.calories > 0) {
      setTotals(calculateTotals(newFoods));
    }
  };

  const handleDeleteFood = (index: number) => {
    const newFoods = foods.filter((_, i) => i !== index);
    setFoods(newFoods);
    setTotals(calculateTotals(newFoods));
  };

  const handleCalculate = async () => {
    if (foods.length === 0) {
      Alert.alert('No Items', 'Please add at least one food item before calculating.');
      return;
    }

    setCalculating(true);
    try {
      // Fetch nutrition for all items that don't have nutrition yet
      const itemsToCalculate = foods.map((food) => ({
        name: food.name,
        quantity: food.quantity,
        unit: food.unit,
        detected: food.detected,
        confidence: food.confidence,
      }));

      const foodsWithNutrition = await getNutritionBatch(itemsToCalculate);
      
      // Add time to items that don't have it
      const now = new Date();
      const timeString = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      const finalFoods: FoodItem[] = foodsWithNutrition.map((food, index) => ({
        ...food,
        time: foods[index].time || timeString,
      }));

      setFoods(finalFoods);
      const newTotals = calculateTotals(finalFoods);
      setTotals(newTotals);

      // Save to storage
      const intake: DailyIntake = {
        date: selectedDate,
        foods: finalFoods,
        ...newTotals,
        imageUri: imageUri || undefined,
      };
      
      await saveIntake(intake);
      dispatch(setCurrentIntake(intake));
      
      // Call callback to refresh parent components
      if (onDataSaved) {
        onDataSaved();
      }
      
      Alert.alert('Success', 'Nutrition calculated and saved successfully!');
    } catch (error) {
      console.error('Calculate Error:', error);
      Alert.alert('Error', 'Failed to calculate nutrition. Please try again.');
    } finally {
      setCalculating(false);
    }
  };

  const formattedDate = formatDateDisplay(selectedDate);
  const dayName = getDayName(selectedDate);
  const currentTime = formatTime();

  return (
    <AppModal isVisible={isVisible} onClose={onClose} title={`${formattedDate} - ${dayName} - ${currentTime}`}>
      <ImagePickerComponent
        onImageSelected={handleImageSelected}
        currentImage={imageUri}
        multiple={false}
      />
      
      {detecting && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Detecting food items...</Text>
        </View>
      )}

      <FoodInputRow onAdd={handleAddFood} />
      
      <FoodList
        foods={foods}
        onUpdate={handleUpdateFood}
        onDelete={handleDeleteFood}
        onAdd={handleAddFood}
      />
      
      {totals.totalCalories > 0 && <IntakeSummary totals={totals} />}
      
      <CalculateButton
        onPress={handleCalculate}
        disabled={calculating || foods.length === 0}
        loading={calculating}
      />
    </AppModal>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    color: '#666',
    fontSize: 14,
  },
});

export default DayIntakeModal;