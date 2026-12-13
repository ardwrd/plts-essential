"""PLTS Essential Mobile Hero — faithful editorial crop (720x1460).

Uses the approved 1440x650 image. Subject/face/wardrobe/net/chair pixels
are retained exactly from a 720x650 crop. Upper negative space is built
from the pink background of the same photograph, not AI generation.
"""
from pathlib import Path
from PIL import Image

root=Path(__file__).resolve().parents[1]
source=root/"public/hero-banner.webp"
target=root/"public/hero-mobile.webp"
width,height=720,1460
with Image.open(source) as original:
    src=original.convert("RGB")
assert src.size == (1440,650), f"Unexpected hero size: {src.size}"
background=src.crop((0,0,720,650)).resize((width,height),Image.Resampling.BICUBIC)
foreground=src.crop((720,0,1440,650))
top=height-650
for i in range(650):
    line=foreground.crop((0,i,width,i+1))
    if i<95:
        under=background.crop((0,top+i,width,top+i+1))
        line=Image.blend(under,line,(i/95)**1.85)
    background.paste(line,(0,top+i))
background.save(target,"WEBP",quality=95,method=6)
assert target.stat().st_size>50000
print(f"Mobile banner ready: {target} ({width}x{height}, {target.stat().st_size} bytes)")
