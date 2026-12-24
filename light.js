'use strict'
const canvas=document.querySelector('canvas')
const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'})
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
// Local coordinates for a glowing heart above the star.
const heart=[]
for(let i=0;i<4700;i++){
  const a=tau*rand(),r=(i<2400?1-rand()**3*.07:Math.sqrt(rand()))+.045*(rand()-.5)
  const x=16*sin(a)**3+.65*(rand()-.5),y=13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)
  point(heart,x*r*.008,(y+2)*r*.008,(rand()-.5)*.09*(1.1-r),.002+rand()**3*.013,
    i%3?[1,.23,.21]:cream,6)
}
const vs=`
attribute vec4 position;
attribute vec3 color;
attribute vec2 info;
uniform vec4 view;
uniform vec4 camera;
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
  if(kind==4.){
    float snow=step(.76,id);
    p.xy=fract(p.xy-vec2(.18*sin(camera.z),camera.y*.28)*(.15+p.z)+snow*vec2(.012*sin(t*.6+id*234.)+.008*t,-t*(.016+.045*p.z)));
    gl_Position=vec4(p.xy*2.-1.,.95,1.);
    gl_PointSize=max(1.5,s*min(height,1000.)*(.5+snow));
    tint*=.26+.62*flicker+snow*.34;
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
  p.y-=.113*p.z;
  if(kind==6.){
    float f=smoothstep(0.,.78,camera.w-.2*id);
    p=position.xyz*(1.+.027*sin(3.*t))*f;
    p.y+=.488+.35*f;
    p.x+=sin(id*234.+t)*.14*f*(1.-f);
    p.z+=cos(id*133.+t)*.17*f*(1.-f);
    tint*=f*(.42+.75*flicker);
  }
  p.y-=camera.y;
  float perspective=1.9/(camera.x-p.z);
  gl_Position=vec4(view.xy+p.xy*view.zw*perspective,-p.z,1.);
  gl_PointSize=max(1.,s*height*perspective*mix(.32,1.,done));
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
  if(kind==5.||kind<.5){gl_FragColor=vec4(tint,1.);return;}
  vec2 q=gl_PointCoord*2.-1.;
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
  const data=[sky,pine,balls,crown,lights,ground,heart]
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
    return ()=>gl.drawArrays(list===crown||list===pine?gl.TRIANGLES:gl.POINTS,offset,count)
  })
  gl.blendFunc(gl.ONE,gl.ONE)
  return {
    resize({w,h,x,y,size},scale){
      gl.viewport(0,0,canvas.width,canvas.height)
      gl.uniform4f(view,x*2/w-1,1-y*2/h,size*2/w,size*2/h)
      gl.uniform1f(height,size*scale)
    },
    draw(t,progress,flash){
      gl.uniform4f(camera,shot.distance,shot.focus,shot.orbit,shot.heart)
      gl.depthMask(true)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.uniform4f(motion,t,angle,progress,flash)
      gl.disable(gl.DEPTH_TEST)
      gl.enable(gl.BLEND)
      batches[0]()
      gl.enable(gl.DEPTH_TEST)
      gl.disable(gl.BLEND)
      for(let i=1;i<4;i++)batches[i]()
      gl.enable(gl.BLEND)
      gl.depthMask(false)
      batches[4]()
      batches[5]()
      if(shot.heart>0)batches[6]()
    }
  }
}
// Software projection for devices with WebGL disabled.
function software(){
  const c=canvas.getContext('2d')
  let dims
  const dots=[]
  for(const list of [pine,balls,lights,ground,crown]){
    for(let i=0;i<list.length;i+=list===pine?297:9){
      const [x,y,z,r,...rgb]=list.slice(i,i+7)
      dots.push([x,y,z,list===pine?.013:list===crown?.028:r,'rgb('+rgb.map(v=>Math.round(v*255)).join(',')+')',list===lights])
    }
  }
  return {
    resize(d,scale){dims=d;c.scale(scale,scale)},
    draw(t,progress,flash){
      const {w,h,x,y,size}=dims
      c.clearRect(0,0,w,h)
      const a=angle+shot.orbit+2*(1-progress),s=sin(a),b=cos(a)
      for(const [u,v,z,r,color,shine] of dots){
        const depth=b*z-s*u,k=size*1.9/(shot.distance-depth)
        if(shine&&depth<0)continue
        c.globalAlpha=shine?.65+.35*sin(t*3+v*321):1
        c.fillStyle=color
        const radius=Math.max(.75,k*r*(shine?.16:.55))
        c.beginPath()
        c.arc(x+k*(u*b+z*s)*(2-progress+flash*.2),y-k*(v-depth*.113-shot.focus),radius,0,tau)
        c.fill()
      }
      if(shot.heart>0){
        const k=size*1.9/shot.distance
        c.fillStyle='#ffab81'
        c.globalAlpha=shot.heart*.7
        for(let i=0;i<heart.length;i+=18){
          c.fillRect(x+k*heart[i]*shot.heart,y-k*(.488+(.35+heart[i+1])*shot.heart-shot.focus),2,2)
        }
      }
    }
  }
}
const engine=gl?renderer():software()
const article=document.querySelector('article'),story=document.querySelector('#story')
const shade=document.querySelector('#shade'),hint=document.querySelector('#hint')
// Distance, height of the focal point and azimuth along one continuous orbit.
const stops=[[1.9,0,0],[1.27,-.12,1.38],[.97,.407,3.67],[.88,.838,4.68],[1.9,0,tau]]
const titles=['','Three Years','A Wish','I Love You']
const words=['','三年了，最让我心动的，<br>还是你笑起来的样子。','把树顶最亮的星星送给你，<br>愿你永远开心，万事无忧。','菲子，我爱你。<br>累了就歇一歇，你已经很棒了。']
const hints=['轻点任意处，靠近圣诞树','轻点，去看树顶的星星','轻点，接住这颗星','轻点，回到圣诞树旁']
let step=0,target=0,shown=0,painted=-1
const shot={distance:1.9,focus:0,orbit:0,heart:0}
function advance(){
  target++
  painted=-1
  pulse=elapsed
  if(reduced.matches){step=target;paint()}
}
function cameraPath(){
  const i=Math.floor(step)%4,u=step%1
  const f=u*u*(3-2*u)
  const lerp=k=>stops[i][k]*(1-f)+stops[i+1][k]*f
  shot.distance=lerp(0)
  shot.focus=lerp(1)
  shot.orbit=lerp(2)
  shot.heart=i===2?f:i===3?1-f:0
  const next=(i+(u>=.5?1:0))%4
  if(next!==shown){
    shown=next
    hint.textContent=hints[next]
    story.innerHTML=next?'<em>'+titles[next]+'</em>'+words[next]:''
  }
  const opacity=Math.max(0,1-2.6*Math.min(u,1-u))
  article.style.opacity=next===0?opacity:0
  story.style.opacity=next?opacity:0
  story.style.translate='0 '+((1-opacity)*(u<.5?-14:14))+'px'
  shade.style.opacity=i===0?f:i===3?1-f:1
  hint.style.opacity=step===target?.85:0
}
function paint(){
  if(painted!==step){cameraPath();painted=step}
  const calm=reduced.matches
  const flash=calm?0:Math.max(0,1-(elapsed-pulse)/1.15)
  engine.draw(calm?0:elapsed,calm?1:Math.min(1,elapsed/2.65),sin(flash*PI)*flash)
}
function resize(){
  const dims=layout()
  const scale=Math.min(devicePixelRatio,2,Math.sqrt(2300000/(dims.w*dims.h)))
  canvas.width=dims.w*scale
  canvas.height=dims.h*scale
  engine.resize(dims,scale)
  paint()
}
function tick(now){
  frame=requestAnimationFrame(tick)
  if(now-last<14)return
  const dt=Math.min(.06,(now-last)/1000)
  last=now
  elapsed+=dt
  if(step<target){
    const duration=[1.85,2.4,2.15,2.65][Math.floor(step)%4]
    step=Math.min(target,step+dt*Math.min(2.5,1+.65*(target-Math.ceil(step)))/duration)
  }
  if(!drag){
    angle+=(velocity+.16)*dt
    velocity*=Math.exp(-3.4*dt)
  }
  paint()
}
function sync(){
  cancelAnimationFrame(frame)
  if(reduced.matches)paint()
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
  if(reduced.matches)paint()
}
canvas.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return
  if(!drag.moved)advance()
  drag=null
}
canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
document.onkeydown=e=>{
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
