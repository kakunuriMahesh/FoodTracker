import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  Modal,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TARGET_SIZE = 1200;

interface ImageEditScreenProps {
  visible: boolean;
  images: string[];
  onSend: (croppedImages: string[]) => void;
  onCancel: () => void;
}

const ImageEditScreen: React.FC<ImageEditScreenProps> = ({
  visible,
  images,
  onSend,
  onCancel,
}) => {
  const [editedImages, setEditedImages] = useState<string[]>(images);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [processingIndex, setProcessingIndex] = useState<number | null>(null);

  // Sync editedImages with images prop when it changes or modal opens
  useEffect(() => {
    if (visible) {
      if (images && Array.isArray(images) && images.length > 0) {
        setEditedImages([...images]);
      } else {
        setEditedImages([]);
      }
    }
  }, [images, visible]);

  const handleImagePress = async (index: number) => {
    setSelectedIndex(index);
    setProcessingIndex(index);

    try {
      // Use native crop UI (same as camera/gallery)
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true, // Use native crop UI for 1:1 ratio
        aspect: [1, 1], // Force 1:1 aspect ratio
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]?.uri) {
        // Resize to target size
        const resized = await ImageManipulator.manipulateAsync(
          result.assets[0].uri,
          [{ resize: { width: TARGET_SIZE, height: TARGET_SIZE } }],
          { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
        );

        // Update the image at this index
        const updatedImages = [...editedImages];
        updatedImages[index] = resized.uri;
        setEditedImages(updatedImages);
      }
    } catch (error) {
      console.error('Error cropping image:', error);
      Alert.alert('Error', 'Failed to crop image. Please try again.');
    } finally {
      setProcessingIndex(null);
      setSelectedIndex(null);
    }
  };

  const handleSend = () => {
    onSend(editedImages);
  };

  const handleRemoveImage = (index: number) => {
    const updatedImages = editedImages.filter((_, i) => i !== index);
    setEditedImages(updatedImages);
    if (updatedImages.length === 0) {
      onCancel();
    }
  };

  return (
    <>
      <Modal
        visible={visible}
        animationType="slide"
        onRequestClose={onCancel}
      >
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={onCancel} style={styles.cancelButton}>
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Edit Images</Text>
            <TouchableOpacity
              onPress={handleSend}
              style={styles.sendButton}
              disabled={editedImages.length === 0}
            >
              <Text
                style={[
                  styles.sendButtonText,
                  editedImages.length === 0 && styles.sendButtonTextDisabled,
                ]}
              >
                Send ({editedImages.length})
              </Text>
            </TouchableOpacity>
          </View>

          {/* Image Grid */}
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {editedImages.length > 0 ? (
              <View style={styles.imageGrid}>
                {editedImages.map((imageUri, index) => (
                <View key={index} style={styles.imageWrapper}>
                  <TouchableOpacity
                    style={[
                      styles.imageItem,
                      selectedIndex === index && styles.imageItemSelected,
                    ]}
                    onPress={() => handleImagePress(index)}
                  >
                    <Image source={{ uri: imageUri }} style={styles.thumbnail} />
                    {processingIndex === index ? (
                      <View style={styles.editOverlay}>
                        <ActivityIndicator size="small" color="#fff" />
                        <Text style={styles.editText}>Processing...</Text>
                      </View>
                    ) : (
                      <View style={styles.editOverlay}>
                        <Ionicons name="create-outline" size={20} color="#fff" />
                        <Text style={styles.editText}>Tap to crop</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => handleRemoveImage(index)}
                  >
                    <Ionicons name="close-circle" size={24} color="#ff4444" />
                  </TouchableOpacity>
                </View>
              ))}
              </View>
            ) : (
              <View style={styles.emptyContainer}>
                <Ionicons name="image-outline" size={64} color="#666" />
                <Text style={styles.emptyText}>No images selected</Text>
              </View>
            )}
          </ScrollView>

          {/* Instructions */}
          <View style={styles.footer}>
            <Text style={styles.instructionText}>
              Tap on any image to crop it to 1:1 ratio
            </Text>
          </View>
        </View>
      </Modal>

    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  cancelButton: {
    padding: 8,
  },
  headerTitle: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  sendButton: {
    padding: 8,
    minWidth: 80,
    alignItems: 'flex-end',
  },
  sendButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  sendButtonTextDisabled: {
    color: '#666',
  },
  scrollContent: {
    padding: 15,
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    gap: 10,
  },
  imageWrapper: {
    position: 'relative',
    marginBottom: 10,
  },
  imageItem: {
    width: (SCREEN_WIDTH - 50) / 3,
    height: (SCREEN_WIDTH - 50) / 3,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  imageItemSelected: {
    borderColor: '#007AFF',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  editOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  editText: {
    color: '#fff',
    fontSize: 12,
    marginTop: 5,
    fontWeight: '500',
  },
  removeButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#000',
    borderRadius: 15,
  },
  footer: {
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  instructionText: {
    color: '#999',
    fontSize: 14,
    textAlign: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
  },
  emptyText: {
    color: '#666',
    fontSize: 16,
    marginTop: 20,
  },
});

export default ImageEditScreen;

