# Icône du raccourci Windows : blender/bureau.png -> public/icones/cap-comete.ico (Python avec Pillow)
# Avant : blender -b --factory-startup --python blender/icones.py -- bureau
import os
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
im = Image.open(os.path.join(R, 'blender', 'bureau.png')).convert('RGBA')
im = im.crop(im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox())  # plein cadre : lisible en petit
c = max(im.size); carre = Image.new('RGBA', (c, c)); carre.paste(im, ((c - im.width) // 2, (c - im.height) // 2))
T = [256, 128, 64, 48, 32, 24, 16]
vues = [carre.resize((t, t), Image.LANCZOS) for t in T]
vues[0].save(os.path.join(R, 'public', 'icones', 'cap-comete.ico'), sizes=[(t, t) for t in T], append_images=vues[1:], bitmap_format='bmp')
