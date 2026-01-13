import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  PanResponder,
  Animated,
  Modal,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImageManipulator from 'expo-image-manipulator';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CROP_SIZE = SCREEN_WIDTH * 0.8;
const TARGET_SIZE = 1200;

interface ImageCropModalProps {
  visible: boolean;
  imageUri: string;
  onCropComplete: (croppedUri: string) => void;
  onCancel: () => void;
}

const ImageCropModal: React.FC<ImageCropModalProps> = ({
  visible,
  imageUri,
  onCropComplete,
  onCancel,
}) => {
  const [imageSize, setImageSize] = useState({ width: 0, height: 0 });
  const [loading, setLoading] = useState(false);
  const pan = useRef(new Animated.ValueXY()).current;
  const scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (imageUri && visible) {
      Image.getSize(
        imageUri,
        (width, height) => {
          setImageSize({ width, height });
          
          // Calculate initial scale - make image fill crop area
          const scaleX = CROP_SIZE / width;
          const scaleY = CROP_SIZE / height;
          const minScale = Math.max(scaleX, scaleY);
          const initialScale = minScale * 1.2; // Start slightly zoomed
          
          scale.setValue(initialScale);
          // Reset pan to center the image initially
          pan.setValue({ x: 0, y: 0 });
        },
        (error) => {
          console.error('Error getting image size:', error);
        }
      );
    }
  }, [imageUri, visible]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        pan.setOffset({
          x: (pan.x as any)._value,
          y: (pan.y as any)._value,
        });
      },
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: () => {
        pan.flattenOffset();
      },
    })
  ).current;

  const handleZoom = (direction: 'in' | 'out') => {
    const currentScale = (scale as any)._value;
    const newScale = direction === 'in' ? currentScale * 1.2 : currentScale * 0.8;
    const minScale = Math.max(
      CROP_SIZE / imageSize.width,
      CROP_SIZE / imageSize.height
    ) * 0.8;
    const maxScale = minScale * 4;
    const clampedScale = Math.max(minScale, Math.min(maxScale, newScale));

    Animated.spring(scale, {
      toValue: clampedScale,
      useNativeDriver: false,
    }).start();
  };

  const handleCrop = async () => {
    if (!imageUri || imageSize.width === 0) return;

    try {
      setLoading(true);

      // Get current pan and scale values - ensure we get the actual current values
      let panX = 0;
      let panY = 0;
      let currentScale = 1;
      
      try {
        panX = (pan.x as any)._value || 0;
        panY = (pan.y as any)._value || 0;
        currentScale = (scale as any)._value || 1;
      } catch (e) {
        console.error('Error reading pan/scale values:', e);
      }

      // The image container dimensions after scaling
      const scaledImageWidth = imageSize.width * currentScale;
      const scaledImageHeight = imageSize.height * currentScale;

      // Calculate actual displayed image size (with resizeMode="contain")
      const imageAspect = imageSize.width / imageSize.height;
      const scaledAspect = scaledImageWidth / scaledImageHeight;
      
      let displayedWidth: number;
      let displayedHeight: number;
      let imageOffsetX = 0;
      let imageOffsetY = 0;

      if (imageAspect > scaledAspect) {
        // Image is wider - fits to container width
        displayedWidth = scaledImageWidth;
        displayedHeight = scaledImageWidth / imageAspect;
        imageOffsetY = (scaledImageHeight - displayedHeight) / 2;
      } else {
        // Image is taller - fits to container height
        displayedHeight = scaledImageHeight;
        displayedWidth = scaledImageHeight * imageAspect;
        imageOffsetX = (scaledImageWidth - displayedWidth) / 2;
      }

      // CRITICAL: Understanding the coordinate system
      // The crop window is FIXED at (0,0) to (CROP_SIZE, CROP_SIZE) in the cropArea
      // The image container starts at (0,0) in cropArea and is transformed by pan/scale
      //
      // When panX is positive: container moved RIGHT, crop window sees LEFT side
      // When panX is negative: container moved LEFT, crop window sees RIGHT side
      //
      // The crop window's (0,0) in cropArea = container's (-panX, -panY) position
      // So to find what the crop window sees, we look at container position (-panX, -panY)
      
      // Position in container coordinates that the crop window (0,0) is looking at
      const cropWindowX = -panX;
      const cropWindowY = -panY;
      
      // Now adjust for the image's position within the container (due to resizeMode="contain")
      // The image might not fill the entire container, so we need to account for padding
      const cropXInImage = cropWindowX - imageOffsetX;
      const cropYInImage = cropWindowY - imageOffsetY;
      
      // Ensure crop position is within the displayed image bounds
      // If crop window sees outside the image, clamp to image edges
      const clampedCropX = Math.max(0, Math.min(cropXInImage, displayedWidth - CROP_SIZE));
      const clampedCropY = Math.max(0, Math.min(cropYInImage, displayedHeight - CROP_SIZE));

      // Scale factor: source pixels per displayed pixel
      const pixelRatio = imageSize.width / displayedWidth;
      
      // Convert clamped crop position to source image coordinates
      let originX = clampedCropX * pixelRatio;
      let originY = clampedCropY * pixelRatio;
      const cropSizeInPixels = CROP_SIZE * pixelRatio;

      // Clamp to image bounds
      originX = Math.max(0, Math.min(originX, imageSize.width - cropSizeInPixels));
      originY = Math.max(0, Math.min(originY, imageSize.height - cropSizeInPixels));
      const finalCropSize = Math.min(
        cropSizeInPixels,
        imageSize.width - originX,
        imageSize.height - originY
      );

      // Round to integers
      const finalOriginX = Math.round(originX);
      const finalOriginY = Math.round(originY);
      const finalCropWidth = Math.round(finalCropSize);
      const finalCropHeight = Math.round(finalCropSize);

      // Debug: Log all values to understand what's happening
      console.log('=== CROP DEBUG ===');
      console.log('Pan values (container position):', { panX, panY });
      console.log('Scale:', currentScale);
      console.log('Image size (source):', imageSize);
      console.log('Scaled container size:', { scaledImageWidth, scaledImageHeight });
      console.log('Displayed image size (with contain):', { displayedWidth, displayedHeight });
      console.log('Image offset in container:', { imageOffsetX, imageOffsetY });
      console.log('Crop window position in container:', { cropWindowX, cropWindowY });
      console.log('Crop position in displayed image (before clamp):', { cropXInImage, cropYInImage });
      console.log('Crop position in displayed image (after clamp):', { clampedCropX, clampedCropY });
      console.log('Pixel ratio (source/displayed):', pixelRatio);
      console.log('Crop size in pixels:', cropSizeInPixels);
      console.log('Before final clamping:', { originX, originY });
      console.log('Final crop (source image):', { 
        originX: finalOriginX, 
        originY: finalOriginY, 
        width: finalCropWidth, 
        height: finalCropHeight,
        // Calculate what percentage of image this represents
        percentX: ((finalOriginX / imageSize.width) * 100).toFixed(1) + '%',
        percentY: ((finalOriginY / imageSize.height) * 100).toFixed(1) + '%',
      });
      console.log('==================');

      const croppedResult = await ImageManipulator.manipulateAsync(
        imageUri,
        [
          {
            crop: {
              originX: finalOriginX,
              originY: finalOriginY,
              width: finalCropWidth,
              height: finalCropHeight,
            },
          },
          { resize: { width: TARGET_SIZE, height: TARGET_SIZE } },
        ],
        { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG }
      );

      setLoading(false);
      
      if (croppedResult?.uri) {
        onCropComplete(croppedResult.uri);
      } else {
        Alert.alert('Error', 'Failed to crop image. Please try again.');
      }
    } catch (error) {
      console.error('Error cropping image:', error);
      Alert.alert('Error', 'Failed to crop image. Please try again.');
      setLoading(false);
    }
  };

  const animatedImageStyle = {
    transform: [
      { translateX: pan.x },
      { translateY: pan.y },
      { scale: scale },
    ],
  };

  const currentScale = (scale as any)._value;
  const displayWidth = imageSize.width * currentScale;
  const displayHeight = imageSize.height * currentScale;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onCancel} style={styles.cancelButton}>
            <Ionicons name="close" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Crop Image</Text>
          <TouchableOpacity
            onPress={handleCrop}
            style={styles.doneButton}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.doneText}>Done</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.cropContainer}>
          <View style={styles.cropArea}>
            {/* Image container */}
            {imageUri && imageSize.width > 0 && (
              <Animated.View
                style={[
                  styles.imageContainer,
                  {
                    width: displayWidth,
                    height: displayHeight,
                  },
                  animatedImageStyle,
                ]}
                {...panResponder.panHandlers}
              >
                <Image
                  source={{ uri: imageUri }}
                  style={styles.image}
                  resizeMode="contain"
                />
              </Animated.View>
            )}
            
            {/* Crop square overlay */}
            <View style={styles.cropOverlay}>
              <View style={styles.cropFrame}>
                {/* Corner indicators */}
                <View style={[styles.corner, styles.topLeft]} />
                <View style={[styles.corner, styles.topRight]} />
                <View style={[styles.corner, styles.bottomLeft]} />
                <View style={[styles.corner, styles.bottomRight]} />
              </View>
            </View>
            
            {/* Dimmed areas outside crop */}
            <View style={styles.dimOverlay}>
              <View style={[styles.dim, styles.topDim]} />
              <View style={[styles.dim, styles.bottomDim]} />
              <View style={[styles.dim, styles.leftDim]} />
              <View style={[styles.dim, styles.rightDim]} />
            </View>
          </View>
        </View>

        <View style={styles.controls}>
          <Text style={styles.instructionText}>
            Drag image to position • Zoom to adjust • Only area inside square will be cropped
          </Text>
          <View style={styles.zoomControls}>
            <TouchableOpacity
              style={styles.zoomButton}
              onPress={() => handleZoom('out')}
            >
              <Ionicons name="remove-outline" size={24} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.zoomButton}
              onPress={() => handleZoom('in')}
            >
              <Ionicons name="add-outline" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.95)',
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
  doneButton: {
    padding: 8,
    minWidth: 60,
    alignItems: 'flex-end',
  },
  doneText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  cropContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cropArea: {
    width: CROP_SIZE,
    height: CROP_SIZE,
    overflow: 'hidden',
    position: 'relative',
  },
  imageContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  cropOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 20,
    pointerEvents: 'none',
  },
  cropFrame: {
    width: CROP_SIZE,
    height: CROP_SIZE,
    borderWidth: 4,
    borderColor: '#007AFF',
    borderRadius: 0,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 6,
    elevation: 15,
  },
  corner: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderColor: '#007AFF',
    backgroundColor: 'rgba(0, 122, 255, 0.3)',
  },
  topLeft: {
    top: -2,
    left: -2,
    borderRightWidth: 0,
    borderBottomWidth: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
  },
  topRight: {
    top: -2,
    right: -2,
    borderLeftWidth: 0,
    borderBottomWidth: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
  },
  bottomLeft: {
    bottom: -2,
    left: -2,
    borderRightWidth: 0,
    borderTopWidth: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
  },
  bottomRight: {
    bottom: -2,
    right: -2,
    borderLeftWidth: 0,
    borderTopWidth: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
  },
  dimOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
    pointerEvents: 'none',
  },
  dim: {
    position: 'absolute',
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
  },
  topDim: {
    top: 0,
    left: 0,
    right: 0,
    height: (SCREEN_HEIGHT - CROP_SIZE) / 2 - 100,
  },
  bottomDim: {
    bottom: 0,
    left: 0,
    right: 0,
    height: (SCREEN_HEIGHT - CROP_SIZE) / 2 - 100,
  },
  leftDim: {
    left: 0,
    top: (SCREEN_HEIGHT - CROP_SIZE) / 2 - 100,
    bottom: (SCREEN_HEIGHT - CROP_SIZE) / 2 - 100,
    width: (SCREEN_WIDTH - CROP_SIZE) / 2,
  },
  rightDim: {
    right: 0,
    top: (SCREEN_HEIGHT - CROP_SIZE) / 2 - 100,
    bottom: (SCREEN_HEIGHT - CROP_SIZE) / 2 - 100,
    width: (SCREEN_WIDTH - CROP_SIZE) / 2,
  },
  controls: {
    padding: 20,
    paddingBottom: 40,
    alignItems: 'center',
  },
  instructionText: {
    color: '#fff',
    fontSize: 14,
    marginBottom: 20,
    textAlign: 'center',
  },
  zoomControls: {
    flexDirection: 'row',
    gap: 20,
  },
  zoomButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ImageCropModal;
