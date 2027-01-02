// Nordlys over en stjernehimmel (mørkt) eller bløde silkebånd i appfarverne (lyst). Lille WebGL-tegning, skaleret op.
window.BG = window.BG || {};
BG.nordlys = cv => {
  const g = cv.getContext('webgl', { antialias: false }); if (!g) return null;
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); return o; };
  const p = g.createProgram();
  g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  g.attachShader(p, sh(g.FRAGMENT_SHADER, `precision highp float;uniform vec2 r,m;uniform float t,k;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float f(vec2 p){return n(p)*.6+n(p*2.1+7.)*.28+n(p*4.3+3.)*.12;}
void main(){vec2 u=gl_FragCoord.xy/r;float a=r.x/r.y;vec2 q=vec2(u.x*a,u.y);
if(k>.5){
 vec3 c=mix(vec3(.055,.10,.16),vec3(.02,.03,.10),u.y);
 for(int i=0;i<4;i++){float j=float(i);
  float x=q.x*.85+j*3.7+m.x*.06*(j+1.);
  float e=.30+.12*j+.17*(f(vec2(x*1.1-t*.035,t*.03+j*5.))-.5)*2.+.05*sin(x*2.3+t*.12+j);
  float d=u.y-e;
  float ray=.5+.5*n(vec2(x*16.+f(vec2(x*3.,t*.08))*5.,t*.22+j));
  float b=smoothstep(-.03,.025,d)*exp(-max(d,0.)*(4.2-j*.3))*ray*(.45+.75*f(vec2(x*.8+t*.05,j*9.)));
  vec3 lo=i==1?vec3(.10,.85,.80):vec3(.16,.95,.52);vec3 hi=i==2?vec3(.95,.30,.62):vec3(.45,.28,.95);
  c+=mix(lo,hi,smoothstep(.02,.38,d))*b*.72;}
 c=1.-exp(-c*1.35);
 gl_FragColor=vec4(c+(h(gl_FragCoord.xy)-.5)*.012,1.);
}else{
 vec2 w=q*1.1+vec2(f(q*1.3+t*.04),f(q*1.3+9.-t*.035))*1.3+m*.07;
 float s1=f(w+t*.03),s2=f(w*1.2+4.-t*.025),s3=f(w*.9+11.+t*.02);
 vec3 c=vec3(.985,.97,.945);
 c=mix(c,vec3(.55,.75,.98),smoothstep(.42,.72,s1)*.9);
 c=mix(c,vec3(1.,.68,.56),smoothstep(.45,.74,s2)*.85);
 c=mix(c,vec3(.58,.86,.68),smoothstep(.5,.76,s3)*.85);
 c=mix(c,vec3(1.,.86,.52),smoothstep(.52,.8,f(w*1.1+21.))*.85);
 float l=sin((s1+s2)*26.);c+=.035*smoothstep(.55,1.,l);
 gl_FragColor=vec4(c+(h(gl_FragCoord.xy)-.5)*.012,1.);}
}`));
  g.linkProgram(p); g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'a'); const A = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(A); g.vertexAttribPointer(A, 2, g.FLOAT, false, 0, 0);
  const U = n => g.getUniformLocation(p, n), R = U('r'), T = U('t'), K = U('k'), M = U('m');
  return {
    size(w, h) { const s = Math.min(.5, 620 / Math.max(w, h)); cv.width = w * s; cv.height = h * s; g.viewport(0, 0, cv.width, cv.height); },
    frame(t, mx, my, dark) { g.uniform2f(R, cv.width, cv.height); g.uniform2f(M, mx, my); g.uniform1f(T, t + 40); g.uniform1f(K, dark ? 1 : 0); g.drawArrays(g.TRIANGLES, 0, 3); }
  };
};
