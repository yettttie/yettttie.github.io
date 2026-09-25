(() => {
  'use strict';
  const STORAGE_KEY = 'yettttie.midnightchaser.v2';
  const furniture = [
    {name:'오르골',file:'오르골',key:'Q'}, {name:'보석함',file:'보석함',key:'W'},
    {name:'전신거울',file:'전신거울',key:'E'}, {name:'옷장',file:'옷장',key:'A'},
    {name:'침대',file:'침대',key:'S'}, {name:'조각상',file:'조각상',key:'D'},
    {name:'소파',file:'쇼파',key:'Z'}, {name:'괘종시계',file:'괘종시계',key:'X'},
    {name:'피아노',file:'피아노',key:'C'}
  ];
  const coordinates = Array.from({length:9}, (_, index) => `${Math.floor(index / 3) + 1}행 ${index % 3 + 1}열`);
  const roomKeys = ['7','8','9','4','5','6','1','2','3'];
  const $ = id => document.getElementById(id);
  const fresh = () => ({rooms:Array(9).fill(null),selected:4});
  let state = fresh();
  let compact = false;
  let storageAvailable = true;
  let restored = false;
  const history = [];
  const isIndex = value => Number.isInteger(value) && value >= 0 && value < 9;
  // Ignore incomplete, duplicated or foreign data instead of breaking the tool on load.
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if ([2,3].includes(saved?.version) && Array.isArray(saved.state?.rooms) && saved.state.rooms.length === 9) {
      const s = saved.state;
      const occupied = s.rooms.filter(value => value !== null);
      if (occupied.every(isIndex) && new Set(occupied).size === occupied.length &&
          isIndex(s.selected)) {
        state = {rooms:s.rooms,selected:s.selected};
        compact = saved.compact === true;
        restored = occupied.length > 0;
      }
    }
  } catch { storageAvailable = false; }
  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({version:3,state,compact}));
      storageAvailable = true;
    } catch { storageAvailable = false; }
    $('save-state').hidden = storageAvailable;
    $('save-state').textContent = storageAvailable ? '' : '자동 저장 불가 · 창을 유지해 주세요';
  }
  function remember() {
    history.push(structuredClone(state));
    if (history.length > 80) history.shift();
  }
  function announce(message) { $('status').textContent = message; }
  const roomButtons = coordinates.map((coordinate,index) => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'room'; button.dataset.room = index;
    button.addEventListener('click',() => selectRoom(index));
    $('room-grid').append(button);
    return button;
  });
  const furnitureButtons = furniture.map((item,index) => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'furniture'; button.dataset.furniture = index;
    button.innerHTML = `<span class="furniture-key" aria-hidden="true">${item.key}</span><img src="./img/original/${item.file}.png" alt="" width="82" height="69" draggable="false"><span class="furniture-name">${item.name}</span>`;
    button.addEventListener('click',() => chooseFurniture(index));
    $('furniture-grid').append(button);
    return button;
  });
  function render() {
    document.body.classList.toggle('compact',compact);
    $('compact').setAttribute('aria-pressed',String(compact));
    $('compact').textContent = compact ? '넓게 보기' : '작게 보기';
    $('record-count').textContent = `${state.rooms.filter(value => value !== null).length} / 9`;
    $('erase').disabled = state.rooms[state.selected] === null;
    $('undo').disabled = history.length === 0;
    roomButtons.forEach((button,index) => {
      const item = state.rooms[index] === null ? null : furniture[state.rooms[index]];
      const selected = state.selected === index;
      button.classList.toggle('is-selected',selected);
      button.classList.toggle('is-empty',!item);
      button.setAttribute('aria-pressed',String(selected));
      button.setAttribute('aria-label',`${coordinates[index]}, ${item?.name ?? '미기록'}${selected ? ', 선택됨' : ''}, 단축키 ${roomKeys[index]}`);
      button.innerHTML = `${selected ? '<span class="room-selected" aria-hidden="true">선택</span>' : ''}${item ? `<img src="./img/original/${item.file}.png" alt="" draggable="false" width="82" height="76">` : '<img class="unknown" src="./img/icon/hint.png" alt="" draggable="false" width="82" height="76">'}<span class="room-name">${item?.name ?? ''}</span>`;
    });
    furnitureButtons.forEach((button,index) => {
      const location = state.rooms.indexOf(index);
      const active = state.rooms[state.selected] === index;
      button.classList.toggle('is-active',active);
      button.setAttribute('aria-pressed',String(active));
      button.setAttribute('aria-label',`${furniture[index].name}, ${location < 0 ? '미기록' : coordinates[location]}, 단축키 ${furniture[index].key}`);
    });
    save();
  }
  function selectRoom(index) {
    state.selected = index;
    render(); announce(`${coordinates[index]} 방 선택.`);
  }
  function chooseFurniture(index) {
    const selected = state.selected;
    if (state.rooms[selected] === index) { announce('이미 이 방에 기록한 가구예요. 다른 방을 선택해 주세요.'); return; }
    remember();
    const previousRoom = state.rooms.indexOf(index);
    const previousItem = state.rooms[selected];
    if (previousRoom !== -1) state.rooms[previousRoom] = previousItem;
    state.rooms[selected] = index;
    let message = `${coordinates[selected]} 방에 ${furniture[index].name} 기록.`;
    if (previousRoom !== -1) message += previousItem === null ? ` ${coordinates[previousRoom]} 방에서 옮겼어요.` : ` ${coordinates[previousRoom]} 방과 가구를 바꿨어요.`;
    if (state.rooms.every(value => value !== null)) message += ' 모두 기록했어요.';
    render(); announce(message);
  }
  function erase() {
    if (state.rooms[state.selected] === null) return;
    remember(); state.rooms[state.selected] = null;
    render(); announce(`${coordinates[state.selected]} 방의 기록을 지웠어요. 되돌리기로 복구할 수 있어요.`);
  }
  function undo() {
    if (!history.length) return;
    state = history.pop(); render(); announce('마지막 기록 변경을 되돌렸어요.');
  }
  $('erase').addEventListener('click',erase);
  $('undo').addEventListener('click',undo);
  $('compact').addEventListener('click',() => { compact = !compact; render(); });
  $('reset').addEventListener('click',() => { $('reset-dialog').returnValue = 'cancel'; $('reset-dialog').showModal(); });
  $('reset-dialog').addEventListener('close',() => {
    if ($('reset-dialog').returnValue !== 'reset') return;
    remember(); state = fresh();
    render(); announce('새 판을 시작했어요. 직전 기록은 되돌리기로 복구할 수 있어요.');
  });
  document.addEventListener('keydown',event => {
    if (event.isComposing || event.repeat || $('reset-dialog').open || event.target.closest('input,textarea,select,[contenteditable="true"]')) return;
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z' && !event.shiftKey) { event.preventDefault(); undo(); return; }
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toUpperCase();
    const numeric = event.code.startsWith('Numpad') ? event.code.slice(6) : key;
    if (roomKeys.includes(numeric)) { event.preventDefault(); selectRoom(roomKeys.indexOf(numeric)); return; }
    const index = furniture.findIndex(item => `Key${item.key}` === event.code || item.key === key);
    if (index !== -1) { event.preventDefault(); chooseFurniture(index); return; }
    if (event.key === 'Delete') { event.preventDefault(); erase(); }
  });
  render();
  if (restored) announce('이전 기록을 불러왔어요. 새로 입장했다면 ‘새 판 시작’을 눌러 주세요.');
})();
