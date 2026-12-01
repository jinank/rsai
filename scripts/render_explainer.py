"""Render the narrated portfolio walkthrough from four temporary WAV clips."""
import math
import subprocess
import tempfile
import wave
from functools import lru_cache
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

W, H, FPS = 1280, 720, 24
ink, grey, coral, plum = '#201d21', '#615d61', '#dc5036', '#733b61'
tmp = Path(tempfile.gettempdir())
out = Path('media/rethinksoft-ai-explainer.mp4')
out.parent.mkdir(exist_ok=True)
stages = ['The brief', 'Marketplace', 'Website studio', 'Export']
titles = [('A portfolio', 'for Mira.'), ('Pick a', 'template.'), ('Make it', 'personal.'), ('Take your', 'site with you.')]
captions = [
    ['Mira needs a portfolio before her next client call.', 'She starts with Rethinksoft AI.'],
    ['Browse the website starters in the marketplace.', 'Choose Custom Portfolio to open the editor.'],
    ['Set the website name and headline.', 'Choose an accent color and see the preview update.'],
    ['Download the page as index.html.', 'Open it locally, edit the source, or upload it to a web host.'],
]

@lru_cache(None)
def font(size, family='segoeui'):
    return ImageFont.truetype('C:/Windows/Fonts/' + family + '.ttf', size)

def frame(k, t, length):
    im = Image.new('RGB', (W,H), '#f8f6f2')
    d = ImageDraw.Draw(im)
    def txt(x,y,s,size=20,color=ink,f='segoeui'):
        d.text((x,y),s,font=font(size,f),fill=color,anchor='lt')
    def box(x,y,w,h,color,rad=12,edge=None):
        d.rounded_rectangle((x,y,x+w,y+h),rad,fill=color,outline=edge,width=1)
    txt(58,38,'Rethinksoft',29,ink,'segoeuib')
    txt(213,41,'AI',22,coral)
    txt(995,45,'PRODUCT WALKTHROUGH',15,grey,'consola')
    d.line((58,92,1222,92), fill='#d7d1cb')
    move = int(16*(1-min(1,t/.55))**2)
    txt(60,188+move,stages[k].upper(),18,coral,'consola')
    for i,s in enumerate(titles[k]):
        txt(55,239+i*65+move,s,61,ink,'georgia')
    for i in range(4):
        box(60+i*40,437,31,4,coral if i==k else '#d3cec7',2)
    box(510,136,712,378,'#fffeff',16,'#d0cbc8')
    txt(536,161,['Project brief','Template marketplace','Website studio','Website studio'][k],19,ink,'segoeuib')
    d.line((511,200,1220,200),fill='#e5e1df')
    if k==0:
        txt(550,236,'CLIENT NOTES',15,grey,'consola')
        txt(548,278,'A home for my work',42,plum,'georgia')
        txt(550,356,'A simple site to share design projects',23)
        txt(550,390,'before the next client call.',23)
        txt(550,455,'Mira  /  Independent designer',18,grey)
    if k==1:
        for i,(label,sub,bg) in enumerate([('Custom Portfolio','Selected work','#f2e7ee'),('Sales CRM','Sales pipeline','#eeeaf5'),('Cricket Live','Scores and news','#e1eee4')]):
            y=218+i*91
            box(535,y,659,76,bg,8,plum if i==0 and t>1.2 else None)
            txt(555,y+12,label,24,ink,'segoeuib')
            txt(555,y+46,sub,16,grey)
            if i==0 and t>1.2: txt(1083,y+25,'Open  →',20,plum)
    if k==2:
        name='Studio Mira'[:int(12*t)+1]
        head='Design in print'[:max(0,int(12*(t-1.3)))]
        preview_color=plum if t>3.2 else '#384b38'
        for j,(label,value) in enumerate([('Website name',name),('Headline',head),('Accent color','')]):
            y=227+j*83
            txt(533,y,label,15,grey)
            box(533,y+25,183,39,'#fafafa',5,'#d7d2d4')
            txt(542,y+34,value,18)
            if j==2: box(544,y+34,50,20,preview_color,3)
        box(738,223,458,265,'#faf8f5',5)
        txt(759,246,name,18,ink,'segoeuib')
        txt(756,309,head,45,preview_color,'georgia')
        for j,s in enumerate(['Identity study','Editorial design']):
            x=759+j*208
            box(x,406,194,54,'white',2)
            d.line((x,406,x+194,406),fill=preview_color,width=3)
            txt(x+10,427,s,17)
    if k==3:
        box(544,236,200,51,ink,7)
        txt(560,250,'Download HTML ↓',19,'white','segoeuib')
        if t>.85:
            box(545,312,640,156,'#f1eaf0',10)
            txt(570,338,'index.html',37,plum,'georgia')
            txt(570,401,'Studio Mira  /  Design in print',22)
    box(0,558,1280,162,ink,0)
    txt(60,591,captions[k][0],30,'#fffcf9','segoeuib')
    txt(60,638,captions[k][1],24,'#e5ddd9')
    d.rectangle((0,714,int(W*(k+t/length)/4),719),fill=coral)
    return im

audio = bytearray()
lengths = []
for i in range(4):
    with wave.open(str(tmp/f'rsai-explain-v3-{i}.wav')) as w:
        rate, width, ch = w.getframerate(), w.getsampwidth(), w.getnchannels()
        n = w.getnframes()
        frames = math.ceil((n/rate+1)*FPS)
        pre = round(rate*.32)
        audio.extend(bytes(pre*width*ch) + w.readframes(n) + bytes((round(frames*rate/FPS)-pre-n)*width*ch))
        lengths.append(frames)
with tempfile.TemporaryDirectory() as folder:
    wav = Path(folder)/'voice.wav'
    with wave.open(str(wav),'wb') as w:
        w.setparams((ch,width,rate,0,'NONE','not compressed'))
        w.writeframes(audio)
    cmd = ['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-i',str(wav),'-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-movflags','+faststart',str(out)]
    with subprocess.Popen(cmd,stdin=subprocess.PIPE) as process:
        for k,frames in enumerate(lengths):
            for f in range(frames):
                process.stdin.write(frame(k,f/FPS,frames/FPS).tobytes())
        process.stdin.close()
        if process.wait(): raise RuntimeError('Video encoding failed')
