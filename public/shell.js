// Shared by all games and the page that lists them (it has no data-game): visit counting, full screen, install, offline. Nothing here is needed to play.
{
const host=location.hostname,id=document.documentElement.dataset.game||'';
const onSite=host==='qwertycode.github.io',onItch=/(^|\.)itch\.(zone|io)$/.test(host);
const app=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches;
const iphone=/iPhone|iPod/.test(navigator.userAgent),touch=matchMedia('(pointer: coarse)').matches;

// The games page can be installed too, as a launcher. A game opened from it gets a button back: an installed app has none of its own
let hub=false;
try{hub=app&&sessionStorage.launcher==='1';if(app&&!id)sessionStorage.launcher='1'}catch{}

// GoatCounter: no cookies, only on the public pages. itch.io runs the game in a frame, so there it needs allow_frame and its own path
if(onSite||onItch){
  window.goatcounter={allow_frame:onItch,...(onItch?{path:`/itch/${id}`,title:`${document.title} on itch.io`}:{})};
  const s=document.createElement('script');s.async=true;s.dataset.goatcounter='https://qwertycode.goatcounter.com/count';s.src='https://gc.zgo.at/count.js';
  if(onSite&&app&&(id||!hub))s.onload=()=>window.goatcounter.count?.({path:`${id||'launcher'}-${id&&hub?'from-launcher':'home-screen'}`,title:`${document.title} from the ${id&&hub?'launcher':'home screen'}`,event:true});
  document.head.append(s)}

if(!onItch&&'serviceWorker'in navigator){
  navigator.serviceWorker.register('sw.js').catch(()=>{});
  // the launcher downloads and updates every game, so each one opens with no network
  if(!id&&app)addEventListener('load',()=>{for(const a of document.querySelectorAll('main a'))navigator.serviceWorker.register(new URL('sw.js',a.href)).then(r=>r.update()).catch(()=>{})})}

// an iPhone can enlarge the viewport of a home screen app after the start and not tell the page
if(iphone&&app){const cv=document.querySelector('canvas');if(cv&&window.ResizeObserver)new ResizeObserver(()=>dispatchEvent(new Event('resize'))).observe(cv)}

const uk=()=>document.documentElement.lang==='uk';
const bt=document.getElementById('install');
if(bt&&hub&&id){
  bt.textContent=uk()?'Усі ігри':'All games';if(bt.dataset.t)bt.dataset.t='All games';bt.hidden=false;
  // going back keeps the history short, so the Android back button still closes the app
  bt.onclick=()=>{const up=new URL('../',location.href).href;if(document.referrer===up&&history.length>1)history.back();else location.replace(up)}}
if(bt&&!app&&!onItch){
  if(iphone){ // an iPhone gives full screen only to home screen apps
    bt.hidden=false;
    bt.onclick=sheet}
  else{
    // elsewhere the first tap in the game is enough
    if(id&&touch&&document.fullscreenEnabled)document.addEventListener('click',e=>{if(e.target!==bt)document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{})},{once:true});
    addEventListener('beforeinstallprompt',e=>{e.preventDefault();if(id){bt.textContent=uk()?'Додати на телефон':'Add to phone';if(!touch)return}bt.hidden=false;bt.onclick=()=>{bt.hidden=true;e.prompt()}})}
}
function sheet(){
  const d=document.createElement('dialog');d.className='install-sheet';
  const t=uk()?['Грай на весь екран','Натисни «Поділитися»','Вибери «На початковий екран»','Відкрий гру з нової іконки','Не бачиш «Поділитися»? Спершу натисни три крапки. Без інтернету теж працює.','Зрозуміло']:!id?['One icon, all games inside','Tap Share','Choose Add to Home Screen','Open the launcher and pick a game','No Share button? Tap the three dots first. It works offline too.','Got it']:['Play full screen','Tap Share','Choose Add to Home Screen','Open the game from its new icon','No Share button? Tap the three dots first. It works offline too.','Got it'];
  d.innerHTML=`<h2>${t[0]}</h2><ol><li>${t[1]} <svg width="20" height="24" viewBox="0 0 20 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H3v13h14V9h-3M10 15V2M6 6l4-4 4 4"/></svg></li><li>${t[2]}</li><li>${t[3]}</li></ol><p>${t[4]}</p><button type="button">${t[5]}</button>`;
  d.querySelector('button').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()};d.onclose=()=>d.remove();document.body.append(d);d.showModal()}
const css=document.createElement('style');css.textContent=`.install-sheet{border:0;border-radius:28px;padding:24px;width:min(340px,calc(100vw - 32px));box-sizing:border-box;background:#fffdf6;color:#1b2340;font:inherit;font-weight:700;font-size:18px;color-scheme:light}.install-sheet::backdrop{background:#0b1020b3}.install-sheet h2{margin:0;font-size:28px;line-height:1.1}.install-sheet ol{margin:14px 0;padding-left:1.3em}.install-sheet li{margin:8px 0}.install-sheet svg{vertical-align:-4px;margin-left:4px}.install-sheet p{margin:0 0 16px;font-size:15px;opacity:.75}.install-sheet button{width:100%;min-height:52px;border:0;border-radius:26px;background:#ffc21a;color:#1b2340;font:inherit;font-size:19px;cursor:pointer}`;
document.head.append(css);
}
