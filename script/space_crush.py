import os
from PIL import Image

def optimize_images(directory):
    total_saved = 0
    for root, dirs, files in os.walk(directory):
        for file in files:
            if file.lower().endswith('.png'):
                path = os.path.join(root, file)
                old_size = os.path.getsize(path)
                
                with Image.open(path) as img:
                    orig_w, orig_h = img.size
                    
                    # Optimization Strategy:
                    # 1. Resize if too big (limit to 1024px for now)
                    max_dim = 1024
                    if orig_w > max_dim or orig_h > max_dim:
                        ratio = min(max_dim / orig_w, max_dim / orig_h)
                        new_size = (int(orig_w * ratio), int(orig_h * ratio))
                        img = img.resize(new_size, Image.Resampling.LANCZOS)
                    
                    # 2. Save with optimization
                    img.save(path, optimize=True)
                
                new_size = os.path.getsize(path)
                total_saved += (old_size - new_size)
                print(f"Optimized {file}: {old_size/1024:.1f}KB -> {new_size/1024:.1f}KB")
    
    print(f"\nTotal size saved: {total_saved / (1024*1024):.2f} MB")

if __name__ == "__main__":
    optimize_images('client/public/assets/curses')
