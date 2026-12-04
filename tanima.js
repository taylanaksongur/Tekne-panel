/* Aksi · Tanıma: canvas karesinde insan, tekne, araç vb. (MediaPipe EfficientDet-Lite2, tamamen cihazda). */
(()=>{
const SURUM='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const MODEL='https://storage.googleapis.com/mediapipe-models/object_detector/efficientdet_lite2/int8/1/efficientdet_lite2.tflite';
const AD={person:['İnsan','#ff5a5a'],boat:['Gemi/Tekne','#4fc3ff'],car:['Araba','#ffbf5e'],truck:['Kamyon','#ffbf5e'],bus:['Otobüs','#ffbf5e'],motorcycle:['Motosiklet','#ffbf5e'],bicycle:['Bisiklet','#ffbf5e'],bird:['Kuş','#36d39a'],dog:['Köpek','#36d39a'],cat:['Kedi','#36d39a']};
let p=null,det=null;
function yukle(){return p||(p=(async()=>{const m=await import(SURUM+'/vision_bundle.mjs');
  const fs=await m.FilesetResolver.forVisionTasks(SURUM+'/wasm');
  det=await m.ObjectDetector.createFromOptions(fs,{baseOptions:{modelAssetPath:MODEL},runningMode:'IMAGE',scoreThreshold:.4,maxResults:12,categoryAllowlist:Object.keys(AD)})})().catch(e=>{p=null;throw e}))}
/* Kamera başına bir izleyici. ciz(): kare çizildikten hemen sonra, üst yazılardan önce çağrılmalı. */
function izle(hataBildir){const kopya=document.createElement('canvas');let son=0,kutular=[],t=0,hata=0;
  return{ciz(g,W,H){const n=performance.now();
    if(!det){if(n-hata>15000)yukle().catch(e=>{hata=performance.now();if(hataBildir)hataBildir(e)})}
    else if(n-son>700){son=n;try{kopya.width=W;kopya.height=H;kopya.getContext('2d').drawImage(g.canvas,0,0);
      kutular=det.detect(kopya).detections;t=n}catch(e){kutular=[]}}
    if(n-t>2500)return;
    /* görüntü kutuya esnetildiği için yazı boyu ekrandaki boya göre */
    const r=g.canvas.getBoundingClientRect(),sx=r.width?W/r.width:1,sy=r.height?H/r.height:1,fy=11*sy;
    g.save();g.font='600 '+fy+'px system-ui,sans-serif';g.textBaseline='middle';g.textAlign='left';
    for(const d of kutular){const c=d.categories[0],a=AD[c.categoryName],b=d.boundingBox;if(!a)continue;
      g.strokeStyle=a[1];g.lineWidth=2*sx;g.strokeRect(b.originX,b.originY,b.width,b.height);
      const y=a[0]+' %'+Math.round(c.score*100),w=g.measureText(y).width+8*sx,h=15*sy,x=Math.max(0,Math.min(b.originX,W-w)),yy=b.originY>h?b.originY-h:b.originY;
      g.fillStyle=a[1];g.fillRect(x,yy,w,h);g.fillStyle='#05060d';g.fillText(y,x+4*sx,yy+h/2)}
    g.restore()}}}
window.AksiTanima={izle,yukle};
})();
