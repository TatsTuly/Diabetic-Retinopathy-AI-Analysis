from flask import Flask, render_template, request, jsonify, send_from_directory
import os
from werkzeug.utils import secure_filename
import base64
import cv2
import numpy as np
from PIL import Image

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size

# Folders
MASKS_FOLDER = 'masks'
UPLOAD_FOLDER = 'uploads'
ASSETS_FOLDER = 'assets'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'bmp', 'tiff', 'gif'}

# Create folders if they don't exist
os.makedirs(MASKS_FOLDER, exist_ok=True)
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
os.makedirs(ASSETS_FOLDER, exist_ok=True)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def find_mask(filename_without_ext):
    """Find mask file with the same base name"""
    if not os.path.exists(MASKS_FOLDER):
        return None
    
    for filename in os.listdir(MASKS_FOLDER):
        name_without_ext = os.path.splitext(filename)[0]
        if name_without_ext == filename_without_ext:
            return os.path.join(MASKS_FOLDER, filename)
    return None

def image_to_base64(image_path):
    """Convert image to base64 string"""
    try:
        with open(image_path, 'rb') as image_file:
            encoded = base64.b64encode(image_file.read()).decode('utf-8')
            ext = os.path.splitext(image_path)[1].lower()
            mime_type = 'image/jpeg' if ext in ['.jpg', '.jpeg'] else f'image/{ext[1:]}'
            return f'data:{mime_type};base64,{encoded}'
    except Exception as e:
        print(f"Error encoding image: {e}")
        return None

def is_retinal_fundus_image(image_path):
    """Detect if an image is a retinal fundus image based on characteristics"""
    try:
        img = cv2.imread(image_path)
        if img is None:
            return False
        
        # Convert to HSV for better color analysis
        hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
        
        # Retinal images typically have:
        # 1. Circular region of interest (dark borders)
        # 2. Reddish-orange color palette
        # 3. Specific color range
        
        # Check for circular/dark borders (common in fundus images)
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        h, w = gray.shape
        center_region = gray[h//4:3*h//4, w//4:3*w//4]
        border_region = np.concatenate([
            gray[0:h//8, :].flatten(),
            gray[-h//8:, :].flatten(),
            gray[:, 0:w//8].flatten(),
            gray[:, -w//8:].flatten()
        ])
        
        # Fundus images usually have dark borders
        border_darkness = np.mean(border_region) < 50
        
        # Check color distribution - retinal images are predominantly red/orange
        lower_red_orange = np.array([0, 30, 30])
        upper_red_orange = np.array([20, 255, 255])
        mask = cv2.inRange(hsv, lower_red_orange, upper_red_orange)
        red_orange_ratio = np.sum(mask > 0) / (h * w)
        
        # Additional check for circular shape
        circles = cv2.HoughCircles(
            gray,
            cv2.HOUGH_GRADIENT,
            dp=1,
            minDist=min(h, w) // 2,
            param1=50,
            param2=30,
            minRadius=min(h, w) // 4,
            maxRadius=min(h, w) // 2
        )
        has_circular_structure = circles is not None
        
        # Check aspect ratio (fundus images are usually close to square)
        aspect_ratio = w / h
        is_squarish = 0.7 < aspect_ratio < 1.4
        
        # Combine checks
        is_retinal = (
            (border_darkness and red_orange_ratio > 0.15) or
            (has_circular_structure and red_orange_ratio > 0.1) or
            (border_darkness and has_circular_structure and is_squarish)
        )
        
        return is_retinal
    except Exception as e:
        print(f"Error detecting retinal image: {e}")
        return False

def get_random_mask():
    """Get a random mask from the masks folder"""
    try:
        if not os.path.exists(MASKS_FOLDER):
            return None
        
        mask_files = [f for f in os.listdir(MASKS_FOLDER) 
                     if os.path.isfile(os.path.join(MASKS_FOLDER, f)) 
                     and f.lower().endswith(('.png', '.jpg', '.jpeg', '.bmp', '.tiff'))]
        
        if not mask_files:
            return None
        
        # Select a random mask
        random_mask = np.random.choice(mask_files)
        return os.path.join(MASKS_FOLDER, random_mask)
    except Exception as e:
        print(f"Error getting random mask: {e}")
        return None

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/upload', methods=['POST'])
def upload_file():
    if 'file' not in request.files:
        return jsonify({'error': 'No file part'}), 400
    
    file = request.files['file']
    
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400
    
    if file and allowed_file(file.filename):
        filename = secure_filename(file.filename)
        filepath = os.path.join(UPLOAD_FOLDER, filename)
        file.save(filepath)
        
        # Check if the image is a retinal fundus image
        if not is_retinal_fundus_image(filepath):
            # Delete the uploaded file
            if os.path.exists(filepath):
                os.remove(filepath)
            return jsonify({
                'error': 'Irrelevant Image',
                'message': 'Please upload a retinal fundus image. The uploaded image does not appear to be a valid retinal scan.'
            }), 400
        
        # Get filename without extension
        filename_without_ext = os.path.splitext(filename)[0]
        
        # Find corresponding mask
        mask_path = find_mask(filename_without_ext)
        
        # If no mask found, use a random mask from the folder
        if not mask_path:
            mask_path = get_random_mask()
        
        # Convert images to base64
        original_base64 = image_to_base64(filepath)
        mask_base64 = image_to_base64(mask_path) if mask_path else None
        
        response_data = {
            'success': True,
            'filename': filename,
            'original_image': original_base64,
            'mask_image': mask_base64,
            'mask_found': mask_path is not None,
            'mask_filename': os.path.basename(mask_path) if mask_path else None
        }
        
        return jsonify(response_data)
    
    return jsonify({'error': 'Invalid file type'}), 400

@app.route('/assets/<path:filename>')
def serve_assets(filename):
    return send_from_directory('assets', filename)

if __name__ == '__main__':
    print("Starting Diabetic Retinopathy Viewer...")
    print("Open your browser and go to: http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)
