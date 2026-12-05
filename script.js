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


  // New Year countdown: the target midnight is computed in the visitor's local time zone.
  const countdownEls = {days:$('#nyDays'),hours:$('#nyHours'),minutes:$('#nyMinutes'),seconds:$('#nySeconds'),year:$('#newyearYear'),local:$('#newyearLocal')};
  function updateNewYearCountdown(){
    const now = new Date();
    const targetYear = now.getFullYear() + 1;
    const target = new Date(targetYear, 0, 1, 0, 0, 0, 0);
    let remaining = Math.max(0, target.getTime() - now.getTime());
    const day = 86400000, hour = 3600000, minute = 60000;
    const days = Math.floor(remaining / day); remaining -= days * day;
    const hours = Math.floor(remaining / hour); remaining -= hours * hour;
    const minutes = Math.floor(remaining / minute); remaining -= minutes * minute;
    const seconds = Math.floor(remaining / 1000);
    countdownEls.days.textContent = String(days).padStart(2,'0');
    countdownEls.hours.textContent = String(hours).padStart(2,'0');
    countdownEls.minutes.textContent = String(minutes).padStart(2,'0');
    countdownEls.seconds.textContent = String(seconds).padStart(2,'0');
    countdownEls.year.textContent = String(targetYear);
    if(countdownEls.local){
      const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      countdownEls.local.textContent = zone ? 'ЛОКАЛЬНОЕ ВРЕМЯ · ' + zone.replaceAll('_',' ') : 'ПО ВРЕМЕНИ ТВОЕГО УСТРОЙСТВА';
    }
  }
  updateNewYearCountdown();
  setInterval(updateNewYearCountdown,1000);

  // Lightweight canvas snowfall across the page. It respects reduced-motion settings.
  const snowCanvas = $('#snowCanvas');
  if(snowCanvas && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    const snowCtx = snowCanvas.getContext('2d');
    let flakes = [], snowWidth = innerWidth, snowHeight = innerHeight, snowFrame = 0;
    function resizeSnow(){
      const ratio = Math.min(window.devicePixelRatio || 1, 1.6);
      snowWidth = innerWidth; snowHeight = innerHeight;
      snowCanvas.width = Math.round(snowWidth * ratio); snowCanvas.height = Math.round(snowHeight * ratio);
      snowCtx.setTransform(ratio,0,0,ratio,0,0);
      const count = Math.min(95, Math.max(32, Math.round(snowWidth / 13)));
      flakes = Array.from({length:count},()=>({x:Math.random()*snowWidth,y:Math.random()*snowHeight,r:Math.random()*2.2+.65,s:Math.random()*.75+.3,w:Math.random()*1.1+.25,p:Math.random()*Math.PI*2,a:Math.random()*.52+.18}));
    }
    function drawSnow(){
      snowCtx.clearRect(0,0,snowWidth,snowHeight);
      for(const f of flakes){
        f.p += .012 * f.s; f.y += f.s; f.x += Math.sin(f.p)*f.w*.45;
        if(f.y > snowHeight + 5){f.y=-6;f.x=Math.random()*snowWidth;}
        if(f.x < -5)f.x=snowWidth+5; if(f.x > snowWidth+5)f.x=-5;
        snowCtx.globalAlpha=f.a; snowCtx.fillStyle='#e7eaff'; snowCtx.beginPath(); snowCtx.arc(f.x,f.y,f.r,0,Math.PI*2); snowCtx.fill();
        if(f.r>1.8){snowCtx.globalAlpha=f.a*.45;snowCtx.strokeStyle='#a9e8e4';snowCtx.lineWidth=.55;snowCtx.beginPath();snowCtx.moveTo(f.x-3,f.y);snowCtx.lineTo(f.x+3,f.y);snowCtx.moveTo(f.x,f.y-3);snowCtx.lineTo(f.x,f.y+3);snowCtx.stroke();}
      }
      snowCtx.globalAlpha=1; snowFrame=requestAnimationFrame(drawSnow);
    }
    resizeSnow(); drawSnow();
    let resizeSnowTimer; window.addEventListener('resize',()=>{clearTimeout(resizeSnowTimer);resizeSnowTimer=setTimeout(resizeSnow,120);},{passive:true});
    document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(snowFrame);}else{cancelAnimationFrame(snowFrame);drawSnow();}});
  }

  // Winter mini-game: move the sleigh to catch gifts and avoid coal.
  const giftCanvas = $('#giftGame'), giftCtx = giftCanvas?.getContext('2d');
  const giftMessage = $('#giftMessage'), giftScoreEl = $('#giftScore'), giftLivesEl = $('#giftLives');
  let giftRunning=false, giftFrame=0, giftLastTime=0, giftSpawnTime=0, giftScore=0, giftLives=3, sleighX=240, giftMove=0, giftItems=[], pointerSleigh=false;
  const GIFT_W=480, GIFT_H=320;
  function drawGiftScene(){
    if(!giftCtx)return;
    const g=giftCtx, bg=g.createLinearGradient(0,0,0,GIFT_H);bg.addColorStop(0,'#111a2b');bg.addColorStop(1,'#101522');g.fillStyle=bg;g.fillRect(0,0,GIFT_W,GIFT_H);
    for(let i=0;i<38;i++){const x=(i*83+27)%GIFT_W,y=(i*47+18)%245;g.fillStyle=i%3===0?'rgba(67,217,208,.42)':'rgba(190,181,255,.48)';g.fillRect(x,y,2,2);}
    g.fillStyle='rgba(190,199,230,.12)';g.beginPath();g.moveTo(0,290);g.quadraticCurveTo(100,270,190,291);g.quadraticCurveTo(310,312,480,282);g.lineTo(480,320);g.lineTo(0,320);g.fill();
    for(const item of giftItems){
      g.save();g.translate(item.x,item.y);
      if(item.type==='coal'){
        g.fillStyle='#3b4050';g.beginPath();g.moveTo(-12,7);g.lineTo(-8,-8);g.lineTo(4,-12);g.lineTo(13,-3);g.lineTo(10,9);g.lineTo(-2,13);g.closePath();g.fill();g.strokeStyle='#85899d';g.lineWidth=1;g.stroke();
      }else{
        const colors=['#9278eb','#42bfb9','#c18be8','#d96da8'];g.fillStyle=colors[item.tint%colors.length];g.fillRect(-11,-9,22,19);g.fillStyle='#e2d9ff';g.fillRect(-2,-9,4,19);g.fillRect(-11,-2,22,4);g.strokeStyle='rgba(255,255,255,.6)';g.lineWidth=1;g.strokeRect(-11,-9,22,19);g.beginPath();g.ellipse(-4,-12,4,3,-.4,0,Math.PI*2);g.ellipse(4,-12,4,3,.4,0,Math.PI*2);g.fillStyle='#b9a5ff';g.fill();
      }
      g.restore();
    }
    // Sleigh / catcher
    g.save();g.translate(sleighX,278);g.shadowColor='#43d9d0';g.shadowBlur=14;g.strokeStyle='#78e4dc';g.lineWidth=4;g.lineCap='round';g.beginPath();g.moveTo(-38,9);g.quadraticCurveTo(-26,23,20,18);g.quadraticCurveTo(39,16,43,4);g.stroke();g.shadowBlur=0;g.fillStyle='#8c79e4';g.beginPath();g.moveTo(-31,-3);g.lineTo(29,-3);g.lineTo(22,12);g.lineTo(-23,12);g.closePath();g.fill();g.fillStyle='#b9a5ff';g.fillRect(-4,-17,8,15);g.restore();
  }
  function giftOverlay(text){giftMessage.textContent=text;giftMessage.classList.remove('hidden');}
  function stopGiftGame(showText=false){if(!giftRunning)return;giftRunning=false;cancelAnimationFrame(giftFrame);if(showText)giftOverlay('ИГРА ПРИОСТАНОВЛЕНА · НАЖМИ «НАЧАТЬ ИГРУ»');}
  function finishGiftGame(){giftRunning=false;cancelAnimationFrame(giftFrame);drawGiftScene();giftOverlay('ИГРА ОКОНЧЕНА · ПОДАРКОВ: '+giftScore+' · ПОПРОБУЙ ЕЩЁ РАЗ');}
  function updateGiftGame(time){
    if(!giftRunning)return;
    const dt=Math.min(.04,(time-giftLastTime)/1000||.016);giftLastTime=time;
    sleighX=Math.max(42,Math.min(GIFT_W-42,sleighX+giftMove*300*dt));
    giftSpawnTime+=dt*1000;
    const spawnEvery=Math.max(340,760-giftScore*9);
    if(giftSpawnTime>spawnEvery){giftSpawnTime=0;giftItems.push({x:24+Math.random()*(GIFT_W-48),y:-18,type:Math.random()<.19?'coal':'gift',tint:Math.floor(Math.random()*4),speed:105+Math.random()*48+giftScore*2});}
    for(let i=giftItems.length-1;i>=0;i--){const item=giftItems[i];item.y+=item.speed*dt;
      if(item.y>=266&&item.y<=301&&Math.abs(item.x-sleighX)<47){if(item.type==='gift'){giftScore++;giftScoreEl.textContent=String(giftScore).padStart(2,'0');}else{giftLives--;giftLivesEl.textContent=String(giftLives).padStart(2,'0');}giftItems.splice(i,1);continue;}
      if(item.y>GIFT_H+15){if(item.type==='gift'){giftLives--;giftLivesEl.textContent=String(giftLives).padStart(2,'0');}giftItems.splice(i,1);}
    }
    drawGiftScene();
    if(giftLives<=0){finishGiftGame();return;}
    giftFrame=requestAnimationFrame(updateGiftGame);
  }
  function startGiftGame(){
    if(running){running=false;clearInterval(loop);$('#pauseGame').textContent='ПАУЗА';message.textContent='ЗМЕЙКА ОСТАНОВЛЕНА';message.classList.remove('hidden');}
    cancelAnimationFrame(giftFrame);giftRunning=true;giftScore=0;giftLives=3;sleighX=240;giftMove=0;giftItems=[];giftSpawnTime=0;giftLastTime=performance.now();
    giftScoreEl.textContent='00';giftLivesEl.textContent='03';giftMessage.classList.add('hidden');drawGiftScene();giftFrame=requestAnimationFrame(updateGiftGame);
  }
  $('#startGiftGame')?.addEventListener('click',startGiftGame);
  $('#startGame')?.addEventListener('click',()=>stopGiftGame(true));
  document.addEventListener('keydown',e=>{
    if(!giftRunning)return;const key=e.key.toLowerCase();
    if(key==='arrowleft'||key==='a'){giftMove=-1;e.preventDefault();}
    else if(key==='arrowright'||key==='d'){giftMove=1;e.preventDefault();}
  });
  document.addEventListener('keyup',e=>{if(['arrowleft','arrowright','a','d'].includes(e.key.toLowerCase()))giftMove=0;});
  const giftPad=$('#giftPad');
  $$('[data-gift-dir]').forEach(button=>{
    const setMove=e=>{e.preventDefault();giftMove=button.dataset.giftDir==='left'?-1:1;};
    const stopMove=()=>{giftMove=0;};
    button.addEventListener('pointerdown',setMove);button.addEventListener('pointerup',stopMove);button.addEventListener('pointerleave',stopMove);button.addEventListener('pointercancel',stopMove);
  });
  if(giftCanvas){
    const moveSleigh=e=>{const rect=giftCanvas.getBoundingClientRect();sleighX=Math.max(42,Math.min(GIFT_W-42,(e.clientX-rect.left)/rect.width*GIFT_W));};
    giftCanvas.addEventListener('pointerdown',e=>{pointerSleigh=true;moveSleigh(e);giftCanvas.setPointerCapture?.(e.pointerId);});
    giftCanvas.addEventListener('pointermove',e=>{if(pointerSleigh)moveSleigh(e);});
    ['pointerup','pointercancel'].forEach(name=>giftCanvas.addEventListener(name,()=>pointerSleigh=false));
  }
  drawGiftScene();

  // Interactive wish tree. Wishes stay in JavaScript memory only; nothing is sent or persisted.
  const wishForm=$('#wishForm'), wishInput=$('#wishInput'), wishChars=$('#wishChars'), wishTreeArt=$('#wishTreeArt'), ornaments=$('#treeOrnaments'), wishDisplay=$('#wishDisplay'), clearWishes=$('#clearWishes');
  const wishSlots=[[43,31],[57,36],[50,44],[35,49],[65,51],[44,58],[57,63],[27,64],[73,66],[41,72],[60,76],[50,82]];
  const wishColors=['#b5a0ff','#43d9d0','#ff77bd','#8bdbd4','#d4c5ff','#e5a2d0'];
  let wishes=[];
  function showWish(index){const wish=wishes[index];if(!wish)return;wishDisplay.innerHTML='<span class="wish-display-label">ЖЕЛАНИЕ НА ЁЛОЧКЕ</span><p></p><small></small>';wishDisplay.querySelector('p').textContent=wish.text;wishDisplay.querySelector('small').textContent=wish.category;}
  function renderWishTree(){
    ornaments.innerHTML='';
    wishes.forEach((wish,index)=>{const slot=wishSlots[index%wishSlots.length];const button=document.createElement('button');button.type='button';button.className='tree-bauble';button.style.left=slot[0]+'%';button.style.top=slot[1]+'%';button.style.background=wishColors[index%wishColors.length];button.style.color=wishColors[index%wishColors.length];button.textContent='✦';button.setAttribute('aria-label','Показать желание '+(index+1));button.title='Желание '+(index+1);button.addEventListener('click',()=>showWish(index));ornaments.append(button);});
    clearWishes.hidden=wishes.length===0;
  }
  wishInput?.addEventListener('input',()=>{wishChars.textContent=String(wishInput.value.length);});
  wishForm?.addEventListener('submit',e=>{
    e.preventDefault();const text=wishInput.value.trim();if(!text){wishInput.focus();return;}
    wishes.push({text,category:$('#wishCategory').value});if(wishes.length>wishSlots.length)wishes.shift();renderWishTree();showWish(wishes.length-1);
    wishInput.value='';wishChars.textContent='0';
    wishDisplay.classList.remove('wish-pop');void wishDisplay.offsetWidth;wishDisplay.classList.add('wish-pop');
  });
  $('#treeStar')?.addEventListener('click',()=>{wishInput?.focus();wishDisplay.querySelector('p').textContent='Загадай желание — звёздочка уже слушает.';});
  clearWishes?.addEventListener('click',()=>{wishes=[];renderWishTree();wishDisplay.innerHTML='<span class="wish-display-label">ПОСЛЕДНЕЕ ЖЕЛАНИЕ</span><p>Ёлочка снова свободна для новых желаний.</p>';});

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
