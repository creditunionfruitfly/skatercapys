"""Compress a linear RGB irradiance atlas after Cycles."""
import sys
from pathlib import Path
from PIL import Image, ImageFilter

cache=Path(sys.argv[1])
im=Image.frombytes('RGB',(1024,1024),(cache/'sun.rgb').read_bytes())
im.filter(ImageFilter.GaussianBlur(.8)).save(cache/'sun.webp',quality=92,method=5)
