{
  // Three bands in local stone space. Translate their crossing with view angle.
  vec3 faceZ = normalize(vStarFaceZ);
  float lit = smoothstep(.60,.95,faceZ.z) * smoothstep(.05,.81,localN.z);
  vec2 center = vec2(-.104,.112) + vec2(.38,.22)*faceZ.xy;
  vec2 p = (gemLocalP.xy - vec2(0.,.50)) - center;
  p+=vec2(.007*sin(9.*p.y+11.*p.x),.008*sin(12.*p.x+gemLocalP.z*9.));
  float longer = dot(p,vec2(.832,-.555));
  // A soft primary ray and two quieter secondary rays, with no central sparkle graphic.
  vec3 d = abs(vec3(dot(p,vec2(.555,.832)),dot(p,vec2(-.083,.996)),dot(p,vec2(.981,.194))));
  vec3 fw = clamp(fwidth(d),vec3(.001),vec3(.022));
  vec3 bands = 1. - smoothstep(vec3(.002,.003,.003),vec3(.021,.017,.016)+fw,d);
  float spread = (1.-smoothstep(.007,.062,d.x))*.20;
  float primary = (.74+.26*smoothstep(-.21,.16,longer))*bands.x;
  float tail2 = .33*exp(-5.3*length(p))*bands.y;
  float tail3 = .46*exp(-4.2*length(p))*bands.z;
  float ray=max(primary,max(tail2,tail3))+spread;
  float taper = 1.-smoothstep(.045,.407,length(p));
  float pulse = dinaFlash<0. ? 0. : sin(3.141593*clamp(dinaFlash,0.,1.));
  vec2 uv=clamp(vMapUv,vec2(.02),vec2(.98));
  vec3 frontFibres=texture2D(map,uv).rgb;
  vec3 sideX=texture2D(map,clamp(vec2(.37 + 1.35*gemLocalP.z,.49 - .94*(gemLocalP.y-.5)),vec2(.025),vec2(.975))).rgb;
  vec3 sideY=texture2D(map,clamp(vec2(.59+.72*gemLocalP.x,.34+1.3*gemLocalP.z),vec2(.025),vec2(.975))).rgb;
  float vx=abs(localN.x)/(abs(localN.x)+abs(localN.y)+.001);
  vec3 fibres=mix(mix(sideY,sideX,vx),frontFibres,smoothstep(.16,.76,localN.z));
  float paperValue=max(.024,dot(fibres,vec3(.30,.60,.10)));
  float thread=clamp(paperValue/.123,.30,2.1);
  // Paint color comes from the actual paper swatch, not synthesized dots.
  float colorLift=smoothstep(.03,.24,paperValue);
  vec3 inked=fibres*vec3(1.38,1.35,1.36);
  vec3 tint=mix(vec3(.89,.82,.89),vec3(1.04,1.01,.92),colorLift);
  float lower=smoothstep(.013,.113,gemLocalP.z);
  float side=smoothstep(.02,.91,localN.z);
  outgoingLight = inked*tint*paperLight*mix(.68,1.12,lower*side);
  outgoingLight *= .94 + .12*colorLift;
  // A thin dark cut edge, strongest only where the paper actually turns away.
  float edge=(1.-smoothstep(.10,.48,localN.z))*
      smoothstep(-.075,-.021,gemLocalP.z)*(1.-smoothstep(.004,.054,gemLocalP.z));
  outgoingLight*=1.-edge*.23;
  float detail=clamp(.65+.39*thread,.76,1.28);
  outgoingLight += vec3(.148,.069,.075)*ray*taper*lit*(.48+.66*pulse)*detail;
}
