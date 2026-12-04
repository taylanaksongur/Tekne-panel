/* RF-DETR Nano (Apache 2.0) int8, onnxruntime-web (MIT). İşçide çalışır, sayfa donmaz. */
import * as ort from './ort.wasm.min.mjs';
ort.env.wasm.wasmPaths=new URL('./',import.meta.url).href;ort.env.wasm.numThreads=1;
const N=384,ORT=[.485,.456,.406],SAP=[.229,.224,.225],SINIF={1:'person',2:'bicycle',3:'car',4:'motorcycle',6:'bus',8:'truck',9:'boat',16:'bird',17:'cat',18:'dog'};
const oturum=ort.InferenceSession.create(new URL('rfdetr-nano-int8.onnx',import.meta.url).href);
const cv=new OffscreenCanvas(N,N),g=cv.getContext('2d',{willReadFrequently:true});
oturum.then(()=>postMessage({hazir:1}),e=>postMessage({hata:String(e.message||e)}));
onmessage=async e=>{try{const s=await oturum,b=e.data.kare,W=b.width,H=b.height,t=performance.now();
  g.drawImage(b,0,0,N,N);b.close();const d=g.getImageData(0,0,N,N).data,x=new Float32Array(3*N*N);
  for(let i=0;i<N*N;i++)for(let c=0;c<3;c++)x[c*N*N+i]=(d[i*4+c]/255-ORT[c])/SAP[c];
  const o=await s.run({[s.inputNames[0]]:new ort.Tensor('float32',x,[1,3,N,N])});
  const k=o.dets.data,l=o.labels.data,S=o.labels.dims[2],sonuc=[];
  for(let q=0;q<o.labels.dims[1];q++){let en=-1e9,c=0;for(let j=0;j<S;j++)if(l[q*S+j]>en){en=l[q*S+j];c=j}
    const p=1/(1+Math.exp(-en)),ad=SINIF[c];if(!ad||p<.3)continue;
    const [cx,cy,w,h]=k.subarray(q*4,q*4+4);sonuc.push({categories:[{categoryName:ad,score:p}],boundingBox:{originX:(cx-w/2)*W,originY:(cy-h/2)*H,width:w*W,height:h*H}})}
  postMessage({sonuc,ms:Math.round(performance.now()-t)})}catch(x){postMessage({hata:String(x.message||x)})}};
