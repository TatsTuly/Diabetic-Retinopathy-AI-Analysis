# Diabetic Retinopathy Image & Mask Viewer

This Python application allows you to upload diabetic retinopathy images and automatically displays the corresponding mask image.

## Project Structure

```
New folder/
├── app.py              # Main application file
├── images/             # Folder to store original images (optional)
├── masks/              # Folder to store mask images
└── README.md           # This file
```

## Features

- **Upload Images**: Select any diabetic retinopathy image from your computer
- **Automatic Mask Detection**: The app searches for a mask with the same filename
- **Side-by-Side Display**: View original image and mask together
- **Image Resizing**: Automatically resizes large images for optimal viewing

## Setup Instructions

1. **Install Dependencies**: 
   - Already installed: `pillow`

2. **Organize Your Files**:
   - Place all your mask images in the `masks/` folder
   - Ensure mask filenames match the original image names (same name, can have different extensions)
   - Example:
     - Original: `retina_001.jpg`
     - Mask: `retina_001.png` (placed in `masks/` folder)

## How to Run

Run the application with:
```bash
"F:/New folder/.venv/Scripts/python.exe" app.py
```

## How to Use

1. Click the **"Upload Image"** button
2. Select a diabetic retinopathy image from your computer
3. The application will:
   - Display the original image on the left
   - Search for a matching mask in the `masks/` folder
   - Display the mask on the right (if found)

## Requirements

- Python 3.12+
- Pillow (PIL)
- tkinter (included with Python)

## Notes

- The mask filename must match the original image filename (excluding the extension)
- Supported image formats: JPG, JPEG, PNG, BMP, TIFF
- If no mask is found, a warning message will appear
