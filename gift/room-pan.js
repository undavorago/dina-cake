(()=>{
 const room=document.querySelector('.room');
 const q=id=>document.getElementById(id);
 const zone=document.createElement('div');
 const home=document.createElement('button');
 zone.id='roomLook';
 home.type='button';
 zone.append(home);
 document.body.append(zone);

 const mobile=matchMedia(
  '(max-width:759px),(pointer:coarse) and (max-width:1000px)'
 );
 let pan=0,limit=0,drag=null;

 function draw(x){
  pan=Math.max(-limit,Math.min(limit,x));
  room.style.setProperty('--offset',Math.round(pan-limit)+'px');
  const moved=Math.abs(pan)>=.5;
  const label=moved?'↺ В центр':'↔ Проведите по комнате';
  if(home.textContent!==label){
   home.textContent=label;
   home.setAttribute('aria-label',moved?
    'Вернуть комнату в центр':
    'Обзор комнаты. Проведите в сторону или используйте стрелки');
  }
 }

 function fit(){
  drag=null;
  const w=room.clientWidth,h=room.clientHeight,s=h/1152;
  const active=mobile.matches&&h>=450&&w<=.8*h;
  room.classList.toggle('pan',active);
  zone.hidden=!active;

  if(!active){
   pan=limit=0;
   return;
  }

  const fraction=limit?pan/limit:0;
  limit=(Math.ceil(2048*s)-w)/2;

  // Задняя кромка стола на исходном изображении 2048×1152.
  const edge=[
   [550,875],[700,870],[850,866],[1000,863],
   [1150,862],[1300,865],[1450,870],[1500,878]
  ];
  room.style.setProperty('--edge',
   'polygon('+edge.map(([x,y])=>
    ((x-1024)*s+w/2)+'px '+y*s+'px'
   ).join(',')+',100% 100%,0 100%)'
  );
  room.style.setProperty('--span',w+2*limit+'px');
  draw(fraction*limit);
 }

 const blocked=()=>zone.hidden||q('letter').open||
  !q('placement').hidden||
  q('takeGem')?.getAttribute('aria-busy')==='true';

 zone.onpointerdown=e=>{
  if(blocked()||!e.isPrimary||e.button!==0)return;
  drag={
   id:e.pointerId,x:e.clientX,start:pan,
   button:home.contains(e.target)
  };
  zone.setPointerCapture(e.pointerId);
 };

 zone.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(blocked()){drag=null;return}
  const dx=e.clientX-drag.x;
  if(Math.abs(dx)>5||drag.moved){
   drag.moved=true;
   draw(drag.start+dx);
  }
 };

 zone.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return;
  zone.onpointermove(e);
  if(drag?.button&&!drag.moved&&!blocked())draw(0);
  drag=null;
 };

 zone.onlostpointercapture=zone.onpointercancel=e=>{
  if(drag?.id===e.pointerId)drag=null;
 };

 home.onclick=e=>{
  if(!e.detail&&!blocked())draw(0);
 };

 home.onkeydown=e=>{
  if(blocked()||
     !['ArrowLeft','ArrowRight','Home'].includes(e.key))return;
  e.preventDefault();
  draw(e.key==='Home'?0:
   pan+(e.key==='ArrowLeft'?1:-1)*room.clientWidth*.72);
 };

 new ResizeObserver(fit).observe(room);
 mobile.addEventListener('change',fit);
 fit();
})();
