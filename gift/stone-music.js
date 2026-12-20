(() => {
  const Audio = window.AudioContext || window.webkitAudioContext
  // Visual transport also works without Web Audio.
  const b = document.createElement('button')
  b.id='stoneMusic'
  b.type='button'
  b.setAttribute('role','switch')
  b.setAttribute('aria-label','Музыка камней и звуки огня')
  b.style.cssText='position:fixed;left:max(10px,env(safe-area-inset-left));top:calc(max(10px,env(safe-area-inset-top)) + 52px);z-index:5;width:48px;height:48px;border:0;background:transparent;padding:0;cursor:pointer;filter:drop-shadow(0 2px 2px #30152199)'
  b.innerHTML=`<svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" fill="none" stroke="#522d2a" stroke-linecap="round" stroke-linejoin="round">
  <path d="M6 29C1 -3 47 -3 42 29" stroke="#fff0cc" stroke-width="9"/>
  <path d="M6 29C1 -3 47 -3 42 29" stroke-width="6"/>
  <path d="M6 29C1 -3 47 -3 42 29" stroke="#bc794a" stroke-width="3"/>
  <path d="M6 29C1 -3 47 -3 42 29" stroke="#ffdeb1" stroke-dasharray="2 3"/>
  <g id="stoneFleece">
    <path d="M6 23Q7 17 12 20Q17 18 17 24Q21 26 18 31Q21 35 17 38Q16 44 11 41Q6 44 5 38Q1 37 4 32Q0 27 6 23Z" fill="#dfa878" stroke="#fff0cc" stroke-width="4"/>
    <path d="M6 23Q7 17 12 20Q17 18 17 24Q21 26 18 31Q21 35 17 38Q16 44 11 41Q6 44 5 38Q1 37 4 32Q0 27 6 23Z" fill="#edc298" stroke-width="1.5"/>
    <path d="M6 29Q7 23 11 24M7 33L8 35" stroke="#fff1cf" stroke-width="3"/>
    <path d="M14 24Q19 31 14 37L11 38" stroke="#a36049" stroke-width="2.5"/>
  </g>
  <use href="#stoneFleece" transform="translate(48 0) scale(-1 1)"/>
  <g><path d="M5 43L43 5" stroke="#fff0cc" stroke-width="7"/><path d="M5 43L43 5" stroke="#942f32" stroke-width="4"/></g></svg>`
  document.getElementById('dinaPiping').after(b)
  const key='dina.stoneMusic.v1'
  let on=true, n=0, ctx, shot, single, wall=0, pending=false
  try {on=localStorage.getItem(key)!=='off'} catch {}
  const total=window.dinaCards.length
  const melody=[60,65,67,65,60,65,67,68,63,67,62,59,60,67,68,60]
  const duration=190.197542
  const hits=[[0.13,0.65],[1.03,0.47],[1.33,0.36],[1.93,0.52],[2.23,0.47],[2.53,0.65],[3.13,0.52],[3.43,0.47],[3.73,0.36],[4.03,0.47],[4.33,0.52],[4.63,0.47],[4.93,0.74],[5.83,0.54],[6.13,0.41],[6.73,0.59],[7.03,0.54],[7.33,0.74],[8.08,0.54],[8.53,0.41],[8.83,0.54],[9.13,0.59],[9.43,0.54],[9.73,0.81],[10.33,0.65],[10.63,0.59],[10.93,0.81],[11.53,0.65],[12.13,0.81],[12.73,0.65],[13.18,0.59],[13.93,0.65],[14.23,0.59],[14.53,0.84],[15.13,0.67],[15.73,0.84],[16.33,0.67],[16.63,0.61],[16.93,0.84],[17.53,0.67],[18.13,0.84],[18.73,0.67],[19.03,0.61],[19.33,0.85],[19.93,0.68],[20.53,0.85],[21.13,0.68],[21.73,0.85],[22.33,0.68],[22.63,0.62],[22.93,0.85],[23.23,0.62],[23.83,0.62],[24.13,0.9],[24.88,0.66],[25.33,0.5],[25.63,0.66],[26.23,0.66],[26.53,0.9],[27.13,0.72],[27.58,0.66],[28.33,0.72],[28.78,0.66],[29.68,0.48],[30.13,0.36],[30.43,0.48],[31.33,0.66],[31.78,0.48],[32.53,0.48],[32.98,0.48],[33.43,0.48],[33.73,0.72],[34.18,0.58],[34.93,0.72],[35.83,0.53],[36.13,0.72],[36.43,0.53],[36.73,0.58],[37.33,0.72],[37.93,0.58],[38.53,0.82],[39.13,0.66],[39.73,0.82],[40.33,0.66],[40.93,0.82],[41.53,0.66],[42.13,0.82],[42.43,0.6],[43.03,0.6],[43.33,0.91],[43.93,0.73],[44.53,0.91],[45.13,0.73],[45.73,0.91],[46.18,0.66],[46.63,0.66],[46.93,0.5],[47.38,0.73],[47.83,0.66],[48.13,1],[48.58,0.73],[48.88,0.73],[49.18,0.73],[49.78,0.73],[50.38,0.73],[50.98,0.73],[51.43,0.73],[51.73,1],[52.33,0.8],[52.93,1],[53.53,0.8],[54.13,1],[54.73,0.8],[55.18,0.73],[55.78,0.73],[56.23,0.73],[56.53,0.55],[56.83,0.73],[57.43,0.73],[57.73,1],[58.33,0.8],[58.78,0.73],[59.53,0.8],[60.13,1],[60.73,0.8],[61.18,0.73],[61.48,0.73],[62.23,0.73],[62.53,1],[62.83,0.73],[63.43,0.73],[63.73,0.55],[64.03,0.73],[64.63,0.73],[64.93,1],[65.38,0.73],[65.83,0.73],[66.13,0.55],[66.58,0.73],[67.03,0.73],[67.33,0.78],[67.93,0.62],[68.23,0.57],[68.53,0.78],[69.13,0.62],[69.43,0.57],[69.73,0.78],[70.33,0.62],[70.63,0.57],[70.93,0.78],[71.23,0.57],[71.53,0.62],[72.13,0.8],[72.73,0.64],[73.33,0.8],[73.63,0.58],[73.93,0.64],[74.53,0.8],[75.13,0.64],[75.73,0.8],[76.33,0.64],[76.63,0.58],[76.93,0.82],[77.53,0.66],[78.13,0.82],[78.58,0.6],[79.03,0.6],[79.33,0.82],[79.93,0.66],[80.23,0.6],[80.53,0.6],[81.13,0.66],[81.43,0.6],[81.73,0.9],[82.33,0.72],[82.63,0.66],[82.93,0.9],[83.23,0.66],[83.53,0.72],[83.83,0.66],[84.13,0.66],[85.03,0.66],[85.33,0.9],[85.63,0.66],[86.08,0.66],[86.53,1],[87.13,0.8],[87.58,0.73],[88.18,0.73],[88.78,0.73],[89.38,0.73],[89.83,0.73],[90.13,1],[90.43,0.73],[91.03,0.73],[91.33,1],[91.93,0.8],[92.38,0.73],[93.13,0.8],[93.73,1],[94.18,0.73],[94.63,0.73],[94.93,1],[95.53,0.8],[95.83,0.73],[96.13,1],[96.43,0.73],[96.88,0.73],[97.33,1],[97.93,0.8],[98.53,0.73],[99.13,0.8],[99.43,0.73],[99.73,0.55],[100.03,0.73],[100.48,0.73],[100.78,1],[101.53,0.8],[101.98,0.73],[102.58,0.73],[103.33,1],[103.78,0.73],[104.23,0.73],[104.53,0.55],[104.83,0.73],[105.43,0.73],[105.73,0.76],[106.33,0.61],[106.93,0.76],[107.53,0.61],[108.13,0.76],[108.88,0.55],[109.33,0.76],[109.63,0.55],[110.53,0.8],[110.83,0.58],[111.73,0.8],[112.33,0.64],[112.93,0.8],[113.83,0.58],[114.13,0.44],[114.58,0.58],[115.18,0.94],[115.93,0.75],[116.53,0.94],[117.43,0.69],[117.73,0.52],[118.33,0.75],[118.78,0.69],[119.23,0.69],[119.98,0.98],[120.73,0.78],[121.18,0.72],[121.93,0.78],[122.53,0.98],[123.13,0.78],[123.58,0.72],[124.18,0.72],[124.48,0.72],[124.93,0.86],[125.23,0.63],[126.13,0.86],[127.03,0.63],[127.33,0.86],[127.93,0.69],[128.38,0.63],[129.73,0.85],[130.93,0.85],[131.83,0.62],[132.13,0.85],[132.43,0.62],[132.73,0.68],[133.18,0.62],[133.78,0.68],[134.23,0.62],[134.53,0.82],[134.83,0.6],[135.73,0.82],[136.63,0.6],[136.93,0.82],[137.68,0.6],[137.98,0.6],[139.18,0.79],[140.23,0.58],[140.53,0.43],[141.13,0.63],[141.73,0.79],[142.63,0.58],[142.93,0.43],[143.23,0.58],[143.53,0.63],[144.13,0.58],[145.33,0.58],[146.53,0.58],[147.73,0.58],[148.93,0.42],[150.13,0.31],[151.33,0.23],[152.53,0.42],[153.73,0.61],[154.93,0.61],[156.13,0.45],[157.18,0.45],[157.63,0.45],[157.93,0.49],[158.53,0.76],[159.43,0.55],[159.73,0.76],[160.03,0.55],[160.93,0.76],[161.83,0.55],[162.13,0.42],[162.43,0.55],[163.18,1],[163.93,0.8],[164.53,1],[165.13,0.8],[165.73,1],[166.18,0.73],[166.78,0.73],[167.08,0.73],[167.83,0.73],[168.13,1],[168.73,0.8],[169.03,0.73],[169.33,0.55],[169.78,0.73],[170.53,1],[171.28,0.73],[171.58,0.73],[172.18,0.73],[172.63,0.73],[172.93,1],[173.53,0.8],[173.98,0.73],[174.58,0.73],[175.18,0.73],[175.78,0.73],[176.23,0.73],[176.53,0.55],[176.83,0.73],[177.28,0.73],[177.58,1],[178.33,0.8],[178.78,0.73],[179.38,0.73],[180.13,1],[180.58,0.73],[181.03,0.73],[181.33,0.55],[181.78,0.73],[182.23,0.73],[182.53,0.75],[183.13,0.6],[183.73,0.75],[184.33,0.6],[184.93,0.41],[185.23,0.55],[185.53,0.6]]
  const track=document.createElement('audio')
  track.preload='none'
  track.loop=true
  track.setAttribute('playsinline','')
  track.src=new URL('vidma.mp3',document.currentScript.src).href
  function period(){
    return Number.isFinite(track.duration)&&track.duration>0?track.duration:duration
  }
  function elapsed(){
    if(n!==total) return 0
    if(!track.paused && !track.error && track.readyState>=2){
      wall=performance.now()-track.currentTime*1000
      return track.currentTime
    }
    return Math.max(0,(performance.now()-wall)/1000)%period()
  }
  window.dinaScore={elapsed,hits,get duration(){return period()}}
  const resume=document.getElementById('resumeFinal')
  let needsGesture=false
  window.restoreStoneMusic=count=>{
    n=count
    if(n!==total)return
    wall=performance.now()
    needsGesture=true
    resume.hidden=false
  }
  resume.onclick=()=>{
    if(!on){
      on=true
      try{localStorage.setItem(key,'on')}catch{}
    }
    wall=performance.now()
    needsGesture=false
    resume.hidden=true
    unlock()
    mix()
  }
  function playFinal(){
    if(needsGesture)return
    if(n!==total || !on || document.hidden || !track.paused || pending) return
    const at=elapsed()
    if(at>.06){
      const seek=()=>{try {track.currentTime=at} catch {}}
      if(track.readyState) seek()
      else track.addEventListener('loadedmetadata',seek,{once:true})
    }
    pending=true
    const done=()=>{pending=false}
    const retry=()=>{
      done()
      if(!document.hidden&&on){
        needsGesture=true
        resume.hidden=false
        resume.textContent='▶ Повторить финал'
      }
    }
    try {Promise.resolve(track.play()).then(done,retry)} catch {retry()}
  }
  function oneShot(){
    const rate=24000,length=rate
    const buffer=ctx?ctx.createBuffer(1,length,rate):null
    const x=buffer?buffer.getChannelData(0):new Float32Array(length)
    function tone(layer,t,m,r,a,attack,d){
      const w=2*Math.PI*440*2**((m-69)/12)*r/rate
      const offset=Math.round(t*rate)
      for(let j=0;j<d*rate;j++){
        const s=j/rate
        const env=s<attack?s/attack:Math.exp(-7*(s-attack)/(d-attack))*Math.min(1,(d-s)*50)
        x[(offset+j)%length]+=a*env*Math.sin(j*w)
      }
    }
    const m=melody[(n-1)%melody.length]+12
    tone(0,0,m,1,.052,.012,.98)
    tone(0,0,m,2.006,.009,.006,.46)
    tone(0,0,m,3.97,.003,.004,.21)
    if(buffer){
      const source=ctx.createBufferSource()
      source.buffer=buffer
      shot=ctx.createGain()
      source.connect(shot).connect(ctx.destination)
      source.start()
      return
    }
    // Native PCM fallback when Web Audio isn't available.
    const wav=new ArrayBuffer(44+2*length), v=new DataView(wav)
    const word=(offset,str)=>[...str].forEach((c,i)=>v.setUint8(offset+i,c.charCodeAt(0)))
    word(0,'RIFF');word(8,'WAVEfmt ');word(36,'data')
    for(const [offset,num] of [[4,36+2*length],[16,16],[24,rate],[28,2*rate],[40,2*length]]) v.setUint32(offset,num,true)
    for(const [offset,num] of [[20,1],[22,1],[32,2],[34,16]]) v.setUint16(offset,num,true)
    x.forEach((value,i)=>v.setInt16(44+2*i,value*32767,true))
    const url=URL.createObjectURL(new Blob([wav],{type:'audio/wav'}))
    single=document.createElement('audio')
    single.src=url
    single.onended=single.onerror=()=>URL.revokeObjectURL(url)
    single.play().catch(()=>URL.revokeObjectURL(url))
  }
  function quiet(){
    if(shot) shot.gain.setTargetAtTime(0,ctx.currentTime,.012)
    shot=null
    if(single){single.pause();URL.revokeObjectURL(single.src);single=null}
  }
  let hearth
  function firelight(){
    const rate=16000, bus=ctx.createGain()
    bus.gain.value=0
    bus.connect(ctx.destination)
    // Independent loop lengths keep the embers and the flame out of sync.
    for(const seconds of [13,19]){
      const buffer=ctx.createBuffer(1,seconds*rate,rate)
      const x=buffer.getChannelData(0)
      const rand=Math.random
      if(seconds===13){
        let low=0,air=0,rumble=0,breath=.8,target=.8
        for(let i=0;i<x.length;i++){
          if(i%2800===0)target=.5+rand()*.55
          breath+=(target-breath)*.0004
          const noise=rand()*2-1
          air+=(noise-air)*.46
          low+=(air-low)*.105
          rumble+=(low-rumble)*.026
          const edge=Math.min(1,i/480,(x.length-1-i)/480)
          x[i]=edge*breath*((low-rumble)*.016+(air-low)*.0016)
        }
      }
      for(let t=.2;t<seconds-.4;t+=.18+rand()*1.4){
        const small=seconds===13
        const strength=(small ? .004:.017)*(.25+.75*rand())
        for(let j=0;j<1+rand()*3;j++){
          const start=Math.floor((t+j*.045*rand())*rate)
          const decay=rate*(small ? .003:.009)*(.5+rand())
          let ember=0
          for(let k=0;k<7*decay;k++){
            ember+=((rand()*2-1)-ember)*(small ? .68:.4)
            x[start+k]+=strength*ember*Math.min(1,k/8)*Math.exp(-k/decay)/(1+j)
          }
        }
      }
      const source=ctx.createBufferSource()
      source.buffer=buffer
      source.loop=true
      source.connect(bus)
      source.start()
    }
    return bus.gain
  }
  function blendFire(){
    if(!hearth)return
    const level=on&&!document.hidden?(n===total ? .32:1):0
    hearth.setTargetAtTime(level,ctx.currentTime,level ? .28:.012)
  }
  function mix(){
    blendFire()
    b.setAttribute('aria-checked',String(on))
    b.title=on?'Выключить звук':'Включить звук'
    b.firstElementChild.lastElementChild.style.display=on?'none':''
    if(!on || document.hidden) quiet()
    track.muted=!on
    if(document.hidden && !track.paused){
      wall=performance.now()-track.currentTime*1000
      track.pause()
    }
    if(n===total) playFinal()
  }
  function unlock(){
    if(!on || document.hidden) return
    if(n===total) playFinal()
    try {
      if(Audio){
        ctx ||= new Audio()
        if(ctx.state!=='running') ctx.resume().catch(()=>{})
        if(!hearth){hearth=firelight();blendFire()}
      }
    } catch {}
  }
  for(const e of ['pointerdown','touchend','click','keydown'])
    document.addEventListener(e,unlock,{capture:true,passive:true})
  b.onclick=()=>{
    on=!on
    if(on&&needsGesture){needsGesture=false;resume.hidden=true;wall=performance.now()}
    try {localStorage.setItem(key,on?'on':'off')} catch {}
    unlock()
    mix()
  }
  document.addEventListener('visibilitychange',()=>{
    if(ctx) unlock()
    mix()
  })
  window.dinaStoneMusic=count=>{
    if(!Number.isInteger(count)||count<=n||count>total) return
    n=count
    if(n===total) wall=performance.now()
    else if(n===Math.max(1,total-4)){
      track.preload='auto'
      track.load()
    }
    try {
      quiet()
      if(n===total) mix()
      else if(on && !document.hidden) oneShot()
    } catch {}
  }
  mix()
})()
