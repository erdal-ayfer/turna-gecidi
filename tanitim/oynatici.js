const $=id=>document.getElementById(id),v=$('v'),max=460;
const paths={play:'M6 4L20 12 6 20Z',pause:'M7 4V20M17 4V20',vol:'M3 9H7L12 5V19L7 15H3ZM16 8Q20 12 16 16M19 4Q26 12 19 20',off:'M3 9H7L12 5V19L7 15H3ZM16 9L22 15M22 9L16 15',prev:'M5 5V19M19 5L8 12 19 19Z',next:'M19 5V19M5 5L16 12 5 19Z',list:'M3 6H4M3 12H4M3 18H4M9 6H21M9 12H21M9 18H21',down:'M5 9L12 16 19 9',right:'M9 5L16 12 9 19',star:'M10 3Q11 12 20 13Q11 14 10 23Q9 14 1 13Q9 12 10 3ZM19 1V7M16 4H22',find:'M16 16L21 21M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 1 1 18 10.5',text:'M3 4H21V20H3ZM7 9H17M7 14H14',full:'M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15',keyboard:'M2 5H22V19H2ZM6 9H7M10 9H11M14 9H15M18 9H19M6 12H7M10 12H11M14 12H15M18 12H19M8 15H16'};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
document.querySelectorAll('[data-i]').forEach(e=>e.outerHTML=icon(e.dataset.i));
if(innerWidth<=580){$('read').classList.add('active');$('read').setAttribute('aria-pressed','true');$('reading').hidden=false}
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0'),num=x=>Number(x).toLocaleString('tr-TR'),line=(a,b,cls='')=>'<div class="line '+cls+'"><span>'+a+'</span><b>'+b+'</b></div>';
const labs=['Av ödülünü hesapla','Sınıfları karşılaştır','EXP rotanı dene','Becerini evrimle','Demirciyi dene','İlmekleri değiştir','Zindanını seç','Kervan yükünü hazırla','Yoldaşını seç','Şerefini hesapla','Sezon puanını bul','Çevrim içi avnı hesapla','Pazarda satış dene','Rotanı seç'];
const foldText=t=>t.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
let chapter=-1,scene=-1,expanded=-1,labOpen=false,lastScroll=0,started=false,memory=0,restore=false;
const find=(a,t)=>Math.max(0,a.findLastIndex(s=>s.at<=t+.001));
const list=$('list'),lab=$('lab'),search=$('search'),reading=$('reading');
function buildList(){
 const query=foldText(search.value.trim());
 list.innerHTML=C.map((ch,i)=>{
  const whole=query&&foldText(ch.name+' '+labs[i]).includes(query),matches=S.filter(s=>s.ch===i&&(!query||whole||foldText([s.head,s.a,s.b,s.key].join(' ')).includes(query)));
  if(!matches.length)return '';
  const open=!!query||i===expanded;
  return '<div class="entry '+(chapter===i?'selected':'')+'" data-c="'+i+'"><button class="jump" data-at="'+(query?matches[0].at:ch.at)+'"><img alt="" src="data:image/jpeg;base64,'+thumbs[i]+'"><span><strong>'+ch.name+'</strong><small>'+clock(ch.at)+' &nbsp;·&nbsp; '+matches.length+' sahne</small></span></button><button class="fold" aria-label="'+ch.name+' sahneleri" aria-expanded="'+open+'" data-fold="'+i+'">'+icon('down')+'</button></div>'+(open?'<div class="sub">'+matches.map(s=>'<button class="'+(s.num===scene?'here':'')+'" data-at="'+s.at+'"><span>'+clock(s.at)+'</span>'+s.head+'</button>').join('')+'</div>':'')
 }).join('')||'<p class="empty">Bu aramayla eşleşen sahne yok.</p>';
}
list.onwheel=list.ontouchstart=()=>lastScroll=Date.now();
list.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.fold!==undefined){let i=+b.dataset.fold;if(search.value){search.value='';expanded=i}else expanded=i===expanded?-1:i;buildList();list.querySelector('[data-c="'+i+'"]')?.scrollIntoView({block:'nearest'});return}
 if(b.dataset.at!==undefined){b.blur();jump(+b.dataset.at)}
};
search.oninput=buildList;
search.onkeydown=e=>{if(e.key==='Enter')list.querySelector('[data-at]')?.click()};
function update(force=false){
 let time=pending??v.currentTime??0,si=find(S,time),s=S[si],i=s.ch;
 $('seek').value=time;$('clock').textContent=clock(time)+' / 7:40';$('thumb').style.left=$('progress').style.width=time/max*100+'%';
 if(si===scene&&!force)return;
 scene=si;$('topic').textContent=String(i+1).padStart(2,'0')+'   /   '+C[i].name;$('headline').textContent=si===0?'İlk avdan ustalığa':s.head;
 reading.innerHTML=s.a+' '+s.b+'<strong>'+s.key+'</strong>';
 $('experiment').querySelector('span').textContent=labs[i];$('prev').disabled=i===0&&si===0;$('next').disabled=i===C.length-1;
 if(i!==chapter||force){
  chapter=i;if(labOpen)demo(i);
  list.querySelectorAll('.entry').forEach(row=>row.classList.toggle('selected',+row.dataset.c===i));
  const row=list.querySelector('.selected');
  if(row&&!search.value&&Date.now()-lastScroll>4500&&list.clientHeight){
   let y=row.getBoundingClientRect().top-list.getBoundingClientRect().top;
   if(y<0||y+row.offsetHeight>list.clientHeight)list.scrollTop+=y-list.clientHeight*.3
  }
 }
 list.querySelectorAll('.sub button').forEach(b=>b.classList.toggle('here',+b.dataset.at===s.at));
}
function play(){if(v.error){v.load()}if(pending!==null)v.currentTime=pending;else if(v.ended){v.currentTime=0;update()}started=true;$('cover').hidden=true;if(labOpen)side(false);v.play().catch(e=>{if(e.name!=='AbortError')error()})}
function jump(t){seekTo(Math.min(max-.01,t+.43));update();play();if(innerWidth<=860)$('player').scrollIntoView({block:'start',behavior:'smooth'})}
function toggle(){if(v.paused||v.ended)play();else v.pause()}
function error(){$('err').hidden=false;$('err').textContent='Video yüklenemedi. Bağlantını kontrol edip tekrar dene. Bölümlerdeki denemeleri kullanabilirsin.'}
v.onerror=error;v.ontimeupdate=()=>update();v.onplaying=()=>{$('err').hidden=true;$('cover').hidden=true};v.onseeked=()=>update();
v.onplay=v.onpause=()=>{$('play').innerHTML=icon(v.paused?'play':'pause');$('play').setAttribute('aria-label',v.paused?'Oynat':'Duraklat')};
v.onended=()=>{$('cover').hidden=false;$('begin').innerHTML=icon('play')+'Yeniden izle';update()};
v.onclick=$('play').onclick=$('cover').onclick=toggle;
$('prev').onclick=()=>jump(C[Math.max(0,chapter-1)].at);$('next').onclick=()=>jump(C[Math.min(C.length-1,chapter+1)].at);
$('seek').oninput=()=>{seekTo(+$('seek').value);$('cover').hidden=true;update()};
$('seek').onpointermove=e=>{const r=e.target.getBoundingClientRect(),f=Math.max(0,Math.min(1,(e.clientX-r.x)/r.width)),t=f*max,h=$('hint');h.textContent=clock(t)+'  ·  '+S[find(S,t)].head;h.hidden=false;h.style.left=Math.min(r.width-h.offsetWidth+12,Math.max(6,f*r.width-h.offsetWidth/2))+'px'};
$('seek').onpointerleave=$('seek').onpointerup=()=>$('hint').hidden=true;
C.slice(1).forEach(c=>$('rail').insertAdjacentHTML('beforeend','<i style="left:'+c.at/max*100+'%"></i>'));
v.onvolumechange=()=>{const quiet=v.muted||!v.volume;$('volume').value=v.muted?0:v.volume;$('mute').innerHTML=icon(quiet?'off':'vol');$('mute').setAttribute('aria-label',quiet?'Sesi aç':'Sesi kapat')};
v.volume=.8;$('volume').oninput=()=>{v.volume=+$('volume').value;v.muted=!v.volume};
$('mute').onclick=()=>{if(!v.volume){v.volume=.8;v.muted=false}else v.muted=!v.muted};
$('speed').onchange=()=>v.playbackRate=+$('speed').value;
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():$('player').requestFullscreen?$('player').requestFullscreen():v.webkitEnterFullscreen?.();
$('read').onclick=()=>{reading.hidden=!reading.hidden;$('read').classList.toggle('active',!reading.hidden);$('read').setAttribute('aria-pressed',String(!reading.hidden));if(!reading.hidden&&document.fullscreenElement)document.exitFullscreen()};
function side(on){
 labOpen=on;
 if(on){v.pause();if(!list.hidden)memory=list.scrollTop;demo(chapter)}
 $('chap').classList.toggle('on',!on);$('try').classList.toggle('on',on);
 list.hidden=document.querySelector('.search').hidden=on;lab.hidden=document.querySelector('.btm').hidden=!on;
 if(!on){list.scrollTop=memory;update(true)}
 if(on&&innerWidth<=860)document.querySelector('.side').scrollIntoView({block:'start',behavior:'smooth'})
}
$('experiment').onclick=$('try').onclick=()=>side(true);
$('chap').onclick=()=>{if(labOpen)side(false)};
$('back').onclick=()=>{side(false);play();if(innerWidth<=860)$('player').scrollIntoView({block:'start'})};
$('keys').onclick=()=>{restore=!v.paused;v.pause();$('help').showModal()};
$('close').onclick=()=>$('help').close();$('help').onclose=()=>{if(restore)play()};
$('keymap').innerHTML=[['Oynat veya duraklat','Boşluk'],['Beş saniye geri veya ileri','←  →'],['Önceki veya sonraki bölüm','P  /  N'],['Bölümü dene','D'],['Metni göster','T'],['Ses ve tam ekran','M  /  F']].map(r=>line(...r)).join('');
document.onkeydown=e=>{
 if($('help').open||e.ctrlKey||e.altKey||e.metaKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
 const k=e.key.toLowerCase();
 if(k===' '&&e.target.closest('button'))return;
 if(k===' '){e.preventDefault();toggle()}
 if(k==='arrowright'||k==='arrowleft'){e.preventDefault();seekTo(Math.min(max,Math.max(0,(pending??v.currentTime)+(k==='arrowright'?5:-5))));$('cover').hidden=true}
 const btn={p:'prev',n:'next',d:'experiment',m:'mute',f:'full',t:'read'}[k];
 if(btn){if(k==='d'&&document.fullscreenElement)document.exitFullscreen();$(btn).click()}
 if(k==='escape'&&labOpen)side(false)
};

function demo(i){lab.onclick=null;
 const A=D.inventory,B=D.skill_book,R=D.expedition,H=D.honor;
 const options=(arr,index=0)=>arr.map((s,j)=>'<option value="'+j+'" '+(j==index?'selected':'')+'>'+s+'</option>').join('');
 const select=(name,id,a,j=0)=>'<label>'+name+'<select id="x'+id+'">'+options(a,j)+'</select></label>';
 const slider=(name,id,min,max,init)=>'<label>'+name+' <em id="val'+id+'">'+init+'</em><input id="x'+id+'" type="range" min="'+min+'" max="'+max+'" value="'+init+'"></label>';
 const amount=(name,id,init,max,min=0)=>'<label>'+name+'<input type="number" id="x'+id+'" min="'+min+'" max="'+max+'" step="1" value="'+init+'"></label>';
 const x=j=>$('x'+j),y=j=>x(j).type==='number'?Math.min(+x(j).max,Math.max(+x(j).min,Math.floor(+x(j).value))):+x(j).value;
 const classes=D.roster.CLASSES,roles=classes.map(p=>p.title);
 const btn=(id,title)=>'<button id="'+id+'">'+title+'</button>';
 let ui='',render=()=>'',bind=()=>{},note='';
 if(i===0){
 ui=select('Yaratık rotası',0,D.routes.map(z=>z.name))+slider('Av sayısı',1,1,100,25);
 render=()=>{let a=D.routes[y(0)],n=y(1),boss=Math.floor(n/5);return '<big>'+a.creature+'</big>'+line('Bölge bossu',boss)+line('Toplam EXP',num(n*a.exp))+line('Toplam altın',num((n+boss)*a.gold))+line('Rota seviyesi',a.level)};
 note='Uygun seviyede, ilk yaratıktan başlayan örnek. Geçici bonuslar ve seviye geçişleri hesaba katılmaz.';
 }else if(i===1){
 ui=select('Kahraman',0,roles)+select('Nitelik',1,D.roster.LABELS);
 render=()=>{let a=classes[y(0)];return '<big>'+a.move+'</big><p>'+a.description+'</p>'+line('Silah',a.weapon)+line('Vuruş dizisi',a.cycle)+line('Birincil nitelik',D.roster.LABELS[a.primary])+line('1 puan '+D.roster.LABELS[y(1)],a.traits[y(1)])+btn('see','Sınıfı filmde izle')};
 bind=()=>lab.onclick=see;
 function see(e){if(e.target.id==='see')jump(S[4+y(0)].at)}
 }else if(i===2){
 ui=slider('Karakter seviyesi',0,1,100,48)+slider('Seviye ilerlemesi (%)',1,0,99,43)+select('Av rotası',2,D.routes.map(z=>z.name),4);
 render=()=>{let lv=y(0),r=D.routes[y(2)],pr=y(1),zone=lv<32?0:lv<65?1:2,cost=D.xp[lv-1],xp=Math.floor(pr*cost/100),step=lv>=10?Math.floor(pr/10)+1:pr<30?3:pr<60?6:10,hunt=Math.round(r.exp*(r.area<zone?.25:1)),left=Math.ceil(cost*step/10)-xp;
 let reward=['1 toz','1 külçe','1 stat','1 öz','1 Örgü Parçası','1 stat','1 toz','1 külçe','1 Örgü Parçası','1 stat ve 1 beceri'][step-1];
 if(lv==100&&[3,6,10].includes(step))reward='+1 saldırı ve +'+(step==10?9:8)+' can';
 return '<big>%'+step*10+' • '+reward+'</big>'+line('Ödüle kalan EXP',num(left))+(r.level>lv?'<p>Bu rota '+r.level+'. seviyede açılır.</p>':line('Av başına EXP',hunt)+line('Kalan av',num(Math.ceil(left/hunt)))+(r.area<zone?'<p>Eski bölgede EXP %25’e düşer.</p>':''))};
 note='İksirsiz av tahmini. Önceki kademe av şartının tamamlandığı varsayılır. 100. seviyede ilk ustalık gösterilir.';
 }else if(i===3){
 ui=select('Sınıf',0,roles)+select('Beceri',1,D.ability_data.LIST.slice(0,6).map(a=>a.title))+slider('Derece',2,1,15,13);
 let role=0;
 render=()=>{if(role!==y(0)){role=y(0);x(1).innerHTML=options(D.ability_data.LIST.slice(6*role,6*role+6).map(a=>a.title))}let a=D.ability_data.LIST[6*role+y(1)],r=y(2),j=r-11;
 return '<big>'+a.title+' · '+(j<0?r:'Evrim '+B.STAGES[j])+'</big><p>'+a.detail+'</p>'+line('Yeniden kullanım',a.cd+' sn')+line('Gerekli seviye',j<0?B.LEVELS[y(1)]:B.GATES[j])+line('Bu adımın puanı',j<0?Number(r>1):B.POINT_COST[j])+line('İlk açılışta sınıf taşı',j<0?0:B.STONE_COST[j])+(j>=2?'<p><em>Evrim III</em> · '+a.special+'</p>':'')};
 note='Her adım önceki dereceyi gerektirir. Yeterli puanı da biriktirmelisin. Açılan evrim kademesi sıfırlamada korunur.';
 }else if(i===4){
 ui=select('Eşya grubu',0,D.sets.map(a=>a.name),1)+slider('Hedef artı',1,1,9,6)+select('Nadirlik',2,A.RARITY.slice(1),2);
 render=()=>{let s=D.sets[y(0)],j=y(1)-1,c=s.cost[j],r=D.forge.COSTS[j],leg=y(2)===3;
 if(!y(0)&&y(2)>=2)return '<p>Av eşyaları Maviye kadar gelişir. Daha yüksek kalite için set seç.</p>';
 return '<big>'+s.name+'  +'+(j+1)+'</big>'+line('Başarı','%'+r[0])+line('Değişmez','%'+(r[1]+(leg?r[3]:0)))+line('Düşüş','%'+r[2])+line('Yanma','%'+(leg?0:r[3]))+line('Külçe / Öz / Toz',c.slice(0,3).join(' / '))+line('Altın',num(c[3]))+'<p>'+s.bonus+'</p>'};
 note='Bir denemenin bedeli ve olasılıkları. Seviye ve nadirlik yükseltmeleri ayrı yapılır.';
 }else if(i===5){
 ui=select('Ekipman yuvası',0,A.SLOTS)+btn('roll','6. ve 7. ilmeği değiştir');
 let base=[],moon=[],count=0,slot=-1;
 function draw(arr,n){let pool=[...arr];return Array.from({length:n},()=>{let id=pool.splice(Math.floor(Math.random()*pool.length),1)[0],r=Math.random()*100,p=A.POWERS[id][r<40?0:r<70?1:r<88?2:r<98?3:4],a=A.AFFIXES[id];return [a[0],A.ATTR[a[1]]+' +'+(['monument','boss','finish'].includes(a[1])?'%':'')+(a[1]==='speed'?num(p/100):p)]})}
 render=()=>{if(y(0)!==slot){slot=y(0);base=draw(D.pool[slot][0],5);moon=draw(D.pool[slot][1],2);count=0}
 return base.concat(moon).map(([a,b],k)=>line(k+1+' · '+a,b,k>=5?'moon':'')).join('')+line('Örnek mühür kullanımı',count)};
 bind=()=>$('roll').onclick=()=>{moon=draw(D.pool[slot][1],2);count++;refresh()};
 note='Tamamlanmış bir set parçası örneği. İlk beş sabit kalır. Yeni bir yuva seçersen başka bir parça oluşturulur.';
 }else if(i===6){
 ui=select('Zindan',0,D.boss.map(b=>b.name))+select('Zorluk',1,['Normal','Zor','Efsanevi']);
 render=()=>{let b=D.boss[y(0)];return '<big>'+b.enemy+'</big><p>'+b.hint+'</p>'+line('Giriş seviyesi / güç',b.level+' / '+b.power)+line('Bilet',R.TICKETS[b.area])+line('Zaferde tüy',2+y(1))+line('Evrim Taşı',b.stones[y(1)])+line('Set',D.sets[b.tier].name)+line('Bekleme','5 dakika')};
 note='Zor için Normal’i, Efsanevi için Zor’u kazan. Her giriş bir bilet harcar. Aynı bossun beklemesi ortaktır.';
 }else if(i===7){
 ui=select('Yerel bölge',0,R.TICKETS)+slider('Tamamlanan teslim',1,0,24,4)+btn('send','Örnek teslim yap');
 render=()=>{const z=y(0),c=y(1),q=(c+z)%3,k=z+1,m=Math.min(3,Math.floor(c/5));$('send').disabled=c===24;return '<big>'+R.TICKETS[z]+' • '+(c+1)+'. teslim</big>'+line('Gereken yük',k*R.CARGO_COST[q]+' '+['demir','sazan','çiçek'][q])+line('Altın',num(D.forge.TICKET_GOLD[z]/5))+line('Karşılık',k*R.CARGO_REWARD[q]+m+' '+['öz','külçe','toz'][q])+line('Bu teslimde bilet',c%5===4?'Evet':'Hayır')+line('Kazanılan bilet',Math.floor(c/5))+line('Mevcut bonus','+'+m)};
 bind=()=>$('send').onclick=()=>{x(1).stepUp();refresh()};
 note='Teslimi yaptığında sıradaki yükü görürsün. Örnekte malzemelerin yeterli olduğu varsayılır.';
 }else if(i===8){
 ui=select('Yoldaş',0,D.pets.map(a=>a.name))+slider('Bağ seviyesi',1,1,5,2);
 render=()=>{const p=D.pets[y(0)],r=y(1)-1;return '<big>'+p.kind+'</big>'+line('Bağ eşiği',D.companions.THRESHOLDS[r])+line('Hesap pasifi',p.passive)+line('Çağrıldığında',p.skills[r])+'<p>'+(r?'Avcı veya Bekçi yolunu seçebilirsin.':'Yol seçimi için 25 bağa ulaş.')+'</p>'};
 note='Temel yoldaş etkileri gösterilir. Yol bonusları ayrıca uygulanır.';
 }else if(i===9){
 ui='<p>Bugün tamamladığın görevleri seç.</p>'+H.QUESTS.map((q,k)=>'<label class="checks"><input id="x'+k+'" type="checkbox">'+q+'</label>').join('');
 render=()=>{if(x(2).checked)x(1).checked=true;let a=H.QUESTS.map((_,j)=>x(j).checked?H.PRIZE[j]:0),b=a.filter(Boolean).length>=3?H.PRIZE[4]:0;return '<big>'+num(a.reduce((s,r)=>s+r,b))+' şeref</big>'+line('Üç görev bonusu',b)+line('İlk nişan',H.PRICES[0]+' şeref')};
 note='Üç rakiple savaşmak düello görevini de tamamlar. Ek şeref için dört görevden üçü yeter. Gece yarısından önce topla.';
 }else if(i===10){
 ui=amount('Yaratık ve bölge bossu',0,250,999999)+amount('Anıt',1,25,999999)+amount('Zindan bossu',2,2,9999);
 render=()=>{let n=y(0)+y(1)*4+y(2)*100,l=R.STEPS.filter(k=>k<=n).length;return '<big>'+num(n)+' sezon puanı</big>'+line('Kademe',l+' / 10')+line('Sonraki hedef',l<10?num(R.STEPS[l]-n)+' puan':'Tamamlandı')+line('Ek sıra',num(R.PASS_PRICE)+' altın')};
 note='Yerel sezon kartının hesabıdır. 28 günlük çevrim içi sezon ayrı ilerler.';
 }else if(i===11){
 ui=slider('Çevrim içi av • dakika',0,0,960,60)+slider('Kuvvet puanı',1,0,5,3);
 render=()=>{let n=y(0)*5;return '<big>'+num(n)+' hedef</big>'+line('Bölge bossu',Math.floor(n/5))+line('Avdan şan',Math.floor(y(0)/30))+line('Kuvvet / Direnç',y(1)+' / '+(5-y(1)))+line('Saldırı','+'+y(1)*2)+line('Savunma','+'+(5-y(1)))};
 note='Av süresi en çok 16 saattir. Stat örneğinde daha önce kazanılmış 5 puan dağıtılır.';
 }else if(i===12){
 ui=amount('İlana konacak adet',0,100,9999,1)+amount('Birim fiyat • altın',1,100,1000000000,1)+slider('İtibar',2,0,60,10);
 render=()=>{let n=y(0)*y(1),post=Math.ceil(n/100),tax=Math.ceil(n/20);return n<100||n>1e9?'<p>Emir tutarı 100 ile 1 milyar altın arasında olmalı.</p>':'<big>'+num(n-post-tax)+' net altın</big>'+line('Tam satış',num(n))+line('İlan • %1','−'+num(post))+line('Satış • %5','−'+num(tax))+line('Ek emir yuvası','+'+Math.min(5,Math.floor(y(2)/10)))+line('Şan eşiği sayısı',Math.floor(y(2)/5))};
 note='Tamamı yazdığın fiyattan satılırsa alacağın tutar. Fiyatlar örnektir. İtibar, Atölye siparişlerinden gelir.';
 }else{
 ui='<p>Ne yapmak istiyorsun? Bir hedef seçip ilgili sahneye dön.</p>'+[[2,'İlk silahımı kuşanayım'],[11,'Seviye atlayayım'],[16,'Bir beceriyi geliştireyim'],[28,'Ay ilmeklerini yenileyeyim'],[31,'Kül Yelesi’yle savaşayım'],[38,'Kervandan bilet alayım'],[57,'Piyasaya bakayım']].map(([id,t])=>'<button data-sc="'+id+'">'+t+' ↗</button>').join('');
 bind=()=>lab.querySelectorAll('[data-sc]').forEach(b=>b.onclick=()=>jump(S[b.dataset.sc].at))
 }
 lab.innerHTML='<div class="eyebrow">Deneme • '+String(i+1).padStart(2,'0')+'</div><h2>'+labs[i]+'</h2>'+ui+'<div id="res" aria-live="polite" class="result"></div><small>'+note+'</small>';
 lab.scrollTop=0;
 $('wiki').href='https://erdal-ayfer.github.io/turna-gecidi/#'+C[i].link;
 function refresh(){lab.querySelectorAll('input[type=range]').forEach(el=>$('val'+el.id.slice(1)).textContent=num(+el.value));$('res').innerHTML=render()}
 lab.oninput=refresh;lab.onchange=e=>{if(e.target.type==='number')e.target.value=y(e.target.id.slice(1));refresh()};bind();refresh()
}

// A shared demo opens without having to fetch the movie first.
let pending=null, copiedTimer;
function seekTo(t){
 if(v.readyState===0){
  pending=t;
  v.preload='auto';
  v.currentTime=t;
 }else v.currentTime=t;
 update();
}
v.onloadedmetadata=()=>{
 if(pending!==null){const t=pending;pending=null;v.currentTime=t}
 update();
};
function route(){
 const [key,mode]=location.hash.slice(1).split('/');
 const i=Math.max(0,C.findIndex(c=>c.link===key));
 v.pause();
 if(labOpen)side(false);
 const start=C[i].at;
 if(!v.readyState)pending=start;
 else v.currentTime=start;
 $('cover').hidden=false;
 $('begin').innerHTML=icon('play')+(i?'Bölümü oynat':'Filmi başlat');
 update(true);
 if(mode==='dene'&&key===C[i].link)side(true);
}
$('share').onclick=async()=>{
 const url=new URL(location.href);
 url.hash=chapter===0&&!labOpen?'':C[chapter].link+(labOpen?'/dene':'');
 try{
  await navigator.clipboard.writeText(url.href);
  $('copied').hidden=false;
  clearTimeout(copiedTimer);
  copiedTimer=setTimeout(()=>$('copied').hidden=true,2200);
 }catch{
  $('address').value=url.href;
  $('copyDialog').showModal();
  $('address').select()
 }
};
window.addEventListener('hashchange',route);
v.src='film-v27.mp4';
buildList();
route();
