#!/usr/bin/env python3
# contact sheet from PNG stills: sheet.py DIR OUT [cols]
import sys, glob, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv)>3 else 2
fs = sorted(glob.glob(os.path.join(d,'*.png')))
tw = 1920//cols; th = tw*9//16
rows = (len(fs)+cols-1)//cols
S = Image.new('RGB',(tw*cols, th*rows),'black')
for i,f in enumerate(fs):
    im = Image.open(f).convert('RGB').resize((tw,th), Image.LANCZOS)
    S.paste(im, ((i%cols)*tw, (i//cols)*th))
    ImageDraw.Draw(S).text(((i%cols)*tw+6,(i//cols)*th+4), os.path.basename(f)[1:-4], fill=(255,255,0))
S.save(out, quality=90)
