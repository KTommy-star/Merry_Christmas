'use strict'
// Extra scenes use the same transparent layer in WebGL and Canvas mode.
function createWinter(surface){
  const c=surface.getContext('2d')
  const {sin,cos,PI}=Math,T=2*PI
  let w,h,d,ratio,landscape,night,active=false
  let seed=925
  function random(){seed=seed*16807%2147483647;return seed/2147483647}
  const dust=Array.from({length:380},()=>[random(),random(),random(),random()])
  const ivory='#fff5c6',gold='#ffd28a',ice='#bcf4ff'
  function path(points,color,width=1,fill=false){
    c.beginPath()
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
    if(fill){c.fillStyle=color;c.fill()}
    else{c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  }
  function dot(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,T);c.fill()
  }
  function ring(x,y,r,color,width=1){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(x,y,r,0,T);c.stroke()
  }
  function halo(x,y,r,color){
    const glow=c.createRadialGradient(x,y,0,x,y,r)
    glow.addColorStop(0,color+'bb');glow.addColorStop(.28,color+'42');glow.addColorStop(1,color+'00')
    dot(x,y,r,glow)
  }
  function spark(x,y,r,color=ivory){
    halo(x,y,r*2,color)
    path([x,y-r*1.45,x+r*.14,y-r*.14,x+r,y,x+r*.14,y+r*.14,x,y+r*1.45,x-r*.14,y+r*.14,x-r,y,x-r*.14,y-r*.14],color,1,true)
    dot(x,y,r*.12,'white')
  }
  function alpha(v,paint){
    if(v<=0)return
    c.save();c.globalAlpha*=v;paint();c.restore()
  }
  function smooth(a,b,x){
    const u=Math.max(0,Math.min(1,(x-a)/(b-a)))
    return u*u*(3-2*u)
  }
  function bells(t){
    halo(0,-30,258,'#d48421')
    c.lineCap='round'
    path([0,-900,0,-115],gold,1.6)
    for(let i=0;i<12;i++)dot(0,-120-15*i,2.4,ivory)
    for(const sign of [-1,1]){
      c.save()
      c.translate(0,-96);c.rotate(-sign*.54+sin(t*2.4+sign)*.09)
      const metal=c.createLinearGradient(-108,0,108,0)
      for(const [k,v] of [[0,'#904710'],[.16,'#ffbd3c'],[.29,'#fffad1'],[.45,'#f8b744'],[.73,'#a94e0a'],[1,'#ffe598']])metal.addColorStop(k,v)
      ring(0,17,15,gold,6)
      c.fillStyle=metal;c.beginPath();c.moveTo(-102,184)
      c.bezierCurveTo(-51,128,-106,34,0,27)
      c.bezierCurveTo(106,34,51,128,102,184)
      c.closePath();c.fill()
      for(const y of [72,143,152]){
        const r=y===72?62:81
        c.beginPath();c.moveTo(-r,y);c.quadraticCurveTo(0,y-20,r,y)
        c.strokeStyle=ivory;c.lineWidth=y===143?5:1.8;c.stroke()
      }
      c.beginPath();c.ellipse(0,184,103,21,0,0,T)
      c.fillStyle='#763510';c.fill();c.strokeStyle=gold;c.lineWidth=7;c.stroke()
      dot(0,195,20,metal)
      for(let j=-2;j<=2;j++)spark(j*25,101+j*j*1.6,j===0?14:6)
      c.restore()
    }
    for(const sign of [-1,1]){
      c.save();c.scale(sign,1);c.translate(0,-94)
      const red=c.createLinearGradient(0,-70,30,45)
      red.addColorStop(0,'#ff7974');red.addColorStop(.46,'#cf1831');red.addColorStop(1,'#73091f')
      c.fillStyle=red
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(86,-117,133,-67,103,-10)
      c.bezierCurveTo(95,19,66,21,0,0);c.fill()
      path([8,1,75,18,115,70,73,60,63,87,25,31],red,1,true)
      path([14,-4,90,-34,72,-10],'#7c1028',1,true)
      c.restore()
    }
    dot(0,-96,19,'#e53141');spark(-7,-104,8)
    for(let j=0;j<3;j++){
      const a=t*.65+j*T/3
      spark(205*cos(a),163*sin(a),9+3*cos(a*4))
    }
  }
  function zodiac(t,f){
    // A snow crystal breaks into stardust around a celestial balance.
    const tint='rgb('+Math.round(188+67*f)+','+Math.round(244-34*f)+','+Math.round(255-117*f)+')'
    c.lineCap='round'
    alpha(1-f,()=>halo(0,0,223,'#3597ee'))
    alpha(f,()=>halo(0,0,223,'#644bb3'))
    alpha(.55,()=>{for(let i=0;i<2;i++)ring(0,0,206+i*7,tint,.8)})
    c.save();c.rotate(t*.038)
    for(let i=0;i<120;i++){
      c.rotate(T/120)
      path([0,-206,0,i%10?-200:-187],tint,i%10?.7:2)
      if(i%10===0)spark(0,-210,6)
    }
    c.restore()
    alpha(1-f,()=>{
      c.rotate(t*.13+f*1.6)
      for(let i=0;i<6;i++){
        c.rotate(T/6)
        path([0,0,-8,-94,0,-184,8,-94,0,0],'#abfbffb3',1,true)
        path([0,0,0,-184],'#ffffff',2)
        for(const s of [-1,1]){
          for(const y of [57,96,129]){
            const x=s*(y===129?29:46)
            path([0,-y,x,-y-36],ice,4)
            path([x*.66,-y-24,x*.65,-y-41],ice,2)
            dot(x,-y-36,3.7,ivory)
          }
          path([0,-48,s*38,-65,0,-86],ice,2)
        }
        spark(0,-184,9)
      }
      spark(0,0,27)
    })
    alpha(f,()=>{
      // Stylized Libra constellation. Beta above Gamma and Alpha, Sigma below.
      const nodes=[[-80,-49],[0,-145],[112,-28],[56,110]]
      alpha(.47,()=>{
        path([...nodes[0],...nodes[1],...nodes[2],...nodes[3],...nodes[0]],ice,1)
        nodes.forEach(([x,y])=>spark(x,y,8,ice))
      })
      c.shadowColor='#ffac45';c.shadowBlur=9
      path([0,-107,0,82],gold,4)
      path([-48,100,0,75,48,100,-48,100],ivory,2)
      ring(0,-105,11,gold,2);spark(0,-106,12)
      c.save();c.translate(0,-66);c.rotate(.051*sin(t*1.36))
      path([-121,0,-60,4,0,-10,60,4,121,0],gold,3)
      for(const sign of [-1,1]){
        c.save();c.translate(114*sign,0);c.rotate(-.051*sin(t*1.36))
        spark(0,0,11)
        path([-47,99,0,0,47,99],gold,1.6);path([0,0,0,99],gold,1)
        c.beginPath();c.moveTo(-47,99);c.quadraticCurveTo(0,153,47,99);c.closePath()
        c.fillStyle='#ffbb484d';c.fill();c.strokeStyle=ivory;c.lineWidth=2;c.stroke()
        spark(0,126,7)
        c.restore()
      }
      c.restore()
      c.font='23px Georgia,serif';c.textAlign='center';c.fillStyle=ivory;c.fillText('09  ·  25',0,151)
    })
    const drift=sin(f*PI)
    for(const [a,b,r,m] of dust){
      const arm=Math.floor(a*6)*T/6+t*.13
      const radius=b*183
      const x=cos(arm)*radius*(1-f)+sin(a*T)*f*191
      const y=sin(arm)*radius*(1-f)+cos(a*T)*f*191
      const q=(1+sin(t*2+m*55))*.5
      dot(x+(r-.5)*(8+350*drift),y+(m-.5)*(7+300*drift),.45+q*1.48,tint)
    }
  }
  // Paint the distant shore once per viewport. Only snow, lights and water move.
  function shore(lake){
    const tile=document.createElement('canvas')
    tile.width=surface.width;tile.height=surface.height
    const g=tile.getContext('2d')
    g.scale(ratio,ratio)
    const horizon=h*.51,unit=Math.min(w*.85,h*.68)
    const sky=g.createLinearGradient(0,0,0,h*.68)
    const tones=lake?['#040b24','#201947','#775480','#172044']:['#03132d','#114378','#80b6d2','#12335e']
    tones.forEach((color,i)=>sky.addColorStop(i/3,color))
    g.fillStyle=sky;g.fillRect(0,0,w,h)
    let value=925
    function noise(){value=value*16807%2147483647;return value/2147483647}
    for(let j=0;j<3;j++){
      const base=horizon-(2-j)*.044*h
      const mountain='#'+(lake?['534476','302b59','151b3e']:['50739c','294677','122d52'])[j]
      g.fillStyle=mountain
      g.beginPath();g.moveTo(0,h)
      let v=0
      for(let x=0;x<=w+3;x+=2){
        v=v*.93+(noise()-.5)*.009*h
        const z=x/w-.5
        g.lineTo(x,base-h*(.2-.042*j)*(Math.abs(z)*1.5+.25*cos(15*z+2*j)+.09*cos(36*z+j))+v)
      }
      g.lineTo(w,h);g.fill()
    }
    function fir(x,y,l,snow){
      g.save();g.translate(x,y);g.scale(l,l)
      for(let k=0;k<8;k++){
        const b=-1+k*.11,r=.05+k*.029
        g.fillStyle='#091e38';g.beginPath();g.moveTo(0,b)
        for(const sign of [1,-1]){
          g.lineTo(sign*r,b+.26)
          for(let i=5;i>=0;i--)g.lineTo(sign*r*i/6,b+.19+i*.011+noise()*.04)
          g.lineTo(0,b)
        }
        g.fill()
        if(snow){
          g.fillStyle='#a3cdf0';g.beginPath();g.moveTo(0,b)
          g.lineTo(-r*.88,b+.22);g.lineTo(-r*.29,b+.15)
          g.lineTo(0,b+.19);g.lineTo(r*.75,b+.21);g.fill()
        }
      }
      g.restore()
    }
    for(let j=0;j<300;j++){
      const x=noise()*w
      fir(x,horizon+3,h*(.025+noise()*.049+Math.abs(x/w-.5)**3*.8),false)
    }
    if(lake){
      const water=g.createLinearGradient(0,horizon,0,h)
      water.addColorStop(0,'#594d7f');water.addColorStop(.27,'#16234e');water.addColorStop(1,'#06102d')
      g.fillStyle=water;g.fillRect(0,horizon,w,h)
      for(let i=0;i<1300;i++){
        g.fillStyle=noise()<.5?'#00063350':'#a2c4f429'
        g.fillRect(noise()*w,horizon+noise()**2*h*.3,2+noise()*23,noise()*1.6)
      }
    }else{
      const snow=g.createLinearGradient(0,horizon,0,h*.85)
      snow.addColorStop(0,'#cee8ff');snow.addColorStop(.36,'#5b81b9');snow.addColorStop(1,'#0a2247')
      g.fillStyle=snow;g.fillRect(0,horizon,w,h)
      for(let i=0;i<24;i++){
        const offset=(i%2?1:-1)*(.215*unit+noise()*w*.43)
        fir(w/2+offset,horizon+noise()*unit*.09,unit*(.14+noise()*.29),true)
      }
      g.save();g.translate(w/2,horizon);g.scale(unit/500,unit/500)
      g.fillStyle='#3b2134';g.fillRect(-109,-99,214,106);g.fillRect(66,-178,22,67)
      for(let i=-100;i<6;i+=9){g.fillStyle='#804333';g.fillRect(-109,i,214,6)}
      g.fillStyle='#402432';g.beginPath();g.moveTo(-130,-93);g.lineTo(-74,-186)
      g.lineTo(68,-186);g.lineTo(125,-93);g.fill()
      g.fillStyle='#accfee';g.beginPath();g.moveTo(-130,-96);g.lineTo(-74,-194);g.lineTo(68,-194);g.lineTo(129,-96);g.fill()
      g.fillStyle='#5d3029';g.beginPath();g.moveTo(-130,-96);g.lineTo(-56,-187);g.lineTo(17,-96);g.fill()
      g.lineWidth=12;g.lineCap='round';g.strokeStyle='#f0faff';g.beginPath()
      g.moveTo(-132,-94);g.lineTo(-56,-194);g.lineTo(17,-94);g.lineTo(126,-94);g.stroke()
      g.fillStyle='#291528';g.fillRect(-77,-72,43,81)
      for(const [x,y] of [[-66,-126],[-69,-61],[31,-65],[72,-65]]){
        g.shadowBlur=21;g.shadowColor='#ff8a18';g.fillStyle='#ffd06a'
        g.fillRect(x,y,20,26);g.shadowBlur=0;g.fillStyle='#6c3c31'
        g.fillRect(x+9,y,2,26);g.fillRect(x,y+12,20,2)
      }
      g.restore()
      for(let i=0;i<8;i++)fir(i%2?noise()*.17*w:w*(1-noise()*.17),h*.66,unit*(.33+.46*noise()),true)
    }
    return tile
  }
  function vista(lake,t,pan){
    if(lake&&!night)night=shore(true)
    if(!lake&&!landscape)landscape=shore(false)
    const cx=w*.5,base=h*.51,unit=Math.min(w*.85,h*.68)
    c.save()
    const travel=pan*Math.abs(pan)
    c.translate(cx+travel*w*.48,base-travel*h*.49)
    const zoom=1.015+.012*sin(t*.28)+1.66*pan*pan
    c.rotate(-travel*.21)
    c.scale(zoom,zoom)
    c.translate(-cx,-base)
    c.drawImage(lake?night:landscape,0,0,w,h)
    if(lake){
      for(let i=0;i<38;i++){
        const x=(.13+.069*sin(i*4.1)+.65*(i%2))*w
        const y=base-unit*(.007+.009*cos(i*19))
        halo(x,y,5+2*sin(t+i),'#ffb654')
        dot(x,y,.81,ivory)
      }
      const r=unit*.113,y=h*.228
      halo(cx,y,r*2.55,'#ffb078')
      c.save()
      c.beginPath();c.arc(cx,y,r,0,T);c.clip()
      c.beginPath();c.arc(cx+r*.39,y-r*.29,r*.96,0,T);c.rect(cx-r,y-r,2*r,2*r)
      c.fillStyle='#fff1ce';c.fill('evenodd');c.restore()
      for(const [x,b,k,m] of dust){
        const yy=base+b*b*h*.24
        c.fillStyle=k>.7?'#fff9c7b0':'#f5b9a363'
        c.fillRect(cx+(x-.5)*unit*(.09+b*.38)+sin(t*2+m*76)*4,yy,unit*.055*m,1+k)
      }
      for(let j=0;j<6;j++){
        const f=(t*.19+j*.172)%1
        const x=w*(.34+.18*(j%4)-f*.46),y=h*(.032+f*.33)
        alpha(sin(f*PI),()=>{
          const tail=c.createLinearGradient(x,y,x+d*.25,y-d*.105)
          tail.addColorStop(0,ivory);tail.addColorStop(1,'#ffeab500')
          path([x,y,x+d*.25,y-d*.105],tail,1.35)
          spark(x,y,d*.012)
        })
      }
    }else{
      for(let i=0;i<18;i++){
        const k=i/18
        const x=cx+unit*(-.115+.20*k*k+.016*cos(i*PI)),y=base+unit*(.035+.34*k)
        c.fillStyle='#40508e66';c.beginPath();c.ellipse(x,y,unit*(.005+.009*k),unit*(.002+.006*k),.35,0,T);c.fill()
      }
      halo(cx-unit*.112,base,unit*.18,'#ffb552')
      for(const [x,y] of [[-.112,-.238],[-.114,-.095],[.082,-.104],[.164,-.104]]){
        alpha(.62+.1*sin(t*2+x*55),()=>halo(cx+x*unit,base+y*unit,unit*.094,'#ffb043'))
      }
      for(let j=0;j<14;j++){
        const f=(t*.21+j/14)%1
        alpha(.13*(1-f),()=>dot(cx+unit*(.155+f*.105+.01*sin(f*9+t)),base-unit*(.36+.22*f),unit*(.009+f*.036),'#eef9ff'))
      }
      for(let i=0;i<15;i++)dot(cx+unit*(.003+i*.017),base-unit*(.171-.017*sin(i/14*PI)),1.6,ivory)
    }
    c.restore()
    for(const [a,b,r,m] of dust){
      if(lake&&b>.34)continue
      const v=lake?b:(b+t*(.022+r*.08))%1
      dot(w*a+sin(m*60+t)*7,v*h,lake?.35+r: .46+r**4*2,lake?'#fff6dda9':'#ecffffb3')
    }
  }
  // A single star follows adjoining cubic arcs between the focal points.
  function guide(p,t){
    const u=p%1,i=Math.floor(p)
    if(u===0)return
    const mid=h*.36
    const ty=h*.49-Math.min(h*.745,w*.56)*.488
    const top=w/h<=1.2?[w*.5,d*.12]:[w*.735,ty]
    const anchors=[top,[w*.5,mid-d*.22],[w*.5,mid-d*.4],[w*.5,mid],
      [w*.5,mid-d*.24],[w*.5-d*.12,h*.45],[w*.5,mid],[w*.5,h*.24],[w*.5,mid+d*.46],top]
    const [x1,y1]=anchors[i],[x2,y2]=anchors[i+1]
    const sign=i%2===0?1:-1
    const radius=Math.min(w*.38,d*.72)*(i===3?.56:1)
    function follow(v){
      const k=smooth(0,1,v)
      const x=x1+(x2-x1)*k+sign*radius*sin(k*T)*(.56+.2*cos(PI*k))
      const y=y1+(y2-y1)*k+d*sin(k*PI)*(.36*cos(k*PI)-.14)
      return [x,y]
    }
    c.save()
    c.globalCompositeOperation='lighter'
    c.globalAlpha=smooth(0,.13,u)*(1-smooth(.84,1,u))
    for(let j=0;j<80;j++){
      const k=j/80,a=follow(u-.162*k),b=follow(u-.162*(j+1)/80)
      alpha((1-k)**2,()=>{
        path([...a,...b],ivory,2.2*(1-k))
        halo(a[0],a[1],d*.027,'#ffac35')
        const v=sin(j*476.13+t*2)*k
        dot(a[0]+d*.059*v,a[1]+d*.05*k*cos(j*19.9),d*.004,ivory)
      })
    }
    const [x,y]=follow(u)
    spark(x,y,d*(.025+.023*sin(PI*u)))
    halo(x,y,d*.103,'#ffb542')
    c.restore()
  }
  return {
    resize(dims,scale){
      w=dims.w;h=dims.h;d=Math.min(w*.81,h*.57)
      ratio=scale;surface.width=w*ratio;surface.height=h*ratio
      c.scale(ratio,ratio);landscape=night=null
      c.fillStyle='rgba(255,255,255,0.01)'
      c.fillRect(0,0,w,h);c.clearRect(0,0,w,h)
    },
    draw(p,t,angle){
      const bell=smooth(.36,.86,p)*(1-smooth(1.08,1.53,p))
      const snow=smooth(2.36,2.94,p)*(1-smooth(4.1,4.61,p))
      const hut=smooth(4.28,4.94,p)*(1-smooth(5.08,5.65,p))
      const lake=smooth(6.42,6.95,p)*(1-smooth(7.1,7.64,p))
      const moving=p%1!==0
      if(!active&&!moving&&!bell&&!snow&&!hut&&!lake)return
      c.clearRect(0,0,w,h)
      active=!!(moving||bell||snow||hut||lake)
      if(bell||snow){
        const f=bell||snow
        alpha(f,()=>{
          c.fillStyle=bell?'#080d27c9':'#050a2452';c.fillRect(0,0,w,h)
          c.translate(w*.5,h*.36)
          const zoom=d/440*(bell?1+.6*(p-1):1+.65*(1-f)*Math.sign(p-3.5))
          c.scale(zoom,zoom)
          c.rotate((1-f)*.53+.025*sin(angle))
          if(bell)bells(t)
          else zodiac(t,smooth(3.12,3.92,p))
        })
      }
      alpha(hut,()=>vista(false,t,p-5))
      alpha(lake,()=>vista(true,t,p-7))
      if(moving)guide(p,t)
    }
  }
}
