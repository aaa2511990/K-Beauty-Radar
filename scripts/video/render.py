from PIL import Image,ImageDraw,ImageFont,ImageOps
ink='#092e29'; mint='#baffcd'; white='#ffffff'
for i,lines in enumerate([('Same product.','Different total?'),('First check: is the','size really the same?'),('Then add shipping.','The total can flip.'),('Compare the final','total, not the sticker.'),('Do you check shipping','before buying?')]):
 im=Image.new('RGB',(1080,1920),ink); d=ImageDraw.Draw(im)
 def box(x,y,w,h,c,r=30):d.rounded_rectangle((x,y,x+w,y+h),r,c)
 def label(x,y,t,s,c=white):
  while True:
   f=ImageFont.truetype('DejaVuSans-Bold.ttf',s)
   if f.getlength(t)<845:break
   s-=1
  d.text((x,y),t,font=f,fill=c,anchor='lm')
 if i in (0,4):
  im.paste(ImageOps.fit(Image.open('s'+str(int(i==4))),(1080,1340),centering=(.5,0)),(0,0))
  grad=Image.new('RGB',(1080,330),ink)
  im.paste(grad,(0,1010),Image.linear_gradient('L').resize(grad.size))
  box(76,175,220,72,ink);label(101,211,'AI model',34)
 else:
  label(80,260,'K-BEAUTY RADAR',36,mint)
  label(80,407,['','Size check','Shipping','Final total'][i],91)
  box(75,550,840,600,'#f5fbf6',45)
  for j in range(2):
   y=700+j*210
   label(120,y,'Shop '+'AB'[j],37,ink)
   if i==1:
    box(350,y-55,95,110,'#aadaca',16);box(350,y-65,95,32,ink,8);label(493,y,'Same size',46,ink)
   else:
    w=[263,399][j];box(326,y-34,w,68,'#17816d',12);box(326+w,y-34,[266,57][j],68,'#ffad73',12)
    if i==3 and j:label(334,y+86,'Lower total',34,ink)
  if i>1:
   for x,c,t in [(120,'#17816d','Product'),(485,'#ffad73','Shipping')]:
    box(x,1054,32,32,c,8);label(x+49,1070,t,33,ink)
  label(85,1203,'Example (reconstructed)',32,mint)
 for k,t in enumerate(lines):label(78,1350+k*98,t,94 if not i else 76,[white,mint][k])
 for j in range(5):box(80+j*169,1570,147,8,mint if j<=i else '#38605a',4)
 im.save(f'{i}.png')

# Run here with Pillow, DejaVu Sans Bold and FFmpeg. s0 and s1 are the original stills.
import subprocess
with subprocess.Popen([
 'ffmpeg','-v','error','-n','-threads','1','-f','image2pipe','-framerate','24','-i','-',
 '-c:v','libx264','-threads','1','-preset','ultrafast','-tune','zerolatency','-pix_fmt','yuv420p',
 '-movflags','+faststart','EP03-revised.mp4'
],stdin=subprocess.PIPE) as encoder:
 from pathlib import Path
 for index,seconds in enumerate([2,3,3,3,4]):
  frame=Path(f'{index}.png').read_bytes()
  for _ in range(seconds*24):
   encoder.stdin.write(frame)
 encoder.stdin.close()
 if encoder.wait():
  raise RuntimeError('FFmpeg failed')
