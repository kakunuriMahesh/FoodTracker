# Backend Setup Guide

This guide explains how to set up the backend for YOLO food detection.

## Overview

The app uses a backend API to detect food items from images using YOLO. The backend is located in the `backend/` folder.

## Quick Start

### 1. Set Up Python Backend

```bash
cd backend
pip install -r requirements.txt
python app.py
```

The server will start on `http://localhost:8000`

### 2. Configure Expo App

Create a `.env` file in the `ExpoFoodTrackerApp` root directory:

```env
EXPO_PUBLIC_YOLO_API_URL=http://localhost:8000/api/detect
EXPO_PUBLIC_USDA_API_KEY=your-usda-api-key-here
```

For development on a physical device, use your computer's local IP:
```env
EXPO_PUBLIC_YOLO_API_URL=http://192.168.1.XXX:8000/api/detect
```

### 3. Get USDA API Key

1. Visit https://fdc.nal.usda.gov/api-guide.html
2. Sign up for a free API key
3. Add it to your `.env` file

## Phase 1 MVP Features

Currently, the backend uses **mock data** for YOLO detection. This allows you to test the full flow without setting up a YOLO model.

### Mock Detection Response

When the YOLO API is not available or returns an error, the app automatically falls back to mock data:
- 2 bananas
- 1 apple  
- 50g cashews

## Next Steps (Future Phases)

To implement real YOLO detection:

1. **Train or Download YOLO Model**
   - Use a pre-trained food detection model
   - Or train your own using a food dataset
   - Save model as `.pt` file in `backend/models/`

2. **Update `backend/app.py`**
   - Uncomment YOLO import statements
   - Implement `detect_food_items_yolo()` function
   - Process YOLO results to extract:
     - Food item names
     - Quantities (count or weight)
     - Confidence scores

3. **Example YOLO Implementation**

```python
from ultralytics import YOLO

def detect_food_items_yolo(image_path):
    model = YOLO('models/food_detection.pt')
    results = model(image_path)
    
    detected_items = []
    for result in results:
        for box in result.boxes:
            # Extract class name, confidence, and count
            class_id = int(box.cls[0])
            confidence = float(box.conf[0])
            class_name = model.names[class_id]
            
            # Estimate quantity (simplified - you may need more logic)
            quantity = estimate_quantity(box, image_path)
            unit = determine_unit(class_name)
            
            detected_items.append({
                "name": class_name,
                "quantity": quantity,
                "unit": unit,
                "confidence": confidence
            })
    
    return detected_items
```

## Testing

### Test Backend API

```bash
curl -X POST http://localhost:8000/api/detect \
  -F "image=@path/to/test-image.jpg"
```

### Test Health Endpoint

```bash
curl http://localhost:8000/api/health
```

## Troubleshooting

### CORS Errors
- Make sure `flask-cors` is installed
- Check that CORS is enabled in `app.py`

### Connection Refused
- Ensure backend is running
- Check the URL in `.env` matches your backend URL
- For physical devices, use your computer's IP address, not `localhost`

### USDA API Errors
- Verify your API key is correct
- Check API rate limits (free tier has limits)
- The app falls back to mock data if USDA API fails

## Production Deployment

For production, deploy the backend to:
- **Heroku**: Easy Python deployment
- **AWS EC2/ECS**: More control
- **Google Cloud Run**: Serverless option
- **Railway**: Simple deployment

Update `EXPO_PUBLIC_YOLO_API_URL` to your production backend URL.

