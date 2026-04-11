import os
import json

# This points to your 38 folders
DATASET_PATH = "./dataset/plantvillage dataset/color"

# Get the folder names and sort them alphabetically
labels = sorted(os.listdir(DATASET_PATH))

# Save them into a small JSON file
with open("labels.json", "w") as f:
    json.dump(labels, f)

print(f"✅ Success! Created labels.json with {len(labels)} categories.")