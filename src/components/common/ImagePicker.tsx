import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Modal,
  Dimensions,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { Ionicons } from '@expo/vector-icons';
import ImageEditScreen from './ImageEditScreen';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TARGET_SIZE = 1200;

interface ImagePickerProps {
  onImageSelected: (uri: string | string[]) => void;
  currentImage?: string | null | string[];
  multiple?: boolean;
}

const ImagePickerComponent: React.FC<ImagePickerProps> = ({
  onImageSelected,
  currentImage,
  multiple = false,
}) => {
  const [images, setImages] = useState<string[]>(
    Array.isArray(currentImage) ? currentImage : currentImage ? [currentImage] : []
  );
  const [loading, setLoading] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [showEditScreen, setShowEditScreen] = useState(false);
  const [pendingImages, setPendingImages] = useState<string[]>([]);

  // Sync with currentImage prop
  useEffect(() => {
    if (currentImage !== undefined) {
      if (Array.isArray(currentImage)) {
        setImages(currentImage);
      } else {
        setImages(currentImage ? [currentImage] : []);
      }
    }
  }, [currentImage]);

  const requestPermissions = async () => {
    const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
    const { status: mediaStatus } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (cameraStatus !== 'granted' || mediaStatus !== 'granted') {
      Alert.alert(
        'Permissions Required',
        'Camera and media library permissions are required to use this feature.',
        [{ text: 'OK' }]
      );
      return false;
    }
    return true;
  };


  const handleTakePicture = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    setShowOptions(false);

    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true, // Use native crop UI for 1:1 ratio
        aspect: [1, 1], // Force 1:1 aspect ratio
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        if (result.assets[0].uri) {
          // Resize to target size
          const resized = await ImageManipulator.manipulateAsync(
            result.assets[0].uri,
            [{ resize: { width: TARGET_SIZE, height: TARGET_SIZE } }],
            { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
          );
          
          if (multiple) {
            const updatedImages = [...images, resized.uri];
            setImages(updatedImages);
            onImageSelected(updatedImages);
          } else {
            setImages([resized.uri]);
            onImageSelected(resized.uri);
          }
        }
      }
    } catch (error) {
      console.error('Error taking picture:', error);
      Alert.alert('Error', 'Failed to take picture. Please try again.');
    }
  };

  const handlePickImage = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    setShowOptions(false);

    try {
      if (multiple) {
        // For multiple images, use native picker without editing
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: false,
          quality: 0.8,
          allowsMultipleSelection: true,
        });

        if (!result.canceled && result.assets.length > 0) {
          // For multiple images, show edit screen (WhatsApp-like flow)
          const newImages = result.assets.map(asset => asset.uri);
          setPendingImages(newImages);
          // Small delay to ensure state is set before showing modal
          setTimeout(() => {
            setShowEditScreen(true);
          }, 100);
        }
      } else {
        // Single image - use native crop UI (same as camera)
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true, // Use native crop UI for 1:1 ratio
          aspect: [1, 1], // Force 1:1 aspect ratio
          quality: 0.8,
        });

        if (!result.canceled && result.assets[0]) {
          const asset = result.assets[0];
          if (asset.uri) {
            // Resize to target size (native crop might not be exactly 1200x1200)
            try {
              const resized = await ImageManipulator.manipulateAsync(
                asset.uri,
                [{ resize: { width: TARGET_SIZE, height: TARGET_SIZE } }],
                { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
              );
              
              setImages([resized.uri]);
              onImageSelected(resized.uri);
            } catch (error) {
              console.error('Error resizing image:', error);
              // Fallback to original if resize fails
              setImages([asset.uri]);
              onImageSelected(asset.uri);
            }
          }
        }
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };


  const handleEditScreenSend = (croppedImages: string[]) => {
    const updatedImages = [...images, ...croppedImages];
    setImages(updatedImages);
    onImageSelected(updatedImages);
    setShowEditScreen(false);
    setPendingImages([]);
  };

  const handleEditScreenCancel = () => {
    setShowEditScreen(false);
    setPendingImages([]);
  };


  const handleRemoveImage = (index?: number) => {
    if (multiple && index !== undefined) {
      // Remove specific image
      const updatedImages = images.filter((_, i) => i !== index);
      setImages(updatedImages);
      onImageSelected(updatedImages);
    } else {
      // Remove all images
      Alert.alert(
        'Remove Image',
        'Are you sure you want to remove this image?',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Remove',
            style: 'destructive',
            onPress: () => {
              setImages([]);
              onImageSelected(multiple ? [] : '');
            },
          },
        ]
      );
    }
  };

  return (
    <View style={styles.container}>
      {images.length > 0 ? (
        <View style={styles.imagesContainer}>
          {images.map((imageUri, index) => (
            <View key={index} style={styles.imageContainer}>
              <Image 
                source={{ uri: imageUri }} 
                style={styles.image}
                key={imageUri}
              />
              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => handleRemoveImage(multiple ? index : undefined)}
              >
                <Ionicons name="close-circle" size={24} color="#ff4444" />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.placeholderContainer}>
          <Ionicons name="image-outline" size={48} color="#999" />
          <Text style={styles.placeholderText}>No image selected</Text>
        </View>
      )}

      {loading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.loadingText}>Processing image...</Text>
        </View>
      )}

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.uploadButton]}
          onPress={() => setShowOptions(true)}
          disabled={loading}
        >
          <Ionicons name="camera-outline" size={20} color="#fff" />
          <Text style={styles.buttonText}>
            {images.length > 0 ? (multiple ? 'Add More Images' : 'Change Image') : 'Add Image'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Options Modal */}
      <Modal
        visible={showOptions}
        transparent
        animationType="slide"
        onRequestClose={() => setShowOptions(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.optionsContainer}>
            <Text style={styles.optionsTitle}>Select Image Source</Text>
            <TouchableOpacity
              style={styles.optionButton}
              onPress={handleTakePicture}
            >
              <Ionicons name="camera" size={24} color="#007AFF" />
              <Text style={styles.optionText}>Take Picture</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.optionButton}
              onPress={handlePickImage}
            >
              <Ionicons name="image" size={24} color="#007AFF" />
              <Text style={styles.optionText}>Upload from Gallery</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.optionButton, styles.cancelButton]}
              onPress={() => setShowOptions(false)}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Image Edit Screen (WhatsApp-like) */}
      {showEditScreen && (
        <ImageEditScreen
          visible={showEditScreen}
          images={pendingImages}
          onSend={handleEditScreenSend}
          onCancel={handleEditScreenCancel}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 10,
  },
  imagesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 10,
  },
  imageContainer: {
    position: 'relative',
    alignItems: 'center',
    marginBottom: 10,
  },
  image: {
    width: SCREEN_WIDTH * 0.7,
    height: SCREEN_WIDTH * 0.7,
    borderRadius: 10,
    resizeMode: 'cover',
  },
  removeButton: {
    position: 'absolute',
    top: -10,
    right: -10,
    backgroundColor: 'white',
    borderRadius: 15,
  },
  placeholderContainer: {
    width: SCREEN_WIDTH * 0.7,
    height: SCREEN_WIDTH * 0.7,
    borderWidth: 2,
    borderColor: '#ddd',
    borderStyle: 'dashed',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    marginBottom: 10,
  },
  placeholderText: {
    marginTop: 10,
    color: '#999',
    fontSize: 14,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    gap: 8,
  },
  uploadButton: {
    backgroundColor: '#007AFF',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  loadingText: {
    marginTop: 8,
    color: '#666',
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  optionsContainer: {
    backgroundColor: 'white',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 40,
  },
  optionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 10,
    backgroundColor: '#f5f5f5',
    marginBottom: 10,
    gap: 12,
  },
  optionText: {
    fontSize: 16,
    color: '#333',
  },
  cancelButton: {
    backgroundColor: 'transparent',
    marginTop: 10,
  },
  cancelText: {
    fontSize: 16,
    color: '#ff4444',
    fontWeight: '600',
  },
});

export default ImagePickerComponent;

