const COLUMNS = [
  {id: 'todo', title: 'To-Do', colorClass: 'col-todo'},
  {id: 'doing', title: 'Doing', colorClass: 'col-doing'},
  {id: 'done', title: 'Done', colorClass: 'col-done'}
];

const STORAGE_KEY = 'kanban-board-v1';

function idStamp(){return 't_' + Date.now().toString(36) + Math.random().toString(36).slice(2,7)}

const DEFAULT_STATE = {
  todo: [
    {id: idStamp(), title: 'Buy groceries', notes: 'Milk, eggs, bread'},
    {id: idStamp(), title: 'Plan site layout', notes: ''}
  ],
  doing: [
    {id: idStamp(), title: 'Build drag drop', notes: 'Use native API'}
  ],
  done: [
    {id: idStamp(), title: 'Choose color scheme', notes: ''}
  ]
};

function loadState(){
  const raw = localStorage.getItem(STORAGE_KEY);
  if(!raw) return structuredClone(DEFAULT_STATE);
  return JSON.parse(raw);
}

function saveState(state){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

let state = loadState();
let dragSrcId = null;

const boardEl = document.getElementById('board');

function render(){
  boardEl.innerHTML = '';

  COLUMNS.forEach(col => {
    const colEl = document.createElement('section');
    colEl.className = 'column ' + col.colorClass;
    colEl.dataset.col = col.id;

    const head = document.createElement('div');
    head.className = 'col-head';
    head.innerHTML = `
      <strong>${col.title}</strong>
      <small>${state[col.id].length} tasks</small>
      <button class="btn add-btn small">+ Add</button>
    `;

    head.querySelector('.add-btn').addEventListener('click', () => {
      const title = prompt("Task title:");
      if(!title) return;
      state[col.id].push({id: idStamp(), title, notes: ""});
      saveState(state);
      render();
    });

    colEl.append(head);

    const list = document.createElement('div');
    list.className = 'list';
    list.dataset.col = col.id;

    list.addEventListener('dragover', e => {
      e.preventDefault();
      list.classList.add('drag-over');
    });

    list.addEventListener('dragleave', () => {
      list.classList.remove('drag-over');
    });

    list.addEventListener('drop', e => {
      const cardId = e.dataTransfer.getData("text/plain");
      moveCard(cardId, col.id);
    });

    state[col.id].forEach(task => {
      const card = document.createElement('div');
      card.className = 'card';
      card.draggable = true;
      card.dataset.id = task.id;

      card.innerHTML = `
        <div class="title">${task.title}</div>
      `;

      card.addEventListener('dragstart', e => {
        dragSrcId = task.id;
        e.dataTransfer.setData("text/plain", task.id);
        card.classList.add('dragging');
      });

      card.addEventListener('dragend', () => {
        card.classList.remove('dragging');
      });

      list.append(card);
    });

    colEl.append(list);
    boardEl.append(colEl);
  });
}

function moveCard(id, toCol){
  for(const col of COLUMNS){
    const idx = state[col.id].findIndex(t => t.id === id);
    if(idx >= 0){
      const [task] = state[col.id].splice(idx, 1);
      state[toCol].push(task);
      saveState(state);
      render();
      return;
    }
  }
}

document.getElementById("reset").onclick = () => {
  if(confirm("Reset board?")){
    state = structuredClone(DEFAULT_STATE);
    saveState(state);
    render();
  }
};

document.getElementById("export").onclick = () => {
  alert(JSON.stringify(state, null, 2));
};

render();
