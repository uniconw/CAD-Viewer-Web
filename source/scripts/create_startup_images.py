"""Generate Arch Note.'s native launch stills from the same small vector mark."""
from PIL import Image, ImageDraw
from pathlib import Path
root=Path(__file__).resolve().parents[1]/'public/startup';root.mkdir(parents=True,exist_ok=True)
# CSS screen sizes for common iPad classes, DPR 2; both orientations.
sizes=[(768,1024),(810,1080),(820,1180),(834,1194),(834,1210),(744,1133),(1024,1366),(1032,1376)]
for sw,sh in sizes:
 for orientation in ('portrait','landscape'):
  w,h=(sw*2,sh*2) if orientation=='portrait' else (sh*2,sw*2)
  im=Image.new('RGB',(w,h),'#181818');d=ImageDraw.Draw(im)
  scale=4.4;ox=w/2-7*scale;oy=h/2-8*scale
  for line in [[(2,14),(2,2),(12,2),(12,11),(8,11),(8,14)],[(2,7),(12,7)],[(6,7),(6,14)],[(8,2),(8,7)]]:
   d.line([(round(ox+x*scale),round(oy+y*scale)) for x,y in line],fill='#ffb13b',width=5,joint='curve')
  im.save(root/f'ipad-{sw}x{sh}-{orientation}.png',optimize=True)
