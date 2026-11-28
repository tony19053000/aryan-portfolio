import { ClassicOmnitrix } from './classic-watch.js';
const $=id=>document.getElementById(id);
try {
 const watch=new ClassicOmnitrix($('watch-canvas'),{onState:({state,name})=>{
  $('raise-dial').disabled=state!=='standby';$('rotate-dial').disabled=state!=='selecting';$('press-dial').disabled=state!=='selecting';
  $('status-label').textContent=state==='selecting'?`DNA SELECTED / ${name.toUpperCase()}`:state==='activating'?'ACTIVATING':'STANDBY';
  $('status-detail').textContent=state==='selecting'?'Rotate to choose. Press the dial to activate.':state==='activating'?'Transformation sequence initiated.':'Press the side button to begin.';
  if(state==='activating'&&!watch.reduced)$('flash').animate([{opacity:0},{opacity:.65,offset:.28},{opacity:0}],{duration:850,easing:'ease-out'});
 }});
 $('raise-dial').addEventListener('click',()=>watch.raise());$('rotate-dial').addEventListener('click',()=>watch.rotate());$('press-dial').addEventListener('click',()=>watch.press());
 $('rotate-view').addEventListener('click',()=>{watch.auto=!watch.auto;$('rotate-view').setAttribute('aria-pressed',String(watch.auto));});
 $('reset-view').addEventListener('click',()=>{watch.resetView();$('rotate-view').setAttribute('aria-pressed','false');});
 window.classicOmnitrix=watch;
} catch(error){$('fallback').hidden=false;document.querySelectorAll('.control-panel button,.view-tools button').forEach(b=>b.disabled=true);console.error('Omnitrix renderer could not start:',error);}
