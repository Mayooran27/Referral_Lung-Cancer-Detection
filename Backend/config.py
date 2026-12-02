
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_DIR = os.path.join(BASE_DIR, "Models")

ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg"}
MAX_UPLOAD_MB = 10


CT_MIN_SIZE = 64        
CT_MAX_ASPECT = 2.0         

CT_MAX_COLOUR = 2.0

CT_FEATURE_LAYER = "global_average_pooling2d_1"
CT_MIN_SIMILARITY = 0.70   
CT_REFERENCE_DIR = os.path.join(BASE_DIR, "Split_data_VGG_16", "train")
CT_REFERENCE_FILE = os.path.join(MODEL_DIR, "ct_reference.npz")


CLASS_INDEX_FILE = "class_indices.json"
CLASS_DISPLAY = {
    "Benign cases": "Benign",
    "Malignant cases": "Malignant",
    "Normal cases": "Normal",
}

MODELS = {
    "cnn": {
        "name": "Custom CNN",
        "folder": "CNN",
        "file": "CNN_best_model.keras",
        "report": "CNN_classification_report.csv",
        "input_size": 224,
        "preprocessing": "rescale",
        "gradcam_layer": None,  # auto-detect last 4D layer
        "description": "Convolutional network trained from scratch on the lung CT dataset.",
        "plots": {
            "accuracy": "CNN_accuracy.png",
            "loss": "CNN_loss.png",
            "confusion_matrix": "CNN_confusion_matrix.png",
        },
    },
    "vgg16": {
        "name": "VGG16",
        "folder": "VGG16",
        "file": "VGG16_best_model.keras",
        "report": "VGG16_classification_report.csv",
        "input_size": 224,
        "preprocessing": "vgg16",
        "gradcam_layer": "block5_conv3",
        "description": "Transfer learning from ImageNet VGG16 with a fine-tuned classification head.",
        "plots": {
            "accuracy": "VGG16_accuracy.png",
            "loss": "VGG16_loss.png",
            "confusion_matrix": "VGG16_confusion_matrix.png",
        },
    },
    "inceptionv3": {
        "name": "InceptionV3",
        "folder": "Inception V3",
        "file": "best_model.keras",
        "report": "inceptionv3_classification_report.csv",
        "input_size": 299,
        "preprocessing": "rescale",
        "gradcam_layer": "mixed10",
        "description": "Transfer learning from ImageNet InceptionV3 with multi-scale inception blocks.",
        "plots": {
            "accuracy": "inceptionv3_accuracy.png",
            "loss": "inceptionv3_loss.png",
            "confusion_matrix": "inceptionv3_confusion_matrix.png",
        },
    },
}


RELIABILITY_THRESHOLD = 0.60

CORS_ORIGINS = os.environ.get(
    "CORS_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000"
).split(",")


DATA_DIR = os.environ.get("LUNG_DATA_DIR", os.path.join(BASE_DIR, "data"))
PRELOAD_MODELS = os.environ.get("PRELOAD_MODELS", "0") == "1"
