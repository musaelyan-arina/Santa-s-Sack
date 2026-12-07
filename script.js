(() => {
  const toys = [
    {id:'ball',name:'ball',icon:'fa-futbol'}, {id:'doll',name:'doll',icon:'fa-child-dress'}, {id:'car',name:'car',icon:'fa-car-side'},
    {id:'train',name:'train',icon:'fa-train'}, {id:'teddy bear',name:'teddy bear',icon:'custom-teddy'}, {id:'robot',name:'robot',icon:'fa-robot'},
    {id:'kite',name:'kite',icon:'custom-kite'}, {id:'drum',name:'drum',icon:'fa-drum'}, {id:'book',name:'book',icon:'fa-book-open'},
    {id:'horse',name:'horse',icon:'fa-horse'}, {id:'yo-yo',name:'yo-yo',icon:'custom-yoyo'}, {id:'plane',name:'plane',icon:'fa-plane'}
  ];
  const colors = [
    {name:'red',hex:'#c92d32'}, {name:'blue',hex:'#3678b9'}, {name:'green',hex:'#3c8754'},
    {name:'yellow',hex:'#e7b83f'}, {name:'pink',hex:'#e98fae'}, {name:'orange',hex:'#d87936'},
    {name:'black',hex:'#343434'}, {name:'grey',hex:'#929292'}, {name:'brown',hex:'#8b4e2f'}
  ];
  const rounds = [
    {type:'drag',toy:'car',color:'red'},
    {type:'tap',toy:'teddy bear',color:'brown'},
    {type:'missing',missing:'kite',set:['kite','ball','train','doll','robot']},
    {type:'drag',toy:'train',color:'blue'},
    {type:'tap',toy:'book',color:'green'},
    {type:'missing',missing:'horse',set:['horse','plane','drum','yo-yo','car']},
    {type:'drag',toy:'ball',color:'yellow'},
    {type:'tap',toy:'robot',color:'grey'},
    {type:'missing',missing:'doll',set:['doll','teddy bear','book','kite','ball']},
    {type:'drag',toy:'kite',color:'pink'}
  ];
  const $ = id => document.getElementById(id);
  let roundIndex=0, stars=0, selected=null, completed=false, missingOptions=[], collected=[];
  const screens=['start-screen','game-screen','finish-screen'];
  function showScreen(id){screens.forEach(s=>$(s).classList.toggle('active',s===id));}

  function createSnow(){
    const layer=$('snow-layer');
    if(!layer || layer.dataset.ready==='true')return;
    layer.dataset.ready='true';
    const count=window.matchMedia('(max-width: 760px)').matches?18:30;
    for(let i=0;i<count;i++){
      const flake=document.createElement('span');
      flake.className='snowflake';
      flake.textContent=i%5===0?'✦':'❄';
      flake.style.left=`${Math.random()*100}%`;
      flake.style.animationDuration=`${11+Math.random()*13}s`;
      flake.style.animationDelay=`${-Math.random()*22}s`;
      flake.style.setProperty('--flake-size',`${9+Math.random()*13}px`);
      flake.style.setProperty('--flake-drift',`${-35+Math.random()*70}px`);
      flake.style.opacity=`${.24+Math.random()*.42}`;
      layer.appendChild(flake);
    }
  }

  function sound(){} // This game is intentionally silent.
  function shuffle(arr){return [...arr].sort(()=>Math.random()-.5);}
  function updateProgress(){$('round-label').textContent=`ROUND ${Math.min(roundIndex+1,10)} / 10`;$('score-label').textContent=`⭐ ${stars}`;$('progress-fill').style.width=`${((roundIndex+(completed?1:0))/10)*100}%`;$('round-number').textContent=String(roundIndex+1).padStart(2,'0');$('star-count').textContent=stars;}
  function getToy(id){return toys.find(t=>t.id===id);}
  function toyArtwork(toy,color){
    const c=color.hex, stroke='#51372b', cream='#fff1d9';
    const svgs={
      ball:`<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="38" fill="${c}" stroke="${stroke}" stroke-width="5"/><path d="M50 12q-17 19 0 38t0 38M12 50q19-17 38 0t38 0M23 23q27 8 27 27t27 27" fill="none" stroke="${cream}" stroke-width="5" stroke-linecap="round"/><path d="M29 22q10-8 20-8" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/></svg>`,
      doll:`<svg viewBox="0 0 100 100"><path d="M28 37q-8-24 12-27 8 12 20 0 23 4 13 29" fill="#8b4e2f" stroke="${stroke}" stroke-width="4"/><circle cx="50" cy="34" r="22" fill="#f6c99f" stroke="${stroke}" stroke-width="4"/><path d="M40 35h2m16 0h2" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/><path d="M45 44q5 5 10 0" fill="none" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/><path d="M29 62q21-14 42 0l10 26H19Z" fill="${c}" stroke="${stroke}" stroke-width="4" stroke-linejoin="round"/><path d="M39 64 50 78 61 64" fill="${cream}" stroke="${stroke}" stroke-width="3"/><path d="M20 73 9 87m71-14 11 14" stroke="${stroke}" stroke-width="6" stroke-linecap="round"/></svg>`,
      car:`<svg viewBox="0 0 100 100"><path d="M15 57 23 36q3-8 13-8h28q9 0 14 9l8 20 5 5v18H9V62Z" fill="${c}" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/><path d="m31 34-7 20h48L62 34Z" fill="${cream}" stroke="${stroke}" stroke-width="4" stroke-linejoin="round"/><circle cx="27" cy="77" r="10" fill="#4b4039" stroke="${stroke}" stroke-width="4"/><circle cx="73" cy="77" r="10" fill="#4b4039" stroke="${stroke}" stroke-width="4"/><circle cx="27" cy="77" r="4" fill="${cream}"/><circle cx="73" cy="77" r="4" fill="${cream}"/><path d="M13 62h10m54 0h10" stroke="${cream}" stroke-width="4" stroke-linecap="round"/></svg>`,
      train:`<svg viewBox="0 0 100 100"><path d="M17 24h53q10 0 10 10v38H17Z" fill="${c}" stroke="${stroke}" stroke-width="5"/><path d="M70 35h14l8 18v19H70Z" fill="#d85b42" stroke="${stroke}" stroke-width="5"/><path d="M27 34h17v20H27zm25 0h17v20H52Z" fill="${cream}" stroke="${stroke}" stroke-width="3"/><path d="M11 72h82" stroke="${stroke}" stroke-width="7" stroke-linecap="round"/><circle cx="30" cy="78" r="8" fill="#4c4a46" stroke="${stroke}" stroke-width="3"/><circle cx="72" cy="78" r="8" fill="#4c4a46" stroke="${stroke}" stroke-width="3"/><path d="M35 19h20l-5-12H40Z" fill="#8b4e2f" stroke="${stroke}" stroke-width="4"/></svg>`,
      'teddy bear':`<svg viewBox="0 0 100 100"><circle cx="27" cy="24" r="15" fill="${c}" stroke="${stroke}" stroke-width="4"/><circle cx="73" cy="24" r="15" fill="${c}" stroke="${stroke}" stroke-width="4"/><circle cx="50" cy="43" r="33" fill="${c}" stroke="${stroke}" stroke-width="4"/><ellipse cx="50" cy="54" rx="18" ry="14" fill="${cream}"/><circle cx="39" cy="42" r="3.5" fill="${stroke}"/><circle cx="61" cy="42" r="3.5" fill="${stroke}"/><ellipse cx="50" cy="52" rx="5" ry="4" fill="${stroke}"/><path d="M50 57q-6 7-12 1m12-1q6 7 12 1" fill="none" stroke="${stroke}" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="50" cy="84" rx="26" ry="12" fill="${c}" stroke="${stroke}" stroke-width="4"/><path d="M26 69 15 83m59-14 11 14" stroke="${stroke}" stroke-width="8" stroke-linecap="round"/></svg>`,
      robot:`<svg viewBox="0 0 100 100"><path d="M50 10v10" stroke="${stroke}" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="8" r="5" fill="#e5b64e" stroke="${stroke}" stroke-width="3"/><rect x="21" y="23" width="58" height="43" rx="12" fill="${c}" stroke="${stroke}" stroke-width="5"/><rect x="31" y="34" width="38" height="20" rx="6" fill="${cream}"/><circle cx="41" cy="44" r="4" fill="#3678b9"/><circle cx="59" cy="44" r="4" fill="#3678b9"/><path d="M42 58h16" stroke="${stroke}" stroke-width="3" stroke-linecap="round"/><path d="M21 40H12v20h9m58-20h9v20h-9M36 67v17m28-17v17" stroke="${stroke}" stroke-width="6" stroke-linecap="round"/><rect x="28" y="81" width="16" height="9" rx="4" fill="${c}" stroke="${stroke}" stroke-width="3"/><rect x="56" y="81" width="16" height="9" rx="4" fill="${c}" stroke="${stroke}" stroke-width="3"/></svg>`,
      kite:`<svg viewBox="0 0 100 100"><path d="M50 7 88 43 50 82 12 43Z" fill="${c}" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/><path d="M50 7 50 82M12 43h76" stroke="${cream}" stroke-width="4"/><path d="M50 82q-17 8-7 15t-5 0q-13 10-3 16" fill="none" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/><path d="m31 25 19-18 19 18" fill="none" stroke="#fff" stroke-width="4" opacity=".35"/></svg>`,
      drum:`<svg viewBox="0 0 100 100"><path d="M18 34q32-20 64 0v39q-32 21-64 0Z" fill="${c}" stroke="${stroke}" stroke-width="5"/><ellipse cx="50" cy="34" rx="32" ry="13" fill="${cream}" stroke="${stroke}" stroke-width="5"/><ellipse cx="50" cy="73" rx="32" ry="13" fill="#d7b995" stroke="${stroke}" stroke-width="4"/><path d="M24 42v28m52-28v28" stroke="${cream}" stroke-width="4"/><path d="m23 10 27 18m27-18L50 28" stroke="${stroke}" stroke-width="5" stroke-linecap="round"/><circle cx="23" cy="10" r="5" fill="#d6a44e"/><circle cx="77" cy="10" r="5" fill="#d6a44e"/></svg>`,
      book:`<svg viewBox="0 0 100 100"><path d="M12 22q22-8 38 7v58q-18-15-38-7Zm76 0q-22-8-38 7v58q18-15 38-7Z" fill="${c}" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/><path d="M50 29v58" stroke="${cream}" stroke-width="4"/><path d="M21 37q12-3 20 3m-20 9q12-3 20 3m18-12q9-6 20-3m-20 15q9-6 20-3" fill="none" stroke="${cream}" stroke-width="3" stroke-linecap="round"/><path d="M38 15h24" stroke="#d5a45a" stroke-width="5" stroke-linecap="round"/></svg>`,
      horse:`<svg viewBox="0 0 100 100"><path d="M30 83q-9-20 2-39l-8-25 19 9q18-10 31 4l-4 22 9 29h-9l-8-22-15 1-7 21h-9Z" fill="${c}" stroke="${stroke}" stroke-width="5" stroke-linejoin="round"/><path d="M27 21 15 10l3 25m11-15-2-13" fill="${c}" stroke="${stroke}" stroke-width="4" stroke-linejoin="round"/><path d="M42 32q-8 9-4 21m17-24q-4 8 4 15" fill="none" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/><circle cx="62" cy="37" r="3.5" fill="${stroke}"/><path d="M72 52q12 4 10 14" fill="none" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/></svg>`,
      'yo-yo':`<svg viewBox="0 0 100 100"><path d="M50 47q-14-27-28-12t-4 30q7 14 23 7t9-25" fill="none" stroke="${stroke}" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="48" r="31" fill="${c}" stroke="${stroke}" stroke-width="5"/><circle cx="50" cy="48" r="10" fill="${cream}" stroke="${stroke}" stroke-width="3"/><path d="M50 18v60M20 48h60" stroke="#fff" stroke-width="4" opacity=".45"/><path d="M31 28q10-9 19-9" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/></svg>`,
      plane:`<svg viewBox="0 0 100 100"><path d="M48 10q7-5 11 2l4 28 26 18q5 5 0 9l-5 2-28-12-2 23 12 8q3 5-2 7l-17-5-17 5q-5-2-2-7l12-8-2-23-28 12-5-2q-5-4 0-9l26-18 4-28q2-7 13-2Z" fill="${c}" stroke="${stroke}" stroke-width="4" stroke-linejoin="round"/><path d="M50 18v57" stroke="${cream}" stroke-width="4" opacity=".7"/></svg>`
    };
    return `<span class="toy-art" style="--toy-color:${c}">${svgs[toy.id]}</span>`;
  }
  function card(toy,color=null,extra=''){const actual=color||colors.find(c=>c.name==='brown');return `<button type="button" class="toy-card ${extra}" data-toy="${toy.id}" data-color="${actual.name}" aria-label="${actual.name} ${toy.name}">${toyArtwork(toy,actual)}<span class="toy-name">${toy.name}</span></button>`;}
  function loadRound(){
    selected=null;completed=false;$('next-btn').disabled=true;$('feedback').textContent='';$('feedback').className='feedback';$('sack-toys').innerHTML=collected.length?collected.map(t=>`<span class="sack-mini-toy" style="--toy-color:${t.color.hex}">${t.markup}</span>`).join(''):'<span class="sack-placeholder">🎁</span>';
    $('sack').classList.remove('bounce');$('drop-caption').textContent='DROP IT HERE!';updateProgress();
    const r=rounds[roundIndex],zone=$('toy-zone');
    if(r.type==='drag'){
      $('task-type').textContent='READ & DRAG';$('task-title').textContent='Find the right present!';$('santa-message').textContent=`Put the ${r.color} ${r.toy} in the sack.`;$('speech-hint').textContent='🎁 Drag the toy to the sack. On a phone, tap a toy, then tap the sack.';$('tiny-tip').textContent='💡 Read the colour and the toy.';
      const chosen=colors.find(c=>c.name===r.color);const pool=shuffle(toys.filter(t=>t.id!==r.toy)).slice(0,7);const entries=shuffle([getToy(r.toy),...pool]).map(t=>card(t,t.id===r.toy?chosen:colors.find(c=>c.name===['orange','blue','green','yellow','pink','brown','grey','black','red'][Math.floor(Math.random()*7)])));
      zone.innerHTML=entries.join('');$('sack-zone')?.classList.remove('wide');
    } else if(r.type==='tap'){
      $('task-type').textContent='TAP WHAT SANTA WROTE';$('task-title').textContent='Read Santa’s note!';$('santa-message').textContent=`Find the ${r.color} ${r.toy}.`;$('speech-hint').textContent='👆 Tap the picture that matches the note.';$('tiny-tip').textContent='💡 Look at all three toys.';
      const choices=shuffle([r.toy,...shuffle(toys.filter(t=>t.id!==r.toy).map(t=>t.id)).slice(0,2)]);
      zone.innerHTML=choices.map(id=>card(getToy(id),colors.find(c=>c.name===r.color))).join('');
    } else {
      $('task-type').textContent="WHAT'S MISSING?";$('task-title').textContent='Look, remember, choose!';$('santa-message').textContent='Look at the toys. What is missing?';$('speech-hint').textContent='👀 Remember the toys, then choose the missing one.';$('tiny-tip').textContent='💡 Use your memory!';
      zone.innerHTML=r.set.map((id,i)=>card(getToy(id),colors.find(c=>c.name===['green','red','blue','yellow','orange'][i]))).join('');
      const buttons=[...zone.querySelectorAll('.toy-card')];buttons.forEach(b=>b.disabled=true);
      $('speech-hint').textContent='👀 Look carefully. You have 6 seconds!';$('tiny-tip').textContent='💡 Take your time and remember.';setTimeout(()=>{if(roundIndex>=rounds.length||rounds[roundIndex]!==r)return;buttons.forEach(b=>b.classList.add('hidden-card'));$('santa-message').textContent='Which toy is missing?';$('speech-hint').textContent='👆 Choose the missing toy below.';missingOptions=shuffle([r.missing,...shuffle(toys.filter(t=>!r.set.includes(t.id)).map(t=>t.id)).slice(0,2)]);zone.innerHTML=missingOptions.map((id,i)=>card(getToy(id),colors.find(c=>c.name===['green','red','blue'][i]))).join('');wireCards();},6500);
    }
    if(r.type!=='missing')wireCards();
  }
  function wireCards(){
    document.querySelectorAll('#toy-zone .toy-card').forEach(el=>{
      el.addEventListener('click',()=>{if(completed)return;const r=rounds[roundIndex];if(r.type==='drag'){selected=el;document.querySelectorAll('.toy-card').forEach(x=>x.classList.remove('selected'));el.classList.add('selected');$('feedback').textContent='Now tap the sack!';sound(430);return;}checkAnswer(el.dataset.toy,el);});
      el.addEventListener('dragstart',e=>{if(completed)return;e.dataTransfer.setData('text/plain',el.dataset.toy);el.classList.add('selected');});
      el.addEventListener('dragend',()=>el.classList.remove('selected'));
      el.setAttribute('draggable',rounds[roundIndex].type==='drag'?'true':'false');
    });
  }
  function acceptToy(id,el){const toy=getToy(id);const color=colors.find(c=>c.name===(el?.dataset.color||rounds[roundIndex].color||'brown'))||colors[0];const markup=toyArtwork(toy,color);collected.push({toy,color,markup});const sack=$('sack');$('sack-toys').innerHTML=collected.map(t=>`<span class="sack-mini-toy" style="--toy-color:${t.color.hex}">${t.markup}</span>`).join('');$('sack-toys').style.animation='correctPop .45s ease';sack.classList.remove('bounce');void sack.offsetWidth;sack.classList.add('bounce');}
  function checkAnswer(id,el){
    if(completed)return;const r=rounds[roundIndex];const correct=id=== (r.type==='missing'?r.missing:r.toy);
    if(correct){completed=true;stars++;acceptToy(id,el);if(el){el.classList.add('correct');el.disabled=true;}$('feedback').textContent='⭐ Well done! Santa is happy!';$('feedback').className='feedback';$('santa-message').textContent='Well done!';$('speech-hint').textContent='🎉 A present for the sack!';$('next-btn').disabled=false;$('drop-caption').textContent='GREAT JOB!';sound(760,.16);setTimeout(()=>sound(980,.18),120);updateProgress();}
    else {if(el){el.classList.remove('wrong');void el.offsetWidth;el.classList.add('wrong');} $('feedback').textContent='Try again! Look at the word. 💛';$('feedback').className='feedback error';$('santa-message').textContent=r.type==='drag'?`Look again: ${r.color} ${r.toy}.`:'Look carefully and try again!';sound(220,.13);if(selected)selected.classList.remove('selected');selected=null;}
  }
  function sackTap(){if(completed)return;const r=rounds[roundIndex];if(r.type!=='drag')return;if(!selected){$('feedback').textContent='Choose a toy first!';$('feedback').className='feedback error';return;}const el=selected;const id=el.dataset.toy;const color=el.dataset.color;const correct=id===r.toy&&color===r.color;if(correct){checkAnswer(id,el);}else{el.classList.remove('selected');el.classList.add('wrong');selected=null;$('feedback').textContent='Not this one! Read the colour and toy again.';$('feedback').className='feedback error';$('santa-message').textContent=`Find the ${r.color} ${r.toy}.`;sound(220,.13);}}
  function next(){if(!completed)return;roundIndex++;if(roundIndex>=rounds.length){$('progress-fill').style.width='100%';finish();}else loadRound();}
  function finish(){showScreen('finish-screen');$('final-stars').textContent=stars;$('finish-message').textContent=stars===10?'You got all 10 stars. Santa’s sack is full!':`You earned ${stars} out of 10 stars. Santa’s sack is full!`;document.querySelectorAll('.burst-sack span').forEach((s,i)=>{s.style.transform=`translateY(${(i%2?-1:1)*12}px) rotate(${i*13}deg)`;});sound(880,.2);setTimeout(()=>sound(1040,.25),180);}
  function start(){roundIndex=0;stars=0;collected=[];showScreen('game-screen');loadRound();}
  createSnow();
  $('start-btn').addEventListener('click',start);$('next-btn').addEventListener('click',next);$('play-again-btn').addEventListener('click',start);$('sack').addEventListener('click',sackTap);
  $('sack').addEventListener('dragover',e=>{if(rounds[roundIndex]?.type==='drag'&&!completed){e.preventDefault();$('sack').classList.add('drag-over');}});
  $('sack').addEventListener('dragleave',()=>$('sack').classList.remove('drag-over'));
  $('sack').addEventListener('drop',e=>{e.preventDefault();$('sack').classList.remove('drag-over');if(completed||rounds[roundIndex]?.type!=='drag')return;const id=e.dataTransfer.getData('text/plain');const el=document.querySelector(`#toy-zone [data-toy="${CSS.escape(id)}"]`);if(el){selected=el;checkDragDrop(el);}});
  function checkDragDrop(el){const r=rounds[roundIndex];if(el.dataset.toy===r.toy&&el.dataset.color===r.color){checkAnswer(el.dataset.toy,el);}else{el.classList.add('wrong');$('feedback').textContent='Try again! Find the right colour and toy.';$('feedback').className='feedback error';$('santa-message').textContent=`Put the ${r.color} ${r.toy} in the sack.`;sound(220,.13);}}
})();