{
   vec2 uv=clamp(vMapUv,vec2(.02),vec2(.98));
   vec3 facePaper=texture2D(map,uv).rgb;
   vec2 sideUV=clamp(vec2(.39+1.25*gemLocalP.z,.49-.89*(gemLocalP.y-.5)+.18*gemLocalP.x),vec2(.02),vec2(.98));
   vec3 sidePaper=texture2D(map,sideUV).rgb;
   vec3 paper=mix(sidePaper,facePaper,smoothstep(.15,.83,localN.z));
   float grain=clamp(dot(paper,vec3(.25,.65,.10))/0.395228,.44,1.57);
   outgoingLight=artwork*paperLight*mix(.48,1.41,grain);
   outgoingLight*=vec3(1.03,1.,.83);
   if(vCut.z>1.5 && dinaFlash>=0.){
      float t=.51+.29*gemLocalP.x-.19*(gemLocalP.y-.5)+.10*localN.x;
      float hit=1.-smoothstep(.028,.205,abs(t-dinaFlash));
      float shape=smoothstep(.05,.70,gemN.z)*(.32+.68*smoothstep(.14,.83,dot(gemN,normalize(vec3(-.69,.55,.72)))));
      outgoingLight+=vec3(.32,.270,.091)*hit*shape*sin(3.141593*dinaFlash)*mix(.62,1.23,grain);
   }
}
