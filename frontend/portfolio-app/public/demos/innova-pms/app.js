(()=>{
'use strict';
const KEY='innova-pms-v1', H=36e5, MIN=6e4, DAY=864e5, TZ='Asia/Manila';
const METHODS=['Cash','GCash','Maya','Credit/debit card','Bank transfer'];
const CHANNELS=['Walk-in','Phone','Facebook','Online'];
const PKGS=[{id:'h3',name:'Short stay',hours:3,kind:'h'},{id:'h6',name:'Half stay',hours:6,kind:'h'},{id:'h12',name:'Extended stay',hours:12,kind:'h'},{id:'on',name:'Overnight',hours:12,kind:'f',note:'8 PM to 8 AM'},{id:'d24',name:'Daily',hours:24,kind:'f'}];
const ICONS={
dash:'<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
bed:'<path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.6"/>',
cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
desk:'<path d="M3 11l9-7 9 7v9H3z"/><path d="M9 20v-6h6v6"/>',
card:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20M6 15h4"/>',
broom:'<path d="M14 3l7 7M12 7l5 5-7 9H4l-1-1v-5z"/>',
chart:'<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
plus:'<path d="M12 5v14M5 12h14"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',
warn:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',check:'<path d="M5 12l5 5 9-10"/>',
download:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',db:'<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
left:'<path d="M15 5l-7 7 7 7"/>',right:'<path d="M9 5l7 7-7 7"/>'
};
const ic=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n]}</svg>`;
document.body.innerHTML=document.body.innerHTML.replace(/__ICON_(\w+)__/g,(_,n)=>ic(n));
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n).toLocaleString('en-PH');
const php=(n,d=0)=>'₱'+Number(n).toLocaleString('en-PH',{minimumFractionDigits:d,maximumFractionDigits:d});
const phpk=n=>n>=1000?'₱'+(n/1000).toLocaleString('en-PH',{maximumFractionDigits:1})+'k':'₱'+Math.round(n);
const dkey=ts=>new Date(ts).toLocaleDateString('en-CA',{timeZone:TZ});
const fd=ts=>new Date(ts).toLocaleDateString('en-GB',{timeZone:TZ});
const ft=ts=>new Date(ts).toLocaleTimeString('en-GB',{timeZone:TZ,hour:'2-digit',minute:'2-digit'});
const fdt=ts=>fd(ts)+' '+ft(ts);
const sod=ts=>Math.floor((ts+8*H)/DAY)*DAY-8*H;
const dtl=ts=>new Date(ts+8*H).toISOString().slice(0,16);
const pdt=v=>v?new Date(v+':00+08:00').getTime():NaN;
const opt=(v,l,sel)=>`<option value="${esc(v)}"${String(sel)===String(v)?' selected':''}>${esc(l)}</option>`;
const pk=id=>PKGS.find(p=>p.id===id);
const dur=ms=>{const m=Math.round(Math.abs(ms)/MIN),h=Math.floor(m/60);return h?`${h}h ${m%60}m`:`${m}m`;};

/* ---------- seed ---------- */
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function seed(){
  const now=Date.now(),r=mulberry(77),pick=a=>a[Math.floor(r()*a.length)];
  const types={
    Standard:{max:2,desc:'Queen bed, air conditioning, private bath, smart TV.',amen:['Queen bed','Air conditioning','Hot shower','Smart TV'],rates:{h3:350,h6:550,h12:850,on:1200,d24:1800},extra:100},
    Deluxe:{max:3,desc:'Larger room with sofa, mini fridge and rain shower.',amen:['King bed','Mini fridge','Rain shower','Smart TV'],rates:{h3:450,h6:700,h12:1050,on:1500,d24:2200},extra:130},
    Suite:{max:4,desc:'Suite with lounge area, jacuzzi tub and a private garage.',amen:['King bed','Jacuzzi','Lounge area','Private garage'],rates:{h3:650,h6:950,h12:1400,on:2000,d24:2900},extra:180}
  };
  const rooms=[];for(let n=101;n<=120;n++)rooms.push({id:'R'+n,no:String(n),type:n<=108?'Standard':n<=116?'Deluxe':'Suite',hk:'clean',maint:null});
  const S={v:1,types,rooms,res:[],stays:[],pays:[],shifts:[],holds:[],audit:[],cfg:{grace:15,buffer:30,depositPct:30,vat:12,holdMin:10,cancelHours:24},seq:{res:20,stay:100,pay:0,rcpt:1000,shift:0},actor:'Front desk'};
  const names=['Maria Santos','Juan dela Cruz','Ana Reyes','Carlo Mendoza','Liza Ramos','Paolo Garcia','Jenny Bautista','Mark Villanueva','Grace Aquino','Rico Navarro','Tina Castillo','Noel Flores','Bea Domingo','Ken Soriano','Joy Pascual'];
  const mob=()=>'09'+String(Math.floor(r()*1e9)).padStart(9,'0');
  const guest=()=>({name:pick(names),mobile:mob(),email:''});
  const mkpay=(o)=>{S.pays.push({id:'PY'+(++S.seq.pay),key:'seed'+S.seq.pay,ts:now,type:'payment',reference:'',by:'Front desk',shift:'SH-old',...o});};
  // history: 13 completed days
  for(let d=13;d>=1;d--){
    const n=7+Math.floor(r()*8),base=sod(now)-d*DAY;
    let cashIn=0;
    for(let k=0;k<n;k++){
      const room=pick(rooms),p=pick(PKGS.slice(0,3).concat(PKGS.slice(0,3),[PKGS[3],PKGS[4]])),tin=base+(6+Math.floor(r()*17))*H+Math.floor(r()*4)*15*MIN,out=tin+p.hours*H;
      const id='ST'+(++S.seq.stay),amt=S.types[room.type].rates[p.id];
      S.stays.push({id,roomId:room.id,guest:guest(),pax:1+Math.floor(r()*2),pkg:p.id,channel:pick(['Walk-in','Walk-in','Walk-in','Phone','Online','Facebook']),in:tin,out,outAt:out,status:'Completed',charges:[{desc:p.name,amount:amt,ts:tin}],resId:null,receipt:++S.seq.rcpt});
      const m=pick(['Cash','Cash','Cash','GCash','GCash','Maya','Credit/debit card','Bank transfer']);
      mkpay({ts:tin,target:'stay',targetId:id,method:m,amount:amt,reference:m==='Cash'?'':'REF'+Math.floor(r()*1e6)});
      if(m==='Cash')cashIn+=amt;
    }
    S.shifts.push({id:'SH-old'+d,open:base+6*H,close:base+22*H,opening:2000,counted:2000+cashIn-(r()<.25?50:0),expected:2000+cashIn,by:'Front desk',closedBy:'Front desk'});
    S.shifts[S.shifts.length-1].variance=S.shifts[S.shifts.length-1].counted-S.shifts[S.shifts.length-1].expected;
  }
  const sh={id:'SH-'+(++S.seq.shift),open:now-8*H,opening:2000,by:'Front desk',close:null};S.shifts.push(sh);
  // active stays
  const act=[['102','h3',.6],['103','h6',2.1],['106','on',1.4],['107','h3',3.5],['110','h6',.4],['111','h12',5],['114','h3',1.9],['116','d24',3],['118','h3',.9],['120','on',.5]];
  act.forEach(([no,pid,ago])=>{
    const room=rooms.find(x=>x.no===no),p=pk(pid),tin=now-ago*H,id='ST'+(++S.seq.stay),amt=S.types[room.type].rates[pid],ch=[{desc:p.name,amount:amt,ts:tin}];
    const st={id,roomId:room.id,guest:guest(),pax:1+Math.floor(r()*2),pkg:pid,channel:pick(['Walk-in','Walk-in','Phone','Online']),in:tin,out:tin+p.hours*H,outAt:null,status:'Active',charges:ch,resId:null,ext:[]};
    S.stays.push(st);
    const full=no!=='111';const m=pick(['Cash','GCash','Maya']);mkpay({ts:tin,target:'stay',targetId:id,method:m,amount:full?amt:Math.round(amt/2),reference:m==='Cash'?'':'REF'+Math.floor(r()*1e6),shift:m==='Cash'?sh.id:null});
  });
  ['104','112'].forEach(n=>rooms.find(x=>x.no===n).hk='dirty');rooms.find(x=>x.no==='108').hk='cleaning';rooms.find(x=>x.no==='113').hk='inspect';
  rooms.find(x=>x.no==='115').maint={issue:'Aircon not cooling',since:now-20*H};rooms.find(x=>x.no==='117').maint={issue:'Water heater replacement',since:now-30*H};
  const addRes=(no,pid,startOff,o={})=>{const room=rooms.find(x=>x.no===no),p=pk(pid),start=now+startOff*H,id='RS'+(++S.seq.res);
    const q=S.types[room.type].rates[pid];S.res.push({id,ref:'BK-'+dkey(now).replace(/-/g,'')+'-'+String(S.seq.res).padStart(3,'0'),guest:guest(),channel:'Phone',pkg:pid,roomId:room.id,type:room.type,start,end:start+p.hours*H,pax:2,quote:q,status:'Pending',notes:'',history:[{ts:now-2*H,t:'Booking created'}],...o});return id;};
  const a=addRes('109','h3',1,{status:'Confirmed',channel:'Online'});mkpay({target:'res',targetId:a,method:'GCash',amount:150,reference:'GW'+Math.floor(r()*1e6),shift:null,ts:now-3*H});
  addRes('105','h6',3);
  const b=addRes('101','on',22,{status:'Confirmed'});mkpay({target:'res',targetId:b,method:'Maya',amount:400,reference:'MY'+Math.floor(r()*1e6),shift:null,ts:now-5*H});
  addRes('119','d24',46,{status:'Confirmed',channel:'Facebook'});
  const c=S.res[S.res.length-1];mkpay({target:'res',targetId:c.id,method:'Bank transfer',amount:900,reference:'BT'+Math.floor(r()*1e6),shift:null,ts:now-9*H});
  addRes('112','h12',30);
  S.audit.push({ts:now-8*H,by:'Front desk',a:'Shift opened',d:'Opening cash ₱2,000'});
  return S;
}
let S;
function load(){try{const t=localStorage.getItem(KEY);if(t){const d=JSON.parse(t);if(d&&d.v===1)return d;}}catch(e){}return seed();}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
S=load();
const log=(a,d)=>{S.audit.unshift({ts:Date.now(),by:S.actor,a,d});S.audit.length=Math.min(S.audit.length,300);};

/* ---------- domain ---------- */
const room=id=>S.rooms.find(x=>x.id===id), stay=id=>S.stays.find(x=>x.id===id), res=id=>S.res.find(x=>x.id===id);
const price=(type,pid)=>S.types[type].rates[pid];
const activeStay=rid=>S.stays.find(s=>s.roomId===rid&&s.status==='Active');
const shiftNow=()=>S.shifts.find(s=>!s.close);
const stayTotal=s=>s.charges.reduce((a,c)=>a+c.amount,0);
const paysOf=(t,id)=>S.pays.filter(p=>p.target===t&&p.targetId===id);
const paidNet=(t,id)=>paysOf(t,id).reduce((a,p)=>a+(p.type==='payment'?p.amount:-p.amount),0);
const balance=s=>stayTotal(s)-paidNet('stay',s.id);
const needDeposit=r=>Math.ceil(r.quote*S.cfg.depositPct/100);
function holdsLive(){const n=Date.now();S.holds=S.holds.filter(h=>h.exp>n);return S.holds;}
function conflict(rid,s,e,ign={}){
  const b=S.cfg.buffer*MIN,rm=room(rid);if(!rm)return{kind:'Unknown room'};
  if(rm.maint)return{kind:'Maintenance',what:rm.maint.issue};
  for(const t of S.stays){if(t.roomId!==rid||t.id===ign.stay)continue;
    if(t.status==='Active'&&s<t.out+b&&e+b>t.in)return{kind:'Occupied',what:`${t.guest.name} until ${ft(t.out)}`,at:t.out};}
  for(const x of S.res){if(x.roomId!==rid||x.id===ign.res||!['Pending','Confirmed'].includes(x.status))continue;
    if(s<x.end+b&&e+b>x.start)return{kind:'Reserved',what:`${x.guest.name} ${fdt(x.start)}`,at:x.start};}
  for(const h of holdsLive()){if(h.roomId!==rid||h.id===ign.hold)continue;if(s<h.end+b&&e+b>h.start)return{kind:'On hold',what:'Another guest is booking this room'};}
  return null;
}
const freeRooms=(type,s,e,ign,now=false)=>S.rooms.filter(x=>(!type||x.type===type)&&!conflict(x.id,s,e,ign)&&(!now||x.hk==='clean'));
function roomState(x){
  const n=Date.now();if(x.maint)return{k:'mt',l:'Maintenance'};
  const st=activeStay(x.id);if(st)return{k:'oc',l:'Occupied',st};
  if(x.hk!=='clean')return{k:'hk',l:{dirty:'Dirty',cleaning:'Cleaning',inspect:'Inspection'}[x.hk]};
  const rs=S.res.find(q=>q.roomId===x.id&&['Pending','Confirmed'].includes(q.status)&&q.start-n<=2*H&&q.end>n);
  if(rs)return{k:'rs',l:'Reserved',rs};
  return{k:'av',l:'Available'};
}
function addPay(o){
  if(!(o.amount>0))return{error:'Enter an amount above zero.'};
  if(o.method!=='Cash'&&!(o.reference||'').trim())return{error:'Enter the payment reference for '+o.method+'.'};
  if(S.pays.some(p=>p.key===o.key))return{error:'This payment was already recorded.'};
  const cash=o.method==='Cash',sh=shiftNow();
  if(cash&&!sh&&!o.online)return{error:'Open a cashier shift before taking cash.'};
  if(o.type==='refund'){const paid=paysOf(o.target,o.targetId).filter(p=>p.type==='payment').reduce((a,p)=>a+p.amount,0),ref=paysOf(o.target,o.targetId).filter(p=>p.type==='refund').reduce((a,p)=>a+p.amount,0);
    if(o.amount>paid-ref)return{error:`Refund is more than the ${php(paid-ref)} still refundable.`};}
  S.pays.push({id:'PY'+(++S.seq.pay),key:o.key,ts:Date.now(),type:o.type||'payment',target:o.target,targetId:o.targetId,method:o.method,amount:o.amount,reference:(o.reference||'').trim(),by:o.online?'Online portal':S.actor,shift:cash&&sh?sh.id:null,note:o.note||''});
  log(o.type==='refund'?'Refund':'Payment',`${php(o.amount)} ${o.method} on ${o.target==='res'?res(o.targetId).ref:'stay '+stay(o.targetId).id}`);
  if(o.target==='res'){const r=res(o.targetId);if(r.status==='Pending'&&paidNet('res',r.id)>=needDeposit(r)){r.status='Confirmed';r.history.push({ts:Date.now(),t:'Deposit received, booking confirmed'});}}
  return{ok:true};
}
function newRes(o){
  const p=pk(o.pkg),end=o.start+p.hours*H,now=Date.now();
  if(!o.guest.name.trim()||!o.guest.mobile.trim())return{error:'Guest name and mobile number are required.'};
  if(!(o.start>now-30*MIN))return{error:'Arrival time is in the past.'};
  if(S.types[o.type].max<o.pax)return{error:`${o.type} rooms sleep up to ${S.types[o.type].max} guests.`};
  const c=conflict(o.roomId,o.start,end,{res:o.editId,hold:o.holdId});if(c)return{error:`Room ${room(o.roomId).no} is not free: ${c.kind.toLowerCase()}${c.what?' ('+c.what+')':''}.`};
  const quote=price(o.type,o.pkg);
  if(o.editId){const r=res(o.editId);Object.assign(r,{guest:o.guest,pkg:o.pkg,roomId:o.roomId,type:o.type,start:o.start,end,pax:o.pax,quote,notes:o.notes});r.history.push({ts:now,t:`Modified by ${S.actor}`});log('Reservation modified',r.ref);return{ok:true,r};}
  const id='RS'+(++S.seq.res),r={id,ref:'BK-'+dkey(now).replace(/-/g,'')+'-'+String(S.seq.res).padStart(3,'0'),guest:o.guest,channel:o.channel,pkg:o.pkg,roomId:o.roomId,type:o.type,start:o.start,end,pax:o.pax,quote,status:'Pending',notes:o.notes||'',history:[{ts:now,t:`Booking created (${o.channel})`}]};
  S.res.push(r);log('Reservation created',r.ref);return{ok:true,r};
}
function startStay(o){ // o:{roomId,guest,pax,pkg,channel,resId}
  const rm=room(o.roomId),p=pk(o.pkg),now=Date.now();
  if(rm.maint)return{error:'Room is blocked for maintenance.'};
  if(rm.hk!=='clean')return{error:`Room ${rm.no} is not ready (${rm.hk}). Housekeeping must clear it first.`};
  if(S.types[rm.type].max<o.pax)return{error:`${rm.type} rooms sleep up to ${S.types[rm.type].max} guests.`};
  const rs=o.resId?res(o.resId):null,out=p.kind==='h'||!rs?now+p.hours*H:Math.max(rs.end,now+H);
  const c=conflict(rm.id,now,out,{res:o.resId});if(c)return{error:`Room ${rm.no} is not free: ${c.kind.toLowerCase()}${c.what?' ('+c.what+')':''}.`};
  const id='ST'+(++S.seq.stay),amt=price(rm.type,o.pkg);
  const st={id,roomId:rm.id,guest:o.guest,pax:o.pax,pkg:o.pkg,channel:o.channel,in:now,out,outAt:null,status:'Active',charges:[{desc:p.name,amount:amt,ts:now}],resId:o.resId||null,ext:[]};
  S.stays.push(st);
  return{ok:true,st};
}
function extendStay(st,h){
  const rate=S.types[room(st.roomId).type].extra,ne=st.out+h*H,c=conflict(st.roomId,st.out,ne,{stay:st.id});
  if(c)return{error:`Cannot extend: ${c.kind.toLowerCase()}${c.what?' ('+c.what+')':''}. Move the guest to another room or change the booking.`};
  st.out=ne;st.ext=st.ext||[];st.ext.push({ts:Date.now(),h});st.charges.push({desc:`Extension +${h}h`,amount:rate*h,ts:Date.now()});log('Stay extended',`Room ${room(st.roomId).no} +${h}h`);return{ok:true};
}
const lateInfo=st=>{const n=Date.now(),over=n-(st.out+S.cfg.grace*MIN);if(over<=0)return{h:0,amt:0};const h=Math.ceil(over/H);return{h,amt:h*S.types[room(st.roomId).type].extra};};

/* ---------- UI state ---------- */
const UI={view:'dashboard',cal:{mode:'day',off:0,type:''},rs:{q:'',status:'',},bill:{tab:'ledger'},rep:{tab:'revenue'},portal:{step:1,q:null,sel:null,hold:null,form:{name:'',mobile:'',email:'',terms:false},method:'GCash',depPct:50,done:null,manage:null,err:''}};
let MODAL=null,PAYCTX=null,pending=null,FORM=null;
const VIEWS={};
const NAV=[['dashboard','Dashboard','dash'],['rooms','Room board','bed'],['calendar','Calendar','cal'],['reservations','Reservations','list'],['frontdesk','Front desk','desk'],['billing','Billing and cashier','card'],['housekeeping','Housekeeping','broom'],['reports','Reports','chart'],['rates','Rates and policy','tag']];
function navHtml(){
  const over=S.stays.filter(s=>s.status==='Active'&&Date.now()>s.out+S.cfg.grace*MIN).length,dirty=S.rooms.filter(x=>x.hk!=='clean').length;
  return NAV.map(([k,l,i])=>`<a href="#${k}" ${UI.view===k?'aria-current="page"':''}>${ic(i)}${l}${k==='frontdesk'&&over?`<span class="badge alert" title="Overdue checkouts">${over}</span>`:''}${k==='housekeeping'&&dirty?`<span class="badge">${dirty}</span>`:''}</a>`).join('')+`<a href="#portal">${ic('globe')}Guest booking portal</a>`;
}
function render(){
  const f=document.activeElement,fid=f&&f.id,pos=f&&f.selectionStart;
  document.body.classList.toggle('portal',UI.view==='portal');
  $('#nav').innerHTML=navHtml();$('#view').innerHTML=VIEWS[UI.view]();
  if(fid){const el=document.getElementById(fid);if(el&&el.tagName==='INPUT'&&el.type!=='datetime-local'&&el.type!=='number'){el.focus();try{el.setSelectionRange(pos,pos);}catch(e){}}}
}
function route(){const h=location.hash.slice(1);UI.view=VIEWS[h]?h:'dashboard';closeModal();render();window.scrollTo(0,0);}
addEventListener('hashchange',route);
function toast(t){const el=document.createElement('div');el.className='toast';el.setAttribute('role','status');el.textContent=t;$('#toastRoot').appendChild(el);setTimeout(()=>el.remove(),3000);}
function showModal(title,body,footer,wide){
  $('#modalRoot').innerHTML=`<div class="scrim" data-act="scrim"><div class="modal${wide?' wide':''}" role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><h2>${esc(title)}</h2><button class="x" data-act="close" aria-label="Close">${ic('x')}</button></header><div class="mb">${body}</div>${footer?`<footer>${footer}</footer>`:''}</div></div>`;MODAL=title;
  const f=$('#modalRoot input:not([type=hidden]),#modalRoot select');if(f&&!f.matches('[readonly]'))f.focus();
}
const closeModal=()=>{$('#modalRoot').innerHTML='';MODAL=PAYCTX=pending=FORM=null;};
const setBody=h=>{$('#modalRoot .mb').innerHTML=h;};
const err=(id,m)=>{const e=document.getElementById(id);if(e)e.innerHTML=m?`<div class="err">${esc(m)}</div>`:'';};
function confirmBox(msg,label,fn){pending=fn;showModal('Please confirm',`<p style="margin:0">${msg}</p>`,`<button class="btn" data-act="close">Keep</button><button class="btn danger" data-act="confirmgo">${esc(label)}</button>`);}
const head=(t,sub,act='')=>`<div class="pagehead"><div><h1>${t}</h1><p>${sub}</p></div><div class="actions">${act}</div></div>`;
const left=st=>{const d=st.out-Date.now();return d>=0?`${dur(d)} left`:`Overdue ${dur(d)}`;};
const RS_COLOR={av:'Available',oc:'Occupied',rs:'Reserved',hk:'Cleaning',mt:'Maintenance'};

/* ---------- charts ---------- */
function niceMax(v){if(v<=0)return 1;const p=10**Math.floor(Math.log10(v));for(const m of[1,2,2.5,5,10])if(v<=m*p)return m*p;return 10*p;}
function dailyRevenue(days){
  const keys=[];for(let d=days-1;d>=0;d--)keys.push(dkey(Date.now()-d*DAY));const v=Object.fromEntries(keys.map(k=>[k,0]));
  for(const p of S.pays){const k=dkey(p.ts);if(k in v)v[k]+=p.type==='payment'?p.amount:-p.amount;}return keys.map(k=>[k,v[k]]);
}
function barChart(data,label,color='b-out',yf=phpk,tf=php){
  const max=niceMax(Math.max(...data.map(d=>d[1]),1)),W=640,H2=230,L=46,R=8,T=12,B=26,pw=W-L-R,ph=H2-T-B,gw=pw/data.length,bw=gw*.62;let g='';
  for(let i=0;i<=4;i++){const y=T+ph-ph*i/4;g+=`<line class="grid" x1="${L}" x2="${W-R}" y1="${y}" y2="${y}"/><text x="${L-6}" y="${y+4}" text-anchor="end">${yf(max*i/4)}</text>`;}
  data.forEach(([k,v],n)=>{const x=L+n*gw+(gw-bw)/2,h=ph*v/max,last=n===data.length-1;g+=`<rect class="${color}" x="${x}" y="${T+ph-h}" width="${bw}" height="${h}" rx="3" ${last?'':'opacity=".75"'}><title>${k.slice(8)}/${k.slice(5,7)}: ${tf(v)}</title></rect>`;if(n%2===(data.length-1)%2)g+=`<text x="${x+bw/2}" y="${H2-8}" text-anchor="middle">${k.slice(8)}/${k.slice(5,7)}</text>`;});
  return`<svg class="chart" viewBox="0 0 ${W} ${H2}" width="100%" role="img" aria-label="${label}">${g}</svg>`;
}

/* ---------- views ---------- */
const stat=(l,v,s,c,go)=>`<button class="tile" style="--t:${c}" data-act="go" data-v="${go}"><span class="l">${l}</span><span class="v">${v}</span><span class="s">${s}</span></button>`;
function arrivalsToday(){const e=sod(Date.now())+DAY;return S.res.filter(r=>['Pending','Confirmed'].includes(r.status)&&r.start<e).sort((a,b)=>a.start-b.start);}
VIEWS.dashboard=()=>{
  const now=Date.now(),cnt={av:0,oc:0,rs:0,hk:0,mt:0};S.rooms.forEach(x=>cnt[roomState(x).k]++);
  const sellable=S.rooms.length-cnt.mt,occ=Math.round(cnt.oc/Math.max(sellable,1)*100);
  const todayRev=dailyRevenue(1)[0][1],active=S.stays.filter(s=>s.status==='Active'),out=active.reduce((a,s)=>a+Math.max(0,balance(s)),0);
  const over=active.filter(s=>now>s.out+S.cfg.grace*MIN),arr=arrivalsToday(),dep=active.filter(s=>s.out-now<=2*H).sort((a,b)=>a.out-b.out),unpaid=arr.filter(r=>r.status==='Pending');
  const alerts=[];
  if(!shiftNow())alerts.push(`<div class="alert warn">${ic('warn')}No cashier shift is open. Cash payments are blocked until one is opened. <button class="btn sm" style="margin-left:auto" data-act="openshift">Open shift</button></div>`);
  if(over.length)alerts.push(`<div class="alert bad">${ic('clock')}${over.length} room${over.length>1?'s are':' is'} past the checkout time plus grace period: ${over.map(s=>room(s.roomId).no).join(', ')}.</div>`);
  if(unpaid.length)alerts.push(`<div class="alert info">${ic('key')}${unpaid.length} arriving booking${unpaid.length>1?'s have':' has'} no deposit yet and will not confirm until it is paid.</div>`);
  const segs=[['av','var(--ok)'],['oc','var(--accent)'],['rs','var(--c3)'],['hk','var(--warn)'],['mt','var(--bad)']];
  return head('Property dashboard',`${new Date().toLocaleDateString('en-GB',{timeZone:TZ,weekday:'long',day:'2-digit',month:'long',year:'numeric'})} · ${ft(now)}`,`<button class="btn" data-act="newres">${ic('cal')}New reservation</button><button class="btn primary" data-act="walkin">${ic('plus')}Walk-in</button>`)+
  (alerts.length?`<div class="alerts">${alerts.join('')}</div>`:'')+
  `<div class="grid g5">${stat('Occupancy',occ+'%',`${cnt.oc} of ${sellable} sellable rooms`,'var(--accent)','rooms')}${stat('Available',cnt.av,'ready to sell now','var(--ok)','rooms')}${stat('Revenue today',php(todayRev),'payments less refunds','var(--c2)','billing')}${stat('Arrivals due',arr.length,`${unpaid.length} awaiting deposit`,'var(--c3)','frontdesk')}${stat('Outstanding',php(out),`${active.filter(s=>balance(s)>0).length} open folios`,'var(--warn)','billing')}</div>
  <div class="grid g2"><section class="card"><header><h2>Revenue, last 14 days</h2><span class="sub">cash and electronic receipts</span></header><div class="body">${barChart(dailyRevenue(14),'Daily revenue for 14 days')}</div></section>
  <section class="card"><header><h2>Room status</h2></header><div class="body"><div class="stack" role="img" aria-label="Room status mix">${segs.map(([k,c])=>`<i style="flex:${cnt[k]||.001};background:${c}"></i>`).join('')}</div><div class="legend">${segs.map(([k,c])=>`<span><i class="dot" style="background:${c}"></i>${cnt[k]} ${RS_COLOR[k].toLowerCase()}</span>`).join('')}</div>
  <h3 style="font-size:14px;margin:18px 0 4px">Departures within 2 hours</h3><div class="list">${dep.length?dep.map(s=>`<div class="row"><div class="grow"><b>Room ${room(s.roomId).no}</b> <span class="muted">${esc(s.guest.name)}</span></div><span class="pill ${now>s.out?'p-out':'p-low'}">${left(s)}</span><button class="btn sm" data-act="stay" data-id="${s.id}">Open</button></div>`).join(''):'<div class="empty">No departures due soon.</div>'}</div></div></section></div>
  <section class="card"><header><h2>Arrivals today</h2><button class="btn sm" style="margin-left:auto" data-act="go" data-v="frontdesk">Front desk</button></header><div class="body"><div class="list">${arr.length?arr.map(arrRow).join(''):'<div class="empty">No arrivals left today.</div>'}</div></div></section>`;
};
const arrRow=r=>{const paid=paidNet('res',r.id);return`<div class="row"><span class="ico i-out">${ic('key')}</span><div class="grow"><button class="link" data-act="resv" data-id="${r.id}">${esc(r.guest.name)}</button><div class="note">Room ${room(r.roomId).no} · ${pk(r.pkg).name} · ${fdt(r.start)} · ${esc(r.ref)}</div></div><span class="pill ${r.status==='Confirmed'?'p-ok':'p-low'}">${r.status}</span><span class="note">${php(paid)} paid</span><button class="btn sm primary" data-act="checkin" data-id="${r.id}">Check in</button></div>`;};

VIEWS.rooms=()=>{
  const now=Date.now();
  return head('Room board',`${S.rooms.length} rooms. Select a room for its actions.`,`<button class="btn primary" data-act="walkin">${ic('plus')}Walk-in</button>`)+
  `<div class="legend" style="margin:0">${[['av','var(--ok)'],['oc','var(--accent)'],['rs','var(--c3)'],['hk','var(--warn)'],['mt','var(--bad)']].map(([k,c])=>`<span><i class="dot" style="background:${c}"></i>${RS_COLOR[k]}</span>`).join('')}</div>
  <div class="rooms">${S.rooms.map(x=>{const s=roomState(x);let mid='';
    if(s.st)mid=`<div class="who">${esc(s.st.guest.name)}</div><div class="tm ${now>s.st.out?'late':''}">${left(s.st)} · out ${ft(s.st.out)}</div>`;
    else if(s.rs)mid=`<div class="who">${esc(s.rs.guest.name)}</div><div class="tm">Arrives ${ft(s.rs.start)}</div>`;
    else if(s.k==='mt')mid=`<div class="tm">${esc(x.maint.issue)}</div>`;
    else if(s.k==='hk')mid=`<div class="tm">Turnover in progress</div>`;
    else mid=`<div class="tm">${php(price(x.type,'h3'))} for 3 hours</div>`;
    return`<button class="room rs-${s.k}" data-act="roomgo" data-id="${x.id}"><div style="display:flex;justify-content:space-between;align-items:flex-start"><span class="no">${x.no}</span><span class="tag">${s.l}</span></div><span class="ty">${x.type} · up to ${S.types[x.type].max}</span>${mid}</button>`}).join('')}</div>`;
};
function roomGo(id){const x=room(id),s=roomState(x);
  if(s.st)return openStay(s.st.id);
  if(s.k==='av'||s.k==='rs')return openWalk(id);
  if(s.k==='mt')return confirmBox(`Room ${x.no} is blocked: ${esc(x.maint.issue)}. Return it to service?`,'Return to service',()=>{x.maint=null;x.hk='dirty';log('Maintenance cleared','Room '+x.no);save();toast(`Room ${x.no} released. It needs cleaning first.`);render();});
  location.hash='housekeeping';}

/* calendar */
VIEWS.calendar=()=>{
  const c=UI.cal,week=c.mode==='week',t0=sod(Date.now())+c.off*DAY,span=week?7*DAY:DAY,t1=t0+span,cols=week?7:24,now=Date.now();
  const ticks=week?Array.from({length:7},(_,i)=>[i/7,new Date(t0+i*DAY+12*H).toLocaleDateString('en-GB',{timeZone:TZ,weekday:'short',day:'2-digit',month:'short'})]):Array.from({length:12},(_,i)=>[i*2/24,String(i*2).padStart(2,'0')+':00']);
  const pct=t=>Math.max(0,Math.min(100,(t-t0)/span*100));
  const rows=S.rooms.filter(x=>!c.type||x.type===c.type).map(x=>{
    const bl=[];
    const add=(s,e,cls,txt,act,id)=>{if(e<=t0||s>=t1)return;const l=pct(s),w=pct(e)-l;bl.push(`<button class="blk ${cls}" style="left:${l}%;width:${w}%" data-act="${act}" data-id="${id}" title="${esc(txt)}">${esc(txt)}</button>`);};
    S.stays.forEach(s=>{if(s.roomId===x.id&&(s.status==='Active'||s.outAt>t0&&s.in<t1))add(s.in,s.status==='Active'?s.out:s.outAt,s.status==='Active'?'stay':'done',s.guest.name,'stay',s.id);});
    S.res.forEach(r=>{if(r.roomId===x.id&&['Pending','Confirmed'].includes(r.status))add(r.start,r.end,r.status==='Confirmed'?'res':'pend',`${r.guest.name} · ${r.status}`,'resv',r.id);});
    if(x.maint)add(t0,t1,'mt','Maintenance: '+x.maint.issue,'roomgo',x.id);
    const nl=now>=t0&&now<=t1?`<i class="nowline" style="left:${pct(now)}%"></i>`:'';
    return`<div class="tl-row"><div class="tl-lab"><b>${x.no}</b><small>${x.type}</small></div><div class="tl-track" style="--cols:${cols}" data-act="cell" data-room="${x.id}" data-t0="${t0}" data-span="${span}">${bl.join('')}${nl}</div></div>`;}).join('');
  const label=week?`${fd(t0)} to ${fd(t1-DAY)}`:new Date(t0+12*H).toLocaleDateString('en-GB',{timeZone:TZ,weekday:'long',day:'2-digit',month:'long',year:'numeric'});
  return head('Reservation calendar','Rooms down the side, time across. Select an empty slot to book it. Moves always pass through the availability check.',`<button class="btn primary" data-act="newres">${ic('plus')}New reservation</button>`)+
  `<section class="card"><div class="filters"><div class="seg" role="group" aria-label="Range"><button data-act="calmode" data-v="day" aria-pressed="${!week}">Day</button><button data-act="calmode" data-v="week" aria-pressed="${week}">Week</button></div>
  <button class="btn sm" data-act="calnav" data-v="-1" aria-label="Previous">${ic('left')}</button><button class="btn sm" data-act="calnav" data-v="0">Today</button><button class="btn sm" data-act="calnav" data-v="1" aria-label="Next">${ic('right')}</button><b>${label}</b>
  <select data-f="cal.type" aria-label="Room type"><option value="">All room types</option>${Object.keys(S.types).map(t=>opt(t,t,c.type)).join('')}</select>
  <div class="legend" style="margin:0 0 0 auto"><span><i class="dot" style="background:var(--accent)"></i>In house</span><span><i class="dot" style="background:var(--c3)"></i>Confirmed</span><span><i class="dot" style="background:var(--warn)"></i>Pending</span><span><i class="dot" style="background:var(--bad)"></i>Blocked</span></div></div>
  <div class="tl"><div class="tl-in"><div class="tl-row tl-head"><div class="tl-lab"></div><div class="tl-track" style="--cols:${cols}">${ticks.map(([p,l])=>`<span class="tl-tick" style="left:${p*100}%">${l}</span>`).join('')}</div></div>${rows}</div></div></section>`;
};

/* reservations list */
VIEWS.reservations=()=>{
  const f=UI.rs,L=S.res.filter(r=>(!f.status||r.status===f.status)&&(!f.q||(r.guest.name+r.guest.mobile+r.ref).toLowerCase().includes(f.q.toLowerCase()))).sort((a,b)=>b.start-a.start);
  const cls={Pending:'p-low',Confirmed:'p-ok',CheckedIn:'p-info',Cancelled:'p-out',NoShow:'p-out',Completed:'p-mute'};
  return head('Reservations',`${S.res.filter(r=>['Pending','Confirmed'].includes(r.status)).length} upcoming bookings.`,`<button class="btn primary" data-act="newres">${ic('plus')}New reservation</button>`)+
  `<section class="card"><div class="filters"><input type="search" id="q-res" data-f="rs.q" placeholder="Guest, mobile or reference" value="${esc(f.q)}" aria-label="Search reservations"><select data-f="rs.status" aria-label="Status"><option value="">Any status</option>${['Pending','Confirmed','CheckedIn','Cancelled','NoShow'].map(s=>opt(s,s,f.status)).join('')}</select><span class="note" style="margin-left:auto">${L.length} shown</span></div>
  <div class="tbl-wrap"><table><thead><tr><th>Reference</th><th>Guest</th><th>Room</th><th>Package</th><th>Arrival</th><th>Channel</th><th class="r">Quote</th><th class="r">Paid</th><th>Status</th></tr></thead><tbody>${L.length?L.map(r=>`<tr><td class="mono"><button class="link" data-act="resv" data-id="${r.id}">${esc(r.ref)}</button></td><td><div class="name">${esc(r.guest.name)}<small>${esc(r.guest.mobile)}</small></div></td><td>${room(r.roomId).no} <span class="muted">${r.type}</span></td><td>${pk(r.pkg).name}</td><td class="nowrap">${fdt(r.start)}</td><td>${r.channel}</td><td class="r">${php(r.quote)}</td><td class="r">${php(paidNet('res',r.id))}</td><td><span class="pill ${cls[r.status]}">${r.status}</span></td></tr>`).join(''):'<tr><td colspan="9" class="empty">No reservations found.</td></tr>'}</tbody></table></div></section>`;
};

/* front desk */
VIEWS.frontdesk=()=>{
  const now=Date.now(),act=S.stays.filter(s=>s.status==='Active').sort((a,b)=>a.out-b.out),arr=arrivalsToday(),free=S.rooms.filter(x=>roomState(x).k==='av');
  return head('Front desk',`${act.length} guests in house · ${free.length} rooms ready to sell`,`<button class="btn" data-act="newres">${ic('cal')}New reservation</button><button class="btn primary" data-act="walkin">${ic('plus')}Walk-in</button>`)+
  `<div class="grid g2e"><section class="card"><header><h2>In house</h2><span class="sub">soonest checkout first</span></header><div class="body"><div class="list">${act.map(s=>{const late=now>s.out+S.cfg.grace*MIN,b=balance(s);return`<div class="row"><span class="ico ${late?'i-damaged':'i-out'}">${ic(late?'warn':'bed')}</span><div class="grow"><button class="link" data-act="stay" data-id="${s.id}">Room ${room(s.roomId).no} · ${esc(s.guest.name)}</button><div class="note">${pk(s.pkg).name} · in ${ft(s.in)} · out ${ft(s.out)}</div></div><div class="r"><span class="pill ${now>s.out?'p-out':s.out-now<H?'p-low':'p-ok'}">${left(s)}</span>${b>0?`<div class="note" style="color:var(--bad)">${php(b)} due</div>`:''}</div></div>`}).join('')||'<div class="empty">No guests in house.</div>'}</div></div></section>
  <div style="display:flex;flex-direction:column;gap:16px"><section class="card"><header><h2>Arrivals</h2></header><div class="body"><div class="list">${arr.map(arrRow).join('')||'<div class="empty">No arrivals today.</div>'}</div></div></section>
  <section class="card"><header><h2>Ready to sell</h2></header><div class="body"><div class="chips" style="margin:0">${free.map(x=>`<button class="btn sm" data-act="walkroom" data-id="${x.id}">${x.no} <span class="muted">${x.type}</span></button>`).join('')||'<span class="note">No rooms ready right now.</span>'}</div></div></section></div></div>`;
};

/* billing */
VIEWS.billing=()=>{
  const t=UI.bill.tab,sh=shiftNow();
  const ledger=[...S.pays].sort((a,b)=>b.ts-a.ts).slice(0,60);
  let body='';
  if(t==='ledger')body=`<div class="tbl-wrap"><table><thead><tr><th>When</th><th>Applied to</th><th>Method</th><th>Reference</th><th class="r">Amount</th><th>Taken by</th></tr></thead><tbody>${ledger.map(p=>{const tg=p.target==='res'?(res(p.targetId)?.ref||'Booking'):('Room '+room(stay(p.targetId)?.roomId||'')?.no||'Stay');return`<tr><td class="nowrap">${fdt(p.ts)}</td><td>${esc(tg)} <span class="muted">${p.target==='res'?'deposit':'stay'}</span></td><td>${p.method}</td><td class="mono">${esc(p.reference)}</td><td class="r"><b style="color:var(--${p.type==='refund'?'bad':'ok'})">${p.type==='refund'?'-':''}${php(p.amount)}</b></td><td class="muted">${esc(p.by)}</td></tr>`}).join('')}</tbody></table></div>`;
  if(t==='folios'){const act=S.stays.filter(s=>s.status==='Active');body=`<div class="tbl-wrap"><table><thead><tr><th>Room</th><th>Guest</th><th class="r">Charges</th><th class="r">Paid</th><th class="r">Balance</th><th></th></tr></thead><tbody>${act.map(s=>`<tr><td><b>${room(s.roomId).no}</b></td><td>${esc(s.guest.name)}</td><td class="r">${php(stayTotal(s))}</td><td class="r">${php(paidNet('stay',s.id))}</td><td class="r"><b style="color:var(--${balance(s)>0?'bad':'ok'})">${php(balance(s))}</b></td><td><button class="btn sm" data-act="stay" data-id="${s.id}">Open folio</button></td></tr>`).join('')}</tbody></table></div>`;}
  if(t==='shift'){
    const cashIn=sh?S.pays.filter(p=>p.shift===sh.id&&p.type==='payment'&&p.method==='Cash').reduce((a,p)=>a+p.amount,0):0,cashOut=sh?S.pays.filter(p=>p.shift===sh.id&&p.type==='refund'&&p.method==='Cash').reduce((a,p)=>a+p.amount,0):0;
    body=`<div class="body" style="display:flex;flex-direction:column;gap:16px">${sh?`<div class="grid g5" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr))"><div class="tile" style="--t:var(--c1)"><span class="l">Opening cash</span><span class="v">${php(sh.opening)}</span><span class="s">opened ${fdt(sh.open)}</span></div><div class="tile" style="--t:var(--ok)"><span class="l">Cash receipts</span><span class="v">${php(cashIn)}</span></div><div class="tile" style="--t:var(--bad)"><span class="l">Cash refunds</span><span class="v">${php(cashOut)}</span></div><div class="tile" style="--t:var(--accent)"><span class="l">Expected cash</span><span class="v">${php(sh.opening+cashIn-cashOut)}</span><span class="s">opening + receipts - refunds</span></div></div><div><button class="btn primary" data-act="closeshift">Count cash and close shift</button></div>`:`<div class="alert warn">${ic('warn')}No shift is open.<button class="btn sm" style="margin-left:auto" data-act="openshift">Open shift</button></div>`}
    <h3 style="font-size:15px">Closed shifts</h3><div class="tbl-wrap"><table><thead><tr><th>Opened</th><th>Closed</th><th class="r">Expected</th><th class="r">Counted</th><th class="r">Variance</th></tr></thead><tbody>${S.shifts.filter(s=>s.close).sort((a,b)=>b.close-a.close).slice(0,8).map(s=>`<tr><td>${fdt(s.open)}</td><td>${fdt(s.close)}</td><td class="r">${php(s.expected)}</td><td class="r">${php(s.counted)}</td><td class="r"><b style="color:var(--${s.variance<0?'bad':s.variance>0?'warn':'ok'})">${s.variance>0?'+':''}${php(s.variance)}</b></td></tr>`).join('')}</tbody></table></div></div>`;}
  return head('Billing and cashier','Folios, payments, refunds and cash reconciliation. Prices include VAT of '+S.cfg.vat+'%.',sh?'':`<button class="btn primary" data-act="openshift">Open shift</button>`)+
  `<section class="card"><div class="tabs">${[['ledger','Payment ledger'],['folios','Open folios'],['shift','Cashier shift']].map(([k,l])=>`<button data-act="billtab" data-v="${k}" aria-pressed="${t===k}">${l}</button>`).join('')}</div>${body}</section>`;
};

/* housekeeping + maintenance */
VIEWS.housekeeping=()=>{
  const cols=[['dirty','Dirty','Start cleaning','hkstart'],['cleaning','Cleaning','Mark clean','hkdone'],['inspect','Awaiting inspection','Pass','hkpass']];
  const ready=S.rooms.filter(x=>x.hk==='clean'&&!x.maint&&!activeStay(x.id));
  return head('Housekeeping and maintenance','Turnover runs checkout, dirty, cleaning, inspection, then available.')+
  `<div class="hkcols">${cols.map(([k,l,btn,act])=>{const L=S.rooms.filter(x=>x.hk===k&&!x.maint);return`<div class="hkcol"><h3>${l} <span class="pill p-mute">${L.length}</span></h3>${L.map(x=>`<div class="hkcard"><b>${x.no}</b><span class="muted grow" style="flex:1">${x.type}</span>${k==='inspect'?`<button class="btn sm danger" data-act="hkfail" data-id="${x.id}">Fail</button>`:''}<button class="btn sm primary" data-act="${act}" data-id="${x.id}">${btn}</button></div>`).join('')||'<div class="note" style="padding:8px">Nothing here.</div>'}</div>`}).join('')}
  <div class="hkcol"><h3>Ready <span class="pill p-ok">${ready.length}</span></h3><div class="chips" style="margin:0 4px">${ready.map(x=>`<span class="chip">${x.no}</span>`).join('')}</div></div></div>
  <section class="card"><header><h2>Maintenance blocks</h2><button class="btn sm" style="margin-left:auto" data-act="blockroom">${ic('plus')}Block a room</button></header><div class="body"><div class="list">${S.rooms.filter(x=>x.maint).map(x=>`<div class="row"><span class="ico i-damaged">${ic('warn')}</span><div class="grow"><b>Room ${x.no}</b> <span class="muted">${x.type}</span><div class="note">${esc(x.maint.issue)} · since ${fdt(x.maint.since)}</div></div><button class="btn sm" data-act="roomgo" data-id="${x.id}">Return to service</button></div>`).join('')||'<div class="empty">No rooms are blocked.</div>'}</div></div></section>`;
};

/* reports */
VIEWS.reports=()=>{
  const t=UI.rep.tab,days=14,keys=[];for(let d=days-1;d>=0;d--)keys.push(dkey(Date.now()-d*DAY));
  const rev=dailyRevenue(days),total=rev.reduce((a,x)=>a+x[1],0);
  const byM={},byC={};S.pays.filter(p=>keys.includes(dkey(p.ts))).forEach(p=>{byM[p.method]=(byM[p.method]||0)+(p.type==='payment'?p.amount:-p.amount);});
  S.stays.filter(s=>keys.includes(dkey(s.in))).forEach(s=>{byC[s.channel]=(byC[s.channel]||0)+stayTotal(s);});
  const occ=keys.map(k=>{const a=new Date(k+'T00:00:00+08:00').getTime(),b=a+DAY;let h=0;S.stays.forEach(s=>{const e=s.status==='Active'?Math.min(s.out,Date.now()):s.outAt;const x=Math.max(a,s.in),y=Math.min(b,e);if(y>x)h+=y-x;});return[k,h/H/(S.rooms.length*24)*100];});
  const cs=S.stays.filter(s=>s.status==='Completed'&&keys.includes(dkey(s.in))),avgH=cs.length?cs.reduce((a,s)=>a+(s.outAt-s.in)/H,0)/cs.length:0;
  const mx=o=>Math.max(...Object.values(o),1);
  let body='';
  if(t==='revenue')body=`<div class="grid g2e" style="padding:16px 18px"><div><h3 style="font-size:15px;margin-bottom:6px">Daily revenue</h3>${barChart(rev,'Revenue per day')}</div><div><h3 style="font-size:15px;margin-bottom:6px">By payment method</h3>${Object.entries(byM).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="hbar"><span>${k}</span><span class="t"><i style="width:${v/mx(byM)*100}%;background:var(--accent)"></i></span><b class="r">${php(v)}</b></div>`).join('')}<h3 style="font-size:15px;margin:18px 0 4px">Stay value by channel</h3>${Object.entries(byC).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="hbar"><span>${k}</span><span class="t"><i style="width:${v/mx(byC)*100}%;background:var(--c2)"></i></span><b class="r">${php(v)}</b></div>`).join('')}</div></div>`;
  if(t==='occupancy')body=`<div style="padding:16px 18px"><h3 style="font-size:15px;margin-bottom:6px">Occupancy, share of room-hours sold</h3>${barChart(occ,'Occupancy percentage per day','b-in',v=>Math.round(v)+'%',v=>v.toFixed(1)+'%')}<p class="note">Axis shows percent of ${S.rooms.length*24} available room-hours per day. Average completed stay lasts ${avgH.toFixed(1)} hours.</p></div>`;
  if(t==='audit')body=`<div class="tbl-wrap"><table><thead><tr><th>When</th><th>User</th><th>Action</th><th>Detail</th></tr></thead><tbody>${S.audit.slice(0,60).map(a=>`<tr><td class="nowrap">${fdt(a.ts)}</td><td>${esc(a.by)}</td><td><b>${esc(a.a)}</b></td><td>${esc(a.d)}</td></tr>`).join('')}</tbody></table></div>`;
  return head('Reports',`Last 14 days · ${php(total)} collected · ${cs.length} completed stays`,`<button class="btn" data-act="exportcsv">${ic('download')}Export payments</button>`)+
  `<section class="card"><div class="tabs">${[['revenue','Revenue'],['occupancy','Occupancy'],['audit','Audit log']].map(([k,l])=>`<button data-act="reptab" data-v="${k}" aria-pressed="${t===k}">${l}</button>`).join('')}</div>${body}</section>`;
};

/* rates */
VIEWS.rates=()=>{
  const c=S.cfg;
  return head('Rates and policy','Rates are configurable. The price quoted at booking time is kept even if you change these later.',`<button class="btn" data-act="data">${ic('db')}Data</button><button class="btn primary" data-act="saverates">Save changes</button>`)+
  `<section class="card"><header><h2>Package rates</h2><span class="sub">PHP, VAT inclusive</span></header><div class="tbl-wrap" style="margin-top:10px"><table><thead><tr><th>Room type</th>${PKGS.map(p=>`<th class="r">${p.name}<br><span style="text-transform:none;letter-spacing:0">${p.hours}h${p.note?' · '+p.note:''}</span></th>`).join('')}<th class="r">Extra hour</th><th class="r">Max guests</th></tr></thead><tbody>${Object.entries(S.types).map(([t,v])=>`<tr><td><b>${t}</b></td>${PKGS.map(p=>`<td class="r"><input class="take-in" type="number" min="0" id="rt-${t}-${p.id}" value="${v.rates[p.id]}" aria-label="${t} ${p.name}"></td>`).join('')}<td class="r"><input class="take-in" type="number" min="0" id="rt-${t}-x" value="${v.extra}" aria-label="${t} extra hour"></td><td class="r"><input class="take-in" type="number" min="1" id="rt-${t}-m" value="${v.max}" aria-label="${t} max guests"></td></tr>`).join('')}</tbody></table></div></section>
  <section class="card"><header><h2>Policies</h2></header><div class="body"><div class="fgrid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">${[['grace','Checkout grace (minutes)',c.grace],['buffer','Cleaning buffer between bookings (minutes)',c.buffer],['depositPct','Deposit to confirm (% of quote)',c.depositPct],['holdMin','Online hold time (minutes)',c.holdMin],['cancelHours','Free cancellation until (hours before)',c.cancelHours],['vat','VAT included (%)',c.vat]].map(([k,l,v])=>`<div class="fld"><label for="cf-${k}">${l}</label><input id="cf-${k}" type="number" min="0" value="${v}"></div>`).join('')}</div><p class="note">Confirm VAT, BIR invoicing and receipt rules with the property accountant. The receipts this system prints are not BIR-compliant invoices.</p></div></section>`;
};

/* ---------- modals: reservation / walk-in ---------- */
const f$=(id,l,inner,cls='')=>`<div class="fld ${cls}"><label for="${id}">${l}</label>${inner}</div>`;
const typeOpts=sel=>Object.keys(S.types).map(t=>opt(t,`${t} (up to ${S.types[t].max})`,sel)).join('');
const pkgOpts=(type,sel)=>PKGS.map(p=>opt(p.id,`${p.name}, ${p.hours}h${p.note?' ('+p.note+')':''} - ${php(price(type,p.id))}`,sel)).join('');
function resForm(){
  const F=FORM,s=F.start,p=pk(F.pkg),e=s+p.hours*H,fr=freeRooms(F.type,s,e,{res:F.editId});
  if(F.roomId&&!fr.some(x=>x.id===F.roomId)&&!(F.editId&&room(F.roomId).type===F.type&&!conflict(F.roomId,s,e,{res:F.editId})))F.roomId=fr[0]?.id||'';
  if(!F.roomId&&fr[0])F.roomId=fr[0].id;
  return`<form id="rf" novalidate><div class="fgrid">${f$('rf-name','Guest name',`<input id="rf-name" name="name" value="${esc(F.name)}">`)}${f$('rf-mobile','Mobile number',`<input id="rf-mobile" name="mobile" inputmode="tel" value="${esc(F.mobile)}" placeholder="09XX XXX XXXX">`)}${f$('rf-email','Email (optional)',`<input id="rf-email" name="email" value="${esc(F.email)}">`)}${f$('rf-channel','Channel',`<select id="rf-channel" name="channel">${CHANNELS.filter(c=>c!=='Online').map(c=>opt(c,c,F.channel)).join('')}</select>`)}
  ${f$('rf-type','Room type',`<select id="rf-type" name="type" data-rf>${typeOpts(F.type)}</select>`)}${f$('rf-pkg','Package',`<select id="rf-pkg" name="pkg" data-rf>${pkgOpts(F.type,F.pkg)}</select>`)}${f$('rf-start','Arrival',`<input id="rf-start" name="start" type="datetime-local" value="${dtl(s)}" data-rf>`)}${f$('rf-pax','Guests',`<input id="rf-pax" name="pax" type="number" min="1" value="${F.pax}">`)}
  ${f$('rf-room','Room',`<select id="rf-room" name="roomId">${fr.length?fr.map(x=>opt(x.id,`Room ${x.no}`,F.roomId)).join(''):'<option value="">No room free</option>'}</select>`,'full')}${f$('rf-notes','Notes',`<input id="rf-notes" name="notes" value="${esc(F.notes)}">`,'full')}</div>
  <div class="preview" style="margin-top:12px">${p.name}: ${fdt(s)} to ${fdt(e)} · quote <b>${php(price(F.type,F.pkg))}</b> · deposit to confirm <b>${php(Math.ceil(price(F.type,F.pkg)*S.cfg.depositPct/100))}</b></div>
  ${F.editId?'':`<div class="fgrid" style="margin-top:12px">${f$('rf-dep','Deposit received now (optional)',`<input id="rf-dep" name="dep" type="number" min="0" value="${esc(F.dep)}">`)}${f$('rf-meth','Method',`<select id="rf-meth" name="method">${METHODS.map(m=>opt(m,m,F.method)).join('')}</select>`)}${f$('rf-ref','Payment reference',`<input id="rf-ref" name="ref" value="${esc(F.ref)}" placeholder="Required unless cash">`,'full')}</div>`}<div id="rf-err" aria-live="polite" style="margin-top:10px"></div></form>`;
}
function readRF(){const fm=$('#rf');if(!fm)return;const d=Object.fromEntries(new FormData(fm));FORM={...FORM,name:d.name??FORM.name,mobile:d.mobile??FORM.mobile,email:d.email??FORM.email,channel:d.channel??FORM.channel,type:d.type,pkg:d.pkg,start:pdt(d.start)||FORM.start,pax:Number(d.pax)||1,roomId:d.roomId??FORM.roomId,notes:d.notes??'',dep:d.dep??FORM.dep,method:d.method??FORM.method,ref:d.ref??FORM.ref};}
function openRes(o={}){
  const base=Math.ceil((Date.now()+H)/(30*MIN))*30*MIN;
  FORM={kind:'res',name:'',mobile:'',email:'',channel:'Phone',type:'Standard',pkg:'h3',start:base,pax:2,roomId:'',notes:'',dep:'',method:'Cash',ref:'',...o};
  showModal(FORM.editId?'Modify reservation':'New reservation',resForm(),`<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="saveres">${FORM.editId?'Save changes':'Create reservation'}</button>`,true);
}
function saveRes(){
  readRF();const F=FORM;
  if(!F.roomId)return err('rf-err','No room is free for that time. Change the time, package or room type.');
  const r=newRes({guest:{name:F.name,mobile:F.mobile,email:F.email},channel:F.channel,type:F.type,pkg:F.pkg,start:F.start,roomId:F.roomId,pax:F.pax,notes:F.notes,editId:F.editId});
  if(r.error)return err('rf-err',r.error);
  const dep=Number(F.dep)||0;
  if(dep>0&&!F.editId){const p=addPay({key:'k'+Date.now()+Math.random(),target:'res',targetId:r.r.id,method:F.method,amount:dep,reference:F.ref});if(p.error){err('rf-err','Reservation saved but the deposit failed: '+p.error);save();return;}}
  save();closeModal();toast(`${r.r.ref} ${F.editId?'updated':'created'} for Room ${room(r.r.roomId).no}.`);render();
}
function openWalk(rid){
  const now=Date.now();FORM={kind:'walk',name:'',mobile:'',pax:2,type:rid?room(rid).type:'Standard',pkg:'h3',roomId:rid||'',pay:'',method:'Cash',ref:'',start:now};
  showModal('Walk-in registration',walkForm(),`<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="savewalk">Check in guest</button>`,true);
}
function walkForm(){
  const F=FORM,now=Date.now(),p=pk(F.pkg),e=now+p.hours*H,fr=freeRooms(F.type,now,e,{},true);
  if(!fr.some(x=>x.id===F.roomId))F.roomId=fr[0]?.id||'';
  const amt=price(F.type,F.pkg);
  return`<form id="wf" novalidate><div class="fgrid">${f$('wf-name','Guest name',`<input id="wf-name" name="name" value="${esc(F.name)}">`)}${f$('wf-mobile','Mobile number',`<input id="wf-mobile" name="mobile" inputmode="tel" value="${esc(F.mobile)}">`)}${f$('wf-type','Room type',`<select id="wf-type" name="type" data-wf>${typeOpts(F.type)}</select>`)}${f$('wf-pkg','Package',`<select id="wf-pkg" name="pkg" data-wf>${pkgOpts(F.type,F.pkg)}</select>`)}${f$('wf-room','Room (ready now)',`<select id="wf-room" name="roomId">${fr.length?fr.map(x=>opt(x.id,'Room '+x.no,F.roomId)).join(''):'<option value="">None ready</option>'}</select>`)}${f$('wf-pax','Guests',`<input id="wf-pax" name="pax" type="number" min="1" value="${F.pax}">`)}</div>
  <div class="preview" style="margin-top:12px">Stay ${ft(now)} to ${ft(e)} · <b>${php(amt)}</b> due now</div>
  <div class="fgrid" style="margin-top:12px">${f$('wf-pay','Amount collected',`<input id="wf-pay" name="pay" type="number" min="0" value="${F.pay===''?amt:esc(F.pay)}">`)}${f$('wf-meth','Method',`<select id="wf-meth" name="method">${METHODS.map(m=>opt(m,m,F.method)).join('')}</select>`)}${f$('wf-ref','Payment reference',`<input id="wf-ref" name="ref" value="${esc(F.ref)}" placeholder="Required unless cash">`,'full')}</div>${shiftNow()?'':`<div class="alert warn" style="margin-top:10px">${ic('warn')}No cashier shift is open. Cash cannot be taken until one is.</div>`}<div id="wf-err" aria-live="polite" style="margin-top:10px"></div></form>`;
}
function saveWalk(){
  const d=Object.fromEntries(new FormData($('#wf')));const F=FORM;
  if(!d.name.trim()||!d.mobile.trim())return err('wf-err','Guest name and mobile number are required.');
  if(!d.roomId)return err('wf-err','No room is ready for this stay. Pick another type or wait for housekeeping.');
  const amt=Number(d.pay)||0,key='w'+Date.now()+Math.random();
  if(d.method==='Cash'&&amt>0&&!shiftNow())return err('wf-err','Open a cashier shift before taking cash.');
  if(d.method!=='Cash'&&amt>0&&!d.ref.trim())return err('wf-err','Enter the payment reference for '+d.method+'.');
  const r=startStay({roomId:d.roomId,guest:{name:d.name.trim(),mobile:d.mobile.trim(),email:''},pax:Number(d.pax)||1,pkg:d.pkg,channel:'Walk-in'});
  if(r.error)return err('wf-err',r.error);
  if(amt>0)addPay({key,target:'stay',targetId:r.st.id,method:d.method,amount:amt,reference:d.ref});
  log('Walk-in check-in',`Room ${room(d.roomId).no} ${d.name}`);save();closeModal();toast(`Room ${room(d.roomId).no} checked in until ${ft(r.st.out)}.`);render();
}

/* reservation detail */
function openResv(id){
  const r=res(id),paid=paidNet('res',id),need=needDeposit(r),rm=room(r.roomId);
  const live=['Pending','Confirmed'].includes(r.status);
  showModal(r.ref,`<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><span class="pill ${r.status==='Confirmed'?'p-ok':r.status==='Pending'?'p-low':'p-mute'}">${r.status}</span><span class="note">${r.channel} booking</span></div>
  <div class="kv"><div><small>Guest</small><b style="font-size:13px">${esc(r.guest.name)}</b></div><div><small>Mobile</small><b style="font-size:13px">${esc(r.guest.mobile)}</b></div><div><small>Guests</small><b>${r.pax}</b></div><div><small>Room</small><b>${rm.no} ${r.type}</b></div><div><small>Package</small><b style="font-size:13px">${pk(r.pkg).name}</b></div><div><small>Quote (locked)</small><b>${php(r.quote)}</b></div><div><small>Arrival</small><b style="font-size:13px">${fdt(r.start)}</b></div><div><small>Departure</small><b style="font-size:13px">${fdt(r.end)}</b></div><div><small>Deposit</small><b style="font-size:13px">${php(paid)} of ${php(need)}</b></div></div>
  ${r.notes?`<div class="note">Notes: ${esc(r.notes)}</div>`:''}<h3 style="font-size:14px">History</h3><div class="list">${[...r.history].reverse().map(h=>`<div class="row" style="padding:6px 0"><span class="grow">${esc(h.t)}</span><span class="note">${fdt(h.ts)}</span></div>`).join('')}</div>`,
  `<button class="btn" data-act="close">Close</button>${live?`<button class="btn danger" data-act="cancelres" data-id="${id}">Cancel booking</button><button class="btn" data-act="editres" data-id="${id}">Modify</button><button class="btn" data-act="deposit" data-id="${id}">Record deposit</button><button class="btn primary" data-act="checkin" data-id="${id}">Check in</button>`:''}`,true);
}
function payModal(target,id,due,after){
  PAYCTX={target,id,after,type:'payment'};
  showModal('Record payment',`<form id="pf" novalidate><div class="fgrid">${f$('pf-m','Method',`<select id="pf-m" name="method">${METHODS.map(m=>opt(m,m)).join('')}</select>`)}${f$('pf-a','Amount',`<input id="pf-a" name="amount" type="number" min="1" value="${Math.max(0,Math.round(due))||''}">`)}${f$('pf-r','Reference (required unless cash)',`<input id="pf-r" name="ref">`,'full')}</div>${shiftNow()?'':`<div class="alert warn" style="margin-top:10px">${ic('warn')}No cashier shift is open.</div>`}<div id="pf-err" style="margin-top:10px"></div></form>`,`<button class="btn" data-act="payback">Back</button><button class="btn primary" data-act="savepay" id="paybtn">Save payment</button>`);
  PAYCTX.key='pay'+Date.now()+Math.random();
}
function savePay(){
  const d=Object.fromEntries(new FormData($('#pf'))),C=PAYCTX;
  const r=addPay({key:C.key,target:C.target,targetId:C.id,method:d.method,amount:Number(d.amount),reference:d.ref,type:C.type,note:d.ref});
  if(r.error)return err('pf-err',r.error);save();const a=C.after;toast((C.type==='refund'?'Refund':'Payment')+' recorded.');render();a&&a();
}

/* stay modal */
function openStay(id){
  const s=stay(id),rm=room(s.roomId),bal=balance(s),late=lateInfo(s),pays=paysOf('stay',id).sort((a,b)=>a.ts-b.ts);
  showModal(`Room ${rm.no} · ${s.guest.name}`,`<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><span class="pill ${Date.now()>s.out?'p-out':'p-ok'}">${s.status==='Active'?left(s):'Completed'}</span><span class="note">${rm.type} · ${pk(s.pkg).name} · ${s.pax} guest${s.pax>1?'s':''} · ${esc(s.guest.mobile)}</span></div>
  <div class="kv"><div><small>Checked in</small><b style="font-size:13px">${fdt(s.in)}</b></div><div><small>Expected out</small><b style="font-size:13px">${fdt(s.out)}</b></div><div><small>Balance</small><b style="color:var(--${bal>0?'bad':'ok'})">${php(bal)}</b></div></div>
  <div class="grid g2e" style="gap:18px"><div><h3 style="font-size:14px;margin-bottom:6px">Charges</h3><div class="fol">${s.charges.map(c=>`<span>${esc(c.desc)}</span><b>${php(c.amount)}</b>`).join('')}${late.amt&&s.status==='Active'?`<span style="color:var(--bad)">Late checkout ${late.h}h (added at checkout)</span><b style="color:var(--bad)">${php(late.amt)}</b>`:''}<span class="tot">Total</span><b class="tot">${php(stayTotal(s)+(s.status==='Active'?late.amt:0))}</b></div></div>
  <div><h3 style="font-size:14px;margin-bottom:6px">Payments</h3><div class="fol">${pays.map(p=>`<span>${p.method}${p.reference?' · '+esc(p.reference):''}<br><small class="muted">${ft(p.ts)}</small></span><b style="color:var(--${p.type==='refund'?'bad':'ok'})">${p.type==='refund'?'-':''}${php(p.amount)}</b>`).join('')||'<span class="muted">None yet</span><span></span>'}<span class="tot">Paid</span><b class="tot">${php(paidNet('stay',id))}</b></div></div></div>`,
  s.status==='Active'?`<button class="btn" data-act="addcharge" data-id="${id}">Add charge</button><button class="btn" data-act="takepay" data-id="${id}">Take payment</button><button class="btn" data-act="refund" data-id="${id}">Refund</button><button class="btn" data-act="extend" data-id="${id}">Extend</button><button class="btn" data-act="transfer" data-id="${id}">Transfer room</button><button class="btn primary" data-act="checkout" data-id="${id}">Check out</button>`:`<button class="btn" data-act="receipt" data-id="${id}">Receipt</button><button class="btn" data-act="close">Close</button>`,true);
}
function subForm(title,body,btn,act,id){showModal(title,body,`<button class="btn" data-act="backstay" data-id="${id}">Back</button><button class="btn primary" data-act="${act}" data-id="${id}">${btn}</button>`);}
function checkout(id){
  const s=stay(id),late=lateInfo(s);
  if(late.amt&&!s.charges.some(c=>c.desc.startsWith('Late checkout')))s.charges.push({desc:`Late checkout ${late.h}h`,amount:late.amt,ts:Date.now()});
  const b=balance(s);if(b>0)return{error:`Balance of ${php(b)} must be settled before checkout. Use Take payment first.`};
  s.status='Completed';s.outAt=Date.now();s.receipt=++S.seq.rcpt;room(s.roomId).hk='dirty';
  log('Checkout',`Room ${room(s.roomId).no} ${s.guest.name}`);return{ok:true};
}
function receiptText(s){
  const rm=room(s.roomId),L=n=>String(n).padEnd(26),w=48,line='-'.repeat(w);
  const rows=s.charges.map(c=>`${c.desc.slice(0,30).padEnd(34)}${php(c.amount).padStart(14)}`);
  const pays=paysOf('stay',s.id).map(p=>`${(p.method+(p.type==='refund'?' (refund)':'')).padEnd(34)}${((p.type==='refund'?'-':'')+php(p.amount)).padStart(14)}`);
  const tot=stayTotal(s),vat=Math.round(tot*S.cfg.vat/(100+S.cfg.vat)*100)/100;
  return['INNOVA INN','Guest receipt',line,`Receipt no: OR-${String(s.receipt||0).padStart(6,'0')}`,`Room ${rm.no} (${rm.type})  Guest: ${s.guest.name}`,`In:  ${fdt(s.in)}`,`Out: ${fdt(s.outAt||s.out)}`,line,...rows,line,`${'Total'.padEnd(34)}${php(tot).padStart(14)}`,`${('  incl. VAT '+S.cfg.vat+'%').padEnd(34)}${php(vat,2).padStart(14)}`,...pays,line,'Not a BIR-registered invoice. Confirm','invoicing rules with your accountant.'].join('\n');
}

/* cashier */
function openShift(){showModal('Open cashier shift',`<div class="fld"><label for="sh-open">Opening cash in drawer (PHP)</label><input id="sh-open" type="number" min="0" value="2000"></div><div id="sh-err"></div>`,`<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="doopenshift">Open shift</button>`);}
function closeShiftModal(){const sh=shiftNow(),cin=S.pays.filter(p=>p.shift===sh.id&&p.type==='payment'&&p.method==='Cash').reduce((a,p)=>a+p.amount,0),cout=S.pays.filter(p=>p.shift===sh.id&&p.type==='refund'&&p.method==='Cash').reduce((a,p)=>a+p.amount,0),exp=sh.opening+cin-cout;
  showModal('Close cashier shift',`<div class="fol"><span>Opening cash</span><b>${php(sh.opening)}</b><span>Cash receipts</span><b>${php(cin)}</b><span>Cash refunds</span><b>-${php(cout)}</b><span class="tot">Expected cash</span><b class="tot">${php(exp)}</b></div><div class="fld"><label for="sh-count">Counted cash (PHP)</label><input id="sh-count" type="number" min="0" data-exp="${exp}"></div><div class="preview" id="sh-var">Enter the counted amount to see the variance.</div><div id="sh-err"></div>`,`<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="doclose">Close shift</button>`);}

/* ---------- guest portal ---------- */
VIEWS.portal=()=>{
  const P=UI.portal,now=Date.now();
  const head=`<div class="ph"><div class="logo" style="background:linear-gradient(135deg,#2c59e8,#0f9b88);color:#fff;border-radius:10px;display:grid;place-items:center;font:700 15px var(--display)">IN</div><div><b style="font:700 18px var(--display)">Innova Inn</b><div class="note">Motel and inn · open 24 hours</div></div><a class="btn" style="margin-left:auto" href="#dashboard">Staff sign-in</a></div>`;
  const steps=['Search','Choose room','Your details','Payment','Confirmed'];
  const bar=`<div class="steps">${steps.map((t,i)=>`<span class="${P.step===i+1?'on':P.step>i+1?'dn':''}">${i+1}. ${t}</span>`).join('')}</div>`;
  const hold=P.hold&&holdsLive().find(h=>h.id===P.hold)?`<div class="holdbar">${ic('clock')}Room held for you. <b id="holdleft">${dur(S.holds.find(h=>h.id===P.hold).exp-now)}</b> left to finish booking.</div>`:'';
  let body='';
  if(P.step===1){const q=P.q||{start:Math.ceil((now+2*H)/(30*MIN))*30*MIN,pkg:'h3',pax:2};
    body=`<div class="hero"><h1>Book a room by the hour or the night</h1><p>Pick your time and package, see live availability and pay a deposit to confirm. Rates include VAT.</p><div class="sbox">${f$('pq-start','Arrival',`<input id="pq-start" type="datetime-local" value="${dtl(q.start)}">`)}${f$('pq-pkg','Package',`<select id="pq-pkg">${PKGS.map(p=>opt(p.id,`${p.name} (${p.hours}h)`,q.pkg)).join('')}</select>`)}${f$('pq-pax','Guests',`<input id="pq-pax" type="number" min="1" max="4" value="${q.pax}">`)}<button class="btn primary" data-act="psearch" style="justify-content:center;padding:11px">Check availability</button></div></div>
    <div id="perr">${P.err?`<div class="err" style="margin-top:12px">${esc(P.err)}</div>`:''}</div>
    <section class="card" style="margin-top:20px"><div class="body" style="display:flex;gap:26px;flex-wrap:wrap"><div><b>Manage a booking</b><div class="note">Look up or cancel with your reference and mobile number.</div></div><div class="fgrid" style="grid-template-columns:1fr 1fr auto;flex:1;min-width:280px;align-items:end">${f$('mg-ref','Reference',`<input id="mg-ref" placeholder="BK-20261222-021">`)}${f$('mg-mob','Mobile',`<input id="mg-mob">`)}<button class="btn" data-act="pmanage">Find booking</button></div></div>${P.manage?manageHtml(P.manage):''}</section>`;}
  if(P.step===2){const q=P.q,e=q.start+pk(q.pkg).hours*H;
    body=`${bar}<h2 style="font-size:22px;margin:6px 0 12px">${pk(q.pkg).name} from ${fdt(q.start)} to ${fdt(e)}</h2><div style="display:flex;flex-direction:column;gap:14px">${Object.entries(S.types).map(([t,v])=>{const fr=freeRooms(t,q.start,e),ok=fr.length&&q.pax<=v.max;return`<section class="card rtype"><div class="rimg">${t[0]}</div><div><h3>${t}</h3><div class="note">${v.desc} Up to ${v.max} guests.</div><div class="chips">${v.amen.map(a=>`<span class="chip">${a}</span>`).join('')}</div><div class="note" style="margin-top:8px">${q.pax>v.max?`Too small for ${q.pax} guests`:fr.length?`${fr.length} room${fr.length>1?'s':''} available`:'Sold out for this time'}</div></div><div style="text-align:right"><div class="big">${php(price(t,q.pkg))}</div><div class="note">${pk(q.pkg).hours} hours</div><button class="btn primary" style="margin-top:8px" data-act="pselect" data-t="${t}" ${ok?'':'disabled'}>Select</button></div></section>`}).join('')}</div><div style="margin-top:16px"><button class="btn" data-act="pstep" data-v="1">Change search</button></div>`;}
  if(P.step===3||P.step===4){const q=P.q,t=P.sel,e=q.start+pk(q.pkg).hours*H,quote=price(t,q.pkg),dep=Math.ceil(quote*P.depPct/100);
    const sum=`<section class="card"><div class="body"><h3 style="font-size:17px;margin-bottom:8px">Your stay</h3><div class="fol"><span>${t} room</span><b>${php(quote)}</b><span class="muted">${pk(q.pkg).name}, ${fdt(q.start)} to ${ft(e)}</span><span></span><span class="muted">${q.pax} guest${q.pax>1?'s':''}</span><span></span><span class="tot">Total (VAT incl.)</span><b class="tot">${php(quote)}</b></div></div></section>`;
    if(P.step===3)body=`${bar}${hold}<div class="grid" style="grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:16px;margin-top:12px"><section class="card"><div class="body"><div class="fgrid">${f$('pf-name','Full name',`<input id="pf-name" value="${esc(P.form.name)}">`,'full')}${f$('pf-mob','Mobile number',`<input id="pf-mob" inputmode="tel" value="${esc(P.form.mobile)}">`)}${f$('pf-mail','Email (optional)',`<input id="pf-mail" value="${esc(P.form.email)}">`)}</div><label style="display:flex;gap:8px;margin-top:14px;font-size:13px"><input type="checkbox" id="pf-terms" ${P.form.terms?'checked':''}> I accept the house rules, the ${S.cfg.cancelHours}-hour free cancellation policy and that my details are used only for this booking.</label>${P.err?`<div class="err" style="margin-top:12px">${esc(P.err)}</div>`:''}<div style="display:flex;gap:8px;margin-top:16px"><button class="btn" data-act="prelease">Back</button><button class="btn primary" data-act="pdetails">Continue to payment</button></div></div></section>${sum}</div>`;
    else body=`${bar}${hold}<div class="grid" style="grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:16px;margin-top:12px"><section class="card"><div class="body"><h3 style="font-size:17px;margin-bottom:10px">Pay a deposit</h3><div class="seg" role="group" aria-label="Deposit">${[[S.cfg.depositPct,S.cfg.depositPct+'% deposit'],[100,'Pay in full']].map(([v,l])=>`<button data-act="pdep" data-v="${v}" aria-pressed="${P.depPct==v}">${l}</button>`).join('')}</div><div class="big" style="margin:14px 0 4px">${php(Math.ceil(quote*P.depPct/100))}</div><div class="note">due now · balance ${php(quote-dep)} at the front desk</div><div class="fld" style="margin-top:14px"><label for="pm">Payment method</label><select id="pm">${['GCash','Maya','Credit/debit card'].map(m=>opt(m,m,P.method)).join('')}</select></div><p class="note">Demo gateway: no real payment is taken. The live system redirects to the payment provider and confirms only after it replies.</p>${P.err?`<div class="err">${esc(P.err)}</div>`:''}<div style="display:flex;gap:8px;margin-top:10px"><button class="btn" data-act="pstep" data-v="3">Back</button><button class="btn primary" data-act="ppay">Pay and confirm</button></div></div></section>${sum}</div>`;}
  if(P.step===5){const r=res(P.done);body=`${bar}<section class="card" style="text-align:center"><div class="body" style="padding:36px 20px"><div class="ico i-in" style="margin:0 auto 12px;width:54px;height:54px;border-radius:50%;background:var(--ok-bg);color:var(--ok)">${ic('check')}</div><h2 style="font-size:26px">You are booked</h2><p class="muted">Show this reference at the front desk.</p><div class="big mono" style="letter-spacing:.04em;margin:10px 0">${esc(r.ref)}</div><div class="note">${r.type} room · ${pk(r.pkg).name} · ${fdt(r.start)} to ${ft(r.end)}</div><div class="note">Deposit paid ${php(paidNet('res',r.id))} · balance ${php(r.quote-paidNet('res',r.id))} at check-in</div><div style="margin-top:18px"><button class="btn primary" data-act="pstep" data-v="1">Make another booking</button></div></div></section>`;}
  return head+body;
};
function manageHtml(m){if(m==='none')return`<div class="body"><div class="err">No booking matches that reference and mobile number.</div></div>`;const r=res(m);
  const canFree=r.start-Date.now()>S.cfg.cancelHours*H;return`<div class="body" style="border-top:1px solid var(--line)"><b>${esc(r.ref)}</b> <span class="pill ${r.status==='Confirmed'?'p-ok':'p-mute'}">${r.status}</span><div class="note">${r.type} · ${pk(r.pkg).name} · ${fdt(r.start)} · deposit ${php(paidNet('res',r.id))}</div>${['Pending','Confirmed'].includes(r.status)?`<div style="margin-top:10px"><button class="btn danger sm" data-act="pcancel" data-id="${r.id}">Cancel booking</button> <span class="note">${canFree?'Free cancellation: your deposit is refunded.':`Within ${S.cfg.cancelHours} hours of arrival the deposit is not refunded.`}</span></div>`:''}</div>`;}
function portalSearch(){const q={start:pdt($('#pq-start').value),pkg:$('#pq-pkg').value,pax:Number($('#pq-pax').value)||1};
  if(!(q.start>Date.now()))return UI.portal.err='Choose an arrival time in the future.';
  UI.portal.err='';UI.portal.q=q;UI.portal.step=2;}
function releaseHold(){const P=UI.portal;if(P.hold)S.holds=S.holds.filter(h=>h.id!==P.hold);P.hold=null;}

/* ---------- events ---------- */
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-act]');if(!a)return;const act=a.dataset.act,id=a.dataset.id,P=UI.portal;
  if(act==='scrim'){if(e.target===a)closeModal();return;}
  if(act==='cell'){const rc=a.getBoundingClientRect(),t=+a.dataset.t0+(e.clientX-rc.left)/rc.width*+a.dataset.span,step=UI.cal.mode==='week'?H:30*MIN;
    const st=Math.max(Math.round(t/step)*step,Math.ceil(Date.now()/(30*MIN))*30*MIN);const rm=room(a.dataset.room);openRes({start:st,type:rm.type,roomId:rm.id});return;}
  switch(act){
    case'close':closeModal();break;
    case'go':location.hash=a.dataset.v;if(UI.view===a.dataset.v)render();break;
    case'confirmgo':{const fn=pending;closeModal();fn&&fn();break;}
    case'newres':openRes();break;case'editres':{const r=res(id);openRes({editId:id,name:r.guest.name,mobile:r.guest.mobile,email:r.guest.email,channel:r.channel,type:r.type,pkg:r.pkg,start:r.start,pax:r.pax,roomId:r.roomId,notes:r.notes});break;}
    case'saveres':saveRes();break;case'resv':openResv(id);break;
    case'walkin':openWalk();break;case'walkroom':case'roomgo':if(act==='walkroom')openWalk(id);else roomGo(id);break;case'savewalk':saveWalk();break;
    case'cancelres':{const r=res(id);showModal('Cancel '+r.ref,`<div class="fld"><label for="cr-why">Reason (kept in the booking history)</label><input id="cr-why"></div><p class="note" style="margin:0">Deposit held: ${php(paidNet('res',id))}. Refund it afterward from Billing if the cancellation policy allows.</p><div id="cr-err"></div>`,`<button class="btn" data-act="resv" data-id="${id}">Back</button><button class="btn danger" data-act="docancel" data-id="${id}">Cancel booking</button>`);break;}
    case'docancel':{const why=$('#cr-why').value.trim();if(why.length<3)return err('cr-err','Enter a reason for the cancellation.');const r=res(id);r.status='Cancelled';r.history.push({ts:Date.now(),t:'Cancelled: '+why});log('Reservation cancelled',r.ref+' '+why);save();closeModal();toast(r.ref+' cancelled.');render();break;}
    case'deposit':payModal('res',id,needDeposit(res(id))-paidNet('res',id),()=>openResv(id));break;
    case'payback':if(PAYCTX.target==='res')openResv(PAYCTX.id);else openStay(PAYCTX.id);break;case'savepay':savePay();break;
    case'checkin':{const r=res(id),rm=room(r.roomId);const x=startStay({roomId:r.roomId,guest:r.guest,pax:r.pax,pkg:r.pkg,channel:r.channel,resId:r.id});if(x.error){showModal('Cannot check in',`<div class="err">${esc(x.error)}</div><p class="note" style="margin:0">You can move the booking to another ready room using Modify.</p>`,`<button class="btn" data-act="close">Close</button><button class="btn primary" data-act="editres" data-id="${id}">Modify booking</button>`);break;}
      r.status='CheckedIn';r.history.push({ts:Date.now(),t:'Checked in to Room '+rm.no});S.pays.forEach(p=>{if(p.target==='res'&&p.targetId===r.id){p.target='stay';p.targetId=x.st.id;}});log('Check-in',`${r.ref} Room ${rm.no}`);save();toast(`Room ${rm.no} checked in. Deposit moved to the folio.`);render();openStay(x.st.id);break;}
    case'stay':openStay(id);break;case'backstay':openStay(id);break;
    case'takepay':payModal('stay',id,balance(stay(id)),()=>openStay(id));break;
    case'refund':{payModal('stay',id,0,()=>openStay(id));PAYCTX.type='refund';$('#modalRoot h2').textContent='Record refund';$('#paybtn').textContent='Save refund';break;}
    case'addcharge':subForm('Add charge',`<div class="fgrid">${f$('ac-d','Description',`<input id="ac-d" placeholder="Extra person, towel, snacks">`)}${f$('ac-a','Amount',`<input id="ac-a" type="number" min="1">`)}</div><div id="ac-err" style="margin-top:10px"></div>`,'Add charge','doaddcharge',id);break;
    case'doaddcharge':{const d=$('#ac-d').value.trim(),m=Number($('#ac-a').value);if(!d||!(m>0))return err('ac-err','Enter a description and an amount above zero.');stay(id).charges.push({desc:d,amount:m,ts:Date.now()});log('Charge added',`${d} ${php(m)}`);save();render();openStay(id);break;}
    case'extend':subForm('Extend stay',`<div class="fld"><label for="ex-h">Extra hours</label><select id="ex-h">${[1,2,3,6,12].map(h=>opt(h,h+' hour'+(h>1?'s':'')+' - '+php(S.types[room(stay(id).roomId).type].extra*h))).join('')}</select></div><div id="ex-err" style="margin-top:10px"></div>`,'Extend','doextend',id);break;
    case'doextend':{const r=extendStay(stay(id),Number($('#ex-h').value));if(r.error)return err('ex-err',r.error);save();toast('Stay extended.');render();openStay(id);break;}
    case'transfer':{const s=stay(id),fr=freeRooms('',Date.now(),s.out,{stay:id},true).filter(x=>x.id!==s.roomId&&S.types[x.type].max>=s.pax);subForm('Transfer room',`<div class="fld"><label for="tr-r">Move to</label><select id="tr-r">${fr.map(x=>opt(x.id,`Room ${x.no} (${x.type})`)).join('')||'<option value="">No ready room</option>'}</select></div><div class="fld"><label for="tr-w">Reason</label><input id="tr-w" placeholder="Aircon fault, guest request"></div><p class="note" style="margin:0">The old room goes to housekeeping as dirty. Charges stay as booked.</p><div id="tr-err"></div>`,'Transfer','dotransfer',id);break;}
    case'dotransfer':{const s=stay(id),nid=$('#tr-r').value,w=$('#tr-w').value.trim();if(!nid)return err('tr-err','No ready room is available.');if(w.length<3)return err('tr-err','Enter a reason.');const c=conflict(nid,Date.now(),s.out,{stay:id});if(c)return err('tr-err','That room is no longer free.');const old=room(s.roomId);old.hk='dirty';s.roomId=nid;log('Room transfer',`${old.no} to ${room(nid).no}: ${w}`);save();toast(`Moved to Room ${room(nid).no}.`);render();openStay(id);break;}
    case'checkout':{const s=stay(id),late=lateInfo(s),tot=stayTotal(s)+(late.amt&&!s.charges.some(c=>c.desc.startsWith('Late checkout'))?late.amt:0),b=tot-paidNet('stay',id);subForm('Check out Room '+room(s.roomId).no,`<div class="fol"><span>Charges</span><b>${php(stayTotal(s))}</b>${late.amt?`<span style="color:var(--bad)">Late checkout ${late.h}h</span><b style="color:var(--bad)">${php(late.amt)}</b>`:''}<span>Paid</span><b>${php(paidNet('stay',id))}</b><span class="tot">Balance due</span><b class="tot" style="color:var(--${b>0?'bad':'ok'})">${php(b)}</b></div>${b>0?`<div class="alert warn">${ic('warn')}Settle the balance to complete checkout.<button class="btn sm" style="margin-left:auto" data-act="takepay" data-id="${id}">Take payment</button></div>`:''}<p class="note" style="margin:0">The room goes to housekeeping as dirty.</p><div id="co-err"></div>`,'Complete checkout','docheckout',id);break;}
    case'docheckout':{const r=checkout(id);if(r.error)return err('co-err',r.error);save();toast('Checked out. Room sent to housekeeping.');render();showModal('Receipt',`<div class="receipt">${esc(receiptText(stay(id)))}</div>`,`<button class="btn" data-act="close">Close</button><button class="btn primary" data-act="copyrcpt" data-id="${id}">Copy receipt</button>`);break;}
    case'receipt':showModal('Receipt',`<div class="receipt">${esc(receiptText(stay(id)))}</div>`,`<button class="btn" data-act="close">Close</button><button class="btn primary" data-act="copyrcpt" data-id="${id}">Copy receipt</button>`);break;
    case'copyrcpt':try{navigator.clipboard.writeText(receiptText(stay(id))).then(()=>toast('Receipt copied.'),()=>toast('Select the text to copy it.'));}catch(x){toast('Select the text to copy it.');}break;
    case'calmode':UI.cal.mode=a.dataset.v;UI.cal.off=0;render();break;
    case'calnav':{const v=+a.dataset.v;UI.cal.off=v===0?0:UI.cal.off+v*(UI.cal.mode==='week'?7:1);render();break;}
    case'billtab':UI.bill.tab=a.dataset.v;render();break;case'reptab':UI.rep.tab=a.dataset.v;render();break;
    case'openshift':if(shiftNow())closeShiftModal();else openShift();break;
    case'doopenshift':{if(shiftNow())return err('sh-err','A shift is already open.');const o=Number($('#sh-open').value);if(!(o>=0))return err('sh-err','Enter the opening cash.');S.shifts.push({id:'SH-'+(++S.seq.shift),open:Date.now(),opening:o,by:S.actor,close:null});log('Shift opened','Opening cash '+php(o));save();closeModal();toast('Shift opened.');render();break;}
    case'closeshift':closeShiftModal();break;
    case'doclose':{const sh=shiftNow(),c=Number($('#sh-count').value),ex=Number($('#sh-count').dataset.exp);if(!(c>=0)||$('#sh-count').value==='')return err('sh-err','Enter the counted cash.');Object.assign(sh,{close:Date.now(),counted:c,expected:ex,variance:c-ex,closedBy:S.actor});log('Shift closed',`Variance ${php(c-ex)}`);save();closeModal();toast(`Shift closed. Variance ${php(c-ex)}.`);render();break;}
    case'hkstart':room(id).hk='cleaning';log('Cleaning started','Room '+room(id).no);save();render();break;
    case'hkdone':room(id).hk='inspect';log('Cleaning done','Room '+room(id).no);save();render();break;
    case'hkpass':room(id).hk='clean';log('Inspection passed','Room '+room(id).no);save();toast(`Room ${room(id).no} is available.`);render();break;
    case'hkfail':room(id).hk='cleaning';log('Inspection failed','Room '+room(id).no);save();toast('Sent back to cleaning.');render();break;
    case'blockroom':showModal('Block a room',`<div class="fgrid">${f$('bk-r','Room',`<select id="bk-r">${S.rooms.filter(x=>!x.maint&&!activeStay(x.id)).map(x=>opt(x.id,`${x.no} ${x.type}`)).join('')}</select>`)}${f$('bk-i','Issue',`<input id="bk-i" placeholder="What needs fixing">`)}</div><div id="bk-err" style="margin-top:10px"></div>`,`<button class="btn" data-act="close">Cancel</button><button class="btn primary" data-act="doblock">Block room</button>`);break;
    case'doblock':{const i=$('#bk-i').value.trim();if(!i)return err('bk-err','Describe the issue.');const x=room($('#bk-r').value);x.maint={issue:i,since:Date.now()};log('Room blocked',`Room ${x.no}: ${i}`);save();closeModal();render();break;}
    case'saverates':{for(const [t,v] of Object.entries(S.types)){PKGS.forEach(p=>{v.rates[p.id]=Number($('#rt-'+t+'-'+p.id).value)||0;});v.extra=Number($('#rt-'+t+'-x').value)||0;v.max=Math.max(1,Number($('#rt-'+t+'-m').value)||1);}
      ['grace','buffer','depositPct','holdMin','cancelHours','vat'].forEach(k=>{S.cfg[k]=Number($('#cf-'+k).value)||0;});log('Rates changed','Rates and policy updated');save();toast('Rates and policy saved. Existing quotes are unchanged.');break;}
    case'exportcsv':{const rows=[['Date','Time','Applied to','Type','Method','Reference','Amount','By'],...S.pays.map(p=>[fd(p.ts),ft(p.ts),p.target==='res'?res(p.targetId)?.ref:stay(p.targetId)?.id,p.type,p.method,p.reference,p.amount,p.by])];const t=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\n');showModal('Export payments',`<p class="note" style="margin:0">Downloads are blocked here. Copy the CSV into a spreadsheet.</p><textarea class="csv" id="csvOut" readonly style="width:100%">${esc(t)}</textarea>`,`<button class="btn" data-act="close">Close</button><button class="btn primary" data-act="copycsv">Copy CSV</button>`,true);break;}
    case'copycsv':{const t=$('#csvOut');t.select();try{navigator.clipboard.writeText(t.value).then(()=>toast('Copied.'),()=>toast('Press Ctrl+C to copy.'));}catch(x){toast('Press Ctrl+C to copy.');}break;}
    case'data':showModal('Data',`<div class="fld"><label for="actor">Recording as</label><input id="actor" value="${esc(S.actor)}"></div><p class="note" style="margin:0">Demo data lives in this browser only. The full system stores it in SQL Server with a login per user.</p>`,`<button class="btn danger" data-act="reset">Reset demo data</button><button class="btn primary" data-act="saveactor">Done</button>`);break;
    case'saveactor':{const v=$('#actor').value.trim();if(v)S.actor=v;save();closeModal();break;}
    case'reset':confirmBox('Replace everything with fresh demo data?','Reset',()=>{S=seed();save();toast('Demo data restored.');render();});break;
    /* portal */
    case'psearch':portalSearch();render();break;
    case'pstep':P.step=+a.dataset.v;P.err='';render();break;
    case'pselect':{const q=P.q,e=q.start+pk(q.pkg).hours*H,fr=freeRooms(a.dataset.t,q.start,e);if(!fr.length){P.err='That room type just sold out.';render();break;}releaseHold();const h={id:'H'+Date.now(),roomId:fr[0].id,start:q.start,end:e,exp:Date.now()+S.cfg.holdMin*MIN};S.holds.push(h);P.hold=h.id;P.sel=a.dataset.t;P.step=3;P.err='';save();render();break;}
    case'prelease':releaseHold();P.step=2;render();break;
    case'pdetails':{P.form={name:$('#pf-name').value,mobile:$('#pf-mob').value,email:$('#pf-mail').value,terms:$('#pf-terms').checked};if(!P.form.name.trim()||!/^[0-9 +()-]{7,}$/.test(P.form.mobile.trim()))P.err='Enter your name and a valid mobile number.';else if(!P.form.terms)P.err='Accept the house rules to continue.';else{P.err='';P.step=4;}render();break;}
    case'pdep':P.depPct=+a.dataset.v;render();break;
    case'ppay':{const h=S.holds.find(x=>x.id===P.hold);if(!h||h.exp<Date.now()){P.err='Your hold expired. Please search again.';P.step=2;P.hold=null;toast('Your room hold expired.');render();break;}
      const q=P.q,t=P.sel,m=$('#pm').value;P.method=m;
      const r=newRes({guest:{name:P.form.name.trim(),mobile:P.form.mobile.trim(),email:P.form.email},channel:'Online',type:t,pkg:q.pkg,start:q.start,roomId:h.roomId,pax:q.pax,notes:'',holdId:h.id});
      if(r.error){P.err='We could not confirm: '+r.error;render();break;}
      const dep=Math.ceil(r.r.quote*P.depPct/100),pay=addPay({key:'gw'+Date.now(),target:'res',targetId:r.r.id,method:m,amount:dep,reference:'GW-'+Math.random().toString(36).slice(2,9).toUpperCase(),online:true});
      if(pay.error){P.err=pay.error;render();break;}
      r.r.history.push({ts:Date.now(),t:'Paid online via '+m});releaseHold();P.done=r.r.id;P.step=5;P.err='';save();render();break;}
    case'pmanage':{const ref=$('#mg-ref').value.trim().toUpperCase(),mob=$('#mg-mob').value.replace(/\s/g,'');const r=S.res.find(x=>x.ref===ref&&x.guest.mobile.replace(/\s/g,'')===mob);P.manage=r?r.id:'none';render();break;}
    case'pcancel':{const r=res(id),free=r.start-Date.now()>S.cfg.cancelHours*H,paid=paidNet('res',id);r.status='Cancelled';r.history.push({ts:Date.now(),t:'Cancelled by guest online'+(free?', deposit refunded':', deposit retained')});
      if(free&&paid>0){const p=paysOf('res',id).find(x=>x.type==='payment');addPay({key:'rf'+Date.now(),target:'res',targetId:id,type:'refund',method:p.method==='Cash'?'Bank transfer':p.method,amount:paid,reference:'RF-'+p.reference,online:true});}
      log('Online cancellation',r.ref);save();toast(free?'Booking cancelled. Your deposit will be refunded.':'Booking cancelled.');render();break;}
  }
});
function onField(e){
  const t=e.target;
  if(t.dataset.f){const[g,k]=t.dataset.f.split('.');UI[g][k]=t.value;render();return;}
  if(t.closest('#rf')&&t.dataset.rf!==undefined&&e.type==='change'){readRF();if(t.id==='rf-type'){FORM.pkg=FORM.pkg;}setBody(resForm());return;}
  if(t.closest('#wf')&&t.dataset.wf!==undefined&&e.type==='change'){const d=Object.fromEntries(new FormData($('#wf')));FORM={...FORM,name:d.name,mobile:d.mobile,type:d.type,pkg:d.pkg,pax:Number(d.pax)||1,roomId:d.roomId,pay:'',method:d.method,ref:d.ref};setBody(walkForm());return;}
  if(t.id==='sh-count'){const v=$('#sh-var'),d=Number(t.value)-Number(t.dataset.exp);v.innerHTML=t.value===''?'Enter the counted amount to see the variance.':`Variance <b>${d>0?'+':''}${php(d)}</b> ${d===0?'(balanced)':d<0?'(short)':'(over)'}`;}
}
document.addEventListener('input',onField);document.addEventListener('change',e=>{if(e.target.tagName==='SELECT'||e.target.type==='datetime-local'||e.target.type==='checkbox')onField(e);});
addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
document.addEventListener('submit',e=>e.preventDefault());
setInterval(()=>{
  const hl=$('#holdleft');if(hl){const h=S.holds.find(x=>x.id===UI.portal.hold);if(h&&h.exp>Date.now())hl.textContent=dur(h.exp-Date.now());else if(UI.view==='portal'&&UI.portal.step>=3){UI.portal.hold=null;UI.portal.step=2;UI.portal.err='Your hold expired. Choose a room again.';render();}}
  const a=document.activeElement;if(MODAL||(a&&/INPUT|SELECT|TEXTAREA/.test(a.tagName))||UI.view==='portal')return;
  if(['dashboard','rooms','frontdesk','calendar'].includes(UI.view))render();
},30000);
route();
})();
