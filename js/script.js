const $ = (id) => document.getElementById(id);
const screens = ['homeScreen','gameScreen','resultScreen'];
const symbols = [
  {icon:'🦋', name:'Kupu-kupu'}, {icon:'🌙', name:'Bulan'}, {icon:'⭐', name:'Bintang'},
  {icon:'🌸', name:'Bunga'}, {icon:'💎', name:'Kristal'}, {icon:'🪄', name:'Tongkat sihir'},
  {icon:'🪷', name:'Teratai'}, {icon:'🦢', name:'Angsa'}, {icon:'🍄', name:'Jamur'},
  {icon:'🧚', name:'Peri'}, {icon:'🔮', name:'Bola kristal'}, {icon:'☄️', name:'Komet'}
];
let deck=[], first=null, second=null, lock=false, score=0, matches=0, moves=0, seconds=60, timerId=null, started=false, soundOn=false;

function showScreen(id){screens.forEach(s=>$(s).classList.toggle('active',s===id));}
function shuffle(items){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function formatTime(n){return `00:${String(n).padStart(2,'0')}`;}
function updateStats(){
  $('score').textContent=score;
  $('timer').textContent=formatTime(seconds);
  $('matched').textContent=`${matches} / 12`;
  $('progressBar').style.width=`${matches/12*100}%`;
}
function startGame(){
  clearInterval(timerId); score=0;matches=0;moves=0;seconds=60;first=null;second=null;lock=false;started=true;
  deck=shuffle([...symbols,...symbols].map((item,index)=>({...item,id:index})));
  $('cardGrid').innerHTML='';
  deck.forEach((card,index)=>{
    const button=document.createElement('button');
    button.className='memory-card';button.type='button';button.setAttribute('aria-label',`Kartu ${index+1}, tertutup`);
    button.innerHTML=`<span class="back">☾</span><span class="front" aria-hidden="true">${card.icon}</span>`;
    button.addEventListener('click',()=>flipCard(button,card));
    $('cardGrid').appendChild(button);
  });
  $('gameHint').textContent='Pilih dua kartu dan temukan gambar yang sama.';
  updateStats();showScreen('gameScreen');
  timerId=setInterval(()=>{seconds--;updateStats();if(seconds<=0)finishGame(false);},1000);
}
function flipCard(button,card){
  if(lock||!started||button.classList.contains('flipped')||button.classList.contains('matched'))return;
  button.classList.add('flipped');button.setAttribute('aria-label',`${card.name}, terbuka`);
  if(!first){first={button,card};return;}
  second={button,card};moves++;
  if(first.card.icon===second.card.icon){
    first.button.classList.add('matched');second.button.classList.add('matched');
    first.button.disabled=true;second.button.disabled=true;
    matches++;score+=100; $('gameHint').textContent=`Benar! Kamu menemukan pasangan ${card.name}. +100 poin`;
    first=null;second=null;updateStats();
    if(matches===12)setTimeout(()=>finishGame(true),650);
  }else{
    lock=true;score=Math.max(0,score-10);$('gameHint').textContent='Belum cocok. Coba ingat posisi gambarnya! −10 poin';
    updateStats();
    setTimeout(()=>{
      first.button.classList.remove('flipped');second.button.classList.remove('flipped');
      first.button.setAttribute('aria-label','Kartu tertutup');second.button.setAttribute('aria-label','Kartu tertutup');
      first=null;second=null;lock=false;$('gameHint').textContent='Ayo cari pasangan berikutnya!';
    },850);
  }
}
function finishGame(won){
  if(!started)return;started=false;clearInterval(timerId);
  $('resultIcon').textContent=won?'🏆':'⏳';
  $('resultTitle').textContent=won?'Luar biasa!':'Waktu Habis!';
  $('resultMessage').textContent=won?'Kamu berhasil menemukan semua pasangan kartu. Hebat!':'Tetap semangat! Coba lagi dan tingkatkan skor terbaikmu.';
  $('finalScore').textContent=score;$('finalTime').textContent=formatTime(60-seconds);$('finalMoves').textContent=moves;
  showScreen('resultScreen');
}
$('startButton').addEventListener('click',startGame);
$('restartButton').addEventListener('click',startGame);
$('playAgainButton').addEventListener('click',startGame);
$('homeButton').addEventListener('click',()=>{clearInterval(timerId);started=false;showScreen('homeScreen');});
$('resultHomeButton').addEventListener('click',()=>showScreen('homeScreen'));
$('howButton').addEventListener('click',()=>$('instructionsDialog').showModal());
$('closeDialog').addEventListener('click',()=>$('instructionsDialog').close());
$('gotItButton').addEventListener('click',()=>{$('instructionsDialog').close();startGame();});
$('soundToggle').addEventListener('click',()=>{soundOn=!soundOn;$('soundToggle').textContent=soundOn?'♫':'♪';$('soundToggle').style.color=soundOn?'#ffe19a':'white';});
