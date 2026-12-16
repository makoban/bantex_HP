'use strict';
const all = selector => [...document.querySelectorAll(selector)];
const one = selector => document.querySelector(selector);
const prompts = [
  [one('.ask').textContent, one('.answer').textContent, one('.decision p').textContent],
  ['9時の出勤打刻が見当たりません。今の状況を教えてください。','9時から倉庫で作業中です。打刻を忘れました。','9時から作業中との回答です。出勤状況を確認してから、記録を修正してください。'],
  ['退勤予定は18時、打刻は18時30分です。何時まで作業しましたか？','棚卸しが長引き、18時30分まで働きました。','棚卸しで30分延長したとの回答です。作業記録と照合して、承認をお願いします。']
];
const setPressed=(buttons,current)=>buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===current)));
const cases=all('[data-case]');
cases.forEach(button=>button.onclick=()=>{
  setPressed(cases,button);
  ['.ask','.answer','.decision p'].forEach((s,i)=>one(s).textContent=prompts[+button.dataset.case][i]);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)one('.exchange').animate([{opacity:.45},{opacity:1}],{duration:240});
});
const player=one('video'),chapters=all('[data-start]');
chapters.forEach(b=>b.onclick=()=>{
  const t=Number(b.dataset.start);
  const jump=()=>{player.currentTime=t};
  if(player.readyState>0)jump();
  else{player.onloadedmetadata=()=>{jump();player.onloadedmetadata=null}}
  player.play().catch(()=>player.focus());
  if(player.getBoundingClientRect().top<0)player.scrollIntoView({block:'center'});
});
player.ontimeupdate=()=>{
 let current=chapters.filter(b=>+b.dataset.start<=player.currentTime+.02).pop();
 chapters.forEach(b=>b.toggleAttribute('data-active',b===current));
};
const pdf=one('dialog'),pages=all('[data-page]'),sheet=one('#sheet'),full=one('#full');
let current=1;
pages.forEach(b=>b.onclick=()=>{
  current=+b.dataset.page;
  setPressed(pages,b);
  let url='assets/roumu/report-'+current+'-';
  sheet.srcset=url+'520.webp 520w, '+url+'920.webp 920w';
  sheet.src=url+'520.webp'; sheet.alt=b.textContent+'の月報サンプル';
});
one('#enlarge').onclick=()=>{
 full.src='assets/roumu/report-'+current+'-1340.webp';
 full.alt=sheet.alt;
 one('#toggle').textContent='拡大'; one('.paper').classList.remove('zoom');
 pdf.showModal();
 one('.paper').scrollTo(0,0);
};
one('#close').onclick=()=>pdf.close();
one('#toggle').onclick=()=>one('#toggle').textContent=one('.paper').classList.toggle('zoom')?'縮小':'拡大';
pdf.onclick=e=>{if(e.target===pdf)pdf.close()};
const count=one('#people');
function quote(){
 const n=count.valueAsNumber;
 const tier=!count.validity.valid?-1:n<=20?0:n<=50?1:n<=100?2:3;
 all('[data-tier]').forEach((e,i)=>e.classList.toggle('selected',i===tier));
 one('output span').textContent=tier>=0&&tier<3?'初期設定費＋1か月分（税別）':'スタッフ数';
 one('output strong').textContent=tier===-1?'1人以上の整数を入力':tier===3?'個別にご相談ください':(100000+[19800,29800,49800][tier]).toLocaleString('ja-JP')+'円';
 one('output').classList.toggle('other',tier===-1||tier===3);
}
count.oninput=quote;quote();
if(location.protocol==='https:' && location.hostname==='bantex.jp'){
 const s=document.createElement('script');s.src='assets/js/referral-tracking.js?v=20260908-anchor-fix';document.head.append(s);
}
