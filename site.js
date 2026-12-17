'use strict';let timer;document.querySelectorAll('[data-copy]').forEach(button=>button.addEventListener('click',async()=>{const code=button.dataset.copy;let message='Code: '+code;try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(code);}else{const el=document.createElement('textarea');el.value=code;el.style.position='fixed';el.style.opacity='0';document.body.append(el);el.select();const success=document.execCommand('copy');el.remove();button.focus();if(!success)throw Error('Copy unavailable');}message='Copied '+code;}catch{}const toast=document.querySelector('#toast');toast.textContent=message;toast.classList.add('visible');clearTimeout(timer);timer=setTimeout(()=>toast.classList.remove('visible'),2200);}));

(() => {const media=matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');document.querySelectorAll('.offer').forEach(card=>{let frame=0;card.addEventListener('pointermove',event=>{if(!media.matches)return;cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{const rect=(card.closest(".floating-slot")||card).getBoundingClientRect();const x=Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width)),y=Math.max(0,Math.min(1,(event.clientY-rect.top)/rect.height));card.style.setProperty('--rx',((.5-y)*8).toFixed(2)+'deg');card.style.setProperty('--ry',((x-.5)*8).toFixed(2)+'deg');card.style.setProperty('--mx',(x*100)+'%');card.style.setProperty('--my',(y*100)+'%');});});card.addEventListener('pointerleave',()=>{cancelAnimationFrame(frame);card.style.removeProperty('--rx');card.style.removeProperty('--ry');card.style.removeProperty('--mx');card.style.removeProperty('--my');});});})();
// Hero numbers and offer filters, derived from the cards so they never go stale.
(() => {
 const slots=[...document.querySelectorAll('.offers > .floating-slot')];
 if(!slots.length)return;
 const offerOf=slot=>slot.querySelector('.offer');
 const hasSpins=slot=>offerOf(slot)?.dataset.spins==='true';
 const counts={all:slots.length,spins:slots.filter(hasSpins).length};
 const maxSpins=Math.max(0,...slots.flatMap(slot=>[...slot.querySelectorAll('.stat')].filter(s=>/free spins/i.test(s.querySelector('span')?.textContent||'')).map(s=>Number((s.querySelector('strong')?.textContent||'').replace(/\D/g,''))||0)));
 let top=null;
 slots.forEach(slot=>{const text=slot.querySelector('.stat-main>strong')?.textContent||'';const m=text.match(/^([€$£])\s?([\d,]+)/);if(!m)return;const value=Number(m[2].replace(/,/g,''));if(!top||value>top.value)top={value,text:m[1]+m[2]};});
 const set=(sel,val)=>document.querySelectorAll(sel).forEach(el=>{el.textContent=val;});
 set('[data-stat="casinos"]',counts.all);if(maxSpins)set('[data-stat="spins"]',maxSpins);if(top)set('[data-stat="top"]',top.text);
 Object.entries(counts).forEach(([key,val])=>set('[data-count="'+key+'"]',val));
 const tests={all:()=>true,spins:hasSpins};
 const buttons=[...document.querySelectorAll('[data-filter]')];
 buttons.forEach(button=>button.addEventListener('click',()=>{
  const test=tests[button.dataset.filter]||tests.all;
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  slots.forEach(slot=>{slot.hidden=!test(slot);});
 }));
})();
// Hide navigation while reading; reveal it on upward scroll or keyboard focus.
(() => {
 const header=document.querySelector('body > header');
 if(!header)return;
 let lastY=Math.max(0,window.scrollY), travel=0, direction=0, queued=false;
 const reveal=()=>header.classList.remove('header-away');
 header.addEventListener('focusin',reveal);
 window.addEventListener('scroll',()=>{
  if(queued)return;
  queued=true;
  requestAnimationFrame(()=>{
   queued=false;
   const y=Math.max(0,window.scrollY), delta=y-lastY;
   lastY=y;
   header.classList.toggle('header-scrolled',y>12);
   if(y<80){travel=0;direction=0;reveal();return;}
   if(Math.abs(delta)<1)return;
   const nextDirection=delta>0?1:-1;
   if(nextDirection!==direction){travel=0;direction=nextDirection;}
   travel+=Math.abs(delta);
   if(direction<0&&travel>12)reveal();
   if(direction>0&&travel>32&&y>header.offsetHeight+50&&!header.contains(document.activeElement))header.classList.add('header-away');
  });
 },{passive:true});
 window.addEventListener('pageshow',()=>{lastY=Math.max(0,window.scrollY);travel=0;reveal();});
})();