#!/bin/bash
# PWA Icons Generator Script
# Requires: imagemagick or inkscape
# Usage: ./generate-icons.sh

echo "Generating PWA icons for Brain Stretcher..."

# Check if ImageMagick is available
if command -v convert &> /dev/null; then
    echo "Using ImageMagick to convert SVG to PNG..."
    
    # Generate icons in different sizes
    convert icon.svg -resize 16x16 icon-16x16.png
    convert icon.svg -resize 32x32 icon-32x32.png
    convert icon.svg -resize 72x72 icon-72x72.png
    convert icon.svg -resize 96x96 icon-96x96.png
    convert icon.svg -resize 128x128 icon-128x128.png
    convert icon.svg -resize 144x144 icon-144x144.png
    convert icon.svg -resize 152x152 icon-152x152.png
    convert icon.svg -resize 192x192 icon-192x192.png
    convert icon.svg -resize 384x384 icon-384x384.png
    convert icon.svg -resize 512x512 icon-512x512.png
    
    echo "Icons generated successfully!"
    
elif command -v inkscape &> /dev/null; then
    echo "Using Inkscape to convert SVG to PNG..."
    
    # Generate icons using Inkscape
    inkscape --export-filename=icon-16x16.png -w 16 -h 16 icon.svg
    inkscape --export-filename=icon-32x32.png -w 32 -h 32 icon.svg
    inkscape --export-filename=icon-72x72.png -w 72 -h 72 icon.svg
    inkscape --export-filename=icon-96x96.png -w 96 -h 96 icon.svg
    inkscape --export-filename=icon-128x128.png -w 128 -h 128 icon.svg
    inkscape --export-filename=icon-144x144.png -w 144 -h 144 icon.svg
    inkscape --export-filename=icon-152x152.png -w 152 -h 152 icon.svg
    inkscape --export-filename=icon-192x192.png -w 192 -h 192 icon.svg
    inkscape --export-filename=icon-384x384.png -w 384 -h 384 icon.svg
    inkscape --export-filename=icon-512x512.png -w 512 -h 512 icon.svg
    
    echo "Icons generated successfully!"
    
else
    echo "ImageMagick or Inkscape not found."
    echo "Install one of these tools:"
    echo "  Ubuntu/Debian: sudo apt install imagemagick"
    echo "  Ubuntu/Debian: sudo apt install inkscape"
    echo "  macOS: brew install imagemagick"
    echo "  Or use an online converter to convert icon.svg to PNG"
    exit 1
fi

echo "Done! PWA icons are available in icons/ folder"
