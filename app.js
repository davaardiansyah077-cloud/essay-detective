{
const $=id=>document.getElementById(id);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- data ---------- */
const STAT=[["ide","Ide"],["fakta","Fakta"],["kerangka","Kerangka"],["ejaan","Ejaan"],["fokus","Fokus"]];
const CLASS={
  I:{name:"Pencetus Ide",color:"#D99A00",tag:"Selalu punya sudut pandang yang segar.",
     sk:[["Peta Pikiran","Tulis topik di tengah kertas, tarik cabang ide sebanyak mungkin selama 5 menit."],["Persempit Topik","Ubah topik besar jadi masalah di sekitarmu yang bisa kamu amati."]]},
  F:{name:"Pemburu Fakta",color:"#1F8A85",tag:"Tidak mudah percaya sebelum ada buktinya.",
     sk:[["Cek Dua Sumber","Pastikan satu data muncul di dua sumber yang tepercaya."],["Catat Sumber","Simpan judul, penulis, dan tautan sejak awal, bukan di akhir."]]},
  K:{name:"Penyusun Kerangka",color:"#3B6FD8",tag:"Tulisannya rapi dari awal sampai akhir.",
     sk:[["Kerangka Tiga Bagian","Tulis satu kalimat untuk pendahuluan, isi, dan penutup sebelum mulai."],["Satu Paragraf, Satu Ide","Setiap paragraf hanya membahas satu gagasan."]]},
  E:{name:"Perangkai Kata",color:"#E8432F",tag:"Kalimatnya enak dan lancar dibaca.",
     sk:[["Baca Keras","Bacakan esaimu. Kalimat yang bikin tersendat perlu diperbaiki."],["Cek KBBI","Ragu dengan ejaan? Cek di KBBI daring sebelum dikumpulkan."]]}
};
const WEAK={
  ide:["Topik","Mulai dari hal yang kamu lihat setiap hari, lalu tanyakan: kenapa ini terjadi, dan siapa yang terdampak?"],
  fakta:["Data","Cari angka di situs resmi, misalnya BPS atau kementerian, atau buat survei kecil di kelasmu sendiri."],
  kerangka:["Kerangka","Tulis kerangka berupa poin-poin dulu. Kalimat lengkap baru ditulis setelah urutannya jelas."],
  ejaan:["Pilihan kata","Sisihkan 10 menit di akhir khusus untuk mengecek ejaan, tanda baca, dan kata baku."]
};
const RANK=[[330,"Detektif Utama",5],[280,"Inspektur Esai",4],[220,"Analis Esai",3],[0,"Detektif Magang",2]];
const STAGES=[
  {id:"topik",name:"Briefing Kasus",sub:"Tentukan topik dan fokus masalah",c:"#D99A00"},
  {id:"sort", name:"Laboratorium Fakta",sub:"Periksa data ekonomi dan bedakan fakta dari opini",c:"#315A91"},
  {id:"tesis",name:"Ruang Tesis",sub:"Bangun argumen dan rumuskan judul esai",c:"#C65D3A"},
  {id:"match",name:"Papan Investigasi",sub:"Susun bagian esai menjadi alur yang logis",c:"#5277A8"},
  {id:"typo", name:"Forensik Bahasa",sub:"Temukan kata yang salah eja",c:"#8E5BD8"},
  {id:"tutup",name:"Laporan Akhir",sub:"Tarik kesimpulan yang kuat",c:"#263F63"},
];

/* ---------- state ---------- */
let S;
function reset(){S={nick:"",av:{skin:1,hat:0,hair:0,face:0,apron:0,bg:0},st:{ide:30,fakta:30,kerangka:30,ejaan:30,fokus:30},cls:{I:0,F:0,K:0,E:0},stage:0,weak:"kerangka"}}
reset();
function show(id){["s-title","s-create","s-game","s-result"].forEach(s=>$(s).classList.toggle("hide",s!==id));scrollTo(0,0)}
function gain(k,n){S.st[k]=Math.max(10,Math.min(99,S.st[k]+n));if(n>0)toast("+"+n+" "+STAT.find(s=>s[0]===k)[1])}
let tq=Promise.resolve();
function toast(t){tq=tq.then(async()=>{const e=$("toast");e.textContent=t;e.classList.add("on");await sleep(900);e.classList.remove("on");await sleep(250)})}

/* ---------- sound ---------- */
let sound=true,AC=null;
function tone(f,d=.09,type="sine",v=.07){if(!sound)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();
  const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.value=v;o.connect(g);g.connect(AC.destination);
  o.start();g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+d);o.stop(AC.currentTime+d)}catch(e){}}
const sfx={tap:()=>tone(520,.06,"triangle"),good:()=>{tone(587,.1);setTimeout(()=>tone(784,.14),90)},bad:()=>tone(196,.18,"square",.04),
  win:()=>[523,659,784,988,1046].forEach((f,i)=>setTimeout(()=>tone(f,.16,"triangle",.07),i*100)),tick:()=>tone(880,.03,"sine",.03)};
$("snd").onclick=()=>{sound=!sound;$("snd").textContent=sound?"ON":"OFF";sfx.tap()};

/* ---------- detective avatar (100-unit canvas drawing) ---------- */
const AV={
  skin:[["Terang","#F6D2B0"],["Kuning langsat","#E9B98E"],["Sawo matang","#C98D5E"],["Cokelat","#9C6642"],["Gelap","#6A4229"]],
  hat:["Topi detektif","Kupluk","Kerudung","Tanpa penutup"],
  hair:[["Hitam","#231B17"],["Cokelat tua","#553521"],["Cokelat muda","#A8743A"],["Abu-abu","#8C8C8C"]],
  face:["Senyum","Tertawa","Kacamata","Kedip"],
  apron:[["Navy","#243B5A"],["Cokelat","#76543A"],["Krem","#D8C6A5"],["Biru","#3B6FD8"],["Ungu","#65558F"],["Arang","#2B2B2B"]],
  bg:[["Arsip","#E7D7B5","#B68A4B"],["Kantor","#C8D5E4","#315A91"],["Kota","#E5C7B9","#9B5A45"],["Langit","#C3D4FF","#5277A8"],["Malam","#35506A","#0F1D2B"]]
};
function shade(h,f){const n=parseInt(h.slice(1),16);let r=n>>16,g=(n>>8)&255,b=n&255;const m=v=>Math.max(0,Math.min(255,Math.round(f>1?v+(255-v)*(f-1):v*f)));
  return"#"+[m(r),m(g),m(b)].map(v=>v.toString(16).padStart(2,"0")).join("")}
function rr(c,x,y,w,h,r){c.beginPath();c.roundRect?c.roundRect(x,y,w,h,r):c.rect(x,y,w,h)}
function drawChef(c,x,y,size,av){
  const u=size/100,skin=AV.skin[av.skin][1],hair=AV.hair[av.hair][1],coat=AV.apron[av.apron][1],bg=AV.bg[av.bg],ink="#20283A";
  c.save();c.translate(x,y);c.scale(u,u);c.save();c.beginPath();c.arc(50,50,50,0,7);c.clip();
  const g=c.createRadialGradient(50,35,5,50,50,65);g.addColorStop(0,bg[1]);g.addColorStop(1,bg[2]);c.fillStyle=g;c.fillRect(0,0,100,100);
  c.strokeStyle="rgba(255,255,255,.22)";c.lineWidth=.8;for(let i=0;i<=100;i+=12.5){c.beginPath();c.moveTo(i,0);c.lineTo(i,100);c.moveTo(0,i);c.lineTo(100,i);c.stroke()}
  const hijab=av.hat===2;
  // trench coat and shirt
  c.fillStyle=coat;rr(c,13,73,74,48,14);c.fill();c.fillStyle="#F3EBDD";c.beginPath();c.moveTo(39,73);c.lineTo(50,91);c.lineTo(61,73);c.closePath();c.fill();
  c.strokeStyle=shade(coat,.78);c.lineWidth=1.5;c.beginPath();c.moveTo(50,91);c.lineTo(50,112);c.stroke();
  if(hijab){c.fillStyle=shade(coat,.85);rr(c,27,25,46,62,22);c.fill()}
  else{c.fillStyle=shade(skin,.86);rr(c,45,64,10,12,3);c.fill()}
  if(!hijab){c.fillStyle=shade(skin,.92);c.beginPath();c.arc(33,52,4,0,7);c.arc(67,52,4,0,7);c.fill()}
  const hg=c.createLinearGradient(32,0,68,0);hg.addColorStop(0,shade(skin,1.08));hg.addColorStop(1,shade(skin,.9));c.fillStyle=hg;c.beginPath();c.ellipse(50,51,hijab?15.5:17,hijab?17.5:19,0,0,7);c.fill();
  if(!hijab&&av.hat!==1){c.fillStyle=hair;c.beginPath();c.ellipse(50,44,18,13.5,0,Math.PI,0);c.lineTo(68,48);c.quadraticCurveTo(58,38,40,41);c.quadraticCurveTo(35,44,32,50);c.closePath();c.fill()}
  c.fillStyle="rgba(220,105,95,.28)";c.beginPath();c.arc(39.5,58,3.4,0,7);c.arc(60.5,58,3.4,0,7);c.fill();
  c.fillStyle=ink;c.strokeStyle=ink;c.lineCap="round";c.lineWidth=1.6;
  if(av.face===3){c.beginPath();c.arc(44,52,2,0,7);c.fill();c.beginPath();c.moveTo(53.5,52.5);c.quadraticCurveTo(56,50,58.5,52.5);c.stroke()}else{c.beginPath();c.arc(44,52,2,0,7);c.arc(56,52,2,0,7);c.fill()}
  if(av.face===2){c.lineWidth=1.3;c.beginPath();c.arc(44,52,5,0,7);c.stroke();c.beginPath();c.arc(56,52,5,0,7);c.stroke();c.beginPath();c.moveTo(49,51.5);c.lineTo(51,51.5);c.stroke()}
  c.lineWidth=1.6;if(av.face===1){c.beginPath();c.moveTo(43.5,59);c.quadraticCurveTo(50,68,56.5,59);c.closePath();c.fill()}else{c.beginPath();c.moveTo(45,60);c.quadraticCurveTo(50,64.5,55,60);c.stroke()}
  // detective hat, knit cap, or hijab detail
  if(av.hat===0){c.fillStyle="#263B5A";c.beginPath();c.ellipse(50,35,21,10,0,Math.PI,0);c.closePath();c.fill();rr(c,31,34,38,7,3);c.fill();c.fillStyle="#F4C95D";c.beginPath();c.arc(50,34,2.3,0,7);c.fill();c.fillStyle="#263B5A";c.beginPath();c.ellipse(50,42,19,5,0,Math.PI,0);c.fill()}
  else if(av.hat===1){c.fillStyle=coat;c.beginPath();c.arc(50,46,18,Math.PI,0);c.lineTo(68,48);c.lineTo(32,48);c.closePath();c.fill()}
  else if(hijab){c.fillStyle=coat;c.beginPath();c.ellipse(50,44,19,18,0,Math.PI*1.02,-.02);c.lineTo(66,52);c.quadraticCurveTo(50,30,34,52);c.closePath();c.fill()}
  // magnifying-glass badge
  c.strokeStyle="#F4C95D";c.lineWidth=2.5;c.beginPath();c.arc(70,82,5,0,7);c.stroke();c.beginPath();c.moveTo(73.5,85.5);c.lineTo(78,90);c.stroke();
  c.restore();c.strokeStyle="rgba(255,255,255,.75)";c.lineWidth=2.5;c.beginPath();c.arc(50,50,48.5,0,7);c.stroke();c.restore();
}

/* ---------- title + create ---------- */
const heroAv={skin:1,hat:0,hair:0,face:1,apron:0,bg:0};
function drawHero(){const c=$("heroCv").getContext("2d");c.clearRect(0,0,300,300);drawChef(c,0,0,300,heroAv)}
drawHero();
let heroT=setInterval(()=>{heroAv.hat=(heroAv.hat+1)%4;heroAv.apron=(heroAv.apron+1)%6;heroAv.skin=(heroAv.skin+2)%5;heroAv.bg=(heroAv.bg+1)%4;drawHero()},1800);
function preview(){const c=$("pfp").getContext("2d");c.clearRect(0,0,480,480);drawChef(c,0,0,480,S.av)}
function builder(){
  const rows=[["Kulit","skin","dot"],["Penutup kepala","hat","chip"],["Rambut","hair","dot"],["Ekspresi","face","chip"],["Warna aksen","apron","dot"],["Latar","bg","dot"]];
  const b=$("builder");b.innerHTML="";
  rows.forEach(([lbl,key,kind])=>{const r=document.createElement("div");r.className="optrow";r.innerHTML=`<div class="lbl">${lbl}</div>`;
    const ch=document.createElement("div");ch.className="chips";
    AV[key].forEach((o,i)=>{const el=document.createElement("button");el.type="button";
      if(kind==="dot"){el.className="dot";el.style.background=key==="bg"?`linear-gradient(135deg,${o[1]},${o[2]})`:o[1];el.title=o[0];el.setAttribute("aria-label",lbl+": "+o[0])}
      else{el.className="chipc";el.textContent=o}
      if(S.av[key]===i)el.classList.add("on");
      el.onclick=()=>{sfx.tap();S.av[key]=i;[...ch.children].forEach(x=>x.classList.remove("on"));el.classList.add("on");preview()};ch.appendChild(el)});
    r.appendChild(ch);b.appendChild(r)});
  preview();
}
builder();
$("rnd").onclick=()=>{sfx.tap();for(const k in S.av)S.av[k]=Math.floor(Math.random()*AV[k].length);builder()};
$("b-start").onclick=()=>{sfx.tap();show("s-create");$("nick").focus()};
$("nick").addEventListener("input",e=>$("b-go").disabled=!e.target.value.trim());
$("nick").addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.value.trim())$("b-go").click()});
$("b-go").onclick=()=>{sfx.tap();S.nick=$("nick").value.trim().slice(0,16);$("hudName").textContent=S.nick;
  const c=$("avaHud").getContext("2d");c.clearRect(0,0,104,104);drawChef(c,0,0,104,S.av);show("s-game");renderBook()};

/* ---------- recipe book ---------- */
function hud(){$("prog").innerHTML=STAGES.map((_,i)=>`<i class="${i<S.stage?"on":""}"></i>`).join("");$("hudStar").textContent=S.stage+" dari 6 misi"}
function renderBook(){
  hud();const v=$("view");
  v.innerHTML=`<h2 style="font-size:30px">Berkas kasus</h2><p class="mute" style="margin:6px 0 0">Selesaikan misi satu per satu. Setiap misi mengasah satu kemampuan menulis esai.</p><div class="book">`+
    STAGES.map((s,i)=>`<div class="rcp ${i<S.stage?"done":i===S.stage?"now":""}"><div class="n" style="background:${s.c}">${i+1}</div><div><b>${s.name}</b><small>${s.sub}</small></div>${i<S.stage?'<span class="st">Selesai</span>':""}</div>`).join("")+`</div>`;
  const b=document.createElement("button");b.className="btn";b.textContent=S.stage<6?`Jalankan misi ${S.stage+1}`:"Lihat kartu detektifmu";
  b.onclick=()=>{sfx.tap();S.stage<6?play(S.stage):finish()};v.appendChild(b);
}
function head(i){const s=STAGES[i];return`<div class="stagehead"><div class="n" style="background:${s.c}">${i+1}</div><div><div class="mute" style="font-size:13px;font-weight:800">Misi ${i+1} dari 6</div><h2 style="font-size:28px">${s.name}</h2></div></div>`}
async function done(){S.stage++;hud();sfx.win();toast("Misi selesai!");await sleep(700);renderBook()}
function next(where,label="Lanjut"){const b=document.createElement("button");b.className="btn";b.textContent=label;b.onclick=()=>{sfx.tap();done()};where.appendChild(b);b.focus()}
function play(i){({topik:lvTopik,sort:lvSort,tesis:lvTesis,match:lvMatch,typo:lvTypo,tutup:lvTutup})[STAGES[i].id](i)}
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);

/* quiz helper: options [text, correct(bool), why] */
function quiz(holder,q,opts,onPick){
  holder.innerHTML=`<div class="scene">${q}</div><div class="o"></div><div class="after"></div>`;
  const o=holder.querySelector(".o");
  shuffle(opts).forEach(op=>{const b=document.createElement("button");b.className="opt";b.textContent=op[0];
    b.onclick=()=>{const all=o.querySelectorAll(".opt");all.forEach(x=>x.disabled=true);
      if(op[1]){sfx.good();b.classList.add("good")}else{sfx.bad();b.classList.add("bad");[...all].find(x=>x.textContent===opts.find(z=>z[1])[0]).classList.add("good")}
      holder.querySelector(".after").innerHTML=`<div class="fb ${op[1]?"ok":"no"}">${op[2]}</div>`;onPick(op,holder.querySelector(".after"))};o.appendChild(b)});
}

/* ---------- 1: topic ---------- */
function lvTopik(i){
  const v=$("view");v.innerHTML=head(i)+`<div id="q"></div>`;const q=$("q");
  q.innerHTML=`<div class="scene">Kamu ingin menulis esai bertema ekonomi, keuangan, atau perpajakan. Apa langkah pertama yang paling membantu?</div><div class="o"></div>`;
  [["Mencari berita dan data dulu","F","fakta"],["Menulis semua ide yang terlintas","I","ide"],["Membuat daftar poin-poin","K","kerangka"],["Langsung menulis kalimat pertama","E","ejaan"]]
  .forEach(([t,c,k])=>{const b=document.createElement("button");b.className="opt";b.textContent=t;
    b.onclick=async()=>{sfx.good();S.cls[c]+=3;gain(k,10);q.querySelectorAll(".opt").forEach(x=>x.disabled=true);b.classList.add("good");await sleep(700);step2()};q.querySelector(".o").appendChild(b)});
  function step2(){quiz(q,"Kamu memilih tema <b>Ekonomi dan Keuangan</b>. Topik mana yang paling tepat untuk dikembangkan menjadi esai?",[
    ["Kondisi ekonomi Indonesia",false,"Masih terlalu luas. Persempit menjadi persoalan atau kelompok tertentu, misalnya akses pembiayaan bagi UMKM."],
    ["Pemanfaatan QRIS untuk memperluas transaksi UMKM di pasar tradisional",true,"Tepat! Topiknya spesifik, relevan, dan bisa dikaji melalui data penggunaan QRIS serta pengalaman pedagang."],
    ["Seluruh sistem perpajakan Indonesia dari masa ke masa",false,"Cakupannya terlalu luas. Persempit pada satu persoalan, misalnya kepatuhan pajak UMKM atau pemanfaatan insentif pajak."],
    ["Sejarah perdagangan dunia dari masa ke masa",false,"Topik ini terlalu lebar untuk satu esai pemula. Fokuskan pada isu ekonomi tertentu dan periode yang jelas."]],
    (op,a)=>{gain("ide",op[1]?20:6);if(op[1])S.cls.I+=1;next(a)})}
}

/* ---------- 2: fact vs opinion sorter ---------- */
function lvSort(i){
  const FAK=["Menurut Bank Indonesia, QRIS dikembangkan sebagai standar kode QR pembayaran di Indonesia.","Laporan keuangan mencatat pendapatan UMKM sebesar Rp8 juta pada bulan ini.","Survei terhadap 100 pedagang menunjukkan 62 pedagang menerima pembayaran digital.","DJP menyediakan layanan administrasi perpajakan melalui sistem Coretax DJP.","BPS menerbitkan data inflasi dan indikator harga konsumen secara berkala.","Catatan usaha menunjukkan biaya produksi naik 10% dibanding bulan sebelumnya.","Rekening koran memuat catatan transaksi yang terjadi pada rekening.","Sebuah survei mencatat 7 dari 10 responden belum membuat anggaran bulanan."];
  const OPI=["Semua UMKM pasti lebih untung jika memakai QRIS.","Membayar pajak adalah kegiatan paling menyebalkan.","Anak muda selalu boros dalam mengelola uang.","Pembayaran tunai sudah tidak cocok digunakan saat ini.","Investasi saham adalah cara terbaik untuk cepat kaya.","Semua pedagang kecil sulit memahami teknologi keuangan.","Pajak seharusnya dihapus karena hanya membebani masyarakat.","Menabung jauh lebih baik daripada semua bentuk investasi."];
  const deck=shuffle([...FAK.map(t=>[t,1]),...OPI.map(t=>[t,0])]);
  const v=$("view");v.innerHTML=head(i)+`<div class="scene">Fakta dapat diverifikasi melalui sumber atau bukti. Opini merupakan pendapat atau penilaian. Pilah pernyataan seputar ekonomi, keuangan, dan pajak! Waktumu <b>25 detik</b>. Di keyboard, pakai panah kiri dan kanan.</div>
    <div class="sorter"><div class="bar"><span>Waktu <span id="t">25</span> dtk</span><span>Benar <span id="sc">0</span></span></div>
    <div class="stmt" id="stmt"></div><div class="fresh"><i id="fr"></i></div>
    <div class="two"><button class="btn f" id="bf">Fakta</button><button class="btn" id="bo">Opini</button></div></div><div id="after"></div>`;
  let k=0,score=0,wrong=0,left=25,alive=true,cardT=0,last=0;const LIFE=4;
  const tick=setInterval(()=>{left--;$("t").textContent=left;if(left<=5)sfx.tick();if(left<=0)end()},1000);
  function deal(){if(k>=deck.length){end();return}$("stmt").textContent=deck[k][0];cardT=LIFE}
  function answer(isF){if(!alive)return;const ok=(deck[k][1]===1)===isF;
    if(ok){score++;sfx.good()}else{wrong++;sfx.bad();$("stmt").classList.remove("shake");void $("stmt").offsetWidth;$("stmt").classList.add("shake")}
    $("sc").textContent=score;k++;deal()}
  function loop(ts){if(!alive)return;const dt=last?(ts-last)/1000:0;last=ts;cardT-=dt;$("fr").style.width=Math.max(0,cardT/LIFE*100)+"%";
    if(cardT<=0){wrong++;sfx.bad();k++;deal()}requestAnimationFrame(loop)}
  $("bf").onclick=()=>answer(true);$("bo").onclick=()=>answer(false);
  const key=e=>{if(e.key==="ArrowLeft")answer(true);if(e.key==="ArrowRight")answer(false)};addEventListener("keydown",key);
  deal();requestAnimationFrame(loop);
  function end(){if(!alive)return;alive=false;clearInterval(tick);removeEventListener("keydown",key);$("bf").disabled=$("bo").disabled=true;
    $("stmt").textContent=score>=8?"Analisis bukti kamu tajam!":"Lumayan, terus latih!";
    gain("fakta",Math.min(40,score*4));if(score>=9)S.cls.F+=2;
    $("after").innerHTML=`<div class="fb ${score>=8?"ok":"no"}" style="margin-top:14px">Kamu benar <b>${score}</b> kali. Dalam esai, opini atau argumen perlu didukung fakta. Contoh: "QRIS dapat membantu pencatatan transaksi UMKM" (argumen) perlu didukung data penggunaan QRIS atau hasil penelitian yang relevan.</div>`;
    next($("after"))}
}

/* ---------- 3: thesis + title ---------- */
function lvTesis(i){
  const v=$("view");v.innerHTML=head(i)+`<div id="q"></div>`;const q=$("q");
  quiz(q,"Kalimat tesis menyampaikan argumen utama yang akan dibuktikan. Mana tesis paling jelas untuk esai tentang digitalisasi pembayaran UMKM?",[
    ["Digitalisasi itu penting.",false,"Terlalu umum. Pembaca belum tahu teknologi apa yang dibahas dan manfaat apa yang ingin dibuktikan."],
    ["Pemanfaatan QRIS dapat membantu UMKM mempercepat transaksi dan memperbaiki pencatatan pembayaran, terutama jika didukung literasi digital pedagang.",true,"Tepat! Argumennya spesifik, menunjukkan manfaat dan kondisi pendukung, serta dapat diuji dengan data."],
    ["Dalam esai ini saya akan membahas tentang teknologi keuangan.",false,"Ini baru pengumuman topik. Tesis perlu menyampaikan posisi atau argumen utama."],
    ["Apakah QRIS digunakan oleh UMKM?",false,"Ini pertanyaan penelitian, bukan tesis. Ubah menjadi pernyataan yang menunjukkan argumenmu."]],
    (op,a)=>{gain("fokus",op[1]?20:6);if(op[1])S.cls.K+=1;
      const b=document.createElement("button");b.className="btn";b.textContent="Berikutnya: judul";b.onclick=()=>{sfx.tap();step2()};a.appendChild(b)});
  function step2(){quiz(q,"Sekarang pilih judul yang menarik dan sesuai dengan argumen tentang QRIS dan UMKM.",[
    ["Esai tentang Pembayaran Digital",false,"Terlalu umum dan belum menunjukkan fokus pembahasan."],
    ["Dari Transaksi ke Transparansi: Peluang QRIS dalam Memperkuat UMKM",true,"Bagus! Judul menarik sekaligus memberi gambaran fokus dan arah pembahasan esai."],
    ["QRIS!!!",false,"Terlalu singkat dan penggunaan tanda seru berlebihan tidak menjelaskan gagasan esai."],
    ["Judul Esai Lomba Ekonomi 2026",false,"Ini hanya label administratif, bukan judul yang mencerminkan gagasan tulisan."]],
    (op,a)=>{gain("ide",op[1]?12:4);if(op[1])S.cls.E+=1;next(a)})}
}

/* ---------- 4: structure matching ---------- */
function lvMatch(i){
  const P=[["Judul","Menarik perhatian dan menggambarkan isi"],["Pendahuluan","Mengenalkan masalah dan kalimat utama"],["Isi","Menganalisis isu dengan argumen, data ekonomi, dan contoh"],
    ["Penutup","Menegaskan temuan dan menawarkan rekomendasi"],["Daftar pustaka","Mencatat sumber yang kamu pakai"]];
  const v=$("view");v.innerHTML=head(i)+`<div class="scene">Setiap bagian esai punya fungsi. Pasangkan <b>bagian</b> di kiri dengan <b>fungsi</b> yang tepat di kanan, menggunakan contoh esai ekonomi dan keuangan.</div>
    <div class="bar"><span>Pasangan <span id="pc">0</span>/5</span><span>Salah <span id="wc">0</span></span></div>
    <div class="match"><div id="L"></div><div id="R"></div></div><div id="after"></div>`;
  let sel=null,got=0,miss=0;const firstTry=new Set(P.map(p=>p[0]));
  P.forEach(([n])=>{const b=document.createElement("button");b.className="opt";b.textContent=n;b.dataset.k=n;
    b.onclick=()=>{sfx.tap();document.querySelectorAll("#L .opt").forEach(x=>x.classList.remove("sel"));b.classList.add("sel");sel=b};$("L").appendChild(b)});
  shuffle(P).forEach(([n,d])=>{const b=document.createElement("button");b.className="opt";b.textContent=d;
    b.onclick=()=>{if(!sel){toast("Pilih bagian di kiri dulu");return}
      if(sel.dataset.k===n){sfx.good();got++;[sel,b].forEach(x=>{x.disabled=true;x.classList.remove("sel");x.classList.add("good","gone")});sel=null;$("pc").textContent=got;if(got===5)end()}
      else{sfx.bad();miss++;firstTry.delete(sel.dataset.k);$("wc").textContent=miss;b.classList.add("bad");setTimeout(()=>b.classList.remove("bad"),400)}};$("R").appendChild(b)});
  function end(){const n=firstTry.size;gain("kerangka",n*8);if(n===5)S.cls.K+=2;
    $("after").innerHTML=`<div class="fb ${n>=4?"ok":"no"}">${n===5?"Sempurna, semua benar di percobaan pertama!":n+" dari 5 benar di percobaan pertama."} Urutan esai: judul, pendahuluan, isi, penutup, lalu daftar pustaka.</div>`;next($("after"))}
}

/* ---------- 5: typo hunt ---------- */
function lvTypo(i){
  const T="Banyak pelaku UMKM mulai menerima pembayaran digital untuk mempermudah transaksi. Namun, sebagian pedagang belum terbiasa mencatat pemasukan secara [kontinyu|kontinu]. Pencatatan yang [di lakukan|dilakukan] secara teratur dapat membantu pemilik usaha menghitung [resiko|risiko] dan keuntungan. Karena itu, edukasi keuangan perlu menjadi bagian dari pendampingan usaha, bukan hanya [sekedar|sekadar] pelatihan penggunaan aplikasi. Informasi mengenai kewajiban pajak juga perlu [di sampaikan|disampaikan] dengan bahasa yang mudah dipahami.";
  const parts=T.split(/(\[[^\]]+\])/).filter(Boolean);let html="",total=0;
  parts.forEach(p=>{if(p[0]==="["){const [w,fix]=p.slice(1,-1).split("|");total++;html+=`<button class="w" data-bad="1" data-fix="${fix}">${w}</button>`}
    else p.split(/(\s+)/).forEach(t=>{if(!t.trim())html+=t;else{const m=t.match(/^(.*?)([.,]?)$/);html+=`<button class="w">${m[1]}</button>${m[2]}`}})});
  const v=$("view");v.innerHTML=head(i)+`<div class="scene">Ada <b>${total} kata atau penulisan yang keliru</b> dalam paragraf bertema UMKM dan keuangan ini. Ketuk kata yang salah. Hati-hati, jangan ketuk kata yang sudah benar! Waktumu <b>40 detik</b>.</div>
    <div class="bar"><span>Waktu <span id="t">40</span> dtk</span><span>Ketemu <span id="fc">0</span>/${total}</span></div><div class="para" id="para">${html}</div>
    <div class="row2" id="ctl"><button class="btn alt" id="fin">Selesai mencari</button></div><div id="after"></div>`;
  let found=0,oops=0,left=40,alive=true;
  const tick=setInterval(()=>{left--;$("t").textContent=left;if(left<=5)sfx.tick();if(left<=0)end()},1000);
  $("para").querySelectorAll(".w").forEach(b=>b.onclick=()=>{if(!alive||b.classList.contains("hit"))return;
    if(b.dataset.bad){found++;sfx.good();b.classList.add("hit");$("fc").textContent=found;if(found===total)end()}
    else{oops++;sfx.bad();b.classList.remove("ok");void b.offsetWidth;b.classList.add("ok");toast("Kata itu sudah benar")}});
  $("fin").onclick=()=>{sfx.tap();end()};
  function end(){if(!alive)return;alive=false;clearInterval(tick);$("ctl").remove();
    $("para").querySelectorAll('.w[data-bad]:not(.hit)').forEach(b=>{b.classList.add("hit","miss")});
    gain("ejaan",Math.max(0,found*6-oops*3));if(found===total&&oops<=1)S.cls.E+=2;
    $("after").innerHTML=`<div class="fb ${found>=5?"ok":"no"}" style="margin-top:14px">Kamu menemukan <b>${found}</b> dari ${total}. Perhatikan: <i>di</i> yang menunjukkan tempat ditulis terpisah (di sekitar), tapi <i>di</i> sebagai awalan kata kerja ditulis serangkai (dijual). Bentuk penulisan yang tepat sekarang tampil di samping bagian yang keliru.</div>`;next($("after"))}
}

/* ---------- 6: closing + reflection ---------- */
function lvTutup(i){
  const v=$("view");v.innerHTML=head(i)+`<div id="q"></div>`;const q=$("q");
  quiz(q,"Mana kalimat penutup yang paling tepat untuk esai tentang pemanfaatan QRIS bagi UMKM?",[
    ["Dengan demikian, pemanfaatan QRIS berpotensi membantu UMKM meningkatkan efisiensi transaksi dan pencatatan keuangan. Agar manfaatnya optimal, digitalisasi perlu disertai peningkatan literasi keuangan dan digital pedagang.",true,"Tepat! Penutup merangkum argumen utama sekaligus memberikan rekomendasi yang relevan."],
    ["Selain itu, perkembangan pariwisata juga dapat meningkatkan kunjungan ke berbagai daerah.",false,"Jangan membuka topik baru yang tidak dibahas dalam isi esai. Penutup harus konsisten dengan argumen utama."],
    ["Sekian pembahasan mengenai QRIS. Mohon maaf apabila terdapat kekurangan.",false,"Ini lebih mirip penutup presentasi. Esai perlu diakhiri dengan sintesis argumen atau rekomendasi."],
    ["Demikian.",false,"Terlalu singkat. Pembaca butuh rangkuman dan pesan yang diingat."]],
    (op,a)=>{gain("fokus",op[1]?14:4);const b=document.createElement("button");b.className="btn";b.textContent="Satu pertanyaan terakhir";b.onclick=()=>{sfx.tap();step2()};a.appendChild(b)});
  function step2(){q.innerHTML=`<div class="scene">Saat menyusun esai ekonomi, keuangan, atau pajak, bagian mana yang paling ingin kamu latih lagi?</div><div class="o"></div>`;
    [["Menentukan topik","ide"],["Mencari data","fakta"],["Menyusun urutan","kerangka"],["Memilih kata dan ejaan","ejaan"]].forEach(([t,k])=>{
      const b=document.createElement("button");b.className="opt";b.textContent=t;
      b.onclick=async()=>{sfx.good();S.weak=k;q.querySelectorAll(".opt").forEach(x=>x.disabled=true);b.classList.add("good");await sleep(500);done()};q.querySelector(".o").appendChild(b)})}
}

/* ---------- result ---------- */
function compute(){
  const lead={ide:"I",fakta:"F",kerangka:"K",ejaan:"E",fokus:"I"},cls={...S.cls};
  STAT.forEach(([k])=>cls[lead[k]]+=S.st[k]/20);
  const key=Object.keys(cls).sort((a,b)=>cls[b]-cls[a])[0];
  const total=STAT.reduce((a,[k])=>a+S.st[k],0);return{key,total,rank:RANK.find(r=>total>=r[0])};
}
function wrap(x,t,X,Y,maxW,lh){const w=t.split(" ");let line="";for(const s of w){const tl=line?line+" "+s:s;if(x.measureText(tl).width>maxW&&line){x.fillText(line,X,Y);Y+=lh;line=s}else line=tl}x.fillText(line,X,Y);return Y}
function star(x,cx,cy,r){x.beginPath();for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,rad=k%2?r*.45:r;x.lineTo(cx+Math.cos(a)*rad,cy+Math.sin(a)*rad)}x.closePath();x.fill()}
function drawCard(R){
  const c=$("card"),x=c.getContext("2d"),C=CLASS[R.key],W=1080,H=1500,F='Nunito,"Segoe UI",Arial,sans-serif',T='Fredoka,Nunito,sans-serif';
  x.clearRect(0,0,W,H);x.fillStyle=C.color;rr(x,0,0,W,H,56);x.fill();
  x.fillStyle="#FFFFFF";rr(x,28,28,W-56,H-56,40);x.fill();
  // header with tiles
  x.save();rr(x,28,28,W-56,440,40);x.clip();x.fillStyle=C.color;x.fillRect(0,0,W,500);
  x.strokeStyle="rgba(255,255,255,.14)";x.lineWidth=3;for(let i=0;i<W;i+=60){x.beginPath();x.moveTo(i,0);x.lineTo(i,500);x.stroke()}for(let j=0;j<500;j+=60){x.beginPath();x.moveTo(0,j);x.lineTo(W,j);x.stroke()}x.restore();
  x.fillStyle="#fff";x.beginPath();x.arc(842,248,176,0,7);x.fill();drawChef(x,676,82,332,S.av);
  x.fillStyle="#fff";x.font=`800 28px ${F}`;x.fillText("ESSAY DETECTIVE · KARTU INVESTIGASI",80,120);
  x.font=`700 ${S.nick.length>10?64:84}px ${T}`;x.fillText(S.nick,80,222);
  x.font=`600 48px ${T}`;x.fillText(C.name,80,296);
  x.font=`600 29px ${F}`;wrap(x,C.tag,80,352,560,38);
  // rank
  x.fillStyle="#FFD45C";for(let s=0;s<5;s++){x.globalAlpha=s<R.rank[2]?1:.25;x.fillStyle=s<R.rank[2]?"#F2B705":"#C9D1CE";star(x,104+s*66,540,28)}x.globalAlpha=1;
  x.fillStyle="#13302D";x.font=`700 40px ${T}`;x.fillText(R.rank[1],440,555);
  x.fillStyle="#6A7F7C";x.font=`700 28px ${F}`;x.textAlign="right";x.fillText("Total "+R.total,W-80,555);x.textAlign="left";
  // stats
  x.fillStyle="#6A7F7C";x.font=`800 26px ${F}`;x.fillText("PROFIL KEMAMPUAN",80,650);
  STAT.forEach(([k,l],i)=>{const y=680+i*70,v=S.st[k];x.fillStyle="#13302D";x.font=`700 32px ${F}`;x.fillText(l,80,y+36);
    x.fillStyle="#E6EEEC";rr(x,300,y+12,600,32,16);x.fill();x.fillStyle=C.color;rr(x,300,y+12,Math.max(32,600*v/100),32,16);x.fill();
    x.fillStyle="#13302D";x.font=`800 32px ${F}`;x.textAlign="right";x.fillText(String(v),W-80,y+38);x.textAlign="left"});
  // skills
  x.fillStyle="#6A7F7C";x.font=`800 26px ${F}`;x.fillText("KEAHLIAN INVESTIGASI",80,1060);
  C.sk.forEach(([n,d],i)=>{const X=80+i*470,Y=1084;x.fillStyle="#F2F7F6";rr(x,X,Y,450,190,24);x.fill();
    x.fillStyle=C.color;x.font=`700 34px ${T}`;x.fillText(n,X+26,Y+56);x.fillStyle="#3E5653";x.font=`600 25px ${F}`;wrap(x,d,X+26,Y+98,400,33)});
  // weak spot
  const wk=WEAK[S.weak];x.setLineDash([14,10]);x.strokeStyle="#E8432F";x.lineWidth=4;rr(x,80,1300,W-160,130,24);x.stroke();x.setLineDash([]);
  x.fillStyle="#E8432F";x.font=`800 26px ${F}`;x.fillText("AREA YANG PERLU DIASAH: "+wk[0].toUpperCase(),110,1346);
  x.fillStyle="#3E5653";x.font=`600 25px ${F}`;wrap(x,wk[1],110,1386,W-220,32);
}
let cardBlob=null,dl=null;
if(window.claude&&window.claude.use){window.claude.use("downloads").then(d=>{dl=d}).catch(()=>{})}
async function finish(){
  try{await Promise.all([document.fonts.load('700 84px Fredoka'),document.fonts.load('800 30px Nunito'),document.fonts.load('600 30px Nunito')])}catch(e){}
  const R=compute();drawCard(R);const c=$("card");$("cardImg").src=c.toDataURL("image/png");c.toBlob(b=>cardBlob=b,"image/png");
  const C=CLASS[R.key];$("rClass").textContent=C.name;$("rClass").style.color=C.color;$("rRank").textContent=R.rank[1]+" · "+"★".repeat(R.rank[2])+"☆".repeat(5-R.rank[2]);
  $("rTag").textContent=C.tag;$("rWeak").textContent="Area yang perlu diasah: "+WEAK[S.weak][0];$("rTip").textContent=WEAK[S.weak][1];
  $("note").textContent="Di HP, kamu juga bisa tekan lama gambar kartunya untuk menyimpan.";
  show("s-result");sfx.win();
}
$("dl").onclick=async()=>{sfx.tap();const name=`kartu-detektif-${S.nick.replace(/\W+/g,"-")||"esai"}.png`;
  if(dl&&cardBlob){try{await dl.save({filename:name,data:cardBlob});$("note").textContent="Kartu tersimpan."}
    catch(e){$("note").textContent=e&&e.code==="declined"?"Penyimpanan dibatalkan.":"Tidak bisa menyimpan di sini. Tekan lama gambar kartunya untuk menyimpan."}return}
  if(window.claude){$("note").textContent="Tekan lama atau klik kanan gambar kartunya untuk menyimpan.";return}
  const a=document.createElement("a");a.download=name;a.href=$("card").toDataURL("image/png");a.click()};
$("again").onclick=()=>{sfx.tap();reset();builder();$("nick").value="";$("b-go").disabled=true;cardBlob=null;show("s-title")};
}
