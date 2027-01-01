(function(){'use strict';let words=[];const cap=document.getElementById('caption'),badge=document.getElementById('hook-badge');
Promise.all([fetch('./storyboard.json').then(r=>r.json()),fetch('./words.json').then(r=>r.json())]).then(([sb,w])=>{words=w;window.UAMD.init(sb);
const base=window.UAMD.setTime.bind(window.UAMD);
window.UAMD.setTime=function(t){base(t);badge.style.opacity=t<4.3?'1':'0';
const vt=t-0.7;let idx=words.findIndex(x=>vt>=x.start&&vt<x.end);if(idx<0)idx=words.filter(x=>vt>=x.end).length-1;
if(idx<0){cap.innerHTML='';return;}const ls=Math.floor(idx/6)*6;
cap.innerHTML=words.slice(ls,ls+6).map((x,i)=>`<span class="${ls+i===idx?'on':ls+i<idx?'done':''}">${x.w}</span>`).join('');};
window.__WORDS_READY__=true;window.UAMD.setTime(0);});})();