// Детские шашки — уроки 1–3, PWA-совместимо

const S = {
  get k(){ return 'kids_checkers_v01'; },
  load(){ try{ return JSON.parse(localStorage.getItem(this.k))||{stars:0, streak:0, lastDay:null, done:{}} }catch{ return {stars:0, streak:0, lastDay:null, done:{}} } },
  save(data){ localStorage.setItem(this.k, JSON.stringify(data)); }
};
let state = S.load();
bumpStreak();
function bumpStreak(){
  const today = new Date().toDateString();
  if(state.lastDay !== today){
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    state.streak = (state.lastDay === yesterday) ? (state.streak+1) : 1;
    state.lastDay = today;
    S.save(state);
  }
  document.querySelector('#streak').textContent = `🔥 ${state.streak}`;
}

const LESSONS = [
  {
    id:'l1', title:'Урок 1: Знакомство с доской',
    steps: [
      stepTapDarkSquares(3),
      stepPlacePieces([{c:'w',r:5}], 'Поставь белую шашку на чёрную клетку'),
      stepPlacePieces([{c:'b',r:2}], 'Поставь чёрную шашку на чёрную клетку'),
      infoStep('Белые ходят вверх по диагоналям →'),
      infoStep('Чёрные ходят вниз по диагоналям →'),
      stepChooseLegalTargets('Выбери допустимые клетки для хода белой шашки', {board: baseBoard([['w',5,2]]), from:[5,2], legal:[[4,1],[4,3]], distract:[[5,3],[6,2]]}),
      stepMakeMove('Сделай один простой ход белыми', baseBoard([['w',5,2]]), [ [5,2,4,3] ]),
      stepMakeMove('Повтори простой ход (другая клетка)', baseBoard([['w',5,4]]), [ [5,4,4,5] ]),
      quizStep('Шашки ходят по…?', ['чёрным клеткам','белым клеткам'], 0),
      stepMakeMove('Закрепление: сделай любой корректный ход', baseBoard([['w',5,2],['w',5,4]]), 'any')
    ]
  },
  {
    id:'l2', title:'Урок 2: Простые ходы',
    steps: [
      stepMakeMove('Сделай ход вперёд-вправо', baseBoard([['w',5,2]]), [ [5,2,4,3] ]),
      stepMakeMove('Сделай ход вперёд-влево', baseBoard([['w',5,4]]), [ [5,4,4,3] ]),
      stepPickIllegal('Где ход запрещён?', baseBoard([['w',5,6]]), [ [5,6,4,5] ], [[5,6,6,5],[5,6,5,6]]),
      stepMakeMove('Сделай два хода белыми (по очереди)', baseBoard([['w',5,2],['w',5,4]]), [ [5,2,4,3],[4,3,3,4] ]),
      stepMakeMove('Теперь два хода чёрными', baseBoard([['b',2,3],['b',2,5]], 'b'), [ [2,3,3,2],[3,2,4,3] ]),
      stepMakeMove('Перемести 3 шашки по очереди', baseBoard([['w',5,0],['w',5,2],['w',5,4]]), [ [5,0,4,1],[5,2,4,3],[5,4,4,5] ]),
      quizStep('Обычная шашка может ходить назад?', ['нет','да'], 0),
      stepChooseLegalTargets('Выбери все допустимые ходы', {board: baseBoard([['w',5,2],['w',5,4]]), from:[5,2], legal:[[4,1],[4,3]], distract:[[6,1],[5,2]]}),
      timedMove('Сделай ход за 10 секунд', baseBoard([['w',5,6]]), [ [5,6,4,5] ], 10),
      stepMakeMove('3 корректных хода подряд', baseBoard([['w',5,2],['w',5,4],['w',5,6]]), [ [5,2,4,3],[5,4,4,5],[4,5,3,6] ])
    ]
  },
  {
    id:'l3', title:'Урок 3: Бой (взятие) через одну',
    steps: [
      markCapturable('Покажи, какую шашку можно бить', baseBoard([['w',5,2],['b',4,3]]), [4,3]),
      captureStep('Сделай один бой', baseBoard([['w',5,2],['b',4,3]]), [ [5,2,3,4] ]),
      captureStep('Повтори бой другой шашкой', baseBoard([['w',5,4],['b',4,5]]), [ [5,4,3,6] ]),
      forcedCaptureChoice('Выбери обязательный бой', baseBoard([['w',5,2],['b',4,3],['b',4,1]]), [[5,2,3,4],[5,2,3,0]]),
      badCapture('Выбери неправильный бой (ловушка) → объяснение', baseBoard([['w',5,2],['b',4,3],['b',2,5]]), [ [5,2,3,4] ]),
      captureStep('Бой с приземлением на свободную клетку', baseBoard([['w',5,6],['b',4,5]]), [ [5,6,3,4] ]),
      captureStep('Два боя в разных позициях (1/2)', baseBoard([['w',5,0],['b',4,1]]), [ [5,0,3,2] ]),
      captureStep('Два боя в разных позициях (2/2)', baseBoard([['w',5,2],['b',4,3]]), [ [5,2,3,4] ]),
      quizStep('Бой обязателен?', ['да','нет'], 0),
      captureStep('Бой за чёрных', baseBoard([['b',2,3],['w',3,4]], 'b'), [ [2,3,4,5] ]),
    ]
  },
];

const list = document.querySelector('#lessonList');
const stepContainer = document.querySelector('#stepContainer');
const boardEl = document.querySelector('#board');
const starsEl = document.querySelector('#stars');
const lessonTitleEl = document.querySelector('#lessonTitle');
const prevBtn = document.querySelector('#prevStep');
const nextBtn = document.querySelector('#nextStep');
const progressStats = document.querySelector('#progressStats');

renderLessonList();
renderStats();
document.querySelector('#resetProgress').onclick = () => {
  if(confirm('Сбросить прогресс?')){ localStorage.removeItem(S.k); state = S.load(); renderLessonList(); renderStats(); stepContainer.innerHTML='<p>Прогресс сброшен. Выберите урок.</p>'; boardEl.innerHTML=''; }
};

let cur = { lessonIndex: null, stepIndex: 0, board: null, expected: null, timer: null, timeLeft: null, sideToMove:'w' };

function renderLessonList(){
  list.innerHTML='';
  LESSONS.forEach((l,idx)=>{
    const li = document.createElement('li');
    const done = (state.done[l.id] && state.done[l.id].length===l.steps.length);
    li.innerHTML = `<span class="badge ${done?'done':'todo'}">${done?'✓':'•'}</span><span>${l.title}</span>`;
    li.onclick = ()=> startLesson(idx);
    list.appendChild(li);
  });
}
function renderStats(){
  const totalSteps = LESSONS.reduce((s,l)=>s+l.steps.length,0);
  const doneSteps = Object.values(state.done).reduce((s,a)=>s+(a?a.length:0),0);
  progressStats.innerHTML = `
    <div>Звёзды: <b>${state.stars}</b></div>
    <div>Выполнено шагов: <b>${doneSteps}/${totalSteps}</b></div>
    <div>Уроки: <b>${Object.keys(state.done).length}/${LESSONS.length}</b></div>
  `;
  starsEl.textContent = `★ ${state.stars}`;
}

function startLesson(idx){
  cur.lessonIndex = idx;
  cur.stepIndex = 0;
  lessonTitleEl.textContent = LESSONS[idx].title;
  state.done[LESSONS[idx].id] = state.done[LESSONS[idx].id] || [];
  S.save(state);
  doStep();
}

prevBtn.onclick = ()=>{ if(cur.stepIndex>0){ cur.stepIndex--; doStep(); } };
nextBtn.onclick = ()=>{ const steps = LESSONS[cur.lessonIndex].steps; if(cur.stepIndex<steps.length-1){ cur.stepIndex++; doStep(); } };

function doStep(){
  clearTimer();
  const L = LESSONS[cur.lessonIndex], step = L.steps[cur.stepIndex];
  stepContainer.innerHTML = `<div>${step.prompt}</div>`;
  setupBoard(step.board);
  cur.expected = step.expected;
  cur.sideToMove = step.side || 'w';

  prevBtn.disabled = (cur.stepIndex===0);
  nextBtn.disabled = !isStepDone(L.id, cur.stepIndex);

  if(step.type==='timed' && step.seconds){
    cur.timeLeft = step.seconds;
    const box = document.createElement('div');
    box.className='card small';
    box.textContent = `Время: ${cur.timeLeft} сек.`;
    stepContainer.appendChild(box);
    cur.timer = setInterval(()=>{
      cur.timeLeft--; box.textContent = `Время: ${cur.timeLeft} сек.`;
      if(cur.timeLeft<=0){ clearTimer(); shakeBoard(); }
    },1000);
  }
}

function setupBoard(board){
  boardEl.innerHTML='';
  cur.board = board ? JSON.parse(JSON.stringify(board)) : emptyBoard();
  for(let r=0;r<8;r++){
    for(let c=0;c<8;c++){
      const sq = document.createElement('div');
      sq.className = 'square ' + (((r+c)%2)?'dark':'light');
      sq.dataset.r=r; sq.dataset.c=c;
      const p = pieceAt(r,c);
      if(p){ const el = renderPiece(p); sq.appendChild(el); }
      if((r+c)%2===1) sq.addEventListener('click', onSquareClick);
      boardEl.appendChild(sq);
    }
  }
}
function emptyBoard(){ return {turn:'w', pieces:[]}; }
function baseBoard(list, turn='w'){ return {turn, pieces:list.map(([color,r,c,king])=>({color, r, c, king:!!king}))}; }
function pieceAt(r,c){ return cur.board.pieces.find(p=>p.r===r && p.c===c); }
function renderPiece(p){
  const el = document.createElement('div');
  el.className = `piece ${p.color==='w'?'white':'black'} ${p.king?'king':''}`;
  el.textContent = '';
  el.dataset.color = p.color;
  el.dataset.r = p.r; el.dataset.c = p.c;
  el.addEventListener('click', (e)=>{ e.stopPropagation(); selectPiece(p); });
  return el;
}

let selected = null;
function selectPiece(p){
  if(p.color !== cur.sideToMove) return;
  selected = p;
  document.querySelectorAll('.square').forEach(s=>s.classList.remove('highlight','hint'));
  const moves = legalMovesFrom(p, cur.board);
  moves.forEach(m=>{
    const el = findSquare(m.tr, m.tc); el.classList.add('hint');
  });
  const sq = findSquare(p.r,p.c); sq.classList.add('highlight');
}
function onSquareClick(e){
  const r = +e.currentTarget.dataset.r, c = +e.currentTarget.dataset.c;
  if(!selected) return;
  const move = tryMakeMove(selected, r, c);
  if(!move){ shakeBoard(); return; }
  if(checkStepComplete(move)){ markDoneAndAdvance(); }
}
function tryMakeMove(p, tr, tc){
  const moves = legalMovesFrom(p, cur.board);
  const found = moves.find(m=>m.tr===tr && m.tc===tc);
  if(!found) return null;
  cur.board.pieces = cur.board.pieces.filter(x=>!(x.r===p.r && x.c===p.c));
  if(found.capture){ cur.board.pieces = cur.board.pieces.filter(x=>!(x.r===found.capture.r && x.c===found.capture.c)); }
  const becameKing = (!p.king && ((p.color==='w' && tr===0) || (p.color==='b' && tr===7)));
  cur.board.pieces.push({color:p.color, r:tr, c:tc, king:(p.king||becameKing)});
  setupBoard(cur.board);
  return [p.r,p.c,tr,tc, found.capture?1:0];
}
function legalMovesFrom(p, board){
  const res=[];
  const dirs = p.king ? [[1,1],[1,-1],[-1,1],[-1,-1]] : (p.color==='w' ? [[-1,1],[-1,-1]] : [[1,1],[1,-1]]);
  for(const [dr,dc] of dirs){
    const nr = p.r+dr, nc = p.c+dc;
    if(!inside(nr,nc)) continue;
    if(!pieceAt(nr,nc) && (nr+nc)%2===1){ res.push({tr:nr, tc:nc}); continue; }
    const enemy = pieceAt(nr,nc);
    const br = p.r+2*dr, bc = p.c+2*dc;
    if(enemy && enemy.color!==p.color && inside(br,bc) && !pieceAt(br,bc) && (br+bc)%2===1){
      res.push({tr:br, tc:bc, capture:{r:nr,c:nc}});
    }
  }
  return res;
}
function inside(r,c){ return r>=0 && r<8 && c>=0 && c<8; }
function findSquare(r,c){ return boardEl.querySelector(`.square[data-r="${r}"][data-c="${c}"]`); }
function shakeBoard(){ boardEl.classList.add('invalid'); setTimeout(()=>boardEl.classList.remove('invalid'),250); }

function checkStepComplete(lastMove){
  const step = LESSONS[cur.lessonIndex].steps[cur.stepIndex];

  if(step.kind==='tapDark'){
    step.count = (step.count||0)+1;
    if(step.count>=step.target){ return true; }
    return false;
  }

  if(step.kind==='pickSquare'){
    return !!step.picked;
  }

  if(step.kind==='quiz'){
    return !!step.solved;
  }

  if(step.expected==='any'){
    return !!lastMove;
  }

  if(Array.isArray(step.expected)){
    step.movesDone = step.movesDone || [];
    if(lastMove) step.movesDone.push(lastMove);
    const need = step.expected.map(m=>m.slice(0,4).join(','));
    const got  = step.movesDone.map(m=>m.slice(0,4).join(',')).slice(0, need.length);
    if(JSON.stringify(got) === JSON.stringify(need)){ return true; }
    return false;
  }

  return false;
}
function markDoneAndAdvance(){
  const L = LESSONS[cur.lessonIndex], id=L.id, i=cur.stepIndex;
  const arr = state.done[id] || [];
  if(!arr.includes(i)){ arr.push(i); state.done[id]=arr; state.stars+=1; S.save(state); }
  renderLessonList(); renderStats();
  nextBtn.disabled = false;
  setTimeout(()=>{ if(cur.stepIndex < L.steps.length-1){ cur.stepIndex++; doStep(); } else { stepContainer.innerHTML='<b>Урок завершён! Молодец!</b>'; boardEl.innerHTML=''; } }, 300);
}
function clearTimer(){ if(cur.timer){ clearInterval(cur.timer); cur.timer=null; } }

function infoStep(text){ return { prompt:`<b>${text}</b>`, board: baseBoard([]), expected:'any' }; }

function stepTapDarkSquares(n){
  return {
    kind:'tapDark', prompt:`Кликни по ${n} чёрным клеткам`, board: baseBoard([]), expected:null, target:n
  };
}
boardEl?.addEventListener('click', e=>{
  const step = cur.lessonIndex!=null ? LESSONS[cur.lessonIndex].steps[cur.stepIndex] : null;
  if(!step || step.kind!=='tapDark') return;
  const sq = e.target.closest('.square');
  if(!sq) return;
  const r=+sq.dataset.r,c=+sq.dataset.c;
  if((r+c)%2===1){ step.count=(step.count||0)+1; sq.classList.add('highlight'); if(step.count>=step.target){ markDoneAndAdvance(); } }
});

function stepPlacePieces(list, title='Поставь шашку на чёрную клетку'){
  return { prompt:title, board: baseBoard([]), expected:'any',
    setup:list, type:'place'
  };
}

function stepChooseLegalTargets(title, {board, from, legal, distract}){
  return { prompt:title+' (кликни по верным клеткам)', board, expected:'any',
    type:'choose', from, legal: legal.map(([r,c])=>`${r},${c}`), distract: (distract||[]).map(([r,c])=>`${r},${c}`)
  };
}

function stepMakeMove(title, board, moves, side='w'){
  return { prompt:title, board, expected: Array.isArray(moves)?moves:(moves==='any'?'any':[]), side, type:'moves' };
}

function timedMove(title, board, moves, seconds=10, side='w'){
  return { prompt:title, board, expected: moves, side, type:'timed', seconds };
}

function quizStep(q, options, rightIndex){
  return { kind:'quiz', prompt: renderQuiz(q, options, rightIndex), board: baseBoard([]), expected:null };
}

function markCapturable(title, board, cell){
  return { kind:'pickSquare', prompt:`${title}<div class="muted">Кликни по шашке, которую можно бить</div>`, board, expected:null, target: cell.join(',') };
}
function captureStep(title, board, moves, side='w'){
  return { prompt:title, board, expected: moves, side, type:'moves' };
}
function forcedCaptureChoice(title, board, variants){
  return { kind:'pickSquare', prompt:`${title}<div class="muted">Выбери один из вариантов боя</div>`, board, expected:null, forced: variants.map(m=>m.join(',')) };
}
function badCapture(title, board, wrong){
  return { kind:'pickSquare', prompt:`${title}<div class="muted">Выбери неверный вариант, чтобы увидеть объяснение</div>`, board, expected:null, wrong: wrong.map(m=>m.join(',')) };
}

stepContainer.addEventListener('click', e=>{
  const btn = e.target.closest('button[data-quiz]');
  if(btn){
    const ok = btn.dataset.quiz==='ok';
    if(ok){ e.target.textContent='Верно!'; const step = LESSONS[cur.lessonIndex].steps[cur.stepIndex]; step.solved=true; markDoneAndAdvance(); }
    else { e.target.textContent='Попробуй ещё'; shakeBoard(); }
    return;
  }
});
boardEl.addEventListener('click', e=>{
  const step = LESSONS[cur.lessonIndex]?.steps[cur.stepIndex];
  if(!step) return;
  if(step.kind==='pickSquare'){
    const piece = e.target.closest('.piece'); const sq = e.target.closest('.square');
    if(step.target && piece){
      const isTarget = `${+piece.dataset.r},${+piece.dataset.c}`===step.target;
      if(isTarget){ step.picked=true; markDoneAndAdvance(); } else { shakeBoard(); }
    } else if(step.forced && piece){
      const from = `${+piece.dataset.r},${+piece.dataset.c}`;
      if(step.forced.some(s=>s.startsWith(from))){ step.picked=true; markDoneAndAdvance(); } else { shakeBoard(); }
    } else if(step.wrong && sq){
      const rc = `${+sq.dataset.r},${+sq.dataset.c}`;
      if(step.wrong.some(s=>s.endsWith(rc))){ alert('Это неверный бой, потому что клетка занята/за доски или без прыжка.'); markDoneAndAdvance(); } else { shakeBoard(); }
    }
  }
});

function renderQuiz(q, options, rightIndex){
  return `<b>${q}</b><div style="display:flex;gap:8px;margin-top:8px;flex-wrap:wrap;">${
    options.map((opt,i)=>`<button data-quiz="${i===rightIndex?'ok':'no'}">${opt}</button>`).join('')
  }</div>`;
}

stepContainer.addEventListener('click', e=>{
  const step = LESSONS[cur.lessonIndex]?.steps[cur.stepIndex];
  if(!step || step.type!=='place') return;
  const sq = e.target.closest('.square'); if(!sq) return;
  const r=+sq.dataset.r,c=+sq.dataset.c;
  if((r+c)%2!==1){ shakeBoard(); return; }
  cur.board.pieces.push({color: step.setup?.[0]?.c || 'w', r, c, king:false});
  setupBoard(cur.board);
  markDoneAndAdvance();
});
