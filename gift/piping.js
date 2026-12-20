window.dinaPiping=function(table,tiers,slots,center,draw){
 const key='dina.piping.v1',btn=document.getElementById('dinaPiping');
 let on=true;
 try{on=localStorage.getItem(key)!=='off'}catch{}
 const {sin,cos,PI,abs,min,max,hypot,atan2,exp}=Math,T=2*PI;
 const levels=tiers.slice().sort((a,b)=>b.geometry.boundingBox.max.x-a.geometry.boundingBox.max.x);
 const base=levels[0],Attr=base.geometry.attributes.position.constructor;
 const mat=base.material.clone(),cache=[],measured=new WeakMap();
 mat.onBeforeCompile=base.material.onBeforeCompile;
 mat.vertexColors=true;
 mat.color.set(0xffffff);
 const colors=[0xffdfb9,0xffedca,0xffc49e,0xf6ad92].map(c=>mat.color.clone().set(c).toArray());
 const dirs=[
  [1,0,0],[0,1,0],[0,0,1],
  [1,1,0],[1,-1,0],[1,0,1],[1,0,-1],
  [0,1,1],[0,1,-1],
  [1,1,1],[1,-1,1],[1,1,-1],[1,-1,-1]
 ];

 // Measure the actual, transformed crystal in turntable space.
 // Cache each placement independently.
 function measure(s){
  if(measured.has(s.saved))return measured.get(s.saved);
  const planes=dirs.map(d=>[...d,Infinity,-Infinity,hypot(...d)]);
  // Resolve the outline in the mounted stone's own tangent frame.
  const {angle,top}=s.saved;
  for(let i=0;i<12;i++){
   const a=i*PI/12,c=cos(a),b=sin(a);
   planes.push(top?[c,0,b,Infinity,-Infinity,1]:
    [c*cos(angle),b,-c*sin(angle),Infinity,-Infinity,1]);
  }
  const v=table.position.clone(),inv=table.matrixWorld.clone().invert();

  for(const mesh of s.gems){
   const m=inv.clone().multiply(mesh.matrixWorld);
   const a=mesh.geometry.attributes.position;
   for(let i=0;i<a.count;i++){
    v.fromBufferAttribute(a,i).applyMatrix4(m);
    for(const p of planes){
     const q=p[0]*v.x+p[1]*v.y+p[2]*v.z;
     p[3]=min(p[3],q);
     p[4]=max(p[4],q);
    }
   }
  }
  measured.set(s.saved,planes);
  return planes;
 }

 function build(k,R,lo,H,n,stones){
  const pos=[],rgb=[],idx=[],N=[240,200,160][k],M=34;
  const bell=t=>exp(-t*t);
  const grow=j=>min(1,max(0,(n-j+1)/4));

  function relief(a,y){
   let d=.005+.004*grow(7),warm=0;

   function dab(h,c){
    if(h>d){d=h;warm=c}
   }

   if(k===0){
    // Broad folded custard scallops and uneven gathered rosettes.
    const b=9*a+.46*sin(3*a)+.18*cos(5*a);
    const mid=.55+.15*cos(b)+.065*sin(2*a);
    const u=(y-mid)/(.185-.047*cos(b));

    dab(
     (.067+.043*grow(2))*bell(u)*
     (.83+.17*cos(10*u+.3*sin(b))),
     .77
    );

    dab(
     .045*grow(4)*bell((y-.19-.073*cos(b))/.086)*
     (.63+.35*sin(4*a)),
     .18
    );

    for(let j=0;j<6;j++){
     const t=a-[.03,.76,2.12,3.38,4.02,5.57][j];
     const x=R*atan2(sin(t),cos(t));
     const v=H*(y-.69-.08*sin(4*j));
     const r=hypot(x,v)/(.195+.036*cos(j*3));

     if(r<1.3){
      const petals=cos(5*atan2(v,x)+6*r);
      const puff=.156*grow(3+j*2)*bell(r*.94)*(.8+.2*petals);
      if(puff>.01){
       d=max(d*(1-.68*bell(r)),puff);
       warm=.87+.54*petals;
      }
     }
    }
   }else{
    // The narrower tiers carry fewer pleats, with rounded shoulders.
    const crown=k===2;
    const count=crown?5:7;
    const b=count*a+.31*sin(2*a)+.14*cos(3*a)+(crown?.78:-.37);
    const mid=(crown?.565:.506)+(crown?.122:.148)*cos(b)+.032*sin(2*a+.6);
    const u=(y-mid)/(.214-.029*cos(b));
    const folds=.82+.18*cos(8.3*u+.41*sin(b));
    const drape=(.063+.042*grow(k+2))*bell(u)*folds;
    const hem=(.026+.034*grow(5+k))*bell((y-mid+.209)/.088);
    const curl=(.031+.024*grow(7))*bell((y-mid-.193)/.099);
    function merge(h,t){
     const a=max(0,1-abs(h-d)/.022);
     const f=h>d?1-.5*a:.5*a;
     d=max(d,h)+.0055*a*a;
     warm+=(t-warm)*f;
    }
    merge(drape,.68+.12*cos(b));
    merge(hem,.28);
    merge(curl,.38);
    const roses=crown?3:4;
    for(let j=0;j<roses;j++){
     const t=a-T*j/roses-(crown?.38:.08)-.18*sin(5*j);
     const x=R*atan2(sin(t),cos(t));
     if(abs(x)>.34)continue;
     const v=H*(y-.69-.066*cos(3*j+k));
     const r=hypot(x,v)/((crown?.146:.171)+.014*cos(j*4));
     const petals=cos(5*atan2(v,x)+5*r)*min(1,2*r);
     merge(.133*grow(4+3*j+k)*bell(r*.93)*(.84+.16*petals),.79+.28*petals);
    }
   }

   return [d,warm];
  }

  for(let i=0;i<N;i++){
   const a=T*i/N,x=sin(a),z=cos(a),step=T/40;
   const r=R*cos(step/2)/cos(a-step*(Math.floor(a/step)+.5));

   for(let j=0;j<=M;j++){
    const y=.047+.905*j/M;
    const Y=lo+H*y;
    let [d,w]=relief(a,y);
    if(k>0){
     const edge=min(1,min(j,M-j)/3);
     d*=edge*edge*(3-2*edge);
    }
    if(!j||j===M)d=-.015;

    // Approach each crystal gradually along the extrusion.
    if(d>0){
     const depth=d;
     let blend=1;

     for(const planes of stones){
      if(Y<planes[1][3]-.18||Y>planes[1][4]+.18)continue;

      let peak=-Infinity,weight=0,total=0;

      for(let h=0;h<planes.length;h++){
       const p=planes[h],v=p[0]*x+p[2]*z;
       const q=v*r+p[1]*Y,end=q+v*depth;
       const delta=max(
        p[3]-max(q,end),
        min(q,end)-p[4]
       )/p[5];

       if(delta>=.18){
        peak=1;
        break;
       }

       // Weighted mean stays below the largest separating distance.
       if(delta>peak){
        const f=exp((peak-delta)/.011);
        total*=f;
        weight*=f;
        peak=delta;
       }

       const b=exp((delta-peak)/.011);
       weight+=b;
       total+=b*delta;
      }

      if(peak===1)continue;

      const gap=total/weight;
      const t=min(1,max(0,(gap+.012)/(.071+.37*depth)));
      blend*=t*t*(3-2*t);
     }

     d=.005+(depth-.005)*blend;
    }

    pos.push((r+d)*x,Y,(r+d)*z);
    const f=min(1,max(0,(d-.009)*22));

    for(let c=0;c<3;c++){
     const tone=w<=1
      ? colors[1][c]*(1-w)+colors[2][c]*w
      : colors[2][c]*(2-w)+colors[3][c]*(w-1);
     rgb.push(colors[0][c]*(1-f)+tone*f);
    }

    if(j<M){
     const l=i*(M+1)+j,b=((i+1)%N)*(M+1)+j;
     idx.push(l,b,b+1,l,b+1,l+1);
    }
   }
  }

  const g=new base.geometry.constructor();
  g.setAttribute('position',new Attr(new Float32Array(pos),3));
  g.setAttribute('color',new Attr(new Float32Array(rgb),3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
 }

 // Sample the actual back section in the placement frame.
 const feet=new Map(),sections=new WeakMap();

 function seat(s){
  // Match the triangle split and shared vertex normals of the tier.
  function surface(angle,y,wall){
   const tier=levels[k],data=cache[k]?.mesh;
   if(top||!data?.visible){
    return {height:0,color:tier.material.color.toArray(),normal:top?[0,1,0]:[sin(angle),0,cos(angle)]};
   }
   const {position,color,normal}=data.geometry.attributes;
   const n=position.count/35,t=(angle/T+1)%1*n,i=Math.floor(t),u=t-i;
   const v=max(0,min(34,34*((y-box.min.y)/(box.max.y-box.min.y)-.047)/.905));
   const j=min(33,Math.floor(v)),w=v-j;
   const left=i*35+j,right=((i+1)%n)*35+j;
   const mid=u>w?right:left+1;
   const l=1-max(u,w),m=abs(u-w),r=min(u,w);
   function sample(a){
    const q=a.array;
    return [0,1,2].map(c=>q[3*left+c]*l+q[3*mid+c]*m+q[3*(right+1)+c]*r);
   }
   const P=sample(position);
   return {height:max(0,hypot(P[0],P[2])-wall),color:sample(color),normal:sample(normal)};
  }

  const {top,angle:a,p,R,scale,dy}=s.saved;
  const size=scale*(s.data.mountScale??1),C=cos(a),S=sin(a);
  const Y=p.y+(top?.012:dy+.5*scale),z0=top?.012:0;
  const depth=min(.029,size*.078),N=72;
  const rad=sections.get(s.saved)||new Float32Array(N);

  if(!sections.has(s.saved)){
   const inv=table.matrixWorld.clone().invert(),v=p.clone();

   for(const mesh of s.gems){
    const g=mesh.geometry,at=g.attributes.position,I=g.index;
    const m=inv.clone().multiply(mesh.matrixWorld);
    const pts=new Float32Array(at.count*3);

    // Convert crystal vertices into tangent coordinates.
    for(let j=0;j<at.count;j++){
     v.fromBufferAttribute(at,j).applyMatrix4(m).sub(p);
     const r=S*v.x+C*v.z;
     pts[3*j]=C*v.x-S*v.z;
     pts[3*j+1]=top?-r:v.y-(Y-p.y);
     pts[3*j+2]=(top?v.y-z0:r)-depth;
    }

    // Intersect the actual triangles with the seating plane.
    for(let j=0;j<(I?I.count:at.count);j+=3){
     const A=3*(I?I.getX(j):j);
     const B=3*(I?I.getX(j+1):j+1);
     const D=3*(I?I.getX(j+2):j+2);
     const u=pts[A+2]>0,b=pts[B+2]>0,c=pts[D+2]>0;

     if(u===b&&b===c)continue;

     const h=u===b?D:b===c?A:B;
     const l=h===A?B:A,r=h===D?B:D;
     const t=pts[h+2]/(pts[h+2]-pts[l+2]);
     const q=pts[h+2]/(pts[h+2]-pts[r+2]);

     const x=pts[h]+t*(pts[l]-pts[h]);
     const y=pts[h+1]+t*(pts[l+1]-pts[h+1]);
     const dx=pts[h]+q*(pts[r]-pts[h])-x;
     const dy2=pts[h+1]+q*(pts[r+1]-pts[h+1])-y;

     for(let i=0;i<N;i++){
      const ang=T*i/N,X=cos(ang),Z=sin(ang);
      const den=X*dy2-Z*dx;
      if(abs(den)<1e-10)continue;
      const w=(x*Z-y*X)/den;
      if(w>=-1e-6&&w<=1.000001){
       rad[i]=max(rad[i],(x*dy2-y*dx)/den);
      }
     }
    }
   }

   sections.set(s.saved,rad);
  }

  const k=levels.findIndex(
   t=>abs(t.geometry.boundingBox.max.x-R)<.001
  );
  const box=levels[k].geometry.boundingBox;
  const inner=levels[k+1]?.geometry.boundingBox.max.x||0;
  const pos=[],rgb=[],idx=[],phase=s.i*2.4;
  const smooth=t=>{
   t=min(1,max(0,t));
   return t*t*(3-2*t);
  };

  // Keep the measured contact edge. Relax only its outer silhouette.
  const M=10,soft=rad.slice(),outer=[],mix=[];
  for(let pass=0;pass<4;pass++){
   const prev=soft.slice();
   for(let i=0;i<N;i++)soft[i]=.5*prev[i]+.25*(prev[(i+1)%N]+prev[(i+N-1)%N]);
  }
  for(let i=0;i<N;i++){
   const b=T*i/N,X=cos(b),V=sin(b);
   const low=.5-.5*V;
   const fold=.5+.5*cos(4*b+phase+.58*sin(3*b));
   const strength=.34+.45*low+.21*fold;
   const width=(.063+.049*strength+.009*sin(3*b+phase))*min(1,size/.35);
   const radius=.73*rad[i]+.27*soft[i];
   const reach=max(.046,width+soft[i]-radius);
   for(let j=0;j<M;j++){
    const u=max(0,(j-2)/(M-3));
    const r=radius+(j===0?-.014:j===1?-.007:u*reach);
    const x=X*r,y=V*r;
    const A=p.x+C*x-(top?S*y:0),B=p.z-S*x-(top?C*y:0);
    const rr=hypot(A,B),angle=atan2(A,B),step=T/40;
    const wall=R*cos(step/2)/cos(angle-step*(Math.floor(angle/step)+.5));
    const bg=surface(angle,Y+y,wall);
    const floor=top?0:wall-rr+bg.height;
    const room=top?min(wall-rr,inner?rr-inner:1):min(Y+y-box.min.y,box.max.y-Y-y);
    const fade=smooth((room-.005)/.033)*smooth((rad[i]-.01)/.032);
    const rise=depth+.003+.005*low;
    const shoulder=.007+.012*strength;
    const blend=smooth((u-.08)/.84);
    const lift=rise+(shoulder+.004*sin(3*b+phase))*sin(PI*u);
    const h=j===0?floor-.009:j===1?depth*.78:
       lift+(floor-lift)*blend-.003*smooth((u-.72)/.28);
    const d=floor-.006+(h-floor+.006)*fade;
    if(top)pos.push(A,Y+d,B);
    else pos.push(A+S*d,Y+y,B+C*d);
    rgb.push(...bg.color);
    outer.push(...bg.normal);
    mix.push(1-fade*(1-smooth((u-.39)/.49)));
    if(j<M-1){
     const l=i*M+j,n=((i+1)%N)*M+j;
     idx.push(l,l+1,n+1,l,n+1,n);
    }
   }
  }

  const g=new base.geometry.constructor();
  g.setAttribute('position',new Attr(new Float32Array(pos),3));
  g.setAttribute('color',new Attr(new Float32Array(rgb),3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const normal=g.attributes.normal,src=normal.array.slice();
  const v=table.position.clone();
  for(let i=0;i<N*M;i++){
   const left=(i+N*M-M)%(N*M),right=(i+M)%(N*M);
   for(let c=0;c<3;c++){
    const h=.5*src[3*i+c]+.25*(src[3*left+c]+src[3*right+c]);
    v.setComponent(c,h+(outer[3*i+c]-h)*mix[i]);
   }
   v.normalize();
   normal.setXYZ(i,v.x,v.y,v.z);
  }
  return g;
 }

 function updateFeet(saved){
  for(const [s,old] of feet){
   if(!s.saved||s.saved!==old.loc){
    table.remove(old.mesh);
    old.mesh.geometry.dispose();
    feet.delete(s);
   }else{
    old.mesh.visible=on;
   }
  }

  if(!on)return;

  for(const s of saved){
   const k=levels.findIndex(
    t=>abs(t.geometry.boundingBox.max.x-s.saved.R)<.001
   );
   const id=cache[k]?.mesh.geometry.id;
   const old=feet.get(s);

   if(old&&old.id===id)continue;

   if(old){
    table.remove(old.mesh);
    old.mesh.geometry.dispose();
   }

   const mesh=new base.constructor(seat(s),mat);
   mesh.name='DinaSeat-'+s.i;
   mesh.raycast=()=>{};
   table.add(mesh);
   feet.set(s,{mesh,loc:s.saved,id});
  }
 }

 function sync(){
  const saved=slots.filter(s=>s.saved),n=saved.length;
  if(on&&n)table.updateWorldMatrix(true,true);
  const all=on?saved.map(measure):[];

  levels.forEach((t,k)=>{
   const old=cache[k];
   if(!on||n<=k){
    if(old)old.mesh.visible=false;
    return;
   }

   const {min:l,max:h}=t.geometry.boundingBox;
   const local=all.filter(p=>p[1][4]>l.y-.18&&p[1][3]<h.y+.18);

   if(old)old.mesh.visible=true;
   if(
    old&&old.n===n&&
    old.local.length===local.length&&
    local.every((p,i)=>p===old.local[i])
   )return;

   const g=build(k,h.x,l.y,h.y-l.y,n,local);
   const mesh=old?.mesh||new base.constructor(g,mat);

   if(old){
    mesh.geometry.dispose();
    mesh.geometry=g;
   }else{
    mesh.name='DinaPiping-'+k;
    mesh.raycast=()=>{};
    table.add(mesh);
   }

   cache[k]={mesh,n,local};
  });

  updateFeet(saved);
  draw();
 }

 btn.setAttribute('aria-checked',String(on));

 btn.onclick=()=>{
  on=!on;
  try{localStorage.setItem(key,on?'on':'off')}catch{}
  btn.setAttribute('aria-checked',String(on));
  sync();
 };

 // v49 calls the hook before showStone applies the final transform.
 return ()=>queueMicrotask(sync);
};
