'use strict'
let canvas=document.querySelector('canvas')
const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'})
const soundButton=document.getElementById("sound"),motionButton=document.getElementById("motion")
let allowMotion=false,muted=false
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const portrait=matchMedia('(max-aspect-ratio:6/5)')
const {sin,cos,PI}=Math, tau=PI*2
let seed=41225
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const pine=[],balls=[],lights=[],sky=[],ground=[],crown=[]
function point(list,x,y,z,size,color,kind,id=rand()){
  list.push(x,y,z,size,...color,kind,id)
}
function radial(list,r,a,y,...args){
  point(list,r*sin(a),y,r*cos(a),...args)
}
const honey=[1,.58,.16],cream=[1,.85,.52],blue=[.54,.83,1]
function lamp(x,y,z,size,color,id=rand()){
  point(lights,x,y,z,size,color,2,id)
}
function tree(){
  // Each whorl has drooping, tapered boughs with paired lateral sprays.
  for(let layer=0;layer<18;layer++){
    const h=layer/18, count=Math.round(8+17*(1-h))
    for(let j=0;j<count;j++){
      const a=tau*(j+rand()*.6)/count+layer*2.4
      const length=(.315*(1-h)**.88+.009)*(.87+.15*rand())
      const root=-.345+.78*h+.02*rand(),id=rand()
      for(let k=0;k<24;k++){
        const u=(k+1)/24, r=length*u
        const y=root-.088*(1-h)*u+.012*sin(5*u)
        for(const side of [-1,1]){
          const lateral=(.046-.026*h)*(1-.8*u)*(.5+rand()*.65)
          const light=.27+.7*rand()
          for(let i=0;i<4;i++){
            const v=rand(), angle=a+side*v*lateral/(r+.015)
            const d=r+.017*rand()
            const b=y+.027*v+.016*rand()
            const f=light*(.35+u*.8)
            const c=v>.75&&rand()<.42?[.38*f,.68*f,.8*f]:[.018*f,.30*f,.27*f]
            const x=d*sin(angle),z=d*cos(angle)
            const dir=a+side*(.45+v*.83)
            const width=.002+rand()*.004,reach=.016+.026*rand()
            const dx=width*cos(dir),dz=width*sin(dir)
            const shade=c.map(k=>k*.34)
            point(pine,x-dx,b-.005,z+dz,b,shade,0,id)
            point(pine,x+dx,b+.004,z-dz,b,c,0,id)
            point(pine,x+reach*sin(dir),b+.019*v-.014*u,z+reach*cos(dir),b,c,0,id)
          }
        }
        if(u>.58&&rand()<.64){
          const c=rand()<.8?honey:cream
          lamp((r+.03)*sin(a),y+.034,(r+.03)*cos(a),.02+rand()*.05,c)
        }
      }
      if(j%2===0&&layer<17){
        const metal=[[.98,.07,.09],[1,.62,.14],[1,.88,.66],[.78,.022,.06]][(j/2+layer)%4]
        radial(balls,length+.027,a,root-.088*(1-h)-.002,.014+rand()*.016,metal,1)
      }
    }
  }
  // Two continuous strands wind around the volume.
  for(let i=0;i<5200;i++){
    const u=i/5200,a=u*tau*5.35,r=.318*(1-u)**.9+.033
    const y=-.407+.855*u+.017*sin(3*a)*(1-u)
    const jitter=rand()**4
    const d=r+.016*jitter
    lamp(d*sin(a),y+(rand()-.5)*.036*jitter,d*cos(a),i%22===0?.061:.006+.010*rand(),i%3?honey:cream)
  }
  // Double pyramid facets of the star.
  function rim(i){
    const a=i*PI/5,r=i%2?.027:.061
    return [sin(a)*r,.488+cos(a)*r,0]
  }
  for(let i=0;i<10;i++)for(const side of [-1,1]){
    const c=i%2?[1,.6,.12]:[1,.96,.65]
    for(const p of [[0,.488,.025*side],rim(i),rim(i+1)])point(crown,...p,1,c,5,.5)
  }
  lamp(0,.488,.035,.34,honey)
  for(let i=0;i<380;i++){
    const a=rand()*tau,r=rand()**2*.156
    lamp(r*sin(a),.488+r*cos(a),.02,.003+rand()*.009,cream)
  }
  for(let i=0;i<3600;i++){
    const a=rand()*tau,r=.33+.065*(i%2)+.009*rand()
    radial(ground,r,a,-.47,.006+rand()*.016,i%2?honey:cream,3)
  }
  for(let i=0;i<5300;i++){
    const a=rand()*tau,r=.1+rand()**1.7*.49
    radial(ground,r,a,-.471+rand()*.009,.004+rand()**4*.024,rand()>.8?honey:blue,3)
  }
  for(let i=0;i<2300;i++){
    const a=rand()*tau,h=rand(),r=.035+.34*(1-h)+.14*rand()**3
    radial(lights,r,a,h*.94-.43,.004+rand()**4*.024,rand()<.7?honey:cream,2)
  }
  for(let i=0;i<1200;i++)point(sky,rand(),rand(),rand(),.002+rand()**5*.015,blue,4)
}
tree()
// Uniform arc-length samples keep the heart luminous even around the notch.
const heart=[],galaxy=[],flight=[],flares=[]
const seal=document.querySelector('#seal')
const outline=[]
let lengthTotal=0
for(let i=0;i<=720;i++){
  const a=tau*i/720,x=.5*sin(a)**3
  const y=(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)+2)/32
  if(i)lengthTotal+=Math.hypot(x-outline[i-1].x,y-outline[i-1].y)
  outline.push({x,y,d:lengthTotal})
}
const contour=outline.map(({x,y},i)=>(i?'L':'M')+(100*x).toFixed(2)+' '+(-100*y).toFixed(2)).join('')+'Z'
for(const path of seal.querySelectorAll('path'))path.setAttribute('d',contour)
for(let i=0,j=0;i<10500;i++){
  while(outline[j].d<lengthTotal*i/10500)j++
  const {x,y}=outline[j],edge=i%3!==0
  const r=edge?1+(rand()-.5)*.15*rand()**2:Math.sqrt(rand())
  point(heart,x*r,y*r,(rand()-.5)*.28*Math.sqrt(Math.max(0,1-r*r)),
    .005+rand()**4*.026,edge?(i%4?[1,.46,.24]:cream):[1,.16,.27],6)
}
for(let i=0;i<12500;i++){
  const q=rand(),r=.39+q*1.65,a=q*5.7+tau*(i%3)/3+(rand()-.5)*(.1+q*.5)
  radial(galaxy,r,a,(rand()-.5)*(.012+q*.17),.003+rand()**5*.036,
    i%7===0?cream:i%2?[.18,.67,1]:[.43,1,.86],7)
}
for(let i=0;i<3900;i++){
  const a=rand()*tau,r=.18+rand()**2*.49
  radial(flight,r,a,rand(),.004+rand()**3*.03,i%3?cream:blue,8)
}
for(let j=0;j<8;j++){
  const a=j*tau/8+.27
  for(let i=0;i<460;i++){
    const v=rand()*tau,r=rand()**.35
    point(flares,cos(v)*r,sin(v)*r,a,.006+rand()*.019,j%2?cream:[1,.37,.38],9,j/8)
  }
}
const trails=[]
for(let i=0;i<940;i++){
  const a=rand()*tau,r=.09+rand()*.78,z=rand(),c=i%2?cream:blue
  for(const end of [0,1])radial(trails,r,a,z,end,c,10,0)
}
// Two rippling strips of light behind the tree, sampled at the vertices.
const curtains=[],comets=[],glints=[]
for(let layer=0;layer<2;layer++){
  for(let band=0;band<3;band++){
    for(let i=0;i<=420;i++){
      for(let k=0;k<2;k++)point(curtains,i/420,band+k,layer,0,blue,11,0)
    }
  }
}
for(let i=0;i<4;i++){
  for(let j=0;j<84;j++)point(comets,i,j/84,0,j===0?.05:.009,cream,12,0)
}
for(let i=0;i<80;i++)point(glints,rand(),rand(),rand(),.023+rand()*.049,rand()<.6?cream:blue,13)
const vs=`
attribute vec4 position;
attribute vec3 color;
attribute vec2 info;
uniform vec4 view;
uniform vec4 camera;
uniform vec4 lens; // roll, pitch, horizontal tracking and flight intensity
uniform vec4 stage; // aspect-correct heart size, cinematic framing, galaxy
uniform vec4 scene; // camera travel, star field, heart diameter in pixels, screen ratio
uniform vec4 motion;
uniform float height;
varying vec3 tint;
varying float kind;
void main(){
  vec3 p=position.xyz;
  float s=position.w, id=info.y, t=motion.x;
  kind=info.x;
  float flicker=.5+.5*sin(id*378.+t*(1.4+id*3.));
  tint=color;
  if(kind==11.){
    float x=p.x,l=p.z,phase=t*.19+.37*sin(camera.z);
    float bend=.13*sin(6.*x+phase+2.*l)+.051*cos(12.*x-phase)+.018*sin(21.*x+phase);
    float y=.61-.16*l+bend+.23*sin(2.7*x+2.1*l+phase*.42);
    float filaments=.78+.15*sin(58.*x+phase)+.07*sin(183.*x-phase*3.);
    float offset=p.y<.5?-.16:p.y<1.5?0.:p.y<2.5?.09:.56;
    float strength=p.y<.5||p.y>2.5?0.:p.y<1.5?.34:.18;
    vec3 cool=mix(vec3(.05,.88,.85),vec3(.29,.2,1.),l);
    tint=mix(cool,vec3(1.,.2,.47),camera.w)*filaments*strength*(1.-.48*stage.z);
    gl_Position=vec4(2.*x-1.,y+offset,0.,1.);
    return;
  }
  if(kind==12.){
    float u=fract(.112*t+p.x*.25+.09);
    float h=u*4.7-p.y*.32;
    float x=fract(.94-p.x*.283)-.55*h;
    gl_Position=vec4(x*2.-1.,.99-.15*p.x-.51*h,0.,1.);
    tint*=max(0.,sin(3.14159*clamp(h,0.,1.)))*(1.-p.y);
    gl_PointSize=max(1.,scene.z*s);
    return;
  }
  if(kind==13.){
    gl_Position=vec4(2.*p.x-1.,.98-1.29*p.y+.045*sin(t*.36+id*148.),0.,1.);
    gl_PointSize=s*scene.z;
    tint*=pow(flicker,7.)*.93;
    return;
  }
  if(kind==4.){
    float snow=step(.76,id);
    p.xy=fract(p.xy-vec2(.18*sin(camera.z),camera.y*.28)*(.15+p.z)+snow*vec2(.012*sin(t*.6+id*234.)+.008*t,-t*(.016+.045*p.z)));
    gl_Position=vec4(p.xy*2.-1.,.95,1.);
    gl_PointSize=max(1.5,s*min(height,1000.)*(.5+snow));
    tint*=.26+.62*flicker+snow*.34;
    return;
  }
  vec2 center=mix(view.xy,vec2(0.,.28),stage.z);
  if(kind==6.||kind==9.){
    float beat=1.+.022*sin(3.*t);
    if(kind==6.){
      float f=smoothstep(.06,.94,camera.w-.055*id);
      float a=id*138.+(1.-f)*6.;
      vec2 q=position.xy*beat/(1.-p.z*.58);
      q.x+=p.z*.17*sin(t);
      q=mix(vec2(cos(a),sin(a))*(1.3+id),q,f);
      gl_Position=vec4(center+stage.xy*q,0.,1.);
      gl_PointSize=max(1.6,s*scene.z*(1.+.21*sin(t+id*300.)));
      tint*=f*(.32+.76*flicker);
    }else{
      float age=fract(t*.27+id*3.);
      vec2 origin=vec2(cos(p.z)*.82,sin(p.z)*.53);
      vec2 q=origin+p.xy*.32*(1.-pow(1.-age,3.));
      q.y-=age*age*.16;
      gl_Position=vec4(center+stage.xy*q,0.,1.);
      gl_PointSize=max(1.5,s*scene.z);
      tint*=smoothstep(.62,1.,camera.w)*sin(age*3.14159)*(1.-age)*1.45;
    }
    return;
  }
  if(kind==8.||kind==10.){
    float z=fract(p.y-scene.x);
    float a=p.y*6.+t*.14+camera.z*.5;
    vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xz/(.08+z);
    if(kind==10.){
      q*=1.-s*lens.w*.38;
      tint*=(1.-s)*.68;
    }
    gl_Position=vec4(center+q*stage.xy,0.,1.);
    gl_PointSize=max(1.,s*scene.z/(.15+z));
    tint*=lens.w*(1.-z)*1.45;
    return;
  }
  if(kind==7.){
    float spin=t*.055+camera.z*.54;
    vec2 q=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*p.xz;
    float slope=mix(.36,.72,scene.y);
    float tilt=mix(-.14,.58,scene.y)+lens.x;
    vec2 disk=vec2(q.x,q.y*slope+p.y);
    disk=mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*disk;
    gl_Position=vec4(center+disk*stage.xy*1.04,-q.y*.26,1.);
    gl_PointSize=max(1.5,s*scene.z*(1.45+.36*q.y));
    tint=mix(color,color.bgr*vec3(1.,.53,1.7),scene.y)*stage.w*(.48+.85*flicker);
    return;
  }
  // Keep each triangle together as it forms. Needle vertices share their anchor height.
  float u=clamp((kind<.5?position.w:(kind==5.?.488:p.y))+.45,0.,1.);
  float done=smoothstep(.65*u,.65*u+.35,motion.z);
  float spread=(1.-done)*(1.-step(2.5,kind))+motion.w*.095;
  float a=motion.y+camera.z+(1.-done)*(3.+id*2.)+motion.w*.35;
  if(kind==5.){a=.46*sin(motion.y);p=vec3(0.,.488,0.)+(p-vec3(0.,.488,0.))*done;}
  if(kind<1.5){
    if(done<.005){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
    p.xz*=.08+.92*done;
    p.y-=.16*(1.-done);
    tint*=.15+.85*done;
  }else if(kind==2.){
    p.xz*=1.+spread*.68;
    p.y+=spread*(id-.5)*.28;
  }
  p.xz=mat2(cos(a),-sin(a),sin(a),cos(a))*p.xz;
  p.y-=camera.y;
  p.yz=mat2(cos(lens.y),sin(lens.y),-sin(lens.y),cos(lens.y))*p.yz;
  p.x+=lens.z;
  p.xy=mat2(cos(lens.x),sin(lens.x),-sin(lens.x),cos(lens.x))*p.xy;
  float perspective=1.9/max(.095,camera.x-p.z);
  gl_Position=vec4(center+p.xy*view.zw*perspective,-p.z,1.);
  gl_PointSize=clamp(s*height*perspective*mix(.32,1.,done),1.,190.);
  float wave=exp(-65.*pow(abs(u-1.35*motion.z+.24),2.));
  if(kind==0.)tint+=vec3(.3,.19,.04)*wave;
  if(kind==2.)tint*=(.4+.83*flicker+wave+motion.w)*(.76+p.z);
  if(kind==3.)tint*=(.4+.84*flicker)*max(0.,1.-length(p.xz)*1.55);
  if(kind==5.)tint*=.4+.6*done;
}`
const fs=`
precision mediump float;
varying vec3 tint;
varying float kind;
void main(){
  if(kind==10.||kind==11.){gl_FragColor=vec4(tint,0.);return;}
  if(kind==5.||kind<.5){gl_FragColor=vec4(tint,1.);return;}
  vec2 q=gl_PointCoord*2.-1.;
  if(kind==13.){
    vec2 v=abs(q);
    float glow=pow(max(0.,1.-length(q)),4.);
    float crossLight=max(0.,1.-abs(v.x*v.y)*46.-length(q));
    gl_FragColor=vec4(tint*(crossLight+glow),0.);
    return;
  }
  float d=dot(q,q);
  if(d>1.)discard;
  if(kind<1.5){
    vec3 n=vec3(q,sqrt(1.-d));
    float spec=pow(max(0.,dot(n,normalize(vec3(-.4,-.55,.74)))),44.);
    float rim=pow(1.-n.z,2.);
    vec3 c=tint*(.24+.64*n.z-.34*q.y+.22*sin(7.*q.y)) + vec3(1.,.9,.63)*(spec*1.6+rim*.8);
    gl_FragColor=vec4(c,1.);
  }else{
    float f=max(0.,1.-sqrt(d));
    gl_FragColor=vec4(tint*(pow(f,4.)+.7*pow(f,14.)),0.);
  }
}`
let angle=0,velocity=0,drag=null,elapsed=0,last=0,frame,pulse=-10
function layout(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  const mobile=portrait.matches
  const size=mobile?Math.max(320,Math.min(innerHeight*.63,w*1.21))*(h<1.95*w?.738:.79):Math.min(h*.745,w*.56)
  return {w,h,size,x:w*(mobile?.5:.735),y:mobile?size*.63:h*.49}
}
function renderer(){
  const program=gl.createProgram()
  for(const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
    const shader=gl.createShader(type)
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
    gl.attachShader(program,shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
  gl.useProgram(program)
  const uniform=name=>gl.getUniformLocation(program,name)
  const view=uniform('view'),motion=uniform('motion'),height=uniform('height'),camera=uniform('camera')
  const lens=uniform('lens'),stage=uniform('stage'),scene=uniform('scene')
  let diameter
  const data=[sky,pine,balls,crown,lights,ground,heart,galaxy,flight,flares,trails,curtains,comets,glints]
  const buffer=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.bufferData(gl.ARRAY_BUFFER,data.reduce((sum,list)=>sum+list.length*4,0),gl.STATIC_DRAW)
  for(const [name,n,offset] of [['position',4,0],['color',3,16],['info',2,28]]){
    const loc=gl.getAttribLocation(program,name)
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc,n,gl.FLOAT,false,36,offset)
  }
  let first=0
  const batches=data.map(list=>{
    const offset=first,count=list.length/9
    gl.bufferSubData(gl.ARRAY_BUFFER,offset*36,new Float32Array(list))
    first+=count
    list.length=0
    if(list===curtains)return ()=>{
      for(let i=0;i<6;i++)gl.drawArrays(gl.TRIANGLE_STRIP,offset+i*count/6,count/6)
    }
    return ()=>gl.drawArrays(list===crown||list===pine?gl.TRIANGLES:list===trails?gl.LINES:gl.POINTS,offset,count)
  })
  gl.blendFunc(gl.ONE,gl.ONE)
  return {
    resize({w,h,x,y,size},scale){
      diameter=Math.min(w*.75,h*.55)*scale
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.uniform4f(view,x*2/w-1,1-y*2/h,size*2/w,size*2/h)
      gl.uniform1f(height,size*scale)
    },
    draw(t,progress,flash){
      gl.uniform4f(camera,shot.distance,shot.focus,shot.orbit,shot.heart)
      gl.uniform4f(lens,shot.roll,shot.pitch,shot.pan,shot.speed)
      gl.uniform4f(stage,diameter*2/canvas.width,diameter*2/canvas.height,shot.center,shot.disk)
      gl.uniform4f(scene,step*3,shot.purple,diameter,0)
      gl.depthMask(true)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.uniform4f(motion,t,angle,progress,flash)
      gl.disable(gl.DEPTH_TEST)
      gl.enable(gl.BLEND)
      batches[11]()
      batches[0]()
      batches[12]()
      batches[13]()
      gl.enable(gl.DEPTH_TEST)
      gl.disable(gl.BLEND)
      for(let i=1;i<4;i++)batches[i]()
      gl.enable(gl.BLEND)
      gl.depthMask(false)
      batches[4]()
      batches[5]()
      if(shot.disk>0)batches[7]()
      gl.disable(gl.DEPTH_TEST)
      if(shot.speed>0){batches[8]();batches[10]()}
      if(shot.heart>0){batches[6]();batches[9]()}
    }
  }
}
// Project the same scene on Canvas 2D when WebGL is unavailable.
function software(){
  const c=canvas.getContext('2d')
  let dims
  function halo(color){
    const tile=document.createElement('canvas')
    tile.width=tile.height=48
    const g=tile.getContext('2d'),light=g.createRadialGradient(24,24,0,24,24,24)
    for(const [at,tone] of [[0,'#fff'],[.09,'#fffada'],[.2,color+'a0'],[.48,color+'2a'],[1,color+'00']])light.addColorStop(at,tone)
    g.fillStyle=light
    g.fillRect(0,0,48,48)
    return tile
  }
  const gold=halo('#ffae32'),ice=halo('#55ccff'),pink=halo('#ff74a4')
  function glow(tile,x,y,r){
    c.drawImage(tile,x-r,y-r,2*r,2*r)
  }
  const needles=[]
  const ripples=['#14e3c6','#734bff'].map(tone=>{
    const strip=document.createElement('canvas')
    strip.width=1;strip.height=256
    const pen=strip.getContext('2d'),g=pen.createLinearGradient(0,0,0,256)
    g.addColorStop(0,tone+'00');g.addColorStop(.62,tone+'44');g.addColorStop(1,tone+'00')
    pen.fillStyle=g;pen.fillRect(0,0,1,256)
    return strip
  })
  const palette=['#03252a','#073d37','#104945','#166357','#1a7161','#376e70','#50959c','#82b4c6']
  return {
    resize(d,scale){dims=d;c.scale(scale,scale)},
    draw(t,progress,flash){
      const {w,h,size}=dims, D=Math.min(.75*w,.55*h)
      const x=dims.x*(1-shot.center)+w*.5*shot.center
      const y=dims.y*(1-shot.center)+h*.36*shot.center
      c.clearRect(0,0,w,h)
      c.save()
      c.globalCompositeOperation='lighter'
      for(let n=0;n<2;n++){
        c.globalAlpha=1-shot.heart*.82
        for(let j=0;j<w;j+=5){
          const phase=j/w*7+n*3+t*.19
          c.drawImage(ripples[n],j,h*(.09*sin(phase)+.04*cos(phase*2)-.14),5,h*.49)
        }
      }
      for(let i=0;i<sky.length;i+=18){
        const snow=sky[i+8]>.76
        c.globalAlpha=.44+.35*sin(t*2+i)
        glow(ice,sky[i]*w,((sky[i+1]+(snow?t*.041:0))%1)*h,1.5+sky[i+3]*size)
      }
      const meteor=(t*.32)%1
      for(let i=0;i<50;i++){
        c.globalAlpha=(1-i/50)*sin(meteor*PI)
        glow(gold,w*(.92-meteor*.69+i*.002),h*(.02+meteor*.29-i*.001),i?1.6:9)
      }
      c.translate(x,y)
      if(shot.disk){
        c.save()
        c.rotate(.14-.72*shot.purple-shot.roll)
        const spin=t*.055+shot.orbit*.54
        for(let i=0;i<galaxy.length;i+=36){
          const u=galaxy[i],v=galaxy[i+2]
          c.globalAlpha=shot.disk*(.48+.29*sin(t*2+i))
          glow(shot.purple>.5?pink:ice,D*(u*cos(spin)-v*sin(spin)),D*((u*sin(spin)+v*cos(spin))*(.36+.36*shot.purple)+galaxy[i+1]),1.5+D*galaxy[i+3]*.74)
        }
        c.restore()
      }
      c.save()
      c.rotate(-shot.roll)
      const a=angle+shot.orbit+2*(1-progress),s=sin(a),b=cos(a),cp=cos(shot.pitch),sp=sin(shot.pitch)
      let X,Y,K,Z
      function project(list,i){
        const u=list[i],v=list[i+1]-shot.focus,z=list[i+2],depth=b*z-s*u
        Z=depth*cp+v*sp
        K=size*1.9/Math.max(.1,shot.distance-Z)
        X=K*((b*u+s*z)*(1+flash*.2)+shot.pan)
        Y=K*(depth*sp-v*cp)
      }
      if(shot.focus<1.15){
        c.globalAlpha=.62
        for(let i=0;i<ground.length;i+=27){
          project(ground,i)
          glow(ground[i+6]>.7?ice:gold,X,Y,Math.max(1,K*ground[i+3]*.45))
        }
        const top=progress*1.1-.5
        c.globalCompositeOperation='source-over'
        c.globalAlpha=1
        for(let j=0;j<8;j++)needles[j]=new Path2D()
        for(let i=0;i<pine.length;i+=108){
          if(pine[i+1]>top)continue
          project(pine,i)
          const path=needles[Math.min(7,Math.floor(pine[i+15]*10))]
          path.moveTo(X-K*.004,Y)
          path.lineTo(X+K*.004,Y-K*.012)
          project(pine,i+18)
          path.lineTo(X,Y)
        }
        needles.forEach((path,i)=>{c.fillStyle=palette[i];c.fill(path)})
        for(let i=0;i<balls.length;i+=9){
          project(balls,i)
          if(Z<0||balls[i+1]>top)continue
          const r=K*balls[i+3]*.5
          const g=c.createRadialGradient(X-r*.35,Y-r*.42,0,X,Y,r)
          g.addColorStop(0,'white');g.addColorStop(.35,balls[i+5]<.4?'#ff3430':'#ffcc66');g.addColorStop(1,'#65211c')
          c.fillStyle=g;c.beginPath();c.arc(X,Y,r,0,tau);c.fill()
        }
        c.globalCompositeOperation='lighter'
        for(let i=0;i<lights.length;i+=18){
          project(lights,i)
          if(Z<-.015||lights[i+1]>top)continue
          c.globalAlpha=.5+.28*sin(t*2+i)
          glow(gold,X,Y,Math.min(90,Math.max(1.6,K*lights[i+3]*.41)))
        }
        if(progress>.87){
          project([0,.488,0],0)
          c.globalAlpha=1
          glow(gold,X,Y,.154*K)
          for(let j=0;j<10;j++){
            c.beginPath();c.moveTo(X,Y)
            for(let k=j;k<=j+1;k++){
              const r=K*(k%2?.026:.06)
              c.lineTo(X+sin(k*PI/5)*r,Y-cos(k*PI/5)*r)
            }
            c.fillStyle=j%2?'#ffe894':'#fc9d2a';c.fill()
          }
        }
      }
      c.restore()
      if(shot.speed){
        c.lineWidth=1;c.strokeStyle='#ffe9ce'
        for(let i=0;i<trails.length;i+=36){
          const z=(trails[i+1]-step*3+12)%1,k=D/(.08+z)
          c.globalAlpha=.42*shot.speed*(1-z)
          const u=k*trails[i],v=k*trails[i+2]
          c.beginPath();c.moveTo(u,v);c.lineTo(u*.8,v*.8);c.stroke()
        }
      }
      if(shot.heart){
        const r=D*shot.heart
        for(let i=0;i<heart.length;i+=36){
          c.globalAlpha=shot.heart*(.5+.33*sin(i+3*t))
          glow(pink,r*heart[i],-r*heart[i+1],r*heart[i+3]*.64)
        }
        for(let i=0;i<flares.length;i+=18){
          const age=(t*.27+flares[i+8]*3)%1,z=flares[i+2]
          const k=.32*(1-(1-age)**3)
          c.globalAlpha=shot.heart*(1-age)*sin(age*PI)
          glow(gold,D*(.82*cos(z)+k*flares[i]),D*(.53*sin(z)+k*flares[i+1]+.16*age*age),3)
        }
      }
      c.restore()
    }
  }
}
let engine
try{
  engine=gl?renderer():software()
}catch(error){
  if(!gl)throw error
  const replacement=canvas.cloneNode()
  canvas.replaceWith(replacement)
  canvas=replacement
  engine=software()
}
const article=document.querySelector('article'),story=document.querySelector('#story')
const shade=document.querySelector('#shade'),hint=document.querySelector('#hint')
// Cubic camera rails. Each row controls distance, altitude, yaw, bank, pitch and lateral offset.
const home=[1.9,0,0,0,.113,0]
const island=[2.68,.015,3.72,0,.43,0]
const nova=[.87,.505,8.15,0,-.07,0]
const finale=[1.35,2.25,10.5,0,0,0]
const bells=[1.08,-.19,1.48,-.08,-.12,.28]
const frost=[1.86,1.47,4.93,.16,.2,0]
const scales=[1.54,1.94,5.92,0,0,0]
const cottage=[1.75,1.42,6.88,0,0,0]
const moon=[1.12,1.83,9.58,0,0,0]
const paths=[
  [home,[1.61,-.2,.4,-.12,-.05,.08],[1.3,-.31,1,-.24,-.21,.18],bells],
  [bells,[.97,-.13,1.87,-.24,-.09,.18],[1.4,.12,2.35,.16,.62,.04],[2.18,.17,3.17,.1,.9,-.04],island],
  [island,[2.1,.22,4.03,.14,.34,.05],[1.36,.65,4.65,.22,.08,0],frost],
  [frost,[1.35,1.72,5.43,-.2,.1,0],scales],
  [scales,[1.71,1.87,6.48,.1,-.1,.13],cottage],
  [cottage,[1.88,.95,7.2,-.21,.05,-.18],[1.22,.51,7.66,-.1,.11,-.08],nova],
  [nova,[.72,.49,8.52,.12,.02,.035],[.43,.492,9.06,.42,.01,0],[.54,.91,9.3,.1,0,0],moon],
  [moon,[1.24,2.03,9.97,-.1,0,0],finale],
  [finale,[1.78,1.78,11.04,-.12,.05,.12],[3.5,.64,11.71,.19,.26,.3],[2.65,.1,12.28,.09,.41,.13],[...home.slice(0,2),tau*2,...home.slice(3)]]
]
const titles=['','Golden Bells','Joy & Laughter','First Snow','Libra','Winter Wishes','A Wish','Moonlight','Merry Christmas']
const words=['',
  '愿圣诞的铃声捎来好消息，<br>一声是平安，一声是欢喜。',
  '愿今夜落在你肩头的雪，<br>都化作来年为你开的花。',
  '愿你年年看雪，<br>都有第一回见雪时的雀跃。',
  '九月的星星认得你，<br>愿它们把好运带进你的每个冬天。',
  '愿你晚归的每一个雪夜，<br>都有一盏灯，为你亮着。',
  '愿你许下的心愿慢慢成真，<br>也愿你有勇气，去试试新的可能。',
  '愿月光铺满你想走的路，<br>一路有风景，也有好心情。',
  '愿你这一年，所遇皆暖，<br>每一天都被好好爱着。']
const hints=['轻点任意处，靠近圣诞树','轻点，飞向星河','轻点，接一片雪花','轻点，找找你的星座','轻点，去雪地里的小屋','轻点，去看树顶的星星','轻点，去湖边许愿','轻点，接住这颗星','轻点，回到圣诞树旁']
const durations=[2.9,3.1,3.4,3.65,3.55,3.15,3.85,3.55,3.55]
const sounds=[0,1,2,3,0,1,3,2,3]
const count=paths.length
const winter=createWinter(document.querySelector('#winter'))
const garland=document.querySelector('.garland')
const layers=['cosmos','dawn','ember','aura'].map(id=>document.getElementById(id))
let step=0,target=0,shown=0,painted=-1,holdUntil=0,pace=1,through=0
const shot={}
// Prime the small files silently. Only a user gesture can unlock playback.
const cues=['tree','rise','heart','home'].map(name=>
  fetch('sounds/'+name+'.m4a').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null))
let context,playing,request=0
const musicData=fetch('sounds/noel.m4a').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)
// Decode outside the first pointer event so playback cannot stall the camera.
const decoder=window.OfflineAudioContext?new OfflineAudioContext(2,1,48000):null
function decode(data){
  return data.then(bytes=>bytes&&decoder?.decodeAudioData(bytes)).catch(()=>null)
}
const clips=cues.map(decode)
const score=decode(musicData)
let scoreStarted=false,master
function calmMode(){return reduced.matches&&!allowMotion}
function prepareSound(){
  if(context||!window.AudioContext)return
  try{context=new AudioContext()}catch{return}
  master=context.createGain()
  master.connect(context.destination)
  if(context.state==='running')context.suspend().catch(()=>{})
}
// Warm up the device before animation starts. No audio is played without a tap.
prepareSound()
function unlockSound(){
  if(muted)return
  prepareSound()
  if(!context)return
  if(context.state!=='running')context.resume().catch(()=>{})
  if(!scoreStarted){
    scoreStarted=true
    score.then(buffer=>{
      if(!buffer)return
      const source=context.createBufferSource(),gain=context.createGain()
      source.buffer=buffer
      const start=context.currentTime
      gain.gain.setValueAtTime(0,start)
      gain.gain.linearRampToValueAtTime(.19,start+1.8)
      // Blend the quiet tail into the opening once, then loop the joined buffer.
      const overlap=Math.round(buffer.sampleRate*3)
      const end=buffer.length-overlap
      for(let ch=0;ch<buffer.numberOfChannels;ch++){
        const samples=buffer.getChannelData(ch)
        for(let i=0;i<overlap;i++){
          const fade=i/(overlap-1)
          samples[i]=samples[end+i]*(1-fade)+samples[i]*Math.min(1,fade*4)
        }
      }
      source.loop=true
      source.loopEnd=end/buffer.sampleRate
      source.connect(gain).connect(master)
      source.start()
    }).catch(()=>{})
  }
}
function hush(){
  request++
  if(!playing)return
  const now=context.currentTime
  playing.gain.gain.setValueAtTime(playing.gain.gain.value,now)
  playing.gain.gain.linearRampToValueAtTime(0,now+.04)
  playing.source.stop(now+.05)
  playing=null
}
async function playCue(index){
  if(!context||muted)return
  hush()
  const ticket=request
  const buffer=await clips[index]
  if(!buffer||ticket!==request||document.hidden)return
  const source=context.createBufferSource(),gain=context.createGain()
  source.buffer=buffer
  gain.gain.setValueAtTime([.93,.4,.98,.76][index],context.currentTime)
  source.connect(gain).connect(master)
  source.onended=()=>{if(playing?.source===source)playing=null}
  playing={source,gain}
  source.start()
}
function advance(){
  // A burst of taps can take us to the heart, but cannot skip its reveal.
  if(target%count===count-1&&(step<target||elapsed<holdUntil))return
  unlockSound()
  if(step===target||calmMode())playCue(sounds[target%count])
  target++
  painted=-1
  pulse=elapsed
  if(calmMode()){holdUntil=0;step=target;paint()}
}
function smooth(lo,hi,v){
  const x=Math.min(1,Math.max(0,(v-lo)/(hi-lo)))
  return x*x*(3-2*x)
}
function rail(path,u){
  // Ease into a stop, but share a tangent when a following move is queued.
  const i=Math.floor(step)%count
  const prev=paths[(i+count-1)%count],next=paths[(i+1)%count]
  const joinIn=through*(u<.5?u*(1-u*2)**2:0)
  const joinOut=u>.5?(1-u)*(2*u-1)**2*smooth(0,.2,target-step-.8):0
  const pos=(.5-.5*cos(PI*u)+.48*(joinIn-joinOut))*(path.length-1)
  const j=Math.min(path.length-2,Math.floor(pos)),t=pos-j
  const a=j?path[j-1]:prev.at(-2).map((v,k)=>k===2&&i===0?v-2*tau:v)
  const b=path[j],c=path[j+1]
  const d=path[j+2]||next[1].map((v,k)=>k===2&&i===count-1?v+2*tau:v)
  return b.map((v,k)=>v+.5*t*(c[k]-a[k]+t*(2*a[k]-5*v+4*c[k]-d[k]+t*(3*(v-c[k])+d[k]-a[k]))))
}
function cameraPath(){
  const i=Math.floor(step)%count,u=step%1
  const [distance,focus,orbit,roll,pitch,pan]=rail(paths[i],u)
  Object.assign(shot,{distance,focus,orbit,roll,pitch,pan})
  const pos=i+u
  shot.center=smooth(0,.7,pos)*(1-smooth(8.42,9,pos))
  shot.purple=smooth(2.65,4,pos)*(1-smooth(8,8.54,pos))
  const rose=smooth(7.28,7.8,pos)*(1-smooth(8.06,8.48,pos))
  shot.heart=smooth(7.34,7.92,pos)*(1-smooth(8,8.4,pos))
  const aroundTree=smooth(1.24,1.86,pos)-smooth(2.15,2.9,pos)
  const aroundStar=smooth(5.2,5.9,pos)-smooth(6.2,6.88,pos)
  const aroundHeart=.14*smooth(7.2,7.8,pos)+.86*smooth(8,8.4,pos)-smooth(8.45,8.83,pos)
  shot.disk=aroundTree+aroundStar+aroundHeart
  shot.speed=sin(PI*u)**4*(i===6?1.15:i===3?.1:.43)
  shot.pos=pos
  layers[0].style.opacity=shot.center
  layers[1].style.opacity=shot.purple
  layers[2].style.opacity=rose
  layers[3].style.opacity=(i===6?.8:i===3?.05:.18)*Math.exp(-(((u-.475)*12)**2))
  seal.style.opacity=smooth(.68,.96,shot.heart)
  seal.style.scale=.88+.12*shot.heart
  const next=(i+(u>=.5?1:0))%count
  if(next!==shown){
    shown=next
    hint.textContent=hints[next]
    story.innerHTML=next?'<em>'+titles[next]+'</em>'+words[next]:''
  }
  const opacity=1-smooth(.045,.255,Math.min(u,1-u))
  garland.style.opacity=opacity*(next===0?.88:next===8?.76:.28)
  garland.style.translate='0 '+(-25*(1-opacity))+'%'
  article.style.opacity=next===0?opacity:0
  story.style.opacity=next?opacity:0
  story.style.translate='0 '+((1-opacity)*(u<.5?-14:14))+'px'
  shade.style.opacity=next?opacity:0
  hint.style.left=next||portrait.matches?'50%':'25%'
  hint.style.opacity=step===target&&elapsed>=holdUntil?.85:0
}
function paint(){
  if(painted!==step){cameraPath();painted=step}
  const calm=calmMode()
  const flash=calm?0:Math.max(0,1-(elapsed-pulse)/1.15)
  engine.draw(calm?0:elapsed,calm?1:Math.min(1,elapsed/2.65),sin(flash*PI)*flash)
  winter.draw(shot.pos,calm?0:elapsed,angle)
}
function resize(){
  const dims=layout()
  const scale=Math.min(devicePixelRatio,gl?2:1.25,Math.sqrt(2300000/(dims.w*dims.h)))
  canvas.width=dims.w*scale
  canvas.height=dims.h*scale
  winter.resize(dims,scale)
  engine.resize(dims,scale)
  painted=-1
  paint()
}
function tick(now){
  frame=requestAnimationFrame(tick)
  if(now-last<14)return
  const dt=Math.min(.06,(now-last)/1000)
  last=now
  if(elapsed<holdUntil&&elapsed+dt>=holdUntil)painted=-1
  elapsed+=dt
  if(step<target){
    const segment=Math.floor(step)
    const duration=durations[segment%count]
    const goal=1+Math.min(.48,Math.max(0,target-step-1)*.29)
    pace+=(goal-pace)*(1-Math.exp(-dt*3))
    step=Math.min(target,step+dt*pace/duration)
    if(step>=segment+1)through=step===target?0:1
    // Rapid taps queue camera moves. Start their cues as each move begins.
    if(step>=segment+1&&target>segment+1)playCue(sounds[(segment+1)%count])
    if(step===target&&target%count===count-1)holdUntil=elapsed+1.35
  }
  if(!drag){
    angle+=(velocity+.16)*dt
    velocity*=Math.exp(-3.4*dt)
  }
  paint()
}
soundButton.onclick=()=>{
  muted=!muted
  soundButton.setAttribute('aria-pressed',String(!muted))
  if(!muted)unlockSound()
  if(master)master.gain.setTargetAtTime(muted?0:1,context.currentTime,.025)
}
motionButton.onclick=()=>{
  allowMotion=true
  sync()
}
function sync(){
  motionButton.hidden=!calmMode()
  if(document.hidden){
    hush()
    if(context)context.suspend().catch(()=>{})
  }else if(context&&scoreStarted&&!muted)context.resume().catch(()=>{})
  cancelAnimationFrame(frame)
  if(calmMode()){holdUntil=0;step=target;paint()}
  else if(!document.hidden){last=performance.now();frame=requestAnimationFrame(tick)}
}
canvas.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return
  canvas.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX,start:e.clientX,y:e.clientY,moved:false,t:e.timeStamp}
  velocity=0
}
canvas.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return
  if(Math.hypot(e.clientX-drag.start,e.clientY-drag.y)>7)drag.moved=true
  if(!drag.moved)return
  const dx=(e.clientX-drag.x)*5/layout().size
  angle+=dx
  velocity=Math.max(-6,Math.min(6,dx*1000/Math.max(8,e.timeStamp-drag.t)))
  drag.x=e.clientX
  drag.t=e.timeStamp
  if(calmMode())paint()
}
canvas.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return
  if(!drag.moved)advance()
  drag=null
}
canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
document.onkeydown=e=>{
  if(e.target instanceof HTMLButtonElement)return
  if(!e.repeat&&(e.key==='Enter'||e.key===' ')){
    e.preventDefault()
    advance()
  }
}
new ResizeObserver(resize).observe(canvas)
document.addEventListener('visibilitychange',sync)
reduced.addEventListener('change',sync)
resize()
sync()
