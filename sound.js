// Лес, чаши и дождь создаёт само приложение. Глюкофон и калимба записаны для «Волны»: 80 секунд по кругу без шва
const Sound=(()=>{
let ac,out,bed,timer,kind='',onfail=()=>{};
const NAMES={forest:'Лес',tongue:'Глюкофон',kalimba:'Калимба',bowls:'Чаши',rain:'Дождь',off:'Тихо'};
function init(){
  if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;ac=new C();out=ac.createGain();out.connect(ac.destination)}
  if(ac.state!=='running')ac.resume().catch(()=>{});
  return true}
// Мелодия загружается и распаковывается заранее, чтобы звучать сразу после нажатия
const tunes={};
function load(k){
  return tunes[k]||(tunes[k]=(async()=>{
    const r=await fetch(`music-${k}.mp3`);if(!r.ok)throw 0;
    const raw=await r.arrayBuffer(),O=window.OfflineAudioContext||window.webkitOfflineAudioContext;
    return new Promise((y,n)=>new O(2,1,44100).decodeAudioData(raw,y,n))})().catch(e=>{delete tunes[k];throw e}))}
const TUNES=['tongue','kalimba'],warm=k=>TUNES.includes(k)?load(k).catch(()=>{}):Promise.resolve();
function noise(brown){
  const n=ac.sampleRate*6,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);let l=0;
  for(let i=0;i<n;i++){const w=Math.random()*2-1;if(brown){l=(l+.02*w)/1.02;d[i]=l*3.5}else d[i]=w}
  const f=ac.sampleRate>>1;for(let i=0;i<f;i++){const k=i/f;d[i]=d[i]*Math.sqrt(k)+d[n-f+i]*Math.sqrt(1-k)}
  const s=ac.createBufferSource();s.buffer=b;s.loop=true;s.loopEnd=(n-f)/ac.sampleRate;return s}
function filt(type,f,q=.7){const x=ac.createBiquadFilter();x.type=type;x.frequency.value=f;x.Q.value=q;return x}
function tone(f,t,len,vol,to){
  const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(g).connect(to);o.start(t);o.stop(t+len+.05)}
function bowl(f,vol,len,to,at=0){const t=ac.currentTime+at;[[1,1],[2.71,.35],[5.1,.12],[1.004,.6]].forEach(([k,v])=>tone(f*k,t,len/Math.sqrt(k),vol*v,to))}
function bird(to){
  const t=ac.currentTime+.05,b=2300+Math.random()*1500,n=2+Math.random()*4|0;
  for(let i=0;i<n;i++){const o=ac.createOscillator(),g=ac.createGain(),s=t+i*.17;
    o.frequency.setValueAtTime(b,s);o.frequency.exponentialRampToValueAtTime(b*(1.12+Math.random()*.25),s+.06);o.frequency.exponentialRampToValueAtTime(b*.95,s+.12);
    g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.022,s+.03);g.gain.linearRampToValueAtTime(0,s+.13);
    o.connect(g).connect(to);o.start(s);o.stop(s+.15)}}
function stop(){
  clearTimeout(timer);kind='';
  if(bed){const b=bed;bed=null;b.g.gain.setTargetAtTime(0,ac.currentTime,.2);setTimeout(()=>{b.src.forEach(s=>{try{s.stop()}catch(e){}});b.g.disconnect()},2500)}}
function play(k){
  if(k===kind&&bed)return;
  // «Тихо» не мешает музыке из другого приложения на iPhone
  try{if(navigator.audioSession)navigator.audioSession.type=k==='off'?'ambient':'playback'}catch(e){}
  if(!init())return;stop();if(k==='off')return;kind=k;
  const g=ac.createGain(),src=[];g.gain.value=0;g.gain.setTargetAtTime(1,ac.currentTime,TUNES.includes(k)?.05:.3);g.connect(out);bed={g,src};
  if(TUNES.includes(k))(async()=>{
    const me=bed;
    try{
      const b=await load(k);
      if(bed!==me)return;
      const s=ac.createBufferSource(),v=ac.createGain();s.buffer=b;s.loop=true;s.loopStart=1;s.loopEnd=81;v.gain.value=.8;
      s.connect(v).connect(g);g.gain.cancelScheduledValues(0);g.gain.setValueAtTime(0,ac.currentTime);g.gain.linearRampToValueAtTime(1,ac.currentTime+.15);s.start();src.push(s)
    }catch(e){if(bed===me){stop();onfail(k)}}})();
  if(k==='forest'){
    const s=noise(true),v=ac.createGain(),l=ac.createOscillator(),a=ac.createGain();v.gain.value=.3;l.frequency.value=.07;a.gain.value=.14;
    l.connect(a).connect(v.gain);s.connect(filt('lowpass',900)).connect(v).connect(g);s.start();l.start();src.push(s,l);
    const next=()=>{bird(g);timer=setTimeout(next,2500+Math.random()*7000)};timer=setTimeout(next,1500)}
  if(k==='rain'){
    const s=noise(false),h=filt('highpass',900),v=ac.createGain(),r=noise(true),w=ac.createGain();v.gain.value=.035;w.gain.value=.22;
    s.connect(h).connect(filt('lowpass',6500)).connect(v).connect(g);r.connect(w).connect(g);s.start();r.start();src.push(s,r)}
  if(k==='bowls'){
    const F=[146.8,174.6,196,220,261.6,293.7];let i=0;
    const next=()=>{bowl(F[i=(i+1+(Math.random()*4|0))%6],.075,9,g);timer=setTimeout(next,4200+Math.random()*2600)};next()}}
return{NAMES,play,warm,warmAll:()=>TUNES.reduce((p,k)=>p.then(()=>warm(k)),Promise.resolve()),stop,init,set onfail(f){onfail=f},
  chime(){if(init())bowl(523.3,.04,3.5,out)},
  end(){if(init()){bowl(392,.07,6,out);bowl(523.3,.06,7,out,1.4)}},
  suspend(){ac&&ac.suspend().catch(()=>{})},resume(){ac&&ac.resume().catch(()=>{})}}
})();
