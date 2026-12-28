const r=`#version 300 es
precision highp float; precision highp int;
`,n=r+"layout(location=0) in vec2 a; void main(){ gl_Position=vec4(a*2.-1.,0,1); }",l=`
uniform vec2 res; uniform float dpr; out vec4 o;
const vec3 INK=vec3(.090,.071,.114), RED=vec3(.820,.122,.251), PALE=vec3(1.,.80,.82), PAPER=vec3(1.);
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*noise(p); p=mat2(1.6,1.2,-1.2,1.6)*p+7.3; a*=.5; } return s; }
float dots(vec2 p, float cell, float t){ vec2 q=mat2(.7071,.7071,-.7071,.7071)*p/cell; float d=length(fract(q)-.5), r=sqrt(clamp(t,0.,1.))*.72, w=.75/cell; return 1.-smoothstep(r-w,r+w,d); }`,c=matchMedia("(prefers-reduced-motion: reduce)");class f{constructor(e,t,{most:s=1.5,alpha:i=!1,fps:o=12.5}={}){if(Object.assign(this,{host:e,fragment:t,most:s,fps:o,on:!1,going:!1,last:-1e9}),this.canvas=document.createElement("canvas"),this.canvas.setAttribute("aria-hidden","true"),this.gl=this.canvas.getContext("webgl2",{alpha:i,antialias:!1,depth:!1,stencil:!1,powerPreference:"high-performance"}),!this.gl)throw new Error("no webgl2");this.build(),e.append(this.canvas),this.canvas.redraw=()=>this.draw(performance.now()/1e3),this.canvas.addEventListener("webglcontextlost",a=>{a.preventDefault(),this.lost=!0}),this.canvas.addEventListener("webglcontextrestored",()=>{this.build(),this.lost=!1,this.run()}),new ResizeObserver(()=>this.fit()).observe(e),document.addEventListener("visibilitychange",()=>this.run()),this.fit()}build(){this.id=this.program(this.fragment),this.gl.useProgram(this.id),this.where={},this.quad()}program(e){const t=this.gl,s=t.createProgram();for(const[i,o]of[[t.VERTEX_SHADER,n],[t.FRAGMENT_SHADER,e]]){const a=t.createShader(i);if(t.shaderSource(a,o),t.compileShader(a),!t.getShaderParameter(a,t.COMPILE_STATUS)&&!t.isContextLost())throw new Error(t.getShaderInfoLog(a));t.attachShader(s,a)}return t.linkProgram(s),s}quad(){const e=this.gl;e.bindVertexArray(e.createVertexArray()),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([0,0,1,0,0,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0)}set(e,...t){const s=this.gl,i=this.where[e]??=s.getUniformLocation(this.id,e);s[`uniform${t.length}f`](i,...t)}fit(){const e=this.host.clientWidth,t=this.host.clientHeight,s=Math.min(this.most,devicePixelRatio||1);!e||!t||e===this.w&&t===this.h&&s===this.dpr||(Object.assign(this,{w:e,h:t,dpr:s}),this.canvas.width=Math.round(e*s),this.canvas.height=Math.round(t*s),this.resized?.(),this.draw(performance.now()/1e3))}play(){this.on=!0,this.run()}stop(){this.on=!1}run(){if(this.going||!this.on||document.hidden)return;this.going=!0;const e=t=>{if(!this.on||document.hidden){this.going=!1;return}if((this.fast(t/1e3)||t-this.last>=1e3/this.fps-4)&&(this.last=t,this.draw(t/1e3)),c.matches){this.going=!1;return}requestAnimationFrame(e)};requestAnimationFrame(e)}draw(e){if(this.lost||!this.w)return;const t=this.gl;t.viewport(0,0,this.canvas.width,this.canvas.height),this.paint(e),t.drawArrays(t.TRIANGLE_STRIP,0,4)}fast(){return!1}paint(){}}const p=r+l+`
uniform vec2 pet; uniform float S, floorY, T, hit, seed, rays, heat; uniform vec2 blow;
float line(vec2 d, float N, float k, float inner, float grow){
float r=length(d), a=(atan(d.y,d.x)/6.2831853+.5)*N, id=floor(a), h=hash(vec2(id,k+seed)), g=hash(vec2(id+31.,k+seed));
float r0=inner*mix(.86,1.75,g)*(1.+.13*d.x*d.x/(r*r+1.)), w=mix(.10,.98,h*h)*.5*step(.16,g), c=abs(fract(a)-.5+(g-.5)*.3);
float half_=w*max(0.,1.-r0/max(r,1.))*grow, px=N/(6.2831853*max(r,1.));
return (1.-smoothstep(half_-px*.6,half_+px*.6,c))*step(r0,r);
}
float flame(vec2 q, float tall, float t, float k){
float w=(noise(vec2(q.x*1.7+k,q.y*1.5-t*.9))-.5)*.70*(.12+q.y)+.055*sin(q.y*8.-t*5.+q.x*3.+k)*q.y, x=q.x+w;
float n=noise(vec2(x*5.2+k,q.y*1.2-t*1.4))*.64+noise(vec2(x*11.+k,q.y*2.2-t*2.1))*.36;
float a=1.-abs(2.*noise(vec2(x*4.2+k*2.,q.y*.55-t*.75))-1.), b=1.-abs(2.*noise(vec2(x*9.4+k*3.,q.y*.9-t*1.2))-1.);
return n*.42+a*a*.50+b*b*.30-.30-pow(q.y/max(tall,.02),.86)*.74;
}
void main(){
vec2 p=vec2(gl_FragCoord.x,res.y*dpr-gl_FragCoord.y)/dpr;
vec3 col=PAPER; float ink=0.;
vec2 d=p-pet; float r=length(d), wave=0.;
if(hit<1.6){ float R=hit*1500.; wave=exp(-pow((length(p-blow)-R)/(70.+hit*120.),2.))*exp(-hit*2.4); }
if(rays>0.){
float push=1.+.55*exp(-hit*7.), inner=S*.80*push;
ink=max(line(d,150.,0.,inner,1.25), line(d,64.,9.,inner*1.22,1.5));
float tone=.30*smoothstep(inner*.9,inner*2.6,r)*smoothstep(inner*5.,inner*2.2,r);
ink=max(ink,dots(p,7.,tone*.55+wave*.85));
} else ink=dots(p,7.,wave*.8);
col=mix(col,INK,ink);
float u=(p.x-pet.x)/S, v=(floorY-p.y)/S;
if(heat>0. && v>-.02 && v<1.9){
float grow=heat*(1.+.5*exp(-hit*3.)), hill=(1.18*exp(-u*u*1.35)+.36*exp(-u*u*.10)+.10)*grow;
float a=flame(vec2(u,v),hill*1.16,T*1.15,0.), b=flame(vec2(u*1.08+.2,v),hill*.86,T*1.3,17.), c=flame(vec2(u*1.2+.7,v),hill*.46,T*1.5,41.);
float ea=max(fwidth(a)*.8,1e-5), eb=max(fwidth(b)*.8,1e-5), ec=max(fwidth(c)*.8,1e-5), in_=smoothstep(-ea,ea,a-.07);
col=mix(col,PAPER,smoothstep(-ea,ea,a+.07));
col=mix(col,INK,smoothstep(-ea,ea,a));
col=mix(col,RED,smoothstep(-eb,eb,b)*in_);
col=mix(col,INK,smoothstep(-ec,ec,c+.05)*smoothstep(-eb,eb,b-.06)*in_);
col=mix(col,PALE,smoothstep(-ec,ec,c)*smoothstep(-eb,eb,b-.06)*in_);
}
o=vec4(col,1.);
}`;class d extends f{constructor(e,t,{rays:s=1,heat:i=1}={}){super(e,p,{most:1.25}),Object.assign(this,{spot:t,rays:s,heat:i,hitAt:-9,seed:3,blow:[0,0]}),this.draw(performance.now()/1e3)}impact(e,t){this.hitAt=performance.now()/1e3,this.blow=[e,t],this.run()}fast(e){return e-this.hitAt<1.3}paint(e){if(!this.spot)return;const t=this.spot(),s=e-this.hitAt;this.set("res",this.w,this.h),this.set("dpr",this.dpr),this.set("pet",t.x,t.y),this.set("S",t.size),this.set("floorY",t.floor),this.set("T",Math.floor(e*12)/12%600),this.set("hit",Math.max(0,s)),this.set("blow",...this.blow),this.set("rays",this.rays),this.set("heat",this.heat*t.heat),this.set("seed",s<.55?Math.floor(e*16)%97:this.seed)}}export{r as HEAD,d as Scene,f as Sheet,l as TOOLS};
