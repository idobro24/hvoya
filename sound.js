// Лес, чаши и дождь создаёт само приложение. Глюкофон и калимба сочинены для «Волны», здесь море тише: 80 секунд по кругу без шва
const Sound=(()=>{
let ac,out,room,bed,timer,gust,kind='',onfail=()=>{};
const NAMES={forest:'Лес',tongue:'Глюкофон',kalimba:'Калимба',bowls:'Чаши',rain:'Дождь',off:'Тихо'};
// Звук никогда не обрывается на полуслове: сначала плавно затихает, потом останавливается
let nap,low0=false;
const fresh=()=>{out=ac.createGain();out.connect(ac.destination);room=null;low0=false};
function fade(v,sec){const g=out.gain,t=ac.currentTime;low0=!v;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(v,t+sec)}
function init(){
  if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;ac=new C();fresh()}
  clearTimeout(nap);if(ac.state!=='running')ac.resume().catch(()=>{});if(low0)fade(1,.35);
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
// Шелест листвы: тысячи коротких шорохов вместо ровного гула
function leaves(){
  const sr=ac.sampleRate,n=sr*11,b=ac.createBuffer(2,n,sr);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);
    for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*.035;
    for(let j=0;j<11*130;j++){const at=Math.random()*n|0,len=sr*(.004+Math.random()*.03)|0,a=Math.random()**2.5;
      for(let i=0;i<len;i++){const q=i/len;d[(at+i)%n]+=(Math.random()*2-1)*a*Math.min(1,q*6)*(1-q)**2}}}
  const s=ac.createBufferSource();s.buffer=b;s.loop=true;return s}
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
// Мягкие звуки для дыхания: плавное начало, без металла, с лёгким эхом. Высота каждый раз чуть другая, чтобы не звучало как сигнал
function air(){
  if(!room){
    const n=ac.sampleRate*1.8|0,b=ac.createBuffer(2,n,ac.sampleRate),c=ac.createConvolver(),w=ac.createGain();
    for(let h=0;h<2;h++){const d=b.getChannelData(h);let l=0;for(let i=0;i<n;i++){l+=.22*((Math.random()*2-1)-l);d[i]=l*Math.min(1,i/400)*(1-i/n)**3}}
    c.buffer=b;w.gain.value=.9;room=ac.createGain();room.connect(out);room.connect(c);c.connect(w).connect(out)}
  return room}
function voice(f,to,bend,at,up,len,vol,type='sine'){
  const t=ac.currentTime+.02+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;
  o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+bend);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+up);g.gain.setTargetAtTime(0,t+up,len/5);
  o.connect(g).connect(air());o.start(t);o.stop(t+up+len*2)}
const near=()=>.97+Math.random()*.06;
const SOFT={
  drop(h,v){const f=430*h*near();voice(f,f*2.1,.07,0,.008,.16,.16*v);voice(f*1.25,f*2.5,.06,.13+Math.random()*.03,.008,.12,.07*v)},
  cup(h,v){const f=392*h;[[1,1],[1.004,.7],[2.002,.1]].forEach(([k,a])=>voice(f*k,f*k,.1,0,.22,3.2,.07*a*v))},
  wood(h,v){const f=400*h*near();voice(f*1.22,f,.04,0,.006,.2,.2*v);voice(f*2.3,f*2,.03,0,.005,.07,.05*v)}};
function stop(){
  clearTimeout(timer);clearTimeout(gust);kind='';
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
    const s=leaves(),v=ac.createGain();v.gain.value=.18;
    s.connect(filt('highpass',1100)).connect(filt('highpass',700)).connect(filt('lowpass',5200)).connect(v).connect(g);s.start();src.push(s);
    // порывы разной силы, между ними почти тихо
    const blow=()=>{const up=Math.random()<.6,t=1+Math.random()*1.6;
      if(ac.state==='running')v.gain.setTargetAtTime(up?.28+Math.random()*.34:.09,ac.currentTime,up?t*.6:t);
      gust=setTimeout(blow,2200+Math.random()*3200)};gust=setTimeout(blow,900);
    const next=()=>{if(ac.state==='running')bird(g);timer=setTimeout(next,2500+Math.random()*7000)};timer=setTimeout(next,1500)}
  if(k==='rain'){
    const s=noise(false),h=filt('highpass',900),v=ac.createGain(),r=noise(true),w=ac.createGain();v.gain.value=.035;w.gain.value=.22;
    s.connect(h).connect(filt('lowpass',6500)).connect(v).connect(g);r.connect(w).connect(g);s.start();r.start();src.push(s,r)}
  if(k==='bowls'){
    const F=[146.8,174.6,196,220,261.6,293.7];let i=0;
    const next=()=>{if(ac.state!=='suspended')bowl(F[i=(i+1+(Math.random()*4|0))%6],.075,9,g);timer=setTimeout(next,4200+Math.random()*2600)};next()}}
return{NAMES,play,warm,warmAll:()=>TUNES.reduce((p,k)=>p.then(()=>warm(k)),Promise.resolve()),stop,init,set onfail(f){onfail=f},
  chime(){if(init())bowl(523.3,.04,3.5,out)},
  low(){if(init())bowl(392,.03,2.6,out)},
  // Смена пальцев: для мизинца звук выше, для большого пальца ниже. На вдохе тот же звук совсем тихо
  thumb(k){if(init())SOFT[k](.62,1)},pinky(k){if(init())SOFT[k](1,1)},soft(k){if(init())SOFT[k](.8,.3)},
  end(){if(init()){bowl(392,.07,6,out);bowl(523.3,.06,7,out,1.4)}},
  calm(){if(init())SOFT.cup(.75,1.3)},
  suspend(){if(!ac)return;fade(0,.3);clearTimeout(nap);nap=setTimeout(()=>ac.suspend().catch(()=>{}),380)},
  resume(){if(ac)init()},
  // Выход из занятия: всё, что ещё звучит, затихает и больше не доигрывает
  hush(){if(!ac)return;clearTimeout(nap);const o=out,quiet=low0||ac.state!=='running';if(!quiet)fade(0,.6);stop();setTimeout(()=>o.disconnect(),quiet?0:700);fresh()}}
})();
