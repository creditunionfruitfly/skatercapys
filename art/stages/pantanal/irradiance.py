"""Pack Cycles bake into the linear WebP lightmap loaded by wildlife.ts."""
from array import array
from ast import literal_eval
from pathlib import Path
from PIL import Image, ImageFilter
import sys

cache = Path(sys.argv[1])
with (cache/'sun.npy').open('rb') as f:
    # Uncompressed NumPy 1.0 from Blender, also readable on a standalone Pillow installation.
    assert f.read(8)==b'\x93NUMPY\x01\x00'
    spec = literal_eval(f.read(int.from_bytes(f.read(2),'little')).decode())
    assert spec['shape']==(2048,2048,3) and spec['descr']=='<f4'
    samples = array('f')
    samples.fromfile(f,2048*2048*3)
    data = bytes(min(255,max(0,round(v*198+48))) for v in samples)
im = Image.frombytes('RGB',(2048,2048),data)
im.filter(ImageFilter.GaussianBlur(1.35)).save(cache/'sun.webp',quality=94,method=5)

(Path(__file__).parent/'textures'/'sun.webp').write_bytes((cache/'sun.webp').read_bytes())
