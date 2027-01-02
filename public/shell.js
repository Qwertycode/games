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
  // on Android go back, so the history stays short and its back button still closes the app; on iOS there is no history, see launcher.js
  bt.onclick=()=>{const up=new URL('../',location.href).href;if(navigator.standalone===undefined&&document.referrer===up&&history.length>1)history.back();else location.replace(up)}}
if(bt&&!app&&!onItch){
  const ipad=/iPad/.test(navigator.userAgent)||(/Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints>1);
  if(iphone||(ipad&&!id)){ // an iPhone gives full screen only to home screen apps; an iPad needs the icon only for the launcher
    bt.hidden=false;
    bt.onclick=sheet}
  else{
    // elsewhere the first tap in the game is enough
    if(id&&touch&&document.fullscreenEnabled)document.addEventListener('click',e=>{if(e.target!==bt)document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{})},{once:true});
    addEventListener('beforeinstallprompt',e=>{e.preventDefault();if(id){bt.textContent=uk()?'Додати на телефон':'Add to phone';if(!touch)return}bt.hidden=false;bt.onclick=()=>{bt.hidden=true;e.prompt()}})}
}
// Only the browser's own Share menu can add an icon on iOS, a page cannot open it. The way there depends on the browser and its version
function iosSteps(){
  const ua=navigator.userAgent,v=+(ua.match(/Version\/(\d+)/)||[])[1],L=(en,ua)=>uk()?ua:en;
  const icon=(w,d)=>`<svg width="${w}" height="24" viewBox="0 0 ${w} 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  const share=icon(20,'M6 9H3v13h14V9h-3M10 15V2M6 6l4-4 4 4'),lines=icon(22,'M3 7h16M3 12h16M3 17h10'),dots=icon(22,'M4 12h.01M11 12h.01M18 12h.01').replace('2.2','4.5'),plus=icon(22,'M6 3h10a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3zM11 8v8M7 12h8');
  if(!/Safari\//.test(ua)||/GSA\/|FBA[NV]|Instagram|Line\/|musical_ly|TikTok/.test(ua))return{
    steps:[L('Open this page in Safari','Відкрий цю сторінку в Safari'),L('Tap the same button there','Натисни там цю саму кнопку')],note:L('The browser inside this app cannot add icons.','Браузер усередині цієї програми не вміє додавати іконки.')};
  const tap=L(`Tap Share ${share}`,`Натисни «Поділитися» ${share}`),end=[L(`Scroll to Add to Home Screen ${plus}`,`Прогорни до «На початковий екран» ${plus}`),L('Tap Add','Натисни «Додати»')];
  const other=/CriOS|FxiOS|EdgiOS|OPiOS|OPT\/|DuckDuckGo|Brave|YaBrowser/.test(ua),note=L('Then open the new icon. It works offline too.','Далі відкривай із нової іконки. Без інтернету теж працює.');
  if(/CriOS/.test(ua))return{steps:[`${tap} ${L('next to the address','біля адреси')}`,...end],note};
  if(other)return{steps:[`${tap} ${L('in the browser menu','у меню браузера')}`,...end],note};
  if(!iphone)return{steps:[`${tap} ${L('at the top right','угорі праворуч')}`,...end],note};
  if(!(v>=26))return{steps:[`${tap} ${L('at the bottom','унизу')}`,...end],note};
  return{steps:[v>=27?L(`Tap ${lines} left of the address`,`Натисни ${lines} ліворуч від адреси`):L(`Tap ${dots} next to the address`,`Натисни ${dots} біля адреси`),tap,...end],
    note:`${L('Already see Share on the screen? Start with it.','Уже бачиш «Поділитися» на екрані? Починай із неї.')} ${note}`}}
function sheet(){
  const d=document.createElement('dialog');d.className='install-sheet';const{steps,note}=iosSteps();
  d.innerHTML=`<h2>${id?uk()?'Грай на весь екран':'Play full screen':'One icon, all games inside'}</h2><ol>${steps.map(s=>`<li>${s}</li>`).join('')}</ol><p>${note}</p><button type="button">${uk()?'Зрозуміло':'Got it'}</button>`;
  d.querySelector('button').onclick=()=>d.close();d.onclick=e=>{if(e.target===d)d.close()};d.onclose=()=>d.remove();document.body.append(d);d.showModal()}
const css=document.createElement('style');css.textContent=`.install-sheet{border:0;border-radius:28px;padding:24px;width:min(340px,calc(100vw - 32px));box-sizing:border-box;background:#fffdf6;color:#1b2340;font:inherit;font-weight:700;font-size:18px;color-scheme:light}.install-sheet::backdrop{background:#0b1020b3}.install-sheet h2{margin:0;font-size:28px;line-height:1.1}.install-sheet ol{margin:14px 0;padding-left:1.3em}.install-sheet li{margin:8px 0}.install-sheet svg{vertical-align:-5px;margin:0 2px}.install-sheet p{margin:0 0 16px;font-size:15px;opacity:.75}.install-sheet button{width:100%;min-height:52px;border:0;border-radius:26px;background:#ffc21a;color:#1b2340;font:inherit;font-size:19px;cursor:pointer}`;
document.head.append(css);
}
