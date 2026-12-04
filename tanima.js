/* Aksi · Tanıma: canvas karesinde insan, tekne, araç vb. (MediaPipe EfficientDet-Lite2, tamamen cihazda). */
(()=>{
/* Dosyalar bu sitede (tanima/ klasörü; MediaPipe 0.10.14, Apache 2.0): dış adres engelli ağlarda da yüklenir. */
const KOK=new URL('tanima/',document.currentScript.src).href;
const MODEL=KOK+'efficientdet_lite2_int8.tflite';
const AD={person:['İnsan','#ff5a5a'],boat:['Gemi/Tekne','#4fc3ff'],car:['Araba','#ffbf5e'],truck:['Kamyon','#ffbf5e'],bus:['Otobüs','#ffbf5e'],motorcycle:['Motosiklet','#ffbf5e'],bicycle:['Bisiklet','#ffbf5e'],bird:['Kuş','#36d39a'],dog:['Köpek','#36d39a'],cat:['Kedi','#36d39a']};
let p=null,det=null;
function yukle(){return p||(p=(async()=>{const m=await import(KOK+'vision_bundle.mjs');
  const fs=await m.FilesetResolver.forVisionTasks(KOK+'wasm');
  det=await m.ObjectDetector.createFromOptions(fs,{baseOptions:{modelAssetPath:MODEL},runningMode:'IMAGE',scoreThreshold:.3,maxResults:15,categoryAllowlist:Object.keys(AD)})})().catch(e=>{p=null;throw e}))}
/* Küçük/uzak nesneler için sırayla tam kare ve büyütülmüş parçalar taranır: [x,y,genişlik] oranı */
const BOLGE=[[0,0,1],[0,.35,.5],[.25,.35,.5],[.5,.35,.5],[.25,.5,.5]];
const ESIK={person:.4};
const ortus=(a,b)=>{const w=Math.min(a.originX+a.width,b.originX+b.width)-Math.max(a.originX,b.originX),h=Math.min(a.originY+a.height,b.originY+b.height)-Math.max(a.originY,b.originY);
  return w>0&&h>0?w*h/Math.min(a.width*a.height,b.width*b.height):0};
function tara(kare,W,H,k){const [bx,by,o]=BOLGE[k],x=Math.round(bx*W),y=Math.round(by*H),w=Math.round(o*W),h=Math.round(o*H);
  kare.width=w;kare.height=h;kare.getContext('2d').drawImage(kare.kaynak,x,y,w,h,0,0,w,h);
  return det.detect(kare).detections.filter(d=>d.categories[0].score>=(ESIK[d.categories[0].categoryName]||.3))
    .map(d=>{const b=d.boundingBox;return{categories:d.categories,boundingBox:{originX:b.originX+x,originY:b.originY+y,width:b.width,height:b.height}}})}
function birlestir(l){const s=[];l.sort((a,b)=>b.categories[0].score-a.categories[0].score).forEach(d=>{if(!s.some(e=>ortus(d.boundingBox,e.boundingBox)>.6))s.push(d)});return s}
function boya(g,W,H,kutular){
    /* görüntü kutuya esnetildiği için yazı boyu ekrandaki boya göre */
    const cw=g.canvas.clientWidth,ch=g.canvas.clientHeight,sx=cw?W/cw:1,sy=ch?H/ch:1,fy=11*sy;
    g.save();g.font='600 '+fy+'px system-ui,sans-serif';g.textBaseline='middle';g.textAlign='left';
    for(const d of kutular){const c=d.categories[0],a=AD[c.categoryName],b=d.boundingBox;if(!a)continue;
      g.strokeStyle=a[1];g.lineWidth=2*sx;g.strokeRect(b.originX,b.originY,b.width,b.height);
      const y=a[0]+' %'+Math.round(c.score*100),w=g.measureText(y).width+8*sx,h=15*sy,x=Math.max(0,Math.min(b.originX,W-w)),yy=b.originY>h?b.originY-h:b.originY;
      g.fillStyle=a[1];g.fillRect(x,yy,w,h);g.fillStyle='#05060d';g.fillText(y,x+4*sx,yy+h/2)}
    g.restore()}
/* Kamera başına bir izleyici. ciz(): kare çizildikten hemen sonra, üst yazılardan önce çağrılmalı. */
function izle(hataBildir){const kopya=document.createElement('canvas');let son=0,sira=0,hata=0;const sonuc=[];
  return{ciz(g,W,H){const n=performance.now();
    if(!det){if(n-hata>15000)yukle().catch(e=>{hata=performance.now();if(hataBildir)hataBildir(e)})}
    else if(n-son>450){son=n;const k=sira++%BOLGE.length;try{kopya.kaynak=g.canvas;sonuc[k]={t:performance.now(),l:tara(kopya,W,H,k)}}catch(e){sonuc[k]=null}}
    const kutular=birlestir(sonuc.flatMap(a=>a&&n-a.t<3200?a.l:[]));if(!kutular.length)return;
    boya(g,W,H,kutular)}}}
/* Güçlü model (RF-DETR Nano): işçi tek, kareler sırayla */
let isci=null,mesgul=false,bekleyen=null;
function guclu(bildir){if(isci)return;isci=new Worker(KOK+'rf/isci.js',{type:'module'});
  isci.onmessage=e=>{const d=e.data;if(d.hazir)return bildir&&bildir({hazir:1});mesgul=false;if(d.sonuc&&bekleyen){bekleyen(d.sonuc)}bildir&&bildir(d)};
  isci.onerror=e=>{mesgul=false;bildir&&bildir({hata:e.message||'işçi açılamadı'})}}
function izleGuclu(bildir){guclu(bildir);let son={t:0,l:[]};
  return{ciz(g,W,H){if(!mesgul){mesgul=true;createImageBitmap(g.canvas).then(b=>{bekleyen=l=>son={t:performance.now(),l};isci.postMessage({kare:b},[b])}).catch(()=>mesgul=false)}
    if(performance.now()-son.t<4000)boya(g,W,H,son.l)}}}
window.AksiTanima={izle,izleGuclu,yukle};
})();
