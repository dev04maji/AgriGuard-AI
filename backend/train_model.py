import os
import tensorflow as tf
# These direct imports help remove the yellow lines in VS Code
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.layers import Dense, GlobalAveragePooling2D
from tensorflow.keras.models import Model

# 1. PATH CONFIGURATION
# Using the 'color' folder we verified on your D: drive
DATASET_PATH = "./dataset/plantvillage dataset/color"
MODEL_NAME = "pest_model.h5"

# 2. DATA LOADING & AUGMENTATION
# This prepares your 70,000 images for the AI
print("⏳ Initializing Data Generators...")
datagen = ImageDataGenerator(
    rescale=1./255,      # Normalizing pixel values
    validation_split=0.2 # 20% of data used for the final 'exam'
)

train_generator = datagen.flow_from_directory(
    DATASET_PATH,
    target_size=(224, 224),
    batch_size=32,
    class_mode='categorical',
    subset='training'
)

validation_generator = datagen.flow_from_directory(
    DATASET_PATH,
    target_size=(224, 224),
    batch_size=32,
    class_mode='categorical',
    subset='validation'
)

# 3. BUILDING THE AI BRAIN (Transfer Learning)
print("🧠 Building the Neural Network using MobileNetV2...")
base_model = MobileNetV2(weights='imagenet', include_top=False, input_shape=(224, 224, 3))
base_model.trainable = False  # Freeze pre-trained layers

# Adding our custom "Agriculture Layers" on top
x = base_model.output
x = GlobalAveragePooling2D()(x)
x = Dense(512, activation='relu')(x)
predictions = Dense(train_generator.num_classes, activation='softmax')(x)

model = Model(inputs=base_model.input, outputs=predictions)

# 4. COMPILING THE MODEL
model.compile(optimizer='adam', loss='categorical_crossentropy', metrics=['accuracy'])

# 5. STARTING THE TRAINING
print(f"🚀 Training starting for {train_generator.num_classes} categories.")
print("Note: This will take time. Watch the 'Accuracy' increase!")

model.fit(
    train_generator,
    validation_data=validation_generator,
    epochs=5
)

# 6. SAVING THE RESULT
model.save(MODEL_NAME)
print(f"✅ SUCCESS! Your AI model is saved as '{MODEL_NAME}'")