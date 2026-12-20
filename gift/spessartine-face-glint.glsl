{
   vec2 uv=clamp(vMapUv,vec2(.02),vec2(.98));
   vec3 paper=texture2D(map,uv).rgb;
   vec2 uvA=vec2(.0016,.0012);
   vec3 grad=paper-.5*(texture2D(map,uv-uvA).rgb+texture2D(map,uv+uvA).rgb);
   float crisp=1.-smoothstep(.004,.016,length(fwidth(uv)));
   paper=max(vec3(0.),paper+grad*(.68*crisp));
   if(vCut.z<.85 && vCut.z>.60){
      float a=clamp(.5+.85*(gemLocalP.y-.5)+.22*gemLocalP.x,0.,1.);
      float b=clamp((gemLocalP.z+.1)*5.,0.,1.);
      vec2 hazelUv=vec2(.638+.16*a,.774-.116*b);
      vec2 goldUv=vec2(.350+.15*a,.514-.102*b);
      vec3 hazel=texture2D(map,hazelUv).rgb;
      vec3 gold=texture2D(map,goldUv).rgb;
      float warm=smoothstep(-.30,.53,-localN.x+.65*localN.y);
      paper=mix(paper,mix(hazel,.74*gold,warm),.86);
   }
   float roll=.82+.17*key+.09*fill;
   float trim= vCut.z<.85 ? .68+.21*upper : 1.;
   outgoingLight=paper*roll*trim*vec3(.97,.94,.87);
   if(vCut.z>1.5 && dinaFlash>=0.){
      float t=.51+.29*gemLocalP.x-.25*(gemLocalP.y-.5)+.22*gemN.x;
      float hit=1.-smoothstep(.023,.203,abs(t-dinaFlash));
      float shape=smoothstep(.03,.70,gemN.z)*(.39+.61*key);
      outgoingLight+=vec3(.17,.123,.048)*hit*shape*sin(3.141593*dinaFlash);
   }
}
