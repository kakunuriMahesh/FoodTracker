// import axios from 'axios';
// import { DetectedFoodItem } from '../types/food';

// // Backend API endpoint for YOLO detection
// // Update this to your actual backend URL
// const YOLO_API_URL = process.env.EXPO_PUBLIC_YOLO_API_URL || 'http://localhost:8000/api/detect';
// console.log('YOLO API:', process.env.EXPO_PUBLIC_YOLO_API_URL);

// export interface YOLODetectionResponse {
//   detectedItems: DetectedFoodItem[];
//   success: boolean;
//   message?: string;
// }

// /**
//  * Detects food items in an image using YOLO model
//  * @param imageUri - Local URI of the image to process
//  * @returns Array of detected food items with quantities and units
//  */
// // export const detectFoodItems = async (imageUri: string): Promise<DetectedFoodItem[]> => {
// //   try {
// //     // Convert local URI to base64 or FormData for API call
// //     const formData = new FormData();
    
// //     // For React Native, we need to convert the URI to a format the backend can accept
// //     // The image URI from expo-image-picker is a local file path
// //     formData.append('image', {
// //       uri: imageUri,
// //       type: 'image/jpeg',
// //       name: 'food-image.jpg',
// //     } as any);

// //     const response = await axios.post<YOLODetectionResponse>(YOLO_API_URL, formData, {
// //       headers: {
// //         'Content-Type': 'multipart/form-data',
// //       },
// //       timeout: 30000, // 30 seconds timeout
// //     });

// //     if (response.data.success && response.data.detectedItems) {
// //       return response.data.detectedItems;
// //     }

// //     throw new Error(response.data.message || 'Failed to detect food items');
// //   } catch (error) {
// //     console.error('YOLO Detection Error:', error);
    
// //     // For development/testing, return mock data if API is not available
// //     if (axios.isAxiosError(error) && (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK')) {
// //       console.warn('YOLO API not available, using mock data');
// //       return getMockDetections();
// //     }
    
// //     throw error;
// //   }
// // };

// export const detectFoodItems = async (imageUri: string): Promise<DetectedFoodItem[]> => {
//   try {
//     const formData = new FormData();

//     formData.append('image', {
//       uri: imageUri,
//       name: 'food.jpg',
//       type: 'image/jpeg',
//     } as any);

//     const response = await axios.post<YOLODetectionResponse>(
//       YOLO_API_URL,
//       formData,
//       {
//         timeout: 30000,
//       }
//     );

//     if (response.data.success) {
//       return response.data.detectedItems;
//     }

//     throw new Error(response.data.message || 'Detection failed');
//   } catch (error) {
//     console.error('YOLO Detection Error:', error);

//     if (
//       axios.isAxiosError(error) &&
//       (error.code === 'ECONNREFUSED' || error.code === 'ERR_NETWORK')
//     ) {
//       console.warn('YOLO API not available, using mock data');
//       return getMockDetections();
//     }

//     throw error;
//   }
// };



// /**
//  * Mock detection data for development/testing
//  * Remove this when backend is ready
//  */
// const getMockDetections = (): DetectedFoodItem[] => {
//   return [
//     {
//       name: 'banana',
//       quantity: 2,
//       unit: 'No.of',
//       confidence: 0.95,
//     },
//     {
//       name: 'apple',
//       quantity: 1,
//       unit: 'No.of',
//       confidence: 0.88,
//     },
//     {
//       name: 'cashew',
//       quantity: 50,
//       unit: 'Grm',
//       confidence: 0.82,
//     },
//   ];
// };

// TODO:

import axios from 'axios';
import { Platform } from 'react-native';
import { DetectedFoodItem } from '../types/food';

const YOLO_API_URL =
  process.env.EXPO_PUBLIC_YOLO_API_URL ??
  'http://10.189.145.183:8000/api/detect';

console.log('YOLO API:', YOLO_API_URL);

export interface YOLODetectionResponse {
  detectedItems: DetectedFoodItem[];
  success: boolean;
  message?: string;
}

export const detectFoodItems = async (
  imageUri: string
): Promise<DetectedFoodItem[]> => {
  try {
    const formData = new FormData();

    formData.append('image', {
      uri:
        Platform.OS === 'android'
          ? imageUri
          : imageUri.replace('file://', ''),
      name: 'food.jpg',
      type: 'image/jpeg',
    } as any);

    const response = await axios.post<YOLODetectionResponse>(
      YOLO_API_URL,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000,
      }
    );

    if (response.data.success) {
      return response.data.detectedItems;
    }

    throw new Error(response.data.message || 'Detection failed');
  } catch (error) {
    console.error('YOLO Detection Error:', error);

    // TEMP fallback for dev only
    return getMockDetections();
  }
};

const getMockDetections = (): DetectedFoodItem[] => [
  { name: 'banana', quantity: 2, unit: 'No.of', confidence: 0.95 },
  { name: 'apple', quantity: 1, unit: 'No.of', confidence: 0.88 },
];
