from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import tensorflow as tf
import numpy as np
from PIL import Image
import io
import json

app = FastAPI()

# Allow React (Port 3000) to talk to FastAPI (Port 8000)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# 1. Load the AI Model and the Labels
MODEL = tf.keras.models.load_model("pest_model.h5")
with open("labels.json", "r") as f:
    CLASS_NAMES = json.load(f)

@app.get("/")
def home():
    return {"status": "AgriGuard Backend is Live"}

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    # Read the image sent by the user
    request_object_content = await file.read()
    img = Image.open(io.BytesIO(request_object_content)).resize((224, 224))
    
    # Pre-process the image for the AI
    img_array = tf.keras.preprocessing.image.img_to_array(img) / 255.0
    img_array = np.expand_dims(img_array, 0)

    # The AI makes a prediction
    predictions = MODEL.predict(img_array)
    index = np.argmax(predictions[0])
    confidence = float(np.max(predictions[0]))

    return {
        "disease": CLASS_NAMES[index],
        "confidence": round(confidence * 100, 2)
    }