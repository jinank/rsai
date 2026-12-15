import {execFileSync} from 'node:child_process'
import {writeFileSync,mkdirSync,copyFileSync} from 'node:fs'
import {lines} from './app/catalog.ts'
mkdirSync('public',{recursive:true})
mkdirSync('.local',{recursive:true})
for(const [i,name] of ['Eclipse','Afterglow','Boreal'].entries()){
copyFileSync('../autoreels/public/'+name+'.jpg','public/'+i+'.jpg')
for(const voice of ['slt','rms']){
for(const [j,line] of lines[0][i].entries()){
writeFileSync('.local/text.txt',line)
execFileSync('ffmpeg',['-v','error','-y','-i','public/'+i+'.jpg','-f','lavfi','-i','flite=textfile=.local/text.txt:voice='+voice,'-vf',"scale=1080:-1,zoompan=z='1.0+"+j+"*0.09+on*0.0007':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=120:s=540x960:fps=24,fade=in:0:9,fade=out:111:9",'-af','adelay=500:all=1,apad','-t','5','-c:v','libx264','-threads','4','-preset','veryfast','-crf','22','-pix_fmt','yuv420p','-c:a','aac','.local/'+j+'.mp4'])
}
writeFileSync('.local/list',"file 0.mp4\nfile 1.mp4")
execFileSync('ffmpeg',['-v','error','-y','-f','concat','-i','.local/list','-c','copy','-movflags','+faststart','public/'+i+voice+'.mp4'])
}}
