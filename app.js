const $=s=>document.querySelector(s), song=$('#song'), music=$('#music');
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
let rating=0, file=null, job=0;

function fireworks(){
  if(calm) return;
  const c=$('#fx'),x=c.getContext('2d');c.width=innerWidth;c.height=innerHeight;
  const p=[];
  for(let b=0;b<3;b++){const cx=c.width*(.2+.3*b),cy=c.height*(.2+Math.random()*.25);
    for(let i=0;i<40;i++){const a=i/40*6.283,v=1+Math.random()*3;p.push([cx,cy,Math.cos(a)*v,Math.sin(a)*v,['#f3b63f','#c4533a','#7fd1c7'][b]])}}
  let n=0;cancelAnimationFrame(fireworks.id);
  (function draw(){x.clearRect(0,0,c.width,c.height);x.globalAlpha=1-n/80;
    for(const q of p){q[0]+=q[2];q[1]+=q[3];q[3]+=.04;x.fillStyle=q[4];x.fillRect(q[0],q[1],3,3)}
    if(++n<80)fireworks.id=requestAnimationFrame(draw);else x.clearRect(0,0,c.width,c.height)})();
}
function label(){const on=!song.paused;music.textContent=on?'Music on':'Music off';music.setAttribute('aria-pressed',on)}
const N=15,video=$('video');let wanted=true,open=false;
function play(){if(wanted&&open&&video.paused&&!document.hidden)song.play().catch(label)}
song.onplay=song.onpause=label;song.volume=.6;
music.onclick=()=>{if(song.paused){wanted=true;video.pause();song.play().catch(label)}else{wanted=false;song.pause()}};
video.onplay=()=>song.pause();video.onpause=video.onended=play;
document.onvisibilitychange=()=>{if(document.hidden){song.pause();video.pause()}else play()};

// strips: two identical halves, so the -50% loop has no seam
const half=Array.from({length:N*3},(_,i)=>`<img src="t${i%N+1}.jpg" alt="">`).join('');
document.querySelectorAll('.strip div').forEach(d=>d.innerHTML=half+half);

// background: only the next photo is downloaded
const layers=document.querySelectorAll('#bg i');let slide=0;
function next(){if(document.hidden)return;const n=slide%N+1,el=layers[slide%2],img=new Image();
  img.onload=()=>{el.style.backgroundImage=`url(${img.src})`;el.classList.add('on');layers[(slide+1)%2].classList.remove('on');slide++};
  img.src=`p${n}.jpg`}
next();setInterval(next,6000);

function when(el,fn,threshold){const o=new IntersectionObserver(e=>{if(e[0].isIntersecting){o.disconnect();fn()}},{threshold});o.observe(el)}
function family(){
  const pile=$('#pile'),imgs=Array.from({length:N},(_,i)=>{const m=new Image();m.src=`p${i+1}.jpg`;m.alt='A memory with friends';
    const col=i%3,row=Math.floor(i/3);
    m.style.cssText=`left:${col*31+(i*7)%6}%;top:${row*88+(i*13)%20}px;--r:${(i*37)%23-11}deg;transition-delay:${i*.3}s`;
    pile.append(m);return m});
  Promise.allSettled(imgs.map(m=>m.decode())).then(()=>{pile.offsetHeight;pile.classList.add('fall');
    setTimeout(()=>{$('#familyTitle').classList.add('show');fireworks()},calm?0:N*300+900)});
}
$('#start').onclick=()=>{
  if(open)return;open=true;$('#start').classList.add('open');play();fireworks();
  setTimeout(()=>{$('#welcome').hidden=true;$('main').hidden=false;music.hidden=false;scrollTo(0,0);
    when($('#pile'),family,.35);when($('#letter'),()=>$('#letter').classList.add('read'),.3)},calm?0:1300);
};
const emoji=n=>n<3?'🥶':n<5?'😅':n<7?'🤝':n<9?'🫂':n<10?'❤️':'🏆';
for(let i=1;i<=10;i++){
  const b=document.createElement('button');b.textContent=i;b.setAttribute('aria-pressed',false);
  b.onclick=()=>{rating=i;[...$('#rate').children].forEach(k=>k.setAttribute('aria-pressed',k===b));
    $('#face').innerHTML=`<b>${emoji(i)}</b>${i} out of 10`;$('#preview').hidden=true;$('#picked').textContent=`Your rating: ${i}/10 ${emoji(i)}`;if(i>8)fireworks()};
  $('#rate').append(b);
}
// Prepare the file when picked, so share() runs directly from the tap
$('#photo').onchange=async e=>{
  const f=e.target.files[0],id=++job;file=null;$('#preview').hidden=true;$('#error').textContent='';$('#mini').hidden=true;
  if(!f)return;
  $('#error').textContent='Preparing your photo…';
  try{
    const img=new Image(),url=URL.createObjectURL(f);img.src=url;await img.decode();
    const k=Math.min(1,1600/Math.max(img.width,img.height)),c=document.createElement('canvas');
    c.width=img.width*k;c.height=img.height*k;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
    URL.revokeObjectURL(url);
    const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.86));
    if(!blob)throw 0;
    if(id!==job)return;
    file=new File([blob],'for-hussein.jpg',{type:'image/jpeg'});
    URL.revokeObjectURL($('#shot').src);$('#shot').src=$('#download').href=$('#mini').src=URL.createObjectURL(file);$('#mini').hidden=false;
    $('#error').textContent='';
  }catch{if(id===job)$('#error').textContent='This photo could not be opened. Choose a JPG or PNG, or take a screenshot of it and pick that.'}
};
$('#name').oninput=$('#msg').oninput=()=>$('#preview').hidden=true;
$('#previewBtn').onclick=()=>{
  const name=$('#name').value.trim(),msg=$('#msg').value.trim();
  const miss=!name?'Add your name.':!msg?'Write a message.':!rating?'Choose a rating above.':!file?'Add a photo (or wait for it to finish preparing).':'';
  $('#error').textContent=miss;if(miss)return;
  $('#text').textContent=`From: ${name}\nTo: Hussein\nFriendship Rating 2026: ${rating}/10 ${emoji(rating)}\n\nMessage:\n${msg}`;
  $('#status').textContent='';$('#fallback').hidden=true;$('#preview').hidden=false;
  $('#preview').scrollIntoView({block:'start'});
};
const copy=()=>navigator.clipboard?.writeText($('#text').textContent)??Promise.reject();
$('#copy').onclick=()=>copy().then(()=>$('#status').textContent='Message copied.',()=>$('#status').textContent='Copy failed. Press and hold the message above to copy it.');
$('#share').onclick=async()=>{
  const status=$('#status'),data={files:[file],text:$('#text').textContent,title:'For Hussein'};
  if(!navigator.share||!navigator.canShare?.({files:[file]})){
    $('#fallback').hidden=false;status.textContent='This browser cannot share photos. Follow the steps below.';return}
  copy().catch(()=>{}); // backup in case WhatsApp drops the caption
  try{await navigator.share(data);
    status.textContent='Handed to the app you chose. It is sent only after you press send there. If the text is missing, paste it (we tried to copy it for you).';fireworks();
  }catch(e){status.textContent=e.name==='AbortError'?'Sharing was cancelled. Nothing was sent.':'Sharing did not work here. Follow the steps below.'}
  $('#fallback').hidden=false;
};
