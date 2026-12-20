/* XPECTO Task 8: pages, transitions, crew, merch, ship picker, ocean effects. */
{
/* ================= helpers ================= */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rng=seed=>{let s=(seed>>>0)||1;return()=>(s=(s*1664525+1013904223)>>>0)/4294967296};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const rupee=n=>'₹'+n.toLocaleString('en-IN');

/* ================= clan emblems ================= */
const EMB={
 anchor:'<g fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"><circle cx="16" cy="7" r="3"/><path d="M16 10v18M9 15h14M5 19q2 9 11 9t11-9"/></g>',
 gear:'<path fill="#fff" d="M14 3h4l1 4 3 1 3-2 3 3-2 3 1 3 4 1v4l-4 1-1 3 2 3-3 3-3-2-3 1-1 4h-4l-1-4-3-1-3 2-3-3 2-3-1-3-4-1v-4l4-1 1-3-2-3 3-3 3 2 3-1z"/><circle cx="16" cy="16" r="5" fill="var(--c,#333)"/>',
 quill:'<path d="M27 4C16 6 9 14 7 26l3 1c1-4 3-7 5-9 4 0 8-3 10-7-2 0-4 0-5 1 3-2 5-5 7-8z" fill="#fff"/><path d="M5 29l4-4" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
 lantern:'<g stroke="#fff" stroke-width="2.6" fill="none"><path d="M11 9q5-7 10 0"/><rect x="9" y="9" width="14" height="17" rx="3"/></g><circle cx="16" cy="17.5" r="4" fill="#fff"/>',
 horn:'<path d="M4 13h5l14-8v22L9 19H4z" fill="#fff"/><path d="M26 11q3 5 0 10" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>',
 coin:'<circle cx="16" cy="16" r="11" fill="#fff"/><circle cx="16" cy="16" r="7" fill="none" stroke="var(--c,#333)" stroke-width="2.5"/><path d="M16 11v10" stroke="var(--c,#333)" stroke-width="2.5"/>',
 all:'<g fill="#fff"><circle cx="10" cy="11" r="5"/><circle cx="22" cy="11" r="5"/><path d="M2 27c0-6 4-9 8-9s8 3 8 9zM14 27c0-6 4-9 8-9s8 3 8 9z"/></g>'
};
const emb=(k,c)=>`<svg viewBox="0 0 32 32" style="--c:${c}" aria-hidden="true">${EMB[k]}</svg>`;

/* ================= TEAMS (sample data, real photos) ================= */
const CLANS=window.XPECTO_CLANS||[
 {id:'core',name:'Captains',what:'Core team',c:'#c0392b',e:'anchor',blurb:'keeps the whole fleet pointed the same way'},
 {id:'tech',name:'Shipwrights',what:'Web and tech',c:'#1f6fb0',e:'gear',blurb:'builds and patches everything you click on'},
 {id:'design',name:'Mapmakers',what:'Design',c:'#7a4bb0',e:'quill',blurb:'draws every poster, sail and sign'},
 {id:'events',name:'Deckhands',what:'Events',c:'#c27a08',e:'lantern',blurb:'runs the stages, the clocks and the chaos'},
 {id:'pr',name:'Lookouts',what:'Publicity and social',c:'#1f8a58',e:'horn',blurb:'shouts about XPECTO from every mast'},
 {id:'spons',name:'Quartermasters',what:'Sponsorship',c:'#b23a6e',e:'coin',blurb:'fills the treasury so the fest can sail'}
];
const NAMES=['Aarav Mehta','Diya Sharma','Kabir Nair','Ananya Rao','Vihaan Gupta','Ishita Banerjee','Rohan Kulkarni','Meera Iyer','Arnav Joshi','Sanya Kapoor','Dev Malhotra','Tara Menon','Yash Patil','Nisha Verma','Aditya Bose','Riya Das','Kunal Shah','Pooja Pillai','Neha Kaur','Varun Saxena','Aisha Khan','Harsh Agarwal','Zoya Siddiqui','Manav Desai','Kavya Hegde','Om Tiwari','Simran Gill','Rahul Bhat','Tanvi Chopra','Ayaan Qureshi','Ira Kulkarni'];
const CORE_ROLES=['Fest convenor','Co-convenor','General secretary','Treasurer','Joint secretary','Operations lead'];
const CREW=[];
if(Array.isArray(window.XPECTO_CREW))window.XPECTO_CREW.forEach((m,i)=>CREW.push(Object.assign({i,seed:i*31+5,photo:'',handle:'',rank:'Crew'},m,{i})));
else{let n=0;for(const c of CLANS){const roles=c.id==='core'?CORE_ROLES:['Head','Co-head','Crew','Crew','Crew'];
 roles.forEach((role,i)=>{CREW.push({i:CREW.length,name:NAMES[n],role,clan:c.id,seed:n*31+5,
  rank:c.id==='core'?'Captain':i===0?'First mate':i===1?'Second mate':'Crew',
  photo:'', /* real site: a photo URL, 4:5, about 480x600 WebP */
  handle:'@'+NAMES[n].toLowerCase().replace(/[^a-z]+/g,'.'),
  bio:`${role} of the ${c.name}, the crew that ${c.blurb}.`});n++;});}}
const clanOf=id=>CLANS.find(c=>c.id===id);
const PROF={core:{nick:['The Navigator','The Anchor','The Quartermaster of Plans','The Steady Hand','The Logbook','The Fixer'],likes:['Plans that work','Early mornings','Big crowds','Chai breaks','Clear agendas'],dislikes:['Last-minute changes','Missed deadlines','Silent group chats'],dream:['A fest the whole city talks about','Every event on time','A sold-out main stage']},
 tech:{nick:['The Code Wizard','The Bug Hunter','The Server Whisperer','The Pixel Smith','The Night Coder'],likes:['Clean code','Dark mode','Late-night builds','Mechanical keyboards'],dislikes:['Merge conflicts','Slow wifi','Unclosed tags'],dream:['A site that never goes down','Ship it in one go']},
 design:{nick:['The Mapmaker','The Colour Witch','The Poster Smith','The Sketcher','The Typesetter'],likes:['Good fonts','Sketchbooks','Bold colours','Coffee'],dislikes:['Comic Sans','Stretched logos','Low-res images'],dream:['A poster people frame','Design every sail on the sea']},
 events:{nick:['The Showrunner','The Stage Hand','The Timekeeper','The Crowd Tamer','The Lantern Bearer'],likes:['Loud stages','Walkie-talkies','Live music','Running shoes'],dislikes:['Late artists','Power cuts','Empty front rows'],dream:['Four stages, zero delays','A crowd singing along']},
 pr:{nick:['The Lookout','The Loudspeaker','The Meme Lord','The Storyteller','The Hype Captain'],likes:['Reels','Good captions','Trending audio','Camera gear'],dislikes:['Blurry photos','Low reach','Typos in posts'],dream:['A post that goes viral','Ten thousand at the gate']},
 spons:{nick:['The Dealmaker','The Treasurer','The Smooth Talker','The Coin Keeper','The Negotiator'],likes:['Signed contracts','Formal shoes','Spreadsheets','Cold calls'],dislikes:['Ghosted emails','Budget cuts','Unpaid invoices'],dream:['A title sponsor in week one','A treasure chest full of deals']}};
const CORE_DESC={'Fest convenor':'Leads the crew, makes the final call and charts the course.','Co-convenor':'Keeps the crew in line and runs the fest day to day.','General secretary':'Keeps the logbook: minutes, permissions and every deadline.','Treasurer':'Guards the treasury and signs off every coin spent.','Joint secretary':'Backs up the logbook and keeps every team talking.','Operations lead':'Makes sure every stage, stall and gate runs on time.'};
const CREW_DESC={tech:'Builds and fixes the site and the apps.',design:'Draws the posters, sails and signs.',events:'Runs the stages, timings and crowds.',pr:'Writes posts, shoots reels, spreads the word.',spons:'Finds sponsors and keeps them happy.'};
const MOTTOS=['Sail first, sleep later.','Every storm makes a better story.','Give me a deadline and a map.','A pirate with a plan.','No calm sea ever made a good fest.','Ask forgiveness, ship the build.'];
CREW.forEach(m=>{const p=PROF[m.clan],r=rng(m.seed*13+7);const pk=(a,n)=>{const b=[...a],o=[];while(o.length<n&&b.length)o.push(b.splice(Math.floor(r()*b.length),1)[0]);return o};
 if(!p)return;m.nick=m.nick||p.nick[Math.floor(r()*p.nick.length)];m.likes=m.likes||pk(p.likes,3);m.dislikes=m.dislikes||pk(p.dislikes,2);m.dream=m.dream||p.dream[Math.floor(r()*p.dream.length)];m.motto=m.motto||MOTTOS[Math.floor(r()*MOTTOS.length)];m.photos=m.photos||[];m.bio=m.bio||'';const cl=clanOf(m.clan);m.desc=m.desc||CORE_DESC[m.role]||(m.role==='Head'?`Leads the ${cl.name}, who ${cl.blurb}.`:m.role==='Co-head'?`Co-leads the ${cl.name} and keeps the work on course.`:CREW_DESC[m.clan])});
let localPhotos={};try{localPhotos=JSON.parse(localStorage.getItem('xp8-photos')||'{}')}catch(e){}
const isVid=s=>/\.(mp4|webm|mov)(\?|#|$)/i.test(s),isLot=s=>/\.(json|lottie)(\?|#|$)/i.test(s);
function mediaTag(src,alt='',cls=''){if(!src)return'';if(isVid(src))return`<video class="${cls}" src="${esc(src)}" autoplay muted loop playsinline aria-label="${esc(alt)}"></video>`;if(isLot(src))return`<div class="lottie ${cls}" data-lottie="${esc(src)}" role="img" aria-label="${esc(alt)}"></div>`;return`<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" decoding="async">`}
let lottieP=null;function hydrate(root){const els=[...(root||document).querySelectorAll('[data-lottie]:not([data-on])')];if(!els.length)return;
 lottieP=lottieP||new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie.min.js';s.onload=()=>res(window.lottie);s.onerror=rej;document.head.appendChild(s)});
 lottieP.then(L=>els.forEach(e=>{e.dataset.on=1;L.loadAnimation({container:e,path:e.dataset.lottie,renderer:'svg',loop:true,autoplay:true})})).catch(()=>{})}
const photoOf=(m,slot=0)=>localPhotos[m.i+'_'+slot]||(slot===0?(localPhotos[m.i]||m.photo):(m.photos&&m.photos[slot-1]))||'';
function silhouette(m){const r=rng(m.seed*7+1),hue=['#bfa070','#b89a6a','#c4a676'][Math.floor(r()*3)],dk='#5a3d1e',hair=r()<.4;
 return `<svg viewBox="0 0 160 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="160" height="200" fill="${hue}"/><circle cx="80" cy="70" r="70" fill="#fff" opacity=".12"/>
 <path d="M14 200 Q16 150 80 140 Q144 150 146 200Z" fill="${dk}"/><rect x="68" y="112" width="24" height="34" rx="8" fill="${dk}"/>
 <ellipse cx="80" cy="86" rx="${30+r()*4}" ry="${36+r()*4}" fill="${dk}"/>${hair?`<path d="M46 86 Q44 40 80 40 Q118 40 114 92 Q120 130 108 140 L52 140 Q40 130 46 86Z" fill="${dk}"/>`:''}
 <text x="80" y="186" text-anchor="middle" font-family="Nunito" font-weight="800" font-size="11" fill="#f3e3bd" opacity=".85">photo goes here</text></svg>`}
function posterHTML(m,big){const c=clanOf(m.clan),ph=photoOf(m);const reward=(m.rank==='Captain'?10000:m.rank==='Crew'?2500:5000).toLocaleString('en-IN');
 return `<div class="poster"><div class="w">Wanted</div><div class="dor">${big?'for building XPECTO':'dead or alive'}</div>
 <span class="photo">${ph?`<img src="${esc(ph)}" alt="Photo of ${esc(m.name)}" loading="lazy" decoding="async">`:silhouette(m)}</span>
 <div class="nm">${esc(m.name)}</div><div class="rl">${esc(m.role)}</div><div class="rw">Reward ${reward} doubloons</div>
 <span class="stamp" style="--c:${c.c}">${esc(c.name)}</span></div>`}
let clanFilter='all',sel=0;
const shown=()=>CREW.filter(m=>clanFilter==='all'||m.clan===clanFilter);
function frame(m,slot,label,big){const ph=photoOf(m,slot),main=photoOf(m,0);
 const img=ph?mediaTag(ph,m.name+', '+label):(main&&!big&&!isVid(main)&&!isLot(main)?`<img class="crop c${slot}" src="${esc(main)}" alt="">`:silhouette(m));
 return `<div class="ph${big?' big':''}" data-slot="${slot}" style="--r:${big?-1.5:[0,2.5,-2,1.6][slot]}deg"><i class="tape"></i><span class="pic">${img}</span>${big?'':`<em>${esc(label)}</em>`}<button class="addp" data-slot="${slot}" aria-label="Add a ${esc(label)} photo">+</button></div>`}
const shipDoodle='<svg viewBox="0 0 120 90" aria-hidden="true" fill="none" stroke="#5a3d1e" stroke-width="1.6" stroke-linecap="round"><path d="M14 64 L104 64 L94 78 L26 78Z"/><path d="M60 64V12M38 64V24M82 64V28"/><path d="M60 14q14 10 0 22q14 10 0 22M38 26q11 8 0 17q11 8 0 17M82 30q10 7 0 15q10 7 0 14" /><path d="M60 12l12 4-12 4M6 84q10-6 20 0t20 0 20 0 20 0 20 0 20 0"/></svg>';
function renderFeature(anim){
 const m=CREW[sel],c=clanOf(m.clan),list=shown(),idx=list.indexOf(m);const reward=(m.rank==='Captain'?10000:m.rank==='Crew'?2500:5000).toLocaleString('en-IN');
 const sh=$('#sheet');sh.style.setProperty('--c',c.c);sh.dataset.i=m.i;
 sh.innerHTML=`
  <div class="note n-name"><h2>${esc(m.name)}</h2><div class="nick">${esc(m.nick)} <span aria-hidden="true">♡</span></div></div>
  <div class="note n-stats"><ul><li><b>Clan:</b> ${esc(c.name)} ${emb(c.e,c.c)}</li><li><b>Role:</b> ${esc(m.role)}</li><li><b>Rank:</b> ${esc(m.rank)}</li><li><b>Bounty:</b> ${reward} doubloons</li><li><b>Affiliation:</b> XPECTO crew</li></ul></div>
  <div class="n-photo">${frame(m,0,'portrait',true)}</div>
  <div class="n-cands">${frame(m,1,'candid')}${frame(m,2,'laughing')}${frame(m,3,'in action')}</div>
  <div class="note n-likes"><h3>Likes:</h3><ul>${m.likes.map(x=>`<li><span aria-hidden="true">♡</span> ${esc(x)}</li>`).join('')}</ul><h3>Dislikes:</h3><ul>${m.dislikes.map(x=>`<li><span aria-hidden="true">✕</span> ${esc(x)}</li>`).join('')}</ul></div>
  <div class="note n-dream"><h3>Dream:</h3><p>${esc(m.dream)}</p></div>
  <div class="note n-quote"><p>“${esc(m.motto)}”</p><small>${esc(m.handle)}</small></div>
  <div class="n-doodle">${shipDoodle}<span class="stamp" style="--c:${c.c}">${esc(c.name)}</span></div>`;
 if(anim&&!reduced){sh.querySelectorAll('.note,.ph').forEach((el,k)=>el.animate([{opacity:0,transform:'translateY(14px) rotate(var(--r,0deg))'},{opacity:1,transform:'translateY(0) rotate(var(--r,0deg))'}],{duration:380,delay:k*45,easing:'ease-out',fill:'backwards'}))}
 $('#sheetNav').innerHTML=`<button class="btn wood" id="prevM">‹ Prev</button><button class="btn" id="nextM">Next ›</button><span class="cnt">${idx+1} of ${list.length} · ${esc(c.name)}</span><span class="tip">Preview: tap + on a photo, or drop an image on it. Photos stay in this browser only.</span>`;
 $('#prevM').onclick=()=>step(-1);$('#nextM').onclick=()=>step(1);hydrate(sh);
}
$('#sheet').addEventListener('click',e=>{const b=e.target.closest('.addp');if(!b)return;photoTarget=+$('#sheet').dataset.i;photoSlot=+b.dataset.slot;$('#photoIn').click()});
function step(d){const list=shown(),i=list.indexOf(CREW[sel]);choose(list[(i+d+list.length)%list.length].i,true)}
function choose(i,anim){sel=i;renderFeature(anim);$$('#grid .rcard').forEach(t=>t.setAttribute('aria-pressed',String(+t.dataset.i===sel)));XP.sfx&&XP.sfx.tick()}
function rcard(m,k){const c=clanOf(m.clan),ph=photoOf(m,0);return `<button class="rcard float" role="option" data-i="${m.i}" style="--c:${c.c};--dl:-${((k*0.73)%6).toFixed(2)}s;--fd:${(5.5+(k%4)*.6).toFixed(1)}s;--r:${(((m.seed%5)-2)*.4).toFixed(1)}deg" aria-pressed="${m.i===sel}" aria-label="${esc(m.name)}, ${esc(m.role)}">
 <span class="rph">${ph?mediaTag(ph,''):silhouette(m)}</span><b class="rt">${esc(m.role)}</b><span class="rn">${esc(m.name)} · ${esc(c.name)}</span><span class="rd">${esc(m.desc)}</span><i class="rq">“${esc(m.motto)}”</i></button>`}
function renderTeams(){
 const tf=$('#tFacts');if(tf)tf.innerHTML=`<b>${CLANS.length} clans</b><b>${CREW.length} crew</b><b>1 fest</b>`;
 $('#clanBar').innerHTML=[`<button data-clan="all" style="--c:#6b4423" aria-pressed="${clanFilter==='all'}">${emb('all','#6b4423')}All crew</button>`]
  .concat(CLANS.map(c=>`<button data-clan="${c.id}" style="--c:${c.c}" aria-pressed="${clanFilter===c.id}">${emb(c.e,c.c)}${esc(c.name)}</button>`)).join('');
 let k=0;$('#grid').innerHTML=CLANS.filter(c=>clanFilter==='all'||clanFilter===c.id).map(c=>`<div class="clanhead" style="--c:${c.c}"><span>${emb(c.e,c.c)}</span><div><h3>${esc(c.name)}</h3><p>${esc(c.what)}: ${esc(c.blurb)}.</p></div></div><div class="rgrid">${CREW.filter(m=>m.clan===c.id).map(m=>rcard(m,k++)).join('')}</div>`).join('');hydrate($('#grid'));
}
$('#clanBar').addEventListener('click',e=>{const b=e.target.closest('[data-clan]');if(!b)return;clanFilter=b.dataset.clan;renderTeams();const l=shown();if(!l.includes(CREW[sel]))choose(l[0].i,true);else renderFeature(false)});
$('#grid').addEventListener('click',e=>{const b=e.target.closest('.rcard');if(!b)return;choose(+b.dataset.i,true);$('#pg-teams').scrollTo({top:0,behavior:reduced?'auto':'smooth'})});
$('#grid').addEventListener('keydown',e=>{const k={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(!k)return;e.preventDefault();step(k);const t=$(`#grid .rcard[data-i="${sel}"]`);t&&t.focus()});
let photoTarget=0,photoSlot=0;
function setPhoto(i,file,slot=0){if(!file||!/^image\//.test(file.type))return;const url=URL.createObjectURL(file),img=new Image();
 img.onload=()=>{const W=480,H=600,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');const s=Math.max(W/img.width,H/img.height);g.drawImage(img,(W-img.width*s)/2,(H-img.height*s)/2.6,img.width*s,img.height*s);
  const d=cv.toDataURL('image/jpeg',.82);localPhotos[i+'_'+slot]=d;if(slot===0)delete localPhotos[i];try{localStorage.setItem('xp8-photos',JSON.stringify(localPhotos))}catch(e){}URL.revokeObjectURL(url);renderTeams();renderFeature(false)};img.src=url}
$('#photoIn').addEventListener('change',e=>{setPhoto(photoTarget,e.target.files[0],photoSlot);e.target.value=''});
for(const zone of['#grid','#sheet']){const z=$(zone);
 z.addEventListener('dragover',e=>{e.preventDefault();const t=e.target.closest('.rcard')||e.target.closest('.ph');$$('.drop').forEach(x=>x!==t&&x.classList.remove('drop'));t&&t.classList.add('drop')});
 z.addEventListener('dragleave',e=>{const t=e.target.closest('.rcard')||e.target.closest('.ph');t&&t.classList.remove('drop')});
 z.addEventListener('drop',e=>{e.preventDefault();$$('.drop').forEach(x=>x.classList.remove('drop'));const t=e.target.closest('.rcard'),p=e.target.closest('.ph');const i=t?+t.dataset.i:+z.dataset.i;setPhoto(i,e.dataTransfer.files[0],p?+p.dataset.slot:0)})}

/* merch + sound parts are inserted here by the build */
/* ================= MERCH (sample) ================= */
const PRODUCTS=window.XPECTO_MERCH||[
 {id:'tee',name:'Crew Tee',cat:'Apparel',price:499,desc:'Heavy cotton, XP badge on the chest.',cols:['#1f3a68','#ffffff','#e8452c'],sizes:['S','M','L','XL'],bg:'#bfe6fa'},
 {id:'hoodie',name:'Storm Hoodie',cat:'Apparel',price:1199,desc:'For cold nights on deck.',cols:['#2b2b36','#22a86b','#8e5bd6'],sizes:['S','M','L','XL'],bg:'#cde8c4',badge:'New'},
 {id:'cap',name:"Captain's Cap",cat:'Accessories',price:349,desc:'Curved brim, embroidered badge.',cols:['#e8452c','#1f3a68','#f2e4c4'],bg:'#ffe0b0'},
 {id:'mug',name:'Grog Mug',cat:'Accessories',price:299,desc:'Holds coffee, chai or grog.',cols:['#ffffff','#ffc93c','#1f8fd6'],bg:'#f6d4e2'},
 {id:'tote',name:'Loot Tote',cat:'Accessories',price:249,desc:'Carries books, snacks, plunder.',cols:['#f2e4c4','#2b2b36'],bg:'#d9e4f5'},
 {id:'bottle',name:'Sea Bottle',cat:'Accessories',price:399,desc:'Steel, keeps water cold all fest.',cols:['#1f8fd6','#e8452c','#2b2b36'],bg:'#c8f0ec'},
 {id:'stickers',name:'Sticker Map Pack',cat:'Stickers',price:99,desc:'Eight waterproof stickers.',cols:[],bg:'#fff0b3'},
 {id:'bundle',name:'Full Crew Bundle',cat:'Apparel',price:999,desc:'Tee, cap and stickers together.',cols:[],sizes:['S','M','L','XL'],bg:'#ffd3a8',badge:'Best value'}
];
const psel={};PRODUCTS.forEach(p=>psel[p.id]={col:p.cols[0]||'',size:p.sizes?p.sizes[1]:''});
let cart=[],cat='All';try{const c=JSON.parse(localStorage.getItem('xp8-cart')||'[]');if(Array.isArray(c))cart=c}catch(e){}
const shade=(hex,a)=>{const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;r=clamp(Math.round(r*a),0,255);g=clamp(Math.round(g*a),0,255);b=clamp(Math.round(b*a),0,255);return'#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)};
function mark(x,y,c,s=1){const gold=c==='#ffc93c';return `<g transform="translate(${x} ${y}) scale(${s}) rotate(-6)"><rect x="-22" y="-14" width="44" height="28" rx="8" fill="${gold?'#e8452c':'#ffc93c'}" stroke="#3a1f0a" stroke-width="3"/><text y="8" text-anchor="middle" font-family="Lilita One, sans-serif" font-size="21" fill="#3a1f0a">XP</text></g>`}
function prodSVG(id,c){
 const o='#3a1f0a',sw='stroke="'+o+'" stroke-width="4" stroke-linejoin="round"';let s='';
 const tee=(col,dx=0,dy=0,k=1)=>`<g transform="translate(${dx} ${dy}) scale(${k})"><path d="M72 42 L96 32 Q110 46 124 32 L148 42 L176 72 L156 86 L148 78 L148 166 L72 166 L72 78 L64 86 L44 72Z" fill="${col}" ${sw}/><path d="M96 32 Q110 50 124 32" fill="none" ${sw}/><path d="M72 150H148" stroke="${shade(col,.8)}" stroke-width="4"/>${mark(110,100,col)}</g>`;
 switch(id){
  case'tee':s=tee(c);break;
  case'hoodie':s=`<path d="M86 40 Q110 0 134 40 Q110 54 86 40Z" fill="${shade(c,.8)}" ${sw}/><path d="M72 44 L94 34 Q110 52 126 34 L148 44 L180 120 L160 128 L148 96 L148 170 L72 170 L72 96 L60 128 L40 120Z" fill="${c}" ${sw}/><path d="M88 132 H132 L126 156 H94Z" fill="${shade(c,.82)}" ${sw}/><path d="M104 46 V70 M116 46 V70" stroke="#fff" stroke-width="3"/>${mark(110,100,c,.9)}`;break;
  case'cap':s=`<path d="M58 124 Q56 60 110 56 Q164 60 162 124Z" fill="${c}" ${sw}/><path d="M110 56 V124 M84 64 Q90 96 90 124 M136 64 Q130 96 130 124" stroke="${shade(c,.75)}" stroke-width="3" fill="none"/><path d="M56 124 Q110 110 190 128 Q176 148 110 142 Q66 140 56 124Z" fill="${shade(c,.8)}" ${sw}/><circle cx="110" cy="56" r="6" fill="${shade(c,.7)}" ${sw}/>${mark(110,96,c,.85)}`;break;
  case'mug':s=`<path d="M150 84 Q188 84 188 112 Q188 140 150 140" fill="none" stroke="${o}" stroke-width="20"/><path d="M150 84 Q188 84 188 112 Q188 140 150 140" fill="none" stroke="${c}" stroke-width="12"/><rect x="58" y="56" width="94" height="112" rx="12" fill="${c}" ${sw}/><ellipse cx="105" cy="58" rx="46" ry="8" fill="#6b3a16" ${sw}/><g stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"><path d="M90 40 q-8-10 0-20"/><path d="M110 40 q-8-10 0-20"/></g>${mark(105,112,c)}`;break;
  case'tote':s=`<path d="M82 76 Q82 26 110 26 Q138 26 138 76" fill="none" stroke="${o}" stroke-width="12"/><path d="M82 76 Q82 26 110 26 Q138 26 138 76" fill="none" stroke="${shade(c,.85)}" stroke-width="6"/><path d="M54 72 H166 L172 172 H48Z" fill="${c}" ${sw}/><text x="110" y="152" text-anchor="middle" font-family="Lilita One, sans-serif" font-size="26" fill="${c==='#2b2b36'?'#ffc93c':'#3a1f0a'}">LOOT</text>${mark(110,108,c,.8)}`;break;
  case'bottle':s=`<rect x="88" y="50" width="44" height="126" rx="18" fill="${c}" ${sw}/><rect x="96" y="28" width="28" height="26" rx="5" fill="#2b2b36" ${sw}/><rect x="96" y="70" width="8" height="80" rx="4" fill="#fff" opacity=".35"/>${mark(110,118,c,.8)}`;break;
  case'stickers':s=`<g transform="rotate(-12 80 80)"><rect x="40" y="50" width="70" height="70" rx="16" fill="#e8452c" ${sw}/><path d="M60 70 L90 100 M90 70 L60 100" stroke="#fff" stroke-width="7" stroke-linecap="round"/></g><g transform="rotate(10 150 70)"><circle cx="150" cy="70" r="34" fill="#1f8fd6" ${sw}/><path d="M138 70 q12-14 24 0 q-12 14-24 0" fill="#fff"/></g><g transform="rotate(6 120 140)"><path d="M86 120 H160 L150 168 H96Z" fill="#ffc93c" ${sw}/><text x="123" y="152" text-anchor="middle" font-family="Lilita One, sans-serif" font-size="17" fill="#3a1f0a">XPECTO</text></g>`;break;
  case'bundle':s=`<path d="M40 90 Q110 20 180 90Z" fill="#a0602a" ${sw}/>${tee('#1f3a68',38,16,.66)}<path d="M120 96 Q118 70 146 68 Q174 70 172 96Z" fill="#e8452c" ${sw}/><rect x="40" y="96" width="140" height="74" rx="6" fill="#b8722c" ${sw}/><rect x="98" y="104" width="24" height="26" rx="4" fill="#ffc93c" ${sw}/><g fill="#ffc93c" stroke="${o}" stroke-width="3"><circle cx="58" cy="94" r="9"/><circle cx="164" cy="92" r="9"/></g>`;break;
 }
 return `<svg viewBox="0 0 220 190" aria-hidden="true">${s}</svg>`;
}
function renderShop(){
 const cats=['All',...new Set(PRODUCTS.map(p=>p.cat))];
 $('#chips').innerHTML=cats.map(c=>`<button data-cat="${c}" aria-pressed="${c===cat}">${c}</button>`).join('');
 $('#shop').innerHTML=PRODUCTS.filter(p=>cat==='All'||p.cat===cat).map(p=>{const s=psel[p.id];return`
  <article class="crate" data-id="${p.id}" style="--dl:-${((PRODUCTS.indexOf(p)*1.3)%6).toFixed(1)}s;--fd:${5+(PRODUCTS.indexOf(p)%3)*.8}s;--r:${(PRODUCTS.indexOf(p)%3-1)*.5}deg">
   <div class="stg" style="--bgc:${p.bg}">${p.badge?`<span class="badge">${p.badge}</span>`:''}<span class="tag">${rupee(p.price)}</span>${p.image?mediaTag(p.image,p.name,'pimg'):prodSVG(p.id,s.col)}</div>
   <div class="body"><h3>${esc(p.name)}</h3><p class="desc">${esc(p.desc)}</p>
    ${p.cols.length?`<div class="opts" role="group" aria-label="Colour">${p.cols.map(c=>`<button class="sw" style="--s:${c}" data-col="${c}" aria-pressed="${c===s.col}" aria-label="Colour ${c}"></button>`).join('')}</div>`:''}
    ${p.sizes?`<div class="opts" role="group" aria-label="Size">${p.sizes.map(z=>`<button class="sz" data-size="${z}" aria-pressed="${z===s.size}">${z}</button>`).join('')}</div>`:''}
    <button class="btn" data-add>Add to chest</button>
   </div></article>`}).join('');hydrate($('#shop'));
}
function renderCart(){try{localStorage.setItem('xp8-cart',JSON.stringify(cart))}catch(e){}
 const n=cart.reduce((a,l)=>a+l.q,0);$('#chestN').textContent=n;
 $('#total').textContent=rupee(cart.reduce((a,l)=>a+l.q*PRODUCTS.find(p=>p.id===l.id).price,0));
 $('#lines').innerHTML=cart.length?cart.map((l,i)=>{const p=PRODUCTS.find(x=>x.id===l.id);return`
  <div class="line"><span class="mini" style="--bgc:${p.bg}">${p.image&&!isVid(p.image)&&!isLot(p.image)?mediaTag(p.image,''):prodSVG(p.id,l.col)}</span>
   <div><b>${esc(p.name)}</b><small>${[l.size&&'Size '+l.size,rupee(p.price)].filter(Boolean).join(' · ')}</small></div>
   <div class="qty"><button data-q="-1" data-l="${i}" aria-label="One less">-</button><span>${l.q}</span><button data-q="1" data-l="${i}" aria-label="One more">+</button></div></div>`}).join('')
  :'<div class="empty">Your chest is empty.<br>Go grab some loot.</div>';
}
$('#chips').addEventListener('click',e=>{const b=e.target.closest('[data-cat]');if(b){cat=b.dataset.cat;renderShop()}});
$('#shop').addEventListener('click',e=>{
 const card=e.target.closest('.crate');if(!card)return;const id=card.dataset.id,s=psel[id];
 const c=e.target.closest('[data-col]'),z=e.target.closest('[data-size]');
 if(c){s.col=c.dataset.col;renderShop();return}
 if(z){s.size=z.dataset.size;renderShop();return}
 const add=e.target.closest('[data-add]');
 if(add){const ex=cart.find(l=>l.id===id&&l.col===s.col&&l.size===s.size);ex?ex.q++:cart.push({id,col:s.col,size:s.size,q:1});
  renderCart();flyCoin(add);sfx.coin();{const r=add.getBoundingClientRect();OFX.merch.splash(r.left+r.width/2,r.top+r.height/2,true)}add.textContent='Added!';add.classList.add('added');setTimeout(()=>{add.textContent='Add to chest';add.classList.remove('added')},900)}
});
function flyCoin(from){
 const a=from.getBoundingClientRect(),b=$('#chestBtn').getBoundingClientRect(),c=document.createElement('div');
 c.className='coin';c.style.left=(a.left+a.width/2-13)+'px';c.style.top=(a.top-13)+'px';document.body.appendChild(c);
 requestAnimationFrame(()=>requestAnimationFrame(()=>{c.style.transform=`translate(${b.left+b.width/2-(a.left+a.width/2)}px,${b.top+20-a.top}px) scale(.6)`;c.style.opacity='.4'}));
 setTimeout(()=>{c.remove();const ch=$('#chestBtn');ch.classList.remove('bump');void ch.offsetWidth;ch.classList.add('bump')},reduced?0:700);
}
$('#chestBtn').onclick=()=>{$('#drawer').classList.add('open');$('#closeDrawer').focus()};
$('#closeDrawer').onclick=()=>{$('#drawer').classList.remove('open');$('#coNote').hidden=true};
$('#lines').addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(!b)return;const l=cart[+b.dataset.l];l.q+=+b.dataset.q;if(l.q<=0)cart.splice(+b.dataset.l,1);renderCart()});
$('#checkout').onclick=()=>{$('#coNote').hidden=false};
/* ================= sound ================= */
let ac=null,muted=false,noiseBuf=null,amb=null;
function actx(){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume();if(!noiseBuf){const n=ac.sampleRate*1.2;noiseBuf=ac.createBuffer(1,n,ac.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1}return ac}catch(e){return null}}
const sfx={
 boom(v=1,f=1){if(muted)return;const a=actx();if(!a)return;const s=a.createBufferSource();s.buffer=noiseBuf;s.playbackRate.value=f*.7;const fl=a.createBiquadFilter();fl.type='lowpass';fl.frequency.value=600*f;const g=a.createGain();g.gain.setValueAtTime(.55*v,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+.7);s.connect(fl).connect(g).connect(a.destination);s.start();s.stop(a.currentTime+.8)},
 tone(f0,f1,d,type='square',v=.07){if(muted)return;const a=actx();if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,a.currentTime);o.frequency.exponentialRampToValueAtTime(f1,a.currentTime+d);g.gain.setValueAtTime(v,a.currentTime);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+d);o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+d)},
 coin(){this.tone(988,1319,.25)},tick(){this.tone(660,880,.08,'triangle',.05)},
 whoosh(){if(muted)return;const a=actx();if(!a)return;const s=a.createBufferSource();s.buffer=noiseBuf;const fl=a.createBiquadFilter();fl.type='bandpass';fl.Q.value=.7;fl.frequency.setValueAtTime(300,a.currentTime);fl.frequency.exponentialRampToValueAtTime(2200,a.currentTime+1);fl.frequency.exponentialRampToValueAtTime(300,a.currentTime+2.1);const g=a.createGain();g.gain.setValueAtTime(.001,a.currentTime);g.gain.exponentialRampToValueAtTime(.25,a.currentTime+.9);g.gain.exponentialRampToValueAtTime(.001,a.currentTime+2.2);s.connect(fl).connect(g).connect(a.destination);s.start();s.stop(a.currentTime+2.3)},
 ambient(on){const a=actx();if(!a)return;if(on&&!amb&&!muted){const s=a.createBufferSource();s.buffer=noiseBuf;s.loop=true;const fl=a.createBiquadFilter();fl.type='lowpass';fl.frequency.value=420;const g=a.createGain();g.gain.value=.05;const lfo=a.createOscillator(),lg=a.createGain();lfo.frequency.value=.12;lg.gain.value=.035;lfo.connect(lg).connect(g.gain);s.connect(fl).connect(g).connect(a.destination);s.start();lfo.start();amb={s,lfo,g}}
  if(!on&&amb){try{amb.s.stop();amb.lfo.stop()}catch(e){}amb=null}}
};
$('#sndBtn').onclick=()=>{muted=!muted;$('#sndBtn').setAttribute('aria-pressed',String(!muted));$('#sndBtn').setAttribute('aria-label',muted?'Sound off':'Sound on');$('#sndWave').style.opacity=muted?0:1;sfx.ambient(!muted&&view==='sea')};

/* ================= ship liveries (original designs) ================= */
const LIVERIES=[
 {id:'classic',name:'XPECTO Classic',line:'Weathered cream canvas, navy and gold hull',sail:'#e9dfc6',ink:'#5a3a18',em:'xp',hull:'#6b4426',strake:'#1f2c44',trim:'#c9a046',castle:'#22304a',flag:'#141416',flagEm:'skull',pennant:'#b3261e'},
 {id:'royal',name:'Royal Tide',line:'Navy sails with golden lilies',sail:'#24386b',ink:'#e2b84a',em:'fleur',hull:'#3d2a1a',strake:'#1d3a2a',trim:'#d4a63a',castle:'#1d3a2a',flag:'#24386b',flagEm:'fleur',pennant:'#d4a63a'},
 {id:'black',name:'Black Flag',line:'Black sails, white skull, no mercy',sail:'#232327',ink:'#ece6d8',em:'skull',hull:'#2a221c',strake:'#141414',trim:'#8a7a5a',castle:'#1a1a1c',flag:'#111113',flagEm:'skull',pennant:'#3a3a3a'},
 {id:'crimson',name:'Crimson Raiders',line:'Blood-red sails, golden helm',sail:'#9e2a20',ink:'#e8c060',em:'wheel',hull:'#4a2a18',strake:'#5a1a14',trim:'#d0a040',castle:'#5a1a14',flag:'#7a1a12',flagEm:'wheel',pennant:'#e8c060'},
 {id:'sun',name:'Sun Tide',line:'Teal sails under a golden sun',sail:'#1f6f73',ink:'#f0c24a',em:'sun',hull:'#4a3220',strake:'#17494c',trim:'#d9a640',castle:'#17494c',flag:'#17494c',flagEm:'sun',pennant:'#f0c24a'},
 {id:'orange',name:'Orange Fleet',line:'Sunset-orange sails, black anchor',sail:'#d9772a',ink:'#2a1a10',em:'anchor',hull:'#5a3a22',strake:'#2e2018',trim:'#c88a3a',castle:'#3a281a',flag:'#d9772a',flagEm:'anchor',pennant:'#2a1a10'},
 {id:'jade',name:'Jade Serpent',line:'Green sails, coiled golden serpent',sail:'#2e6b3e',ink:'#e6c25a',em:'serpent',hull:'#3a2c1c',strake:'#1e4a2a',trim:'#d4a63a',castle:'#1e4a2a',flag:'#1e4a2a',flagEm:'serpent',pennant:'#c0392b'},
 {id:'frost',name:'Frost Reaver',line:'Ice-blue sails, white compass star',sail:'#9cc2d8',ink:'#f4fbff',em:'star',hull:'#4a4a52',strake:'#2a3a4a',trim:'#c8d8e2',castle:'#2a3a4a',flag:'#2a3a4a',flagEm:'star',pennant:'#e8f4fa'}
];
function drawEmblem(g,kind,cx,cy,size,col){
 g.save();g.translate(cx,cy);g.scale(size/100,size/100);g.fillStyle=col;g.strokeStyle=col;g.lineCap='round';g.lineJoin='round';
 const P=(d)=>{g.beginPath();d();};
 if(kind==='xp'){g.lineWidth=11;P(()=>g.arc(0,0,92,0,7));g.stroke();g.font='bold 112px "Cinzel Decorative", Georgia, serif';g.textAlign='center';g.textBaseline='middle';g.fillText('XP',0,8);g.lineWidth=8;for(const [a,b] of[[-1,-1],[1,-1],[-1,1],[1,1]]){P(()=>{g.moveTo(a*104,b*104);g.lineTo(a*80,b*80)});g.stroke()}}
 else if(kind==='skull'){g.lineWidth=18;P(()=>{g.moveTo(-70,70);g.lineTo(70,-20);g.moveTo(70,70);g.lineTo(-70,-20)});g.stroke();for(const [x,y] of[[-74,76],[74,76],[-74,-26],[74,-26]]){P(()=>g.arc(x,y,13,0,7));g.fill()}
  P(()=>g.arc(0,-30,46,0,7));g.fill();g.fillRect(-24,-2,48,30);g.save();g.globalCompositeOperation='destination-out';P(()=>{g.arc(-17,-32,12,0,7);g.arc(17,-32,12,0,7)});g.fill();P(()=>{g.moveTo(0,-18);g.lineTo(-8,-4);g.lineTo(8,-4)});g.fill();for(const x of[-12,0,12])g.fillRect(x-2,12,4,14);g.restore()}
 else if(kind==='fleur'){P(()=>{g.moveTo(0,-90);g.bezierCurveTo(32,-55,30,-10,0,22);g.bezierCurveTo(-30,-10,-32,-55,0,-90)});g.fill();
  for(const s of[-1,1]){P(()=>{g.moveTo(s*12,8);g.bezierCurveTo(s*62,-8,s*92,-58,s*58,-66);g.bezierCurveTo(s*34,-70,s*30,-38,s*16,-14)});g.fill()}
  g.fillRect(-46,16,92,16);P(()=>{g.moveTo(-12,32);g.lineTo(-30,80);g.lineTo(0,58);g.lineTo(30,80);g.lineTo(12,32)});g.fill()}
 else if(kind==='wheel'){g.lineWidth=13;P(()=>g.arc(0,0,58,0,7));g.stroke();g.lineWidth=10;for(let i=0;i<8;i++){const a=i*Math.PI/4;P(()=>{g.moveTo(Math.cos(a)*14,Math.sin(a)*14);g.lineTo(Math.cos(a)*88,Math.sin(a)*88)});g.stroke();P(()=>g.arc(Math.cos(a)*92,Math.sin(a)*92,10,0,7));g.fill()}P(()=>g.arc(0,0,18,0,7));g.fill()}
 else if(kind==='sun'){P(()=>g.arc(0,0,42,0,7));g.fill();for(let i=0;i<12;i++){const a=i*Math.PI/6;P(()=>{g.moveTo(Math.cos(a-.12)*52,Math.sin(a-.12)*52);g.lineTo(Math.cos(a)*92,Math.sin(a)*92);g.lineTo(Math.cos(a+.12)*52,Math.sin(a+.12)*52)});g.fill()}}
 else if(kind==='anchor'){g.lineWidth=14;P(()=>g.arc(0,-74,14,0,7));g.stroke();P(()=>{g.moveTo(0,-60);g.lineTo(0,70);g.moveTo(-38,-36);g.lineTo(38,-36)});g.stroke();P(()=>g.arc(0,12,62,.2*Math.PI,.8*Math.PI));g.stroke();
  for(const s of[-1,1]){const x=Math.cos(s>0?.2*Math.PI:.8*Math.PI)*62,y=12+Math.sin(.2*Math.PI)*62;P(()=>{g.moveTo(x,y-22);g.lineTo(x+s*20,y-30);g.lineTo(x+s*4,y+2)});g.fill()}}
 else if(kind==='serpent'){g.lineWidth=20;P(()=>{g.moveTo(-74,70);g.bezierCurveTo(-104,8,-14,24,-22,-18);g.bezierCurveTo(-30,-60,42,-74,52,-40)});g.stroke();P(()=>g.ellipse(60,-44,22,16,-.4,0,7));g.fill();
  g.lineWidth=4;P(()=>{g.moveTo(80,-52);g.lineTo(96,-58);g.moveTo(88,-55);g.lineTo(94,-48)});g.stroke();g.save();g.globalCompositeOperation='destination-out';P(()=>g.arc(64,-50,4,0,7));g.fill();g.restore();
  for(let i=0;i<5;i++){const t=i/5;P(()=>g.arc(-70+t*60,40-t*60+Math.sin(t*6)*12,5,0,7));g.fill()}}
 else if(kind==='star'){const pt=[];for(let i=0;i<16;i++){const a=i*Math.PI/8-Math.PI/2,r=i%4===0?94:i%2===0?56:22;pt.push([Math.cos(a)*r,Math.sin(a)*r])}P(()=>{pt.forEach(([x,y],k)=>k?g.lineTo(x,y):g.moveTo(x,y));g.closePath()});g.fill();g.lineWidth=6;P(()=>g.arc(0,0,64,0,7));g.stroke()}
 g.restore();
}
function drawShipPreview(cv,L){
 const g=cv.getContext('2d'),W=cv.width,H=cv.height;g.clearRect(0,0,W,H);
 const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#8ccbea');sky.addColorStop(.72,'#d6eef8');sky.addColorStop(.72,'#1d7fae');sky.addColorStop(1,'#0c4f78');g.fillStyle=sky;g.fillRect(0,0,W,H);
 const wl=H*.74;
 // masts + sails
 const masts=[[W*.34,H*.12],[W*.52,H*.05],[W*.68,H*.18]];g.strokeStyle='#3a2416';g.lineWidth=3;
 masts.forEach(([x,top],k)=>{g.beginPath();g.moveTo(x,wl-18);g.lineTo(x,top);g.stroke();
  const rows=k===2?2:3;for(let r=0;r<rows;r++){const sh=(wl-30-top)/rows*.86,sy=top+8+r*(wl-30-top)/rows,sw=(k===1?54:44)*(1-r*.16);
   g.fillStyle=L.sail;g.beginPath();g.moveTo(x-sw/2,sy);g.lineTo(x+sw/2,sy);g.quadraticCurveTo(x+sw/2+6,sy+sh/2,x+sw/2+2,sy+sh);g.lineTo(x-sw/2-2,sy+sh);g.quadraticCurveTo(x-sw/2+6,sy+sh/2,x-sw/2,sy);g.fill();g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1;g.stroke();
   if(k===1&&r===1)drawEmblem(g,L.em,x,sy+sh/2,Math.min(sw,sh)*.34,L.ink);
   g.strokeStyle='#3a2416';g.lineWidth=2;g.beginPath();g.moveTo(x-sw/2-4,sy);g.lineTo(x+sw/2+4,sy);g.stroke();g.lineWidth=3}});
 // flag + pennants
 g.fillStyle=L.flag;g.fillRect(W*.52,H*.05-12,26,16);drawEmblem(g,L.flagEm,W*.52+13,H*.05-4,6,'#efe9dc');
 g.fillStyle=L.pennant;for(const [x,y] of[[W*.34,H*.12],[W*.68,H*.18]]){g.beginPath();g.moveTo(x,y);g.lineTo(x+30,y+3);g.lineTo(x+22,y+5);g.lineTo(x+30,y+8);g.lineTo(x,y+7);g.fill()}
 // bowsprit + jib
 g.strokeStyle='#3a2416';g.lineWidth=3;g.beginPath();g.moveTo(W*.8,wl-18);g.lineTo(W*.95,wl-38);g.stroke();g.fillStyle=L.sail;g.beginPath();g.moveTo(W*.94,wl-36);g.lineTo(W*.68,H*.22);g.lineTo(W*.78,wl-24);g.fill();
 // hull
 g.beginPath();g.moveTo(W*.12,wl-34);g.lineTo(W*.3,wl-22);g.lineTo(W*.82,wl-22);g.quadraticCurveTo(W*.88,wl-24,W*.9,wl-28);g.quadraticCurveTo(W*.84,wl+10,W*.66,wl+12);g.lineTo(W*.24,wl+12);g.quadraticCurveTo(W*.14,wl,W*.12,wl-34);g.closePath();g.fillStyle=L.hull;g.fill();
 g.save();g.clip();g.fillStyle=L.strake;g.fillRect(0,wl-30,W,12);g.fillStyle=L.trim;g.fillRect(0,wl-32,W,2.5);g.fillRect(0,wl-18,W,2);g.fillStyle='#1a120c';g.fillRect(0,wl-12,W,4);
 g.fillStyle='rgba(0,0,0,.6)';for(let x=W*.3;x<W*.8;x+=W*.06)g.fillRect(x,wl-27,5,5);g.restore();
 g.fillStyle=L.castle;g.fillRect(W*.12,wl-46,W*.14,26);g.fillStyle=L.trim;g.fillRect(W*.12,wl-48,W*.14,3);g.fillStyle='#ffd27a';for(let i=0;i<3;i++)g.fillRect(W*.135+i*W*.04,wl-40,W*.025,7);
 // water line
 g.fillStyle='rgba(255,255,255,.75)';g.beginPath();for(let x=0;x<=W;x+=8){g.lineTo(x,wl+10+Math.sin(x*.12)*2.5)}g.lineTo(W,wl+16);g.lineTo(0,wl+16);g.fill();
}
let liveryId='classic';try{liveryId=localStorage.getItem('xp8-ship')||'classic'}catch(e){}
const curLivery=()=>LIVERIES.find(l=>l.id===liveryId)||LIVERIES[0];
function renderPicker(){
 $('#shipGrid').innerHTML=LIVERIES.map(l=>`<button class="shipc" data-id="${l.id}" aria-pressed="${l.id===liveryId}"><canvas width="300" height="190" aria-hidden="true"></canvas><b>${esc(l.name)}</b><small>${esc(l.line)}</small></button>`).join('');
 $$('#shipGrid .shipc').forEach(b=>drawShipPreview(b.querySelector('canvas'),LIVERIES.find(l=>l.id===b.dataset.id)));
}
function chooseShip(id){liveryId=id;try{localStorage.setItem('xp8-ship',id)}catch(e){}$$('#shipGrid .shipc').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.id===id)));if(G)G.livery(curLivery());sfx.tick&&sfx.tick()}
$('#shipBtn').onclick=()=>{renderPicker();$('#shipDlg').showModal()};
$('#shipGrid').addEventListener('click',e=>{const b=e.target.closest('.shipc');if(b)chooseShip(b.dataset.id)});
$('#shipDone').onclick=()=>$('#shipDlg').close();
$('#shipDlg').addEventListener('click',e=>{if(e.target.id==='shipDlg')e.target.close()});

/* ================= realistic painted clouds (intro, transitions, skies) ================= */
const CLOUD_PAL={sunset:{lit:'#fff6ec',warm:'#ffd6a6',base:'#e9dfe6',shade:'#9ea3c2',deep:'#717a9c'},day:{lit:'#ffffff',warm:'#fff0d8',base:'#eef1f6',shade:'#a9b6cc',deep:'#7d8ba6'}};
const _tmpC=document.createElement('canvas');
function paintCumulus(g,cx,cy,w,h,o){
 const R=rng(o.seed||1),pal=o.pal||CLOUD_PAL.sunset,sx=o.sx??.6,sy=o.sy??-.8;
 const tw=Math.ceil(w*1.5),th=Math.ceil(h*1.9),tc=_tmpC;tc.width=tw;tc.height=th;const t=tc.getContext('2d');t.clearRect(0,0,tw,th);
 const ox=tw/2,oy=th*.62,puffs=[];const n=Math.max(14,Math.round(w/(o.grain||9)));
 for(let i=0;i<n;i++){const u=(R()-.5)*2,dome=Math.sqrt(Math.max(0,1-u*u));const r=(h*.1+R()*h*.2)*(.5+dome*.8);puffs.push([ox+u*w*.46,oy+h*.12-dome*h*.48*Math.pow(R(),.7),r])}
 for(let i=0;i<n*1.2;i++){const p=puffs[Math.floor(R()*puffs.length)],a=-Math.PI/2+(R()-.5)*2.6;puffs.push([p[0]+Math.cos(a)*p[2]*.75,p[1]+Math.sin(a)*p[2]*.75,p[2]*(.25+R()*.4)])}
 puffs.sort((a,b)=>b[1]-a[1]);
 try{t.filter='blur('+Math.max(1,h*.018).toFixed(1)+'px)'}catch(e){}
 for(const [x,y,r] of puffs){const gr=t.createRadialGradient(x+sx*r*.35,y+sy*r*.35,0,x,y,r);gr.addColorStop(0,pal.lit);gr.addColorStop(.45,pal.base);gr.addColorStop(.8,'rgba(225,220,232,.75)');gr.addColorStop(1,'rgba(225,220,232,0)');t.fillStyle=gr;t.beginPath();t.arc(x,y,r,0,7);t.fill()}
 t.filter='none';
 t.globalCompositeOperation='source-atop';
 const vg=t.createLinearGradient(0,oy-h*.6,0,oy+h*.35);vg.addColorStop(0,'rgba(255,255,255,0)');vg.addColorStop(.55,'rgba(0,0,0,0)');vg.addColorStop(1,pal.deep);t.globalAlpha=.75;t.fillStyle=vg;t.fillRect(0,0,tw,th);
 const sg=t.createRadialGradient(ox+sx*w*.6,oy+sy*h*.9,0,ox+sx*w*.6,oy+sy*h*.9,w*.9);sg.addColorStop(0,pal.warm);sg.addColorStop(1,'rgba(255,220,180,0)');t.globalAlpha=.55;t.fillStyle=sg;t.fillRect(0,0,tw,th);
 const shd=t.createRadialGradient(ox-sx*w*.5,oy+h*.2,0,ox-sx*w*.5,oy+h*.2,w*.7);shd.addColorStop(0,pal.shade);shd.addColorStop(1,'rgba(150,160,190,0)');t.globalAlpha=.45;t.fillStyle=shd;t.fillRect(0,0,tw,th);
 t.globalAlpha=1;t.globalCompositeOperation='source-over';
 g.drawImage(tc,cx-ox,cy-oy);
}
function rainbowGlint(g,x,y,r,a=.22){g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;const gr=g.createLinearGradient(x-r,y-r,x+r,y+r);['#ff5f6d','#ffc371','#f9f871','#7cf29c','#5ec8ff','#a68bff'].forEach((c,i,arr)=>gr.addColorStop(i/(arr.length-1),c));
 g.fillStyle=gr;g.beginPath();g.ellipse(x,y,r,r*.45,-.5,0,7);g.filter='blur(10px)';g.fill();g.restore()}
function paintBank(cv,opts){
 // fills a canvas with a dense, fully covering bank of clouds; opts.open = which edges stay puffy ('l','r','lr')
 const g=cv.getContext('2d'),W=cv.width,H=cv.height,pal=opts.pal||CLOUD_PAL.sunset,R=rng(opts.seed||3),open=opts.open||'';
 const pad=Math.max(W*.16,H*.34),x0=open.includes('l')?pad:0,x1=open.includes('r')?W-pad:W;
 const sky=g.createLinearGradient(0,0,0,H);sky.addColorStop(0,pal.base);sky.addColorStop(1,pal.shade);g.fillStyle=sky;g.fillRect(x0,0,x1-x0,H);
 g.save();g.globalCompositeOperation='destination-out';for(const side of open){const e=side==='l'?x0:x1,d=side==='l'?1:-1,fg=g.createLinearGradient(e,0,e+d*pad*1.6,0);fg.addColorStop(0,'rgba(0,0,0,1)');fg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=fg;g.fillRect(Math.min(e,e+d*pad*1.6),0,pad*1.6,H)}g.restore();
 const cols=Math.ceil(W/(H*.26)),rows=7;
 for(let r=0;r<rows;r++)for(let c=0;c<=cols;c++){const w=H*(.4+R()*.34),h=w*.55;const x=c*W/cols+(R()-.5)*w*.4,y=r*H/(rows-1)+(R()-.5)*h*.4;if(x<x0-w*.3||x>x1+w*.3)continue;if((open.includes('l')&&x-w*.78<0)||(open.includes('r')&&x+w*.78>W))continue;paintCumulus(g,x,y,w,h,{seed:Math.floor(R()*1e6),pal,grain:opts.grain})}
 for(const side of open){const ex=side==='l'?x0:x1;for(let k=0;k<Math.ceil(H/(H*.12));k++){const w=H*(.16+R()*.12),h=w*.62,y=k*H*.12+(R()-.5)*40;paintCumulus(g,ex+(side==='l'?-1:1)*w*(.02+R()*.12),y,w,h,{seed:Math.floor(R()*1e6),pal})}}
 for(let i=0;i<4;i++)rainbowGlint(g,R()*W,R()*H,H*(.08+R()*.08),.16);
}
function paintSkull(cv,pal=CLOUD_PAL.sunset){
 const g=cv.getContext('2d'),W=cv.width,H=cv.height,cx=W/2,cy=H*.46,s=Math.min(W,H)*.3,R=rng(66);
 const shape=new Path2D();shape.ellipse(cx,cy-s*.1,s*.95,s*.88,0,0,7);shape.roundRect?shape.roundRect(cx-s*.55,cy+s*.45,s*1.1,s*.5,s*.18):shape.rect(cx-s*.55,cy+s*.45,s*1.1,s*.5);
 const puff=(x,y,r,a)=>{const gr=g.createRadialGradient(x-r*.25,y-r*.35,0,x,y,r);gr.addColorStop(0,pal.lit);gr.addColorStop(.5,pal.base);gr.addColorStop(1,'rgba(230,225,235,0)');g.globalAlpha=a;g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.globalAlpha=1};
 try{g.filter='blur(3px)'}catch(e){}
 g.save();g.clip(shape);for(let i=0;i<260;i++){const x=cx+(R()-.5)*s*2.1,y=cy-s+R()*s*2.1;puff(x,y,s*(.12+R()*.16),.9)}g.restore();
 for(let i=0;i<120;i++){const a=R()*6.283,x=cx+Math.cos(a)*s*.95,y=cy-s*.1+Math.sin(a)*s*.88;if(y>cy+s*.55)continue;puff(x+(R()-.5)*s*.1,y+(R()-.5)*s*.1,s*(.07+R()*.09),.85)}
 for(let i=0;i<50;i++){const x=cx-s*.55+R()*s*1.1,y=cy+s*.92+(R()-.5)*s*.08;puff(x,y,s*(.06+R()*.06),.8)}
 g.globalCompositeOperation='source-atop';const sh=g.createLinearGradient(0,cy-s,0,cy+s*1.05);sh.addColorStop(0,'rgba(255,240,220,.25)');sh.addColorStop(.6,'rgba(0,0,0,0)');sh.addColorStop(1,pal.shade);g.fillStyle=sh;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';
 try{g.filter='blur(8px)'}catch(e){}
 const hole=(x,y,rx,ry,a)=>{const gr=g.createRadialGradient(x,y,0,x,y,Math.max(rx,ry));gr.addColorStop(0,pal.deep);gr.addColorStop(.7,pal.shade);gr.addColorStop(1,'rgba(150,160,190,0)');g.globalAlpha=a;g.fillStyle=gr;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();g.globalAlpha=1};
 hole(cx-s*.36,cy+s*.08,s*.26,s*.24,.85);hole(cx+s*.36,cy+s*.08,s*.26,s*.24,.85);hole(cx,cy+s*.42,s*.1,s*.13,.7);
 try{g.filter='blur(2px)'}catch(e){}
 g.strokeStyle=pal.shade;g.globalAlpha=.6;g.lineWidth=s*.025;for(let i=-3;i<=3;i++){g.beginPath();g.moveTo(cx+i*s*.14,cy+s*.66);g.lineTo(cx+i*s*.14,cy+s*.9);g.stroke()}g.globalAlpha=1;g.filter='none';
}
function sparkleHTML(n){let s='';const R=rng(91);for(let i=0;i<n;i++)s+=`<i class="spk" style="left:${(R()*100).toFixed(1)}%;top:${(R()*100).toFixed(1)}%;--d:${(R()*3).toFixed(2)}s;--s:${(.5+R()).toFixed(2)}"></i>`;return s}
function setupClouds(){
 const dpr=.6,W=Math.max(800,innerWidth),H=Math.max(600,innerHeight);
 // intro halves
 const intro=$('#intro');intro.querySelectorAll('.half').forEach(h=>{h.textContent='';const c=document.createElement('canvas');c.width=Math.round(W*.78*dpr);c.height=Math.round(H*1.4*dpr);paintBank(c,{open:h.classList.contains('l')?'r':'l',seed:h.classList.contains('l')?11:23});h.appendChild(c)});
 if(!intro.querySelector('.skull')){const sk=document.createElement('canvas');sk.className='skull';sk.width=Math.round(Math.min(W,1400)*.7);sk.height=Math.round(Math.min(H,900)*.7);paintSkull(sk);intro.insertBefore(sk,$('#xp'));intro.insertAdjacentHTML('beforeend',`<div class="spks">${sparkleHTML(40)}</div>`)}
 // transition bank
 const bank=$('#bank');bank.textContent='';const c=document.createElement('canvas');c.width=Math.round(W*2.2*dpr*.8);c.height=Math.round(H*1.3*dpr*.8);paintBank(c,{open:'lr',seed:7,pal:CLOUD_PAL.day});bank.appendChild(c);bank.insertAdjacentHTML('beforeend',`<div class="spks">${sparkleHTML(30)}</div>`);
}

/* ================= living pirate sky + sea for page heroes ================= */
const SHIP_PATH=new Path2D('M-60 0 L60 0 L52 10 Q0 16 -48 10Z M-58 -2 L-58 -14 L-40 -14 L-40 -2Z M-2 -2 L-2 -78 L1 -78 L1 -2Z M-30 -2 L-30 -62 L-28 -62 L-28 -2Z M28 -2 L28 -58 L30 -58 L30 -2Z M60 -2 L84 -16 L85 -14 L62 0Z M-22 -74 Q-1 -70 20 -74 L18 -52 Q-1 -48 -20 -52Z M-24 -48 Q-1 -44 22 -48 L20 -24 Q-1 -20 -22 -24Z M-46 -58 Q-29 -55 -12 -58 L-14 -40 Q-29 -37 -44 -40Z M-44 -36 Q-29 -33 -14 -36 L-16 -16 Q-29 -14 -42 -16Z M14 -54 Q29 -51 44 -54 L42 -36 Q29 -33 16 -36Z M16 -32 Q29 -29 42 -32 L40 -14 Q29 -12 18 -14Z M32 -54 L80 -15 L34 -14Z M1 -78 L14 -75 L1 -72Z');
function SkyScene(cv,mood){
 const g=cv.getContext('2d');let W=1,H=1,dpr=1,run=false,last=0,t=0;const R=Math.random;
 const pal=mood==='sunset'?{sky:['#6f86c8','#b9a2d6','#f2b9b6','#ffdcae'],sea:['#c7a2c8','#7a78a8','#2e4f7c','#0e3f63'],sun:[.7,.38],cl:CLOUD_PAL.sunset}
  :{sky:['#2f78c4','#6fb2e6','#cfe6f3','#ffe9c9'],sea:['#a9cde6','#4d93c2','#1d6a9a','#0e5a82'],sun:[.72,.26],cl:CLOUD_PAL.day};
 const clouds=[];
 function makeClouds(){clouds.length=0;for(let i=0;i<9;i++){const w=260+R()*380,h=w*.5,c=document.createElement('canvas');c.width=w*1.2;c.height=h*1.5;paintCumulus(c.getContext('2d'),c.width/2,c.height*.62,w,h,{seed:Math.floor(R()*1e6),pal:pal.cl,sx:mood==='sunset'?.7:.4,sy:-.7});clouds.push({c,x:R(),y:.08+R()*.42,s:.45+R()*.7,v:.004+R()*.008,layer:i%3})}clouds.sort((a,b)=>a.s-b.s)}
 const glints=Array.from({length:300},()=>({u:R(),v:Math.pow(R(),.7),f:2+R()*6,ph:R()*6.28}));
 const gulls=Array.from({length:6},()=>({x:R(),y:.12+R()*.3,v:.01+R()*.02,ph:R()*6,s:.6+R()*.7,r:R()*6}));
 const bokeh=Array.from({length:7},(_,i)=>({x:.05+R()*.5,y:.7+R()*.28,r:30+R()*60,h:i*50,ph:R()*6}));
 let kraken={state:'wait',t:4+R()*6},ship={x:-.1},bottle={x:.2+R()*.5,ph:0};
 function size(){const r=cv.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,1.5);W=Math.max(1,r.width);H=Math.max(1,r.height);cv.width=W*dpr|0;cv.height=H*dpr|0}
 function frame(now){if(!run)return;const dt=Math.max(0,Math.min(.05,(now-last)/1000||0));last=now;t+=dt;
  g.setTransform(dpr,0,0,dpr,0,0);const hz=H*.6,sx=W*pal.sun[0],sy=H*pal.sun[1];
  const sk=g.createLinearGradient(0,0,0,hz);pal.sky.forEach((c,i)=>sk.addColorStop(i/(pal.sky.length-1),c));g.fillStyle=sk;g.fillRect(0,0,W,hz+2);
  // sun + bloom
  g.globalCompositeOperation='lighter';let gr=g.createRadialGradient(sx,sy,0,sx,sy,H*.7);gr.addColorStop(0,'rgba(255,245,225,.95)');gr.addColorStop(.08,'rgba(255,230,200,.6)');gr.addColorStop(.35,'rgba(255,200,190,.18)');gr.addColorStop(1,'rgba(255,200,190,0)');g.fillStyle=gr;g.fillRect(0,0,W,hz);
  g.strokeStyle='rgba(255,250,235,.55)';g.lineWidth=1.4;for(let i=0;i<8;i++){const a=i*Math.PI/4+t*.05,l=(i%2?70:130)*(1+.15*Math.sin(t*2+i));g.beginPath();g.moveTo(sx,sy);g.lineTo(sx+Math.cos(a)*l,sy+Math.sin(a)*l);g.stroke()}
  g.globalCompositeOperation='source-over';
  // clouds
  for(const c of clouds){c.x+=c.v*dt*(c.layer+1)*.5;if(c.x>1.25)c.x=-.35;const w=c.c.width*c.s,h=c.c.height*c.s;g.globalAlpha=.75+c.layer*.1;g.drawImage(c.c,c.x*W-w/2,c.y*hz-h/2,w,h)}g.globalAlpha=1;
  // sea
  const se=g.createLinearGradient(0,hz,0,H);pal.sea.forEach((c,i)=>se.addColorStop(i/(pal.sea.length-1),c));g.fillStyle=se;g.fillRect(0,hz,W,H-hz);
  g.lineWidth=1;for(let i=0;i<46;i++){const p=i/46,y=hz+Math.pow(p,1.8)*(H-hz),amp=1+p*6,len=30+p*160;g.strokeStyle=`rgba(255,255,255,${.05+p*.08})`;g.beginPath();for(let x=-20;x<=W+20;x+=14){const yy=y+Math.sin(x/len+t*(1+p)+i)*amp;x<0?g.moveTo(x,yy):g.lineTo(x,yy)}g.stroke();g.strokeStyle=`rgba(10,30,60,${.06+p*.1})`;g.beginPath();for(let x=-20;x<=W+20;x+=14){const yy=y+amp*1.6+Math.sin(x/len+t*(1+p)+i+1.3)*amp;x<0?g.moveTo(x,yy):g.lineTo(x,yy)}g.stroke()}
  // glitter path
  g.globalCompositeOperation='lighter';
  const col=g.createLinearGradient(0,hz,0,H);col.addColorStop(0,'rgba(255,230,200,.45)');col.addColorStop(1,'rgba(255,200,180,0)');g.fillStyle=col;g.beginPath();g.moveTo(sx-20,hz);g.lineTo(sx+20,hz);g.lineTo(sx+W*.25,H);g.lineTo(sx-W*.25,H);g.fill();
  for(const s of glints){const y=hz+s.v*s.v*(H-hz),spread=10+s.v*W*.32,x=sx+(s.u-.5)*2*spread+Math.sin(t*.8+s.ph)*6;const b=Math.pow(Math.max(0,Math.sin(t*s.f+s.ph)),10);if(b<.05)continue;const r=(1+s.v*3)*b;
   g.fillStyle=`rgba(255,245,225,${b})`;g.beginPath();g.arc(x,y,r,0,7);g.fill();if(b>.6&&s.v>.3){g.strokeStyle=`rgba(255,240,220,${b*.8})`;g.lineWidth=1;const L=r*6;g.beginPath();g.moveTo(x-L,y);g.lineTo(x+L,y);g.moveTo(x,y-L);g.lineTo(x,y+L);g.stroke()}}
  for(const k of bokeh){const x=k.x*W+Math.sin(t*.3+k.ph)*20,y=k.y*H;const b=g.createRadialGradient(x,y,0,x,y,k.r);b.addColorStop(0,`hsla(${k.h+t*20},90%,70%,.14)`);b.addColorStop(.7,`hsla(${k.h+60+t*20},90%,60%,.08)`);b.addColorStop(1,'hsla(0,0%,0%,0)');g.fillStyle=b;g.beginPath();g.arc(x,y,k.r,0,7);g.fill()}
  // lens flare ghosts
  for(let i=1;i<=4;i++){const f=i*.28,x=sx+(W/2-sx)*f*2,y=sy+(H*.55-sy)*f*2,r=14+i*10;const b=g.createRadialGradient(x,y,0,x,y,r);b.addColorStop(0,`hsla(${i*70},90%,75%,.18)`);b.addColorStop(1,'hsla(0,0%,0%,0)');g.fillStyle=b;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
  g.globalCompositeOperation='source-over';
  // ship sailing along the horizon
  ship.x+=dt*.012;if(ship.x>1.15)ship.x=-.15;const shx=ship.x*W,shy=hz+4,bob=Math.sin(t*1.4)*1.5;g.save();g.translate(shx,shy+bob);g.rotate(Math.sin(t*1.1)*.03);g.scale(.62,.62);g.fillStyle=mood==='sunset'?'rgba(45,35,60,.88)':'rgba(28,40,58,.85)';g.fill(SHIP_PATH);g.restore();
  g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=1.2;g.beginPath();g.moveTo(shx-40,shy+6+bob);g.quadraticCurveTo(shx-80,shy+9,shx-130,shy+8);g.stroke();
  // gulls
  g.strokeStyle='rgba(30,30,45,.75)';g.lineWidth=1.8;g.lineCap='round';for(const b of gulls){b.x+=b.v*dt;if(b.x>1.1)b.x=-.1;const x=b.x*W,y=b.y*hz+Math.sin(t*.7+b.ph)*12,f=Math.sin(t*7+b.ph)*5*b.s,s=10*b.s;g.beginPath();g.moveTo(x-s,y-f);g.quadraticCurveTo(x-s*.4,y-s*.4,x,y);g.quadraticCurveTo(x+s*.4,y-s*.4,x+s,y-f);g.stroke()}
  // kraken
  kraken.t-=dt;if(kraken.state==='wait'&&kraken.t<0){kraken={state:'up',t:0,x:.15+R()*.7,side:R()<.5?-1:1}}
  if(kraken.state!=='wait'){kraken.t+=dt;const k=kraken;let h=0;if(k.t<1.6)h=k.t/1.6;else if(k.t<5)h=1;else if(k.t<6.6)h=1-(k.t-5)/1.6;else{kraken={state:'wait',t:9+R()*8};h=0}
   if(h>0){const bx=k.x*W,by=H*.86,L=H*.38*Math.sin(h*Math.PI/2),wave=Math.sin(t*2.2)*.6;g.save();g.translate(bx,by);
    const pts=[];for(let i=0;i<=24;i++){const s=i/24;const ang=-Math.PI/2+k.side*(s*s*2.4*(.6+.4*wave))*h;pts.push([Math.cos(ang)*L*s*.25+k.side*Math.sin(s*3+t)*6*s,-L*s])}
    for(let i=pts.length-1;i>0;i--){const [x,y]=pts[i],w=(1-i/24)*22+3;g.fillStyle='#3d2a4a';g.beginPath();g.arc(x,y,w,0,7);g.fill()}
    for(let i=2;i<22;i+=2){const [x,y]=pts[i],w=(1-i/24)*22+3;g.fillStyle='#d9a4b4';g.beginPath();g.arc(x+k.side*w*.55,y,w*.32,0,7);g.fill()}
    g.fillStyle='rgba(255,255,255,.55)';g.beginPath();g.ellipse(0,4,34+12*Math.sin(t*4),8,0,0,7);g.fill();g.restore()}}
  // bottle
  bottle.x+=dt*.006;if(bottle.x>1.1)bottle.x=-.1;const bx=bottle.x*W,by=H*.93+Math.sin(t*1.8)*4;g.save();g.translate(bx,by);g.rotate(-.4+Math.sin(t*1.3)*.15);
  g.fillStyle='rgba(120,200,170,.55)';g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=1.5;g.beginPath();g.ellipse(0,0,22,10,0,0,7);g.fill();g.stroke();g.fillRect(20,-4,12,8);g.fillStyle='#8b5a2b';g.fillRect(31,-4,6,8);g.fillStyle='#f3e3bd';g.fillRect(-12,-5,22,10);g.restore();
  requestAnimationFrame(frame)}
 addEventListener('resize',()=>{if(run)size()});
 return{start(){if(run)return;if(reduced){this.paintOnce();return}size();if(!clouds.length)makeClouds();run=true;last=performance.now();requestAnimationFrame(frame)},stop(){run=false},paintOnce(){size();if(!clouds.length)makeClouds();run=true;frame(performance.now());run=false}};
}

/* ================= ocean world for the pages ================= */
function wavePath(w,h,amp,len,ph){let d=`M0 ${h}`;for(let x=0;x<=w;x+=10){d+=` L${x} ${(h*.45+Math.sin(x/len*Math.PI*2+ph)*amp+Math.sin(x/len*Math.PI*4.3+ph*2)*amp*.25).toFixed(1)}`}return d+` L${w} ${h}Z`}
const SHIP_SIL='<svg viewBox="0 0 120 100" aria-hidden="true"><g fill="currentColor"><path d="M8 70 L112 70 L100 86 L22 86Z"/><rect x="58" y="8" width="2.5" height="62"/><rect x="36" y="20" width="2" height="50"/><rect x="82" y="24" width="2" height="46"/><path d="M44 14 Q61 18 76 14 L74 40 Q61 44 46 40Z"/><path d="M46 44 Q61 48 74 44 L72 66 Q61 69 48 66Z"/><path d="M26 24 Q37 27 47 24 L45 46 Q37 49 28 46Z"/><path d="M28 49 Q37 52 45 49 L44 66 Q37 68 29 66Z"/><path d="M74 28 Q83 31 92 28 L90 48 Q83 50 76 48Z"/><path d="M112 70 L120 56 L112 58Z"/><path d="M59 8 L70 10 L59 13Z"/></g></svg>';
function buildSurface(el){
 const mood=el.dataset.mood||'day';
 const waves=[0,1,2].map(k=>`<div class="wv wv${k}"><svg viewBox="0 0 2400 120" preserveAspectRatio="none" aria-hidden="true"><path d="${wavePath(2400,120,10+k*4,600-k*120,k*1.7)}"/></svg></div>`).join('');
 const clouds=[0,1,2,3,4].map(k=>`<i class="cl" style="--y:${8+k*9}%;--s:${.7+((k*37)%5)/6};--t:${60+k*17}s;--d:-${k*13}s"></i>`).join('');
 el.insertAdjacentHTML('afterbegin',`<canvas class="skycv" aria-hidden="true"></canvas>`);el._sky=SkyScene(el.querySelector('.skycv'),mood);
 el.insertAdjacentHTML('beforeend',`<div class="waves">${waves}</div>`);
}
function OceanFX(page,deep){
 const back=document.createElement('canvas'),front=document.createElement('canvas');back.className='ocfx';front.className='ocfx front';page.prepend(back);page.append(front);
 const bg=back.getContext('2d'),fg=front.getContext('2d');let W=1,H=1,dpr=1,run=false,last=0,t=0;
 const sprite=(c0,c1)=>{const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,c0);r.addColorStop(1,c1);g.fillStyle=r;g.fillRect(0,0,128,128);return c};
 const caus=sprite('rgba(170,255,245,.9)','rgba(170,255,245,0)'),glow=sprite('rgba(120,235,255,1)','rgba(60,200,255,0)');
 const R=Math.random;let bubbles=[],specks=[],fish=[],fx=[],jelly=[];
 function size(){dpr=Math.min(devicePixelRatio||1,1.5);W=innerWidth;H=innerHeight;for(const c of[back,front]){c.width=W*dpr|0;c.height=H*dpr|0;c.style.width=W+'px';c.style.height=H+'px'}}
 const bub=(x,y,r)=>({x:x??R()*W,y:y??H+R()*H,r:r??1.5+R()*5,v:20+R()*45,ph:R()*6.28,w:.6+R()*1.4});
 function seed(){bubbles=Array.from({length:Math.round(W/18)},()=>bub(undefined,R()*H*1.2));specks=Array.from({length:90},()=>({x:R()*W,y:R()*H,r:.5+R()*1.4,v:4+R()*10,ph:R()*6}));jelly=Array.from({length:4},(_,k)=>({x:.1+R()*.8,y:.3+R()*.7,s:.6+R()*.7,ph:R()*6,h:[300,190,330,170][k]}));fish=Array.from({length:5},(_,k)=>({x:R()*W,y:.35+R()*.55,v:(18+R()*30)*(k%2?1:-1),s:.6+R()*.9,ph:R()*6,n:3+Math.floor(R()*5)}))}
 function splash(x,y,big){fx.push({k:'ring',x,y,r:4,life:1,max:1,big});for(let i=0;i<(big?22:12);i++){const a=R()*6.28,s=60+R()*(big?260:160);fx.push({k:'drop',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-120,r:2+R()*4,life:.7+R()*.5,max:1.2})}}
 function frame(now){if(!run)return;const dt=Math.max(0,Math.min(.05,(now-last)/1000||0));last=now;t+=dt;
  const top=deep.getBoundingClientRect().top,y0=Math.max(0,top);
  bg.setTransform(dpr,0,0,dpr,0,0);bg.clearRect(0,0,W,H);
  if(top<H){
   bg.globalCompositeOperation='lighter';
   for(let i=0;i<7;i++){const x=W*(i+.5)/7+Math.sin(t*.18+i*1.7)*70,w=40+Math.sin(t*.3+i)*18,sl=W*.18;const gr=bg.createLinearGradient(0,y0,0,y0+H*.95);gr.addColorStop(0,`rgba(150,235,255,${.075+Math.sin(t*.5+i)*.025})`);gr.addColorStop(1,'rgba(150,235,255,0)');bg.fillStyle=gr;bg.beginPath();bg.moveTo(x-w,y0);bg.lineTo(x+w,y0);bg.lineTo(x+w*2.4+sl,y0+H);bg.lineTo(x-w*.4+sl,y0+H);bg.closePath();bg.fill()}
   bg.globalAlpha=.07;for(let i=0;i<42;i++){const cx=((i*97)%W)+Math.sin(t*.6+i)*30,cy=y0+((i*53)%260)+Math.cos(t*.5+i*1.3)*14,s=50+((i*31)%60);bg.drawImage(caus,cx-s/2,cy-s/4,s,s/2)}bg.globalAlpha=1;
   bg.globalCompositeOperation='source-over';
   for(const p of specks){p.y-=p.v*dt;p.x+=Math.sin(t*.7+p.ph)*.15;if(p.y<y0)p.y=H+5;bg.fillStyle='rgba(200,240,255,.35)';bg.fillRect(p.x,p.y,p.r,p.r)}
   for(const f of fish){f.x+=f.v*dt;if(f.x<-160)f.x=W+160;if(f.x>W+160)f.x=-160;const fy=Math.max(y0+60,f.y*H)+Math.sin(t+f.ph)*10;bg.fillStyle='rgba(3,22,38,.42)';for(let k=0;k<f.n;k++){const x=f.x+(k%3)*22*Math.sign(-f.v)+k*4,y=fy+((k*13)%28)-14,s=f.s*(.8+((k*7)%5)/10);bg.save();bg.translate(x,y);bg.scale(Math.sign(f.v)*s,s);bg.beginPath();bg.ellipse(0,0,14,5,0,0,7);bg.moveTo(-12,0);bg.lineTo(-22,-6);bg.lineTo(-22,6);bg.closePath();bg.fill();bg.restore()}}
   const dh=deep.getBoundingClientRect().height;
   for(const j of jelly){j.y-=dt*.004;if(j.y<.05)j.y=1;const x=j.x*W+Math.sin(t*.3+j.ph)*30,y=top+j.y*dh,p=Math.sin(t*1.6+j.ph),s=j.s*(1+p*.08),r=26*s;if(y<y0-60||y>H+120)continue;
    bg.globalCompositeOperation='lighter';const gl=bg.createRadialGradient(x,y,0,x,y,r*2.4);gl.addColorStop(0,`hsla(${j.h},90%,70%,.22)`);gl.addColorStop(1,'hsla(0,0%,0%,0)');bg.fillStyle=gl;bg.beginPath();bg.arc(x,y,r*2.4,0,7);bg.fill();
    bg.fillStyle=`hsla(${j.h},80%,75%,.45)`;bg.beginPath();bg.ellipse(x,y,r*(1-p*.08),r*.75*(1+p*.1),0,Math.PI,0);bg.closePath();bg.fill();
    bg.strokeStyle=`hsla(${j.h},90%,80%,.45)`;bg.lineWidth=1.4;for(let k=0;k<6;k++){const tx=x-r*.8+k*r*.32;bg.beginPath();bg.moveTo(tx,y);for(let q=1;q<=8;q++)bg.lineTo(tx+Math.sin(t*2+q*.7+k)*4*s,y+q*r*.32);bg.stroke()}bg.globalCompositeOperation='source-over'}
   {const ax=W*.88,ay=top+20,sw=Math.sin(t*.6)*.06;bg.save();bg.translate(ax,ay);bg.rotate(sw);bg.strokeStyle='rgba(8,25,40,.55)';bg.lineWidth=4;for(let k=0;k<22;k++){bg.beginPath();bg.ellipse(0,k*13,4,7,k%2?0:Math.PI/2,0,7);bg.stroke()}
    bg.translate(0,22*13+10);bg.fillStyle='rgba(8,25,40,.6)';bg.strokeStyle='rgba(8,25,40,.6)';bg.lineWidth=7;bg.beginPath();bg.arc(0,0,9,0,7);bg.stroke();bg.fillRect(-4,8,8,80);bg.fillRect(-26,24,52,7);bg.beginPath();bg.arc(0,62,40,.15*Math.PI,.85*Math.PI);bg.stroke();bg.restore()}
   for(const b of bubbles){b.y-=b.v*dt;b.x+=Math.sin(t*b.w*2+b.ph)*.4;if(b.y<y0+4){if(top>0&&b.r>3)fx.push({k:'pop',x:b.x,y:y0,r:2,life:.5,max:.5});Object.assign(b,bub(undefined,H+10))}
    bg.strokeStyle='rgba(210,245,255,.55)';bg.lineWidth=1;bg.beginPath();bg.arc(b.x,b.y,b.r,0,7);bg.stroke();bg.fillStyle='rgba(255,255,255,.6)';bg.beginPath();bg.arc(b.x-b.r*.35,b.y-b.r*.35,b.r*.28,0,7);bg.fill()}
  }
  fg.setTransform(dpr,0,0,dpr,0,0);fg.clearRect(0,0,W,H);fg.globalCompositeOperation='lighter';
  for(const p of fx){p.life-=dt;const k=Math.max(0,p.life/p.max);
   if(p.k==='ring'){p.r+=(p.big?260:180)*dt;fg.strokeStyle=`rgba(110,230,255,${k*.9})`;fg.lineWidth=3+k*5;fg.shadowColor='rgba(80,220,255,.9)';fg.shadowBlur=18;fg.beginPath();fg.ellipse(p.x,p.y,Math.max(.1,p.r),Math.max(.1,p.r*.55),0,0,7);fg.stroke();fg.lineWidth=1.5;fg.beginPath();fg.ellipse(p.x,p.y,Math.max(.1,p.r*.62),Math.max(.1,p.r*.34),0,0,7);fg.stroke();fg.shadowBlur=0}
   else if(p.k==='drop'){p.vy+=520*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;fg.globalAlpha=k;fg.drawImage(glow,p.x-p.r*3,p.y-p.r*3,p.r*6,p.r*6);fg.fillStyle='rgba(235,255,255,.95)';fg.beginPath();fg.arc(p.x,p.y,p.r*.6,0,7);fg.fill();fg.globalAlpha=1}
   else if(p.k==='pop'){p.r+=40*dt;fg.strokeStyle=`rgba(220,250,255,${k*.7})`;fg.lineWidth=1.5;fg.beginPath();fg.ellipse(p.x,p.y,Math.max(.1,p.r),Math.max(.1,p.r*.35),0,0,7);fg.stroke()}}
  fx=fx.filter(p=>p.life>0);fg.globalCompositeOperation='source-over';
  requestAnimationFrame(frame)}
 let lastB=0;
 page.addEventListener('pointerdown',e=>{if(!run)return;splash(e.clientX,e.clientY,!!e.target.closest('.btn,[data-add]'))});
 page.addEventListener('pointermove',e=>{if(!run||e.pointerType!=='mouse')return;const now=performance.now();if(now-lastB<70)return;lastB=now;if(e.clientY>deep.getBoundingClientRect().top)bubbles.push(bub(e.clientX+(R()-.5)*10,e.clientY,1.5+R()*3))});
 addEventListener('resize',()=>{if(run){size()}});
 const sky=page.querySelector('.surface');return{start(){sky&&sky._sky&&sky._sky.start();if(run||reduced)return;size();if(!bubbles.length)seed();run=true;last=performance.now();requestAnimationFrame(frame)},stop(){sky&&sky._sky&&sky._sky.stop();run=false},splash};
}
$$('.surface').forEach(buildSurface);
const OFX={teams:OceanFX($('#pg-teams'),$('#pg-teams .deep')),merch:OceanFX($('#pg-merch'),$('#pg-merch .deep'))};

/* ================= animation slots from data/site.js ================= */
function renderFxSlots(){const fx=(window.XPECTO_SITE&&window.XPECTO_SITE.fx)||{};
 for(const [page,list] of Object.entries(fx)){const pg=$(VIEWS_SEL[page]);if(!pg||!Array.isArray(list))continue;
  list.forEach((f,k)=>{const host=f.where==='deep'?pg.querySelector('.deep'):f.where==='screen'?pg:(pg.querySelector('.surface')||pg);if(!host)return;
   const d=document.createElement('div');d.className='fxslot'+(f.float!==false?' float':'')+(f.where==='screen'?' screen':'');
   d.style.cssText=`left:${f.x||'50%'};top:${f.y||'50%'};width:${typeof f.w==='number'?f.w+'px':(f.w||'200px')};--fd:${f.speed||6}s;--dl:-${k}s;${f.z?'z-index:'+f.z+';':''}`;
   d.innerHTML=mediaTag(f.src,f.alt||'');if(f.link){d.style.pointerEvents='auto';d.style.cursor='pointer';d.onclick=()=>open(f.link,'_blank')}host.appendChild(d)})}
 hydrate(document)}
const VIEWS_SEL={teams:'#pg-teams',merch:'#pg-merch',sea:'#sea'};

/* ================= views + cloud transition ================= */
const VIEWS={sea:'#sea',teams:'#pg-teams',merch:'#pg-merch'};
let view='sea',busy=false,G=null;
{const bank=$('#bank');let h='';const r=rng(42);
 for(let i=0;i<46;i++){const edge=i%2?r()*70+28:r()*70+132,top=r()*120-10,sz=r()*24+26;h+=`<i style="left:${edge-sz/2}vw;top:${top}vh;width:${sz}vmax;height:${sz}vmax;margin-left:-${sz/4}vmax"></i>`}
 bank.insertAdjacentHTML('beforeend',h);}
function show(v){
 view=v;for(const k in VIEWS)$(VIEWS[k]).hidden=k!==v;
 try{history.replaceState(null,'',v==='sea'?location.pathname+location.search:'#'+v)}catch(e){}
 if(G){v==='sea'?G.resume():G.pause()}
 for(const k in OFX)k===v?OFX[k].start():OFX[k].stop();
 if(ac)sfx.ambient(v==='sea');
 if(v!=='sea')$(VIEWS[v]).scrollTop=0;
 if(v==='teams')renderFeature(true);
 $('#menu').hidden=true;$('#mapBtn').setAttribute('aria-expanded','false');$('#drawer').classList.remove('open');
}
function travel(v,rev){
 if(busy||v===view)return;
 const P=['teams','merch'];
 if(G&&!seaFail&&!reduced&&P.includes(view)&&P.includes(v)){busy=true;const from=view,cl=$('#clouds');cl.className='clouds go rev';sfx.whoosh();
  setTimeout(()=>{show('sea');G.voyage(from,v,()=>{busy=false;travel(v)})},1150);setTimeout(()=>{cl.className='clouds'},2350);return}
 busy=true;
 if(reduced){show(v);busy=false;return}
 const cl=$('#clouds');cl.className='clouds go'+(rev?' rev':'');sfx.whoosh();
 setTimeout(()=>show(v),1150);
 setTimeout(()=>{cl.className='clouds';busy=false},2350);
}
document.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(!a)return;e.preventDefault();const v=a.dataset.go;travel(v,v==='sea')});
addEventListener('hashchange',()=>{const v=location.hash.slice(1);if(VIEWS[v]&&v!==view)travel(v)});
addEventListener('keydown',e=>{if(e.key==='Escape')$('#drawer').classList.remove('open')});
$('#mapBtn').onclick=()=>{const m=$('#menu');m.hidden=!m.hidden;$('#mapBtn').setAttribute('aria-expanded',String(!m.hidden))};

/* ================= boot + bridge to the 3D module ================= */
let lastP=Date.now();const loadP=p=>{lastP=Date.now();const t=$('#loadTxt');if(t)t.textContent='Charting the seas… '+Math.round(p)+'%';const b=$('#loadBar');if(b)b.style.setProperty('--p',Math.round(p)+'%')};
const hideLoad=()=>{const l=$('#load');if(!l)return;l.style.opacity=0;setTimeout(()=>l.remove(),520)};
let seaFail=false;
function failSea(){if(G||seaFail)return;seaFail=true;hideLoad();
 $('#sea').insertAdjacentHTML('beforeend','<div class="nogl"><div><h2 class="pir" style="font-size:48px">The sea didn\'t load</h2><p>Your browser couldn\'t start the 3D map. You can still visit every page.</p><p><button class="btn" data-go="teams">Teams</button> <button class="btn" data-go="merch">Merch</button></p></div></div>')}
window.XP={livery:()=>curLivery(),drawEmblem,CLANS,$,$$,esc,clamp,rng,reduced,sfx,travel,progress:loadP,fail:failSea,get view(){return view},get muted(){return muted},
 ready(g){G=g;if(seaFail)return;if(view==='sea'){hideLoad();G.resume();G.intro(skipIntro)}else G.pause()}};
let skipIntro=false;
try{setupClouds()}catch(e){console.error(e)}
try{renderFxSlots()}catch(e){console.error(e)}
renderTeams();renderFeature(false);renderShop();renderCart();
const boot=d=>{
 if(d&&Array.isArray(d.cart)){cart=d.cart;renderCart()}
 if(d&&Number.isInteger(d.sel)&&CREW[d.sel]){sel=d.sel;renderTeams();renderFeature(false)}
 skipIntro=!!(d&&d.view);
 const h=location.hash.slice(1);const v=VIEWS[h]?h:(d&&VIEWS[d.view]?d.view:'sea');
 show(v);if(v!=='sea')hideLoad();
 const wd=setInterval(()=>{if(G)return clearInterval(wd);if(Date.now()-lastP>20000){clearInterval(wd);failSea()}},2000);
};
boot(null);
}
