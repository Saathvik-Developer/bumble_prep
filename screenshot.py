from playwright.sync_api import sync_playwright
from PIL import Image
import os
import time

URLS = [
    ("Home", "http://localhost:3000/"),
    ("Interview", "http://localhost:3000/interview"),
    ("Profile", "http://localhost:3000/profile")
]

def run():
    screenshots = []
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1440, "height": 900})
        
        for name, url in URLS:
            print(f"Capturing {name} ({url})...")
            try:
                page.goto(url, wait_until="networkidle", timeout=15000)
                # wait a little bit for animations
                page.wait_for_timeout(2000)
                filename = f"{name}.png"
                page.screenshot(path=filename, full_page=True)
                screenshots.append(filename)
                print(f"Saved {filename}")
            except Exception as e:
                print(f"Failed to capture {url}: {e}")
        
        browser.close()
        
    print("Stitching screenshots into a single collage...")
    if not screenshots:
        print("No screenshots taken.")
        return
        
    images = [Image.open(s) for s in screenshots]
    
    target_width = 800
    scaled_images = []
    for img in images:
        w_percent = (target_width / float(img.size[0]))
        h_size = int((float(img.size[1]) * float(w_percent)))
        scaled_images.append(img.resize((target_width, h_size), Image.Resampling.LANCZOS))
    
    padding = 40
    total_width = (target_width * len(scaled_images)) + (padding * (len(scaled_images) + 1))
    max_height = max(img.size[1] for img in scaled_images) + padding * 2
    
    collage = Image.new('RGB', (total_width, max_height), color=(15, 15, 20))
    
    x_offset = padding
    y_offset = padding
    for img in scaled_images:
        collage.paste(img, (x_offset, y_offset))
        x_offset += target_width + padding
        
    out_path = r"C:\Users\LENOVO\.gemini\antigravity\brain\547ca8ce-0ffc-4e2a-be72-2d5a9e84a2fd\artifacts\collage_screenshots.png"
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    
    collage.save(out_path)
    print(f"Saved collage to {out_path}")

if __name__ == "__main__":
    run()
