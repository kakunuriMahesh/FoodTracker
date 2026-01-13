import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useNavigation } from '@react-navigation/native';
import { UserProfile } from '../../types/profile';
import { saveProfile, getProfile } from '../../services/profileService';

const ProfileScreen = () => {
  const navigation = useNavigation();
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    height: 0,
    weight: 0,
    dailyCalories: undefined,
    gender: 'male',
    age: 0,
  });

  useEffect(() => {
    const loadProfile = async () => {
      const savedProfile = await getProfile();
      if (savedProfile) {
        setProfile(savedProfile);
      }
    };
    loadProfile();
  }, []);

  const handleSave = async () => {
    if (!profile.name.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }
    if (profile.height <= 0) {
      Alert.alert('Error', 'Please enter a valid height');
      return;
    }
    if (profile.weight <= 0) {
      Alert.alert('Error', 'Please enter a valid weight');
      return;
    }
    if (profile.age <= 0 || profile.age > 150) {
      Alert.alert('Error', 'Please enter a valid age');
      return;
    }

    try {
      await saveProfile(profile);
      Alert.alert('Success', 'Profile saved successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to save profile');
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Profile</Text>
      </View>

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Name *</Text>
          <TextInput
            style={styles.input}
            value={profile.name}
            onChangeText={(text) => setProfile({ ...profile, name: text })}
            placeholder="Enter your name"
            placeholderTextColor="#999"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Age *</Text>
          <TextInput
            style={styles.input}
            value={profile.age > 0 ? profile.age.toString() : ''}
            onChangeText={(text) => {
              const age = parseInt(text, 10) || 0;
              setProfile({ ...profile, age });
            }}
            placeholder="Enter your age"
            placeholderTextColor="#999"
            keyboardType="numeric"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Gender *</Text>
          {Platform.OS === 'ios' ? (
            <Picker
              selectedValue={profile.gender}
              onValueChange={(value) => setProfile({ ...profile, gender: value })}
              style={styles.picker}
              itemStyle={styles.pickerItem}
            >
              <Picker.Item label="Male" value="male" />
              <Picker.Item label="Female" value="female" />
              <Picker.Item label="Other" value="other" />
            </Picker>
          ) : (
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={profile.gender}
                onValueChange={(value) => setProfile({ ...profile, gender: value })}
                style={styles.picker}
              >
                <Picker.Item label="Male" value="male" />
                <Picker.Item label="Female" value="female" />
                <Picker.Item label="Other" value="other" />
              </Picker>
            </View>
          )}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Height (cm) *</Text>
          <TextInput
            style={styles.input}
            value={profile.height > 0 ? profile.height.toString() : ''}
            onChangeText={(text) => {
              const height = parseFloat(text) || 0;
              setProfile({ ...profile, height });
            }}
            placeholder="Enter height in cm"
            placeholderTextColor="#999"
            keyboardType="numeric"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Weight (kg) *</Text>
          <TextInput
            style={styles.input}
            value={profile.weight > 0 ? profile.weight.toString() : ''}
            onChangeText={(text) => {
              const weight = parseFloat(text) || 0;
              setProfile({ ...profile, weight });
            }}
            placeholder="Enter weight in kg"
            placeholderTextColor="#999"
            keyboardType="numeric"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Daily Calories Target (optional)</Text>
          <TextInput
            style={styles.input}
            value={profile.dailyCalories ? profile.dailyCalories.toString() : ''}
            onChangeText={(text) => {
              const dailyCalories = text ? parseInt(text, 10) : undefined;
              setProfile({ ...profile, dailyCalories });
            }}
            placeholder="Enter daily calorie target"
            placeholderTextColor="#999"
            keyboardType="numeric"
          />
          <Text style={styles.hint}>
            Leave empty to calculate automatically based on your profile
          </Text>
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Save Profile</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#ffffff',
  },
  headerText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  form: {
    padding: 15,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#333',
  },
  pickerContainer: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 8,
    overflow: 'hidden',
  },
  picker: {
    height: Platform.OS === 'ios' ? 150 : 50,
  },
  pickerItem: {
    height: 150,
  },
  hint: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
    fontStyle: 'italic',
  },
  saveButton: {
    backgroundColor: '#0078ff',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    marginTop: 10,
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
});

export default ProfileScreen;

