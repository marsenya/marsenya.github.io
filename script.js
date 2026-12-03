(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const loader = $('#loader');
  window.addEventListener('load', () => setTimeout(() => loader.classList.add('hide'), 850));
  setTimeout(() => loader.classList.add('hide'), 2600);
  $('#year').textContent = new Date().getFullYear();

  const toggle = $('#menuToggle'), panel = $('#menuPanel');
  function closeMenu(){toggle.classList.remove('open');panel.classList.remove('open');toggle.setAttribute('aria-expanded','false');}
  toggle.addEventListener('click', () => { const open = !panel.classList.contains('open'); panel.classList.toggle('open',open);toggle.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open)); });
  $$('#menuPanel a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => {if(e.key==='Escape')closeMenu();});

  const progress = $('#progress');
  window.addEventListener('scroll', () => {const max=document.documentElement.scrollHeight-innerHeight;progress.style.width=(max>0?scrollY/max*100:0)+'%';},{passive:true});
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {if(entry.isIntersecting){entry.target.classList.add('visible');observer.unobserve(entry.target);}}),{threshold:.12});
  $$('.reveal').forEach(el => observer.observe(el));

  const track=$('#shortcutTrack'), dots=$$('.carousel-dots span');
  function moveCard(dir){if(!track)return;const card=track.querySelector('.shortcut-card');track.scrollBy({left:dir*(card.getBoundingClientRect().width+14),behavior:'smooth'});}
  $('#prevCard').addEventListener('click',()=>moveCard(-1));$('#nextCard').addEventListener('click',()=>moveCard(1));
  track.addEventListener('scroll',()=>{if(innerWidth>560)return;const card=track.querySelector('.shortcut-card');const idx=Math.round(track.scrollLeft/(card.getBoundingClientRect().width+14));dots.forEach((d,i)=>d.classList.toggle('active',i===idx));},{passive:true});

  const toast=$('#toast');let toastTimer;
  $$('.copy-btn').forEach(btn=>btn.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(btn.dataset.copy);toast.textContent='Номер карты скопирован';}catch{const t=document.createElement('textarea');t.value=btn.dataset.copy;document.body.append(t);t.select();document.execCommand('copy');t.remove();toast.textContent='Номер карты скопирован';}toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),1900);}));

  // Snake arcade
  const canvas=$('#game'),ctx=canvas.getContext('2d'),cell=20,tiles=18;
  let snake,food,dir,nextDir,score,running=false,paused=false,loop=null;
  const message=$('#gameMessage'),scoreEl=$('#score');
  function placeFood(){let p;do{p={x:Math.floor(Math.random()*tiles),y:Math.floor(Math.random()*tiles)}}while(snake.some(s=>s.x===p.x&&s.y===p.y));return p;}
  function draw(){ctx.fillStyle='#101624';ctx.fillRect(0,0,360,360);ctx.strokeStyle='rgba(180,190,220,.055)';ctx.lineWidth=1;for(let i=0;i<=tiles;i++){ctx.beginPath();ctx.moveTo(i*cell,0);ctx.lineTo(i*cell,360);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i*cell);ctx.lineTo(360,i*cell);ctx.stroke();}if(food){ctx.fillStyle='#ff82c4';ctx.shadowColor='#ff82c4';ctx.shadowBlur=15;ctx.beginPath();ctx.arc(food.x*cell+10,food.y*cell+10,6,0,Math.PI*2);ctx.fill();ctx.shadowBlur=0;}snake?.forEach((s,i)=>{ctx.fillStyle=i===0?'#74e5d7':'#9b82f4';ctx.shadowColor=ctx.fillStyle;ctx.shadowBlur=i===0?13:5;ctx.beginPath();ctx.roundRect(s.x*cell+2,s.y*cell+2,cell-4,cell-4,5);ctx.fill();});ctx.shadowBlur=0;}
  function reset(){snake=[{x:8,y:9},{x:7,y:9},{x:6,y:9}];dir={x:1,y:0};nextDir=dir;score=0;scoreEl.textContent='00';food=placeFood();draw();}
  function end(){running=false;clearInterval(loop);message.textContent='ИГРА ОКОНЧЕНА · СЧЁТ: '+score+' · НАЖМИ ЗАПУСТИТЬ';message.classList.remove('hidden');}
  function tick(){dir=nextDir;const head={x:snake[0].x+dir.x,y:snake[0].y+dir.y};if(head.x<0||head.y<0||head.x>=tiles||head.y>=tiles||snake.some((s,i)=>i>0&&s.x===head.x&&s.y===head.y)){end();return;}snake.unshift(head);if(head.x===food.x&&head.y===food.y){score++;scoreEl.textContent=String(score).padStart(2,'0');food=placeFood();}else snake.pop();draw();}
  function start(){clearInterval(loop);reset();running=true;paused=false;$('#pauseGame').textContent='ПАУЗА';message.classList.add('hidden');loop=setInterval(tick,125);}
  $('#startGame').addEventListener('click',start);
  $('#pauseGame').addEventListener('click',()=>{if(!running)return;paused=!paused;if(paused){clearInterval(loop);message.textContent='ПАУЗА';message.classList.remove('hidden');$('#pauseGame').textContent='ПРОДОЛЖИТЬ';}else{message.classList.add('hidden');loop=setInterval(tick,125);$('#pauseGame').textContent='ПАУЗА';}});
  const dirs={ArrowUp:{x:0,y:-1},w:{x:0,y:-1},ArrowDown:{x:0,y:1},s:{x:0,y:1},ArrowLeft:{x:-1,y:0},a:{x:-1,y:0},ArrowRight:{x:1,y:0},d:{x:1,y:0}};
  document.addEventListener('keydown',e=>{const d=dirs[e.key];if(d){e.preventDefault();if(running&&!(d.x===-dir.x&&d.y===-dir.y))nextDir=d;}if(e.key.toLowerCase()==='p'&&running)$('#pauseGame').click();});
  let touchStart=null;canvas.addEventListener('touchstart',e=>{touchStart={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});canvas.addEventListener('touchend',e=>{if(!touchStart)return;const dx=e.changedTouches[0].clientX-touchStart.x,dy=e.changedTouches[0].clientY-touchStart.y;const d=Math.abs(dx)>Math.abs(dy)?{x:Math.sign(dx),y:0}:{x:0,y:Math.sign(dy)};if(running&&!(d.x===-dir.x&&d.y===-dir.y))nextDir=d;touchStart=null;},{passive:true});
  reset();


  // Touch controls for the Snake game.
  const touchDirections = {up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
  $$('[data-dir]').forEach(button => {
    const steer = e => {
      e.preventDefault();
      const d = touchDirections[button.dataset.dir];
      if (running && d && !(d.x === -dir.x && d.y === -dir.y)) nextDir = d;
    };
    button.addEventListener('pointerdown', steer);
    button.addEventListener('click', steer);
  });

  // Legal information dialogs.
  let activeModal = null;
  function closeModal(){
    if(!activeModal) return;
    activeModal.classList.remove('open');
    activeModal.setAttribute('aria-hidden','true');
    document.body.classList.remove('modal-open');
    activeModal = null;
  }
  $$('[data-modal]').forEach(button => button.addEventListener('click', () => {
    closeModal();
    activeModal = document.getElementById(button.dataset.modal);
    if(!activeModal) return;
    activeModal.classList.add('open');
    activeModal.setAttribute('aria-hidden','false');
    document.body.classList.add('modal-open');
    const close = activeModal.querySelector('.modal-close');
    close?.focus();
  }));
  $$('.legal-modal [data-close-modal]').forEach(button => button.addEventListener('click', closeModal));
  document.addEventListener('keydown', e => { if(e.key === 'Escape') closeModal(); });

  // Hidden keyboard sequence: S H A R A
  let typed='';const secret='shara';document.addEventListener('keydown',e=>{if(e.key.length!==1)return;typed=(typed+e.key.toLowerCase()).slice(-secret.length);if(typed===secret){$('#konami').classList.add('show');document.body.classList.toggle('secret-mode');setTimeout(()=>$('#konami').classList.remove('show'),2600);typed='';}});
  // Clicking the logo five times reveals a small easter egg.
  let logoClicks=0,logoTimer;$$('.brand,.logo-frame').forEach(el=>el.addEventListener('click',e=>{if(el.classList.contains('logo-frame'))e.preventDefault();logoClicks++;clearTimeout(logoTimer);logoTimer=setTimeout(()=>logoClicks=0,1300);if(logoClicks>=5){$('#konami').textContent='ТЫ НАШЁЛ СЕКРЕТ SHARAMINE ✦';$('#konami').classList.add('show');setTimeout(()=>$('#konami').classList.remove('show'),2800);logoClicks=0;}}));
})();
