const $=s=>document.querySelector(s),f=(n,d=1)=>(+n).toFixed(d),j=n=>n+(Math.random()-.5)*n*.01;
const S={it:6,cool:.45,pump:.17,water:.1,ref:2.6,res:78,em:0,low:0,refill:false,mute:false,stop:false,auto:true,manual:false,adia:false,fan:60,spd:60,mode:'Balanced',hist:{t:[],c:[]},log:[],
z:[{n:'Zone A, hot',d:'AI servers, two-phase direct-to-chip',base:38.6,t:38.6,max:45},{n:'Zone B, warm',d:'General compute, free-air cooling',base:27,t:27,max:32},{n:'Zone C, cold',d:'Storage, conventional fans',base:23,t:23,max:30}],sel:0};
for(let i=0;i<30;i++){S.hist.t.push(j(38.6));S.hist.c.push(j(.45))}
const log=m=>{S.log.unshift(new Date().toLocaleTimeString()+'  '+m);S.log.length=Math.min(S.log.length,30)};log('Simulation started');
let ac;function buzz(){if(S.mute)return;try{ac=ac||new AudioContext();const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=660;g.gain.value=.05;o.connect(g);g.connect(ac.destination);o.start();o.stop(ac.currentTime+.35)}catch(e){}}
const st=z=>z.t>z.max?'Critical':z.t>z.max-3?'Warning':'Normal';
const total=()=>S.it+S.cool+.21;
function tick(){
 S.it=j(6);S.ref=j(S.stop?0:2.6*(.4+S.spd/100));S.water=j(S.adia?.3:.1);
 const manual=S.manual||!S.auto,boost=S.em>0&&S.em<=5&&!S.stop;
 const mode={Eco:.8,Balanced:0,Performance:-.8}[S.mode];
 S.z.forEach((z,i)=>{const was=st(z);let goal=z.base+(manual?(60-(i?S.fan:S.spd))*.12:0)+mode-(S.adia?.6:0)+(S.stop?20:0);
  if(!i&&S.em>0){z.t+=S.em>5?1.8:S.stop?1:-1.8}else z.t+=(goal-z.t)*.2+(Math.random()-.5)*.2;
  if(st(z)=='Critical'&&was!='Critical'){log(`CRITICAL: ${z.n} exceeded ${z.max}°C`);log('Response: raise cooling and review workload');buzz()}});
 if(S.em>0){if(S.em==6&&!S.stop){log('Cooling demand increased for Zone A');log('Recommended: shift 20% of Zone A load to Zone B (simulated)')}S.em--;if(!S.em)log('Thermal test finished')}
 S.cool=j(S.stop?0:.45*(boost?1.35:1)*(manual?.5+(S.fan+S.spd)/240:1));S.pump=S.cool*.377;
 if(S.refill){S.res=Math.min(78,S.res+6);if(S.res>=78){S.refill=false;log('Reservoir recovered, refill pump off')}}
 if(S.low&&!--S.low){S.refill=true;log('Simulated refill pump started')}
 S.hist.t.push(S.z[0].t);S.hist.c.push(S.cool);S.hist.t.shift();S.hist.c.shift();paint();
}
const line=(a,c='#22d3ee',u='')=>{const lo=Math.min(...a),hi=Math.max(...a),r=hi-lo||1,pt=a.map((v,i)=>(34+i*262/(a.length-1))+','+(95-(v-lo)/r*75)).join(' ');return `<svg viewBox="0 0 300 115">${[20,57,95].map((y,i)=>`<path d="M34 ${y}H296" stroke="#ffffff1c"/><text x="0" y="${y+3}" style="font-size:8px">${f(hi-r*i/2)}</text>`).join('')}<polygon fill="${c}" opacity=".15" points="34,95 ${pt} 296,95"/><polyline fill="none" stroke="${c}" stroke-width="2" points="${pt}"/><text x="240" y="111" style="font-size:8px">${u}, latest</text></svg>`};
const col=['#22d3ee','#3b82f6','#a78bfa','#34d399'];
const columns=a=>{const m=Math.max(...a.map(x=>x[1]));return `<svg viewBox="0 0 300 130">${a.map(([k,v],i)=>{const w=280/a.length,h=v/m*85,X=10+i*w;return `<rect x="${X+w*.2}" y="${105-h}" width="${w*.6}" height="${h}" rx="3" fill="${col[i%4]}"/><text x="${X+w/2}" y="${100-h}" text-anchor="middle" style="font-size:9px">${f(v)}</text><text x="${X+w/2}" y="120" text-anchor="middle" style="font-size:9px">${k}</text>`}).join('')}</svg>`};
const donut=a=>{const t=a.reduce((n,x)=>n+x[1],0)||1;let o=0;return `<svg viewBox="0 0 300 130">${a.map(([k,v],i)=>{const q=v/t*100,h=`<circle cx="70" cy="65" r="45" fill="none" stroke="${col[i]}" stroke-width="18" pathLength="100" stroke-dasharray="${q} ${100-q}" stroke-dashoffset="${-o}" transform="rotate(-90 70 65)"/><rect x="145" y="${30+i*25}" width="10" height="10" fill="${col[i]}"/><text x="162" y="${39+i*25}">${k} ${f(q,0)}%</text>`;o+=q;return h}).join('')}</svg>`};
const gauge=(v,l)=>`<svg viewBox="0 0 300 130"><path d="M70 110A80 80 0 0 1 230 110" fill="none" stroke="#ffffff1c" stroke-width="18"/><path d="M70 110A80 80 0 0 1 230 110" fill="none" stroke="#34d399" stroke-width="18" pathLength="100" stroke-dasharray="${v} 100"/><text x="150" y="100" text-anchor="middle" style="font-size:26px">${f(v)}%</text><text x="150" y="125" text-anchor="middle">${l}</text></svg>`;
const card=(k,v,s='')=>`<div class="panel"><small>${k}</small><div class="big">${v}</div><small>${s}</small></div>`;
const grid=a=>`<div class="grid">${a.map(x=>card(...x)).join('')}</div>`;
const panel=(t,h)=>`<div class="panel"><h3>${t}</h3>${h}</div>`;
const bars=a=>a.map(([k,v,m,u])=>`<label><span>${k}</span><b>${v} ${u}</b></label><div class="bar"><i style="width:${Math.min(100,parseFloat(String(v))/m*100)}%"></i></div>`).join('');
const sensors=()=>[['TMP-A1','Zone A cold plate',S.z[0].t,'°C',st(S.z[0])],['TMP-B1','Zone B inlet',S.z[1].t,'°C',st(S.z[1])],['TMP-C1','Zone C aisle',S.z[2].t,'°C',st(S.z[2])],['FLW-01','Refrigerant loop',S.ref,'L/min',S.stop?'Critical':'Normal'],['PRS-01','Cold plate manifold',S.stop?1:4.2+S.spd/200,'bar',S.stop?'Warning':'Normal'],['LVL-01','Reservoir',S.res,'%',S.res<30?'Warning':'Normal'],['AMB-01','Outdoor',31.4,'°C','Normal'],['FAN-01','Dry cooler',S.stop?0:S.fan*24,'RPM',S.stop?'Critical':'Normal']];
let pick=0;const shist={};
const W={
 cards:()=>grid([['IT load',f(S.it)+' kW'],['CPU/GPU temperature',f(S.z[0].t)+' °C'],['Cooling power',f(S.cool,2)+' kW'],['Live PUE',f(total()/S.it,2),'Total facility / IT'],['Water use',f(S.water,2)+' L/min'],['Refrigerant flow',f(S.ref)+' L/min']]),
 charts:()=>panel('Zone A temperature',line(S.hist.t,'#22d3ee','°C'))+panel('Cooling power',line(S.hist.c,'#3b82f6','kW'))+panel('PUE trend',line(S.hist.c.map(c=>(S.it+c+.21)/S.it),'#a78bfa','PUE'))+panel('Temperature by zone, °C',columns(S.z.map((z,i)=>['Zone '+'ABC'[i],z.t])))+panel('Workload analysis',donut([['Zone A',65],['Zone B',25],['Zone C',10]]))+panel('Cooling power split',donut([['Pumps',S.pump],['Fans',S.cool-S.pump]]))+panel('System efficiency',gauge(S.it/total()*100,'IT share of facility power'))+panel('Water per hour, litres',columns([['Tower baseline',10.8],['ORBIT',.9],['Saved',9.9]]))+panel('Live sensor status',sensors().map(x=>`<label><span>${x[0]}, ${x[1]}</span><b class="${x[4]}">${x[4]}</b></label>`).join('')),
 zones:()=>S.z.map((z,i)=>`<button class="panel ${i==S.sel?'pri':''}" data-z="${i}">${z.n}<div class="big">${f(z.t)} °C</div>${st(z)}, limit ${z.max}°C</button>`).join(''),
 zone:()=>{const i=S.sel,z=S.z[i],rpm=S.stop?0:Math.round(S.fan*[20,24,16][i]);return `<h3>${z.n}</h3><p>${z.d}</p>`+grid(i==0?[['CPU/GPU',f(z.t)+' °C'],['Cold plate inlet',f(z.t-12)+' °C'],['Cold plate outlet',f(z.t-6)+' °C'],['Coolant flow',f(S.ref)+' L/min'],['Pressure',f(S.stop?1:4.2+S.spd/200)+' bar'],['Heat removed',f(S.stop?0:S.it*.65)+' kW'],['Status',st(z)]]:[['Inlet temperature',f(z.t)+' °C'],['Ambient','31.4 °C'],['Fan speed',rpm+' RPM'],['Airflow',rpm*4+' m³/h'],['Energy',f(S.cool*(i==1?.22:.1),2)+' kW'],['Ventilation',S.stop?'Stopped':S.manual?'Manual':'Automatic'],['Status',st(z)]])},
 status:()=>{const bad=S.z.filter(z=>st(z)=='Critical');return `<div class="panel ${bad.length?'red Critical':S.res<30?'Warning':'Normal'}">${bad.length?'Alarm: '+bad.map(z=>z.n).join(', ')+' above limit':S.res<30?'Warning: reservoir is low':'All monitored zones and water level are normal'}. Refill pump ${S.refill?'on':'off'}.</div>`},
 log:()=>panel('Activity log',S.log.slice(0,9).map(l=>`<div>${l}</div>`).join('')),
 meter:()=>`<div class="panel"><small>Water saved this hour</small><div class="big" style="font-size:56px">${f(S.it*1.65,1)} L</div><div class="bar"><i style="width:92%"></i></div><p>Estimate: 6 kW × 1.8 L/kWh ≈ 10.8 L per hour for an assumed tower-cooled baseline, minus 0.9 L assumed for ORBIT</p></div>`+grid([['Saved this month','7,100 L','30 days at the same estimate'],['Saved today','238 L','24 h at the same estimate'],['Used today','22 L','Closed loops still use some water'],['Reservoir',f(S.res,0)+' %',S.refill?'Refilling':'Loop monitored']])+panel('Daily water saved, last 7 days',line([236,240,238,241,237,242,238],'#22d3ee','L')),
 energy:()=>grid([['Total facility',f(total())+' kW'],['IT equipment',f(S.it)+' kW'],['Cooling',f(S.cool,2)+' kW'],['Pumps',f(S.pump,2)+' kW'],['Fans',f(S.cool-S.pump,2)+' kW'],['PUE',f(total()/S.it,2)],['Saved vs conventional',f(S.it*.5-S.cool)+' kW','Assumes conventional PUE near 1.5']])+`<div class="grid two">${panel('Cooling comparison',bars([['Conventional',f(S.it*.5),25,'kW'],['ORBIT',f(S.cool),25,'kW']]))+panel('Zone-wise energy',bars([['Zone A',f(S.it*.65),35,'kW'],['Zone B',f(S.it*.25),35,'kW'],['Zone C',f(S.it*.1),35,'kW']]))+panel('Today, kWh by 3-hour block',line([128,125,131,142,151,149,140,134],'#3b82f6','kWh'))+panel('This month, MWh by week',line([7.6,7.9,7.7,7.8],'#3b82f6','MWh'))+panel('Cooling power trend',line(S.hist.c,'#22d3ee','kW'))}</div>`,
 predict:()=>{const h=[37.9,38,38,38.1,38.2,38.2,38.3,38.4,38.4,38.5,38.5,S.z[0].t],fit=(a,x)=>{const n=a.length,mx=(n-1)/2,my=a.reduce((s,v)=>s+v)/n,m=a.reduce((s,v,i)=>s+(i-mx)*(v-my),0)/a.reduce((s,v,i)=>s+(i-mx)**2,0);return my+m*(x-mx)};const next=fit(h,23),out=fit([38,39,39.6,40.3,41.2],5);return grid([['Zone A in one hour',f(next)+' °C',next>S.z[0].max?'Overload warning':'Within limit'],["Tomorrow's outdoor high",f(out)+' °C'],['Predicted cooling demand',f(S.cool*(1+(out-38)*.02),2)+' kW'],['Advice',out>40?'Pre-cool before peak':'No change','Enable adiabatic pre-cooling']])+panel('Recent Zone A samples',line(h,'#22d3ee','°C'))+'<p>Simulated prediction engine: a linear trend on sample history. No external AI model is connected.</p>'},
 sensors:()=>{const a=sensors(),now=new Date().toLocaleTimeString();a.forEach(s=>{const h=shist[s[0]]=shist[s[0]]||Array(19).fill(s[2]);h.push(s[2]);if(h.length>30)h.shift()});return `<div class="panel scroll"><table><tr><th>ID</th><th>Location</th><th>Reading</th><th>Status</th><th>Updated</th></tr>${a.map((s,i)=>`<tr><td><button data-s="${i}">${s[0]}</button></td><td>${s[1]}</td><td>${f(s[2])} ${s[3]}</td><td class="${s[4]}">${s[4]}</td><td>${now}</td></tr>`).join('')}</table></div>`+panel('History: '+a[pick][0],line(shist[a[pick][0]],'#22d3ee',a[pick][3]))},
 flow:()=>diagram()
};
function diagram(){const box=(x,y,a,b)=>`<rect x="${x}" y="${y}" width="160" height="70" rx="6" fill="#0b2450" stroke="#22d3ee"/><text x="${x+80}" y="${y+30}" text-anchor="middle">${a}</text><text x="${x+80}" y="${y+52}" text-anchor="middle">${b}</text>`,p=(d,c)=>`<path class="flow" stroke="${c}" d="${d}"${S.stop?' style="animation:none;opacity:.3"':''}/>`;
return `<div class="scroll"><svg viewBox="0 0 800 300" style="min-width:650px">${p('M180 80H320','#c084fc')+p('M320 120H180','#22d3ee')+p('M480 80H620','#fb923c')+p('M620 120H480','#3b82f6')+box(20,65,'CPUs, GPUs + cold plates',f(S.z[0].t)+' °C')+box(320,65,'Condenser-CDU',f(S.ref)+' L/min')+box(620,65,'Dry cooler',S.stop?'Stopped':S.fan*24+' RPM')+box(620,200,'Adiabatic pre-cooling',S.adia?'Active':'Standby')+box(320,200,'Intelligent control',S.mode)}<path d="M700 200V135M400 200V135" stroke="#93a9c9"/><text x="190" y="65">Vapour ${f(S.z[0].t-6)} °C</text><text x="190" y="145">Liquid ${f(S.z[0].t-12)} °C</text><text x="485" y="65">Hot water 34 °C</text><text x="485" y="145">Cooled water 27 °C, 42 L/min</text></svg></div>`}
const stages=grid([['Stage 1','Direct-to-chip','Refrigerant boils in cold plates and carries heat away'],['Stage 2','Condenser-CDU','Heat passes to the facility water loop'],['Stage 3','Heat rejection','Dry cooling, with adiabatic assist when hot'],['Stage 4','Smart control','Monitors zones and adjusts cooling']]);
const slot=k=>`<div data-v="${k}"></div>`,demo='<p style="margin:12px 0"><button class="red" data-a="heat">Simulate thermal emergency</button> <button data-a="water">Simulate low water level</button> <button data-a="mute">Mute or unmute buzzer</button></p>';
const range=(k,l,a,b,v)=>`<label>${l}<input type="range" name="${k}" min="${a}" max="${b}" value="${v}" oninput="this.nextElementSibling.value=this.value"><output>${v}</output></label>`,check=(k,l)=>`<label>${l}<input type="checkbox" name="${k}" ${S[k]?'checked':''}></label>`;
const P={
 home:()=>`<section class="hero"><h1>Cool Smarter. Power More.</h1><p>AquaZero pairs two-phase direct-to-chip cooling with hybrid heat rejection to cut data-centre water and energy use. ORBIT monitors and manages it.</p><a class="btn pri" href="#dashboard">Open dashboard</a> <a class="btn" href="#explore">Explore platform</a></section><h2>Dashboard preview</h2>${slot('cards')}<h2>How heat leaves the building</h2>${slot('flow')}${stages}<h2>Demo performance figures</h2>${grid([['Simulated PUE','1.08'],['Water saved this hour','10 L'],['Est. saved per month','7,100 L']])}`,
 explore:()=>'<h1>Explore the platform</h1><div class="grid">'+[['Real-time monitoring','dashboard'],['Energy optimisation','energy'],['Water efficiency','water'],['Cooling control','control'],['Thermal management','dashboard'],['Predictive analytics','predict'],['Sustainability insights','water'],['Sensor management','sensors'],['System health','cooling']].map(x=>`<a class="panel" href="#${x[1]}"><h3>${x[0]}</h3><small>Open</small></a>`).join('')+'</div>',
 technology:()=>'<h1>Cooling technology</h1>'+stages+slot('flow'),
 login:()=>auth('Sign in'),signup:()=>auth('Sign up'),
 dashboard:()=>slot('status')+demo+slot('cards')+'<div class="grid two" data-v="charts"></div><h2>Cooling zones</h2><div class="grid" data-v="zones"></div>'+slot('zone')+'<h2>Live readings</h2>'+slot('log'),
 water:()=>'<h1>Water efficiency</h1>'+demo+slot('status')+slot('meter'),energy:()=>'<h1>Energy analytics</h1>'+slot('energy'),predict:()=>'<h1>Predictions</h1>'+slot('predict'),
 cooling:()=>'<h1>Cooling infrastructure</h1><p>Purple is vapour, cyan is liquid refrigerant, orange is hot water, blue is cooled water.</p>'+slot('flow'),
 sensors:()=>'<h1>Sensors</h1>'+slot('sensors'),
 control:()=>`<h1>System control</h1><p>Simulation only. No physical hardware is operated.</p>${slot('status')}<form id="ctl" class="panel">${check('auto','Automatic cooling')+check('manual','Manual override')+check('adia','Adiabatic pre-cooling')}<label>Cooling mode<select name="mode">${['Eco','Balanced','Performance'].map(m=>`<option ${m==S.mode?'selected':''}>${m}</option>`).join('')}</select></label>${range('fan','Fan speed %',20,100,S.fan)+range('spd','Pump speed %',20,100,S.spd)+S.z.map((z,i)=>range('max'+i,z.n+' limit °C',25,60,z.max)).join('')}<button type="button" class="pri" data-a="apply">Apply changes</button> <button type="button" class="red" data-a="stop">${S.stop?'Reset emergency stop':'Emergency stop'}</button></form><p>Fan and pump settings act when manual override is on or automatic cooling is off.</p>`+slot('log')
};
const auth=t=>`<form id="auth" class="panel" style="max-width:420px;margin:auto" data-t="${t}"><h2>${t}</h2><label>Email<input type="email" name="e" required></label><label>Password<input type="password" name="p" required></label><button type="button" data-a="eye">Show or hide password</button> <button type="button" class="pri" data-a="go">${t}</button> <button type="button" data-a="demo">Use demo login</button><p id="msg">Demo login: demo@orbit.app / orbit123</p><a href="#${t=='Sign in'?'signup':'login'}">${t=='Sign in'?'Create an account':'Sign in instead'}</a></form>`;
const dash=['dashboard','water','energy','predict','cooling','sensors','control'];let user=sessionStorage.u,account;
const paint=()=>document.querySelectorAll('[data-v]').forEach(e=>e.innerHTML=W[e.dataset.v]());
function route(){let r=location.hash.slice(1)||'home';if(!P[r])r='home';if(dash.includes(r)&&!user)r='login';
 $('#nav').innerHTML='<a class="logo" href="#home">AquaZero ORBIT</a>'+['home','explore','technology','dashboard'].map(x=>`<a class="${x==r?'on':''}" href="#${x}">${x[0].toUpperCase()+x.slice(1)}</a>`).join('')+(user?'<button data-a="out">Sign out</button>':'<a href="#login">Sign in</a>');
 $('#app').innerHTML=(dash.includes(r)?'<nav class="sub">'+dash.map(x=>`<a href="#${x}">${x=='predict'?'Predictions':x[0].toUpperCase()+x.slice(1)}</a>`).join('')+'</nav>':'')+P[r]();paint();scrollTo(0,0)}
onclick=e=>{const b=e.target.closest('[data-a],[data-z],[data-s]');if(!b)return;const{a,z,s}=b.dataset;
 if(z){S.sel=+z}if(s){pick=+s}
 if(a=='heat'){if(S.stop)log('Reset the emergency stop before testing');else{S.em=11;log('Thermal emergency test started')}}
 if(a=='water'){S.res=18;S.refill=false;S.low=2;log('WARNING: reservoir level low (simulated)');buzz()}
 if(a=='mute'){S.mute=!S.mute;log(S.mute?'Buzzer muted':'Buzzer on')}
 if(a=='eye'){const p=$('[name=p]');p.type=p.type=='text'?'password':'text'}
 if(a=='go'){login();return}
 if(a=='demo'){$('[name=e]').value='demo@orbit.app';$('[name=p]').value='orbit123';login();return}
 if(a=='apply'){apply();return}
 if(a=='out'){user='';sessionStorage.removeItem('u');location.hash='home';route()}
 if(a=='stop'&&(S.stop||confirm('Stop all simulated cooling?'))){S.stop=!S.stop;log(S.stop?'EMERGENCY STOP activated':'Emergency stop reset');route();return}
 paint()};
function apply(){const d=new FormData($('#ctl'));['auto','manual','adia'].forEach(n=>S[n]=d.has(n));S.mode=d.get('mode');S.fan=+d.get('fan');S.spd=+d.get('spd');S.z.forEach((z,i)=>z.max=+d.get('max'+i));log('Control changes applied');paint()}
function login(){const form=$('#auth'),em=$('[name=e]').value.trim().toLowerCase(),pw=$('[name=p]').value.trim(),msg=$('#msg');
 if(form.dataset.t=='Sign up'){if(!/^\S+@\S+\.\S+$/.test(em)||pw.length<8){msg.textContent='Enter a valid email and a password of at least 8 characters.';return}account=[em,pw];try{localStorage.acc=JSON.stringify(account)}catch(e){}msg.textContent='Account created. Use "Sign in instead".';return}
 let a=account;try{a=a||JSON.parse(localStorage.acc)}catch(e){}
 if((em=='demo@orbit.app'&&pw=='orbit123')||(a&&em==a[0]&&pw==a[1])){user=em;try{sessionStorage.u=em}catch(e){}location.hash='dashboard';route()}else msg.textContent='Wrong email or password. Press "Use demo login".'}
onsubmit=e=>e.preventDefault();
onkeydown=e=>{if(e.key=='Enter'&&e.target.closest('#auth')){e.preventDefault();login()}};
onhashchange=route;route();setInterval(tick,2000);
/* intro: 3D dot sphere */
let raf;const box=$('#intro'),cv=box.firstElementChild,x=cv.getContext('2d');
const N=700,dots=Array.from({length:N},(_,i)=>{const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.39996;return[r*Math.cos(a),y,r*Math.sin(a),Math.random()]});
function end(){cancelAnimationFrame(raf);box.classList.add('hide');sessionStorage.seen=1}
function intro(){box.classList.remove('hide');const t0=performance.now();
 (function draw(now){const t=Math.max(0,(now-t0)/1000),w=cv.width=innerWidth,h=cv.height=innerHeight,R=Math.min(w,h)*.27;x.translate(w/2,h/2);
  for(let i=0;i<120;i++){x.fillStyle='#ffffff55';x.fillRect((i*137.5%100/100-.5)*w,(i*61.8%100/100-.5)*h,1.5,1.5)}
  const k=Math.min(1,Math.max(0,(t-2.2)/.8)),pop=1+.45*(1+2.7*(k-1)**3+1.7*(k-1)**2)*(k>0),burst=Math.max(0,t-3.1),a=t*.9;
  x.globalAlpha=Math.max(0,1-burst/1);
  dots.forEach(([px,py,pz,q])=>{const X=px*Math.cos(a)+pz*Math.sin(a),Z=pz*Math.cos(a)-px*Math.sin(a),s=R*pop*(1+burst*burst*(1+q*3))*(3/(3-Z));x.fillStyle=Z>0?'#67e8f9':'#2563ebaa';x.beginPath();x.arc(X*s*.85,py*s*.85,Z>0?2.1:1.2,0,7);x.fill()});
  if(t>.8)[-.5,.45,1.4].forEach((tilt,i)=>{x.strokeStyle='#22d3ee99';x.beginPath();x.ellipse(0,0,R*pop*1.35,R*pop*.38,tilt,0,Math.min(1,(t-.8-i*.2))*6.283*(t>.8+i*.2));x.stroke();const u=t*2+i*2,ex=R*pop*1.35*Math.cos(u),ey=R*pop*.38*Math.sin(u);x.fillStyle='#fff';x.beginPath();x.arc(ex*Math.cos(tilt)-ey*Math.sin(tilt),ex*Math.sin(tilt)+ey*Math.cos(tilt),4,0,7);x.fill()});
  x.globalAlpha=Math.min(1,Math.max(0,(t-3.5)/.6));x.textAlign='center';x.fillStyle='#fff';x.shadowColor='#22d3ee';x.shadowBlur=30;x.font=`700 ${Math.min(110,w/6)}px 'Chakra Petch',sans-serif`;x.fillText('ORBIT',0,20);
  x.font=`${Math.min(18,w/32)}px sans-serif`;x.fillText('Operational Resource & Intelligent Thermal Management',0,60);
  if(t<5.2)raf=requestAnimationFrame(draw);else end()})(t0)}
$('#skip').onclick=end;$('#replay').onclick=()=>{cancelAnimationFrame(raf);intro()};
if(sessionStorage.seen||matchMedia('(prefers-reduced-motion:reduce)').matches)end();else intro();
