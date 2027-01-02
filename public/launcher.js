// The games page. In a browser it is a list with a share button. Installed, it is a launcher: no zoom, no bouncing, records, news about new games
{
const app=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;
const main=document.querySelector('main'),tiles=[...main.querySelectorAll('a')],slug=a=>a.getAttribute('href').replace('/',''),$=id=>document.getElementById(id);
const load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};

const share=$('share'),label=share.querySelector('span');
const data={title:'qwertyCODE games',text:'Small free games, no ads, they work offline',url:'https://qwertycode.github.io/games/'};
share.hidden=!(navigator.share||navigator.clipboard);
share.onclick=async()=>{
  window.goatcounter?.count?.({path:'launcher-share',title:'Share the games page',event:true});
  if(navigator.share)return navigator.share(data).catch(()=>{});
  try{await navigator.clipboard.writeText(data.url);label.textContent='Link copied';setTimeout(()=>label.textContent='Share',2000)}catch{}};

// the address is put together here, so simple spam bots do not find it in the page
const mail=$('mail');mail.href='mailto:'+['yur.tepliukh','gmail.com'].join('@')+'?subject='+encodeURIComponent('qwertyCODE games');mail.hidden=false;

if(app){
  document.querySelector('meta[name=viewport]').content='width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';
  for(const t of['gesturestart','contextmenu','dragstart'])document.addEventListener(t,e=>e.preventDefault());
  // the page itself never moves, only a list that is longer than the screen
  document.addEventListener('touchmove',e=>{if(e.touches.length>1||!main.contains(e.target)||main.scrollHeight<=main.clientHeight)e.preventDefault()},{passive:false});

  // records are in the same browser storage the games use
  const sum=o=>Object.values(o||{}).reduce((a,b)=>a+(+b||0),0);
  const record={
    'pug-walks-human':()=>{const n=Object.values(load('pug-walks-human')?.stars||{}).flat().filter(Boolean).length;return n&&`★ ${n} of 30`},
    'no-you-cant':()=>{const n=+load('no-you-cant')?.best;return n&&`Best streak ${n}`},
    'wobbly-penguin':()=>{const n=sum(Object.values(load('wobbly-penguin')||{}).map(l=>l?.s));return n&&`★ ${n}`},
    'last-car-running':()=>{const n=+load('lastcar-streak');return n&&`Best streak ${n}`}};
  for(const a of tiles)a.querySelector('div').append(document.createElement('small'));

  // NEW marks every game not played yet. The button at the top only announces a game that was not here on the last visit
  const list=k=>{const v=load(k);return Array.isArray(v)?v:null};
  let known=list('launcher-known'),opened=list('launcher-opened')||[],leaving=false;
  if(!known)save('launcher-known',known=tiles.map(slug));
  const news=$('news');
  const draw=()=>{
    leaving=false;
    for(const a of tiles){const r=record[slug(a)]?.();a.querySelector('small').textContent=r||'\u00a0';a.classList.toggle('new',!r&&!opened.includes(slug(a)))}
    const a=tiles.find(a=>!known.includes(slug(a)));news.hidden=!a;
    if(a){news.querySelector('b').textContent=a.querySelector('h2').textContent;news.onclick=()=>a.click()}};
  // on iOS the game takes the place of this page in the history, or a swipe from the edge would leave the game
  const ios=/iPhone|iPod|iPad/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
  for(const a of tiles)a.addEventListener('click',e=>{
    leaving=true;const s=slug(a);if(!known.includes(s))save('launcher-known',known=[...known,s]);if(!opened.includes(s))save('launcher-opened',opened=[...opened,s]);
    if(ios){e.preventDefault();location.replace(a.href)}});
  addEventListener('pageshow',draw);draw();

  // look for new games whenever the launcher comes back to the screen, and show them at once
  const sw=navigator.serviceWorker;
  if(sw){
    let had=!!sw.controller;
    sw.addEventListener('controllerchange',()=>{if(had&&!leaving)location.reload();had=true});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)sw.getRegistrations().then(l=>l.forEach(r=>r.update().catch(()=>{}))).catch(()=>{})})}
}
}
