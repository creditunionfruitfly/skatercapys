"""Prepare tileable, diffuse-only Poly Haven scans with Pillow and Basis Universal."""
from pathlib import Path
from PIL import Image, ImageStat, ImageFilter, ImageChops
from subprocess import run
from urllib.request import urlretrieve
import sys

root = Path(__file__).resolve().parent/'textures'
root.mkdir(exist_ok=True)
cache = Path(sys.argv[1])
cache.mkdir(exist_ok=True)
# Midtone targets under the white point of this stage's lightmap.
plates = {
    'deck': ('weathered_brown_planks',(210,172,130)),
    'ply': ('plywood',(225,172,118)),
    'slat': ('blue_painted_planks',(101,174,166)),
    'bamboo': ('bamboo_wall_02',(228,192,136)),
    'hull': ('rusty_metal_03',(245,164,91)),
    'roof': ('rusty_corrugated_iron',(196,100,68)),
    'timber': ('worn_planks',(209,176,134)),
}


def encode(name, image, source):
    # A documented GPU master per plate, with a WebP variant for the decoder-free GLB.
    file = root/(name+'.ktx2')
    png = cache/(name+'.png')
    image.save(png)
    image.save(cache/(name+'.webp'),quality=88,method=6)
    run(['basisu','-ktx2','-uastc','-uastc_level','1','-mipmap','-file',str(png),'-output_file',str(file)],check=True)
    Path(str(file)+'.prov.yaml').write_text(f"""source: {source}
tool: Pillow and Basis Universal 1.16.3
date: 2026-12-12
license: CC0-1.0
author_role: environment
notes: Poly Haven, diffuse-only 1K scan. Compensated broad lighting gradients and matched the yard palette. https://polyhaven.com/license
""")


for key,(asset,target) in plates.items():
    src = cache/(asset+'.jpg')
    if not src.exists():
        urlretrieve(f'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/1k/{asset}/{asset}_diff_1k.jpg',src)
    scan = Image.open(src).convert('RGB').resize((1024,1024),Image.Resampling.LANCZOS)
    # Use periodic padding to keep the edge of the filtered image seamless.
    repeat = Image.new('RGB',(3072,3072))
    for i in range(3):
        for j in range(3):
            repeat.paste(scan,(i*1024,j*1024))
    broad = repeat.filter(ImageFilter.GaussianBlur(92)).crop((1024,1024,2048,2048))
    channels = []
    for c,b,level,mean in zip(scan.split(),broad.split(),target,ImageStat.Stat(scan).mean):
        contrast = max(1.1,min(1.65,level/mean))
        channels.append(ImageChops.subtract(c,b,1/contrast,level))
    encode(key,Image.merge('RGB',channels),f'https://polyhaven.com/a/{asset}')
