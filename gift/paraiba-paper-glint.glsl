{
   vec2 uv=clamp(vMapUv,vec2(.02),vec2(.98));
   vec3 paper=texture2D(map,uv).rgb;
   vec2 uvA=vec2(.0016,.0012);
   vec3 grad=paper-.5*(texture2D(map,uv-uvA).rgb+texture2D(map,uv+uvA).rgb);
   float crisp=1.-smoothstep(.004,.016,length(fwidth(uv)));
   paper=max(vec3(0.),paper+grad*(.68*crisp));
   if(vCut.z<.85 && vCut.z>.60){
      float longPos=clamp(.5+(gemLocalP.y-.5)*.65,.07,.93);
      float depth=clamp((gemLocalP.z+.1)*6.0,0.,1.);
      float slab=smoothstep(-.18,.40,localN.x);
      float a=longPos*.79+.10;
      vec2 sideUV=vec2(0.486949+(mix(-.30,.26,slab)+.15*(depth-.50))*0.397840,0.501412+(a-.50)*0.882768);
      vec3 side=texture2D(map,sideUV).rgb;
      paper=mix(paper,side,.76);
   }
   float roll=.82+.17*key+.09*fill;
   float trim= vCut.z<.85 ? .68+.21*upper : 1.;
   outgoingLight=paper*roll*trim*vec3(.966,1.016,1.020);
   if(vCut.z>1.5 && dinaFlash>=0.){
      float t=.48+.60*(gemLocalP.y-.5)+.14*gemLocalP.x+.16*gemN.x;
      float hit=1.-smoothstep(.019,.151,abs(t-dinaFlash));
      float shape=smoothstep(.03,.70,gemN.z)*(.39+.61*key);
      outgoingLight+=vec3(.036,.105,.139)*hit*shape*sin(3.141593*dinaFlash);
   }
}
