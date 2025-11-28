/* Teachers Forum — client-side demo
   Features:
   - Groups (create)
   - Threads inside groups
   - Messages with reactions, edit, delete
   - Typing indicator & presence simulation
   - Members list, activity log
   - Search messages
   - Attachments simulated as blob downloads
   - LocalStorage persistence
*/

// Demo users (teachers)
const DEMO_USERS = [
  { id: 'u1', name: 'Aisha Bello', role: 'Maths' },
  { id: 'u2', name: 'Emeka Okoro', role: 'English' },
  { id: 'u3', name: 'Funke Ade', role: 'Science' },
  { id: 'me', name: 'You (Demo)', role: 'Moderator' }
];

// Basic storage keys
const STORAGE_KEY = 'tbc_forum_v1';

// Initial demo state
const initialState = {
  me: DEMO_USERS[3],
  presence: { online: true },
  groups: [
    {
      id: 'g1', name: 'Math Teachers', members: ['u1','me','u3'], pinned: [],
      threads: [
        { id: 't1', title: 'Algebra activities', createdBy: 'u1', messages: [
          { id:'m1', from:'u1', text:'Try these classroom puzzles for factoring.', time: Date.now()-1000*60*60*24, reactions: { like:2 }, attachments: [] },
          { id:'m2', from:'me', text:'Nice! I used similar tasks last week — worked well.', time: Date.now()-1000*60*60*2, reactions: {}, attachments: [] }
        ]}
      ]
    },
    {
      id: 'g2', name: 'Science Teachers', members: ['u3','me'], pinned: [], threads: [
        { id: 't2', title: 'Lab safety templates', createdBy: 'u3', messages: [
          { id:'m3', from:'u3', text:'Sharing a safety checklist PDF (simulated).', time: Date.now()-1000*60*60*10, reactions:{}, attachments:[{name:'lab-safety.pdf', size:1200}] }
        ]}
      ]
    }
  ],
  dms: [
    { id:'dm1', with:'u2', messages:[
      { id:'m4', from:'u2', text:'Any tips for improving essay grading time?', time: Date.now()-1000*60*30, reactions:{} }
    ]}
  ],
  activity: []
};

function loadState(){
  const raw = localStorage.getItem(STORAGE_KEY);
  if(raw) return JSON.parse(raw);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(initialState));
  return initialState;
}

function saveState(s){ localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); }

// App state
let state = loadState();

// DOM refs
const groupListEl = document.getElementById('groupList');
const dmListEl = document.getElementById('dmList');
const currentGroupName = document.getElementById('currentGroupName');
const groupMeta = document.getElementById('groupMeta');
const threadListEl = document.getElementById('threadList');
const messagesEl = document.getElementById('messages');
const membersListEl = document.getElementById('membersList');
const activityLogEl = document.getElementById('activityLog');
const memberCountEl = document.getElementById('memberCount');

const newGroupName = document.getElementById('newGroupName');
const createGroupBtn = document.getElementById('createGroupBtn');
const togglePresenceBtn = document.getElementById('togglePresence');

const searchMessages = document.getElementById('searchMessages');

const msgInput = document.getElementById('msgInput');
const sendBtn = document.getElementById('sendBtn');
const attachBtn = document.getElementById('attachBtn');
const fileInput = document.getElementById('fileInput');
const messageType = document.getElementById('messageType');
const anonymousToggle = document.getElementById('anonymousToggle');
const pinToggle = document.getElementById('pinToggle');

const threadModal = document.getElementById('threadModal');
const openCreateThread = document.getElementById('openCreateThread');
const closeThreadModal = document.getElementById('closeThreadModal');
const createThreadConfirm = document.getElementById('createThreadConfirm');
const threadTitle = document.getElementById('threadTitle');
const threadBody = document.getElementById('threadBody');

const profileModal = document.getElementById('profileModal');
const profileName = document.getElementById('profileName');
const profileRole = document.getElementById('profileRole');
const saveProfile = document.getElementById('saveProfile');

const toastEl = document.getElementById('toast');

// UI helpers
function toast(msg, t=1800){ toastEl.textContent = msg; toastEl.classList.remove('hidden'); setTimeout(()=>toastEl.classList.add('hidden'), t); }

// Simple id generator
function id(prefix='id'){ return prefix + Math.random().toString(36).slice(2,9); }

// Choose first group by default
let currentGroupId = state.groups[0]?.id;
let currentThreadId = state.groups[0]?.threads?.[0]?.id;

// Renderers
function renderGroupList(){
  groupListEl.innerHTML = '';
  state.groups.forEach(g=>{
    const el = document.createElement('div');
    el.className = 'group-item' + (g.id===currentGroupId ? ' active' : '');
    el.innerHTML = `<div>${g.name}</div><div class="small">${g.threads.length} threads</div>`;
    el.onclick = ()=> { currentGroupId = g.id; currentThreadId = g.threads[0]?.id; renderAll(); };
    groupListEl.appendChild(el);
  });
}

function renderDMs(){
  dmListEl.innerHTML = '';
  state.dms.forEach(dm=>{
    const user = DEMO_USERS.find(u=>u.id===dm.with);
    const el = document.createElement('div'); el.className='group-item';
    el.textContent = user.name;
    dmListEl.appendChild(el);
  });
}

function renderThreads(){
  threadListEl.innerHTML = '';
  const group = state.groups.find(g=>g.id===currentGroupId);
  if(!group) return;
  group.threads.forEach(t=>{
    const el = document.createElement('div'); el.className='thread-item';
    el.innerHTML = `<strong>${t.title}</strong><div class="small">by ${nameFor(t.createdBy)}</div>`;
    el.onclick = ()=>{ currentThreadId = t.id; renderAll(); };
    threadListEl.appendChild(el);
  });
}

function nameFor(id){ return DEMO_USERS.find(u=>u.id===id)?.name || 'Unknown'; }

function renderMessages(filterQ=''){
  messagesEl.innerHTML = '';
  const group = state.groups.find(g=>g.id===currentGroupId);
  if(!group){ messagesEl.innerHTML = '<p class="meta">No group selected</p>'; return; }
  const thread = group.threads.find(t=>t.id===currentThreadId) || group.threads[0];
  if(!thread){ messagesEl.innerHTML = '<p class="meta">No threads in this group</p>'; return; }
  currentThreadId = thread.id;
  currentGroupName.textContent = group.name + ' — ' + thread.title;
  groupMeta.textContent = `${group.members.length} members • ${thread.messages.length} messages`;

  let list = thread.messages.slice();
  if(filterQ){
    const q = filterQ.toLowerCase();
    list = list.filter(m=> (m.text||'').toLowerCase().includes(q) || (nameFor(m.from)||'').toLowerCase().includes(q));
  }

  list.forEach(m=>{
    const isMe = m.from === state.me.id;
    const el = document.createElement('div'); el.className = 'msg ' + (isMe ? 'me' : '');
    el.innerHTML = `
      <div class="avatar">${(nameFor(m.from)||'U').split(' ').map(s=>s[0]).slice(0,2).join('')}</div>
      <div class="bubble">
        <div class="who"><strong>${ anonymousToggle.checked ? 'Anonymous' : nameFor(m.from) }</strong></div>
        <div class="text">${escapeHtml(m.text||'')}</div>
        ${ m.attachments && m.attachments.length ? `<div class="attachments">${m.attachments.map(a=>`<div class="attach"><a href="#" data-name="${a.name}">${a.name}</a></div>`).join('')}</div>` : '' }
        <div class="meta">${new Date(m.time).toLocaleString()} • ${Object.entries(m.reactions||{}).map(r=>`${r[0]} ${r[1]}`).join(' • ')}</div>
        <div style="margin-top:6px">
          <button class="ghost react" data-id="${m.id}" data-reaction="like">👍</button>
          ${ isMe ? `<button class="ghost edit" data-id="${m.id}">Edit</button> <button class="ghost del" data-id="${m.id}">Delete</button>` : '' }
        </div>
      </div>
    `;
    messagesEl.appendChild(el);
  });

  // bind reaction / edit / delete / attachments
  document.querySelectorAll('.react').forEach(b=> b.onclick = () => {
    const id = b.dataset.id; reactToMessage(id, b.dataset.reaction);
  });
  document.querySelectorAll('.edit').forEach(b=> b.onclick = () => {
    const id = b.dataset.id; editMessage(id);
  });
  document.querySelectorAll('.del').forEach(b=> b.onclick = () => {
    const id = b.dataset.id; deleteMessage(id);
  });
  document.querySelectorAll('.attach a').forEach(a=> a.onclick = (e)=> {
    e.preventDefault(); const name = a.dataset.name; simulateDownload(name);
  });

  // scroll to bottom
  messagesEl.scrollTop = messagesEl.scrollHeight;
}

function renderMembers(){
  const group = state.groups.find(g=>g.id===currentGroupId);
  membersListEl.innerHTML = '';
  if(!group) return;
  memberCountEl.textContent = `(${group.members.length})`;
  group.members.forEach(id=>{
    const u = DEMO_USERS.find(x=>x.id===id) || {name:'Guest'};
    const el = document.createElement('div'); el.className='member';
    el.innerHTML = `<div class="avatar">${u.name.split(' ').map(s=>s[0]).slice(0,2).join('')}</div><div><strong>${u.name}</strong><div class="small">${u.role||''}</div></div>`;
    membersListEl.appendChild(el);
  });
}

function renderActivity(){
  activityLogEl.innerHTML = state.activity.slice().reverse().map(a=>`<div>${a}</div>`).join('');
}

// Actions
function createGroup(name){
  if(!name) return toast('Enter a group name');
  const g = { id: id('g'), name, members: [state.me.id], threads: [] };
  state.groups.push(g);
  state.activity.push(`${state.me.name} created group "${name}"`);
  saveState(state); renderAll();
  toast('Group created');
}

function createThread(title, body){
  const g = state.groups.find(x=>x.id===currentGroupId);
  if(!g) return toast('Select a group');
  const t = { id: id('t'), title, createdBy: state.me.id, messages: [] };
  if(body) t.messages.push({ id: id('m'), from: state.me.id, text: body, time: Date.now(), reactions:{} });
  g.threads.push(t);
  state.activity.push(`${state.me.name} created thread "${title}" in ${g.name}`);
  saveState(state); renderAll();
  toast('Thread created');
}

function sendMessage(text, options={attachments:[] , type:'message', pin:false, anon:false}){
  if(!text && (!options.attachments || !options.attachments.length)) return toast('Enter a message or attach file');
  const g = state.groups.find(x=>x.id===currentGroupId);
  if(!g) return toast('Select a group');
  let thread = g.threads.find(t=>t.id===currentThreadId);
  if(!thread){
    // create default thread
    thread = { id: id('t'), title: 'General', createdBy: state.me.id, messages: [] };
    g.threads.push(thread);
    currentThreadId = thread.id;
  }
  const msg = { id: id('m'), from: options.anon ? 'anonymous' : state.me.id, text, time: Date.now(), reactions:{}, attachments: options.attachments || [] };
  thread.messages.push(msg);
  if(options.pin) g.pinned = g.pinned || [], g.pinned.unshift(msg.id);
  state.activity.push(`${state.me.name} posted in ${g.name}`);
  saveState(state); renderAll();
  toast('Message posted');
}

// reactions
function reactToMessage(messageId, reaction){
  const group = state.groups.find(g=>g.id===currentGroupId);
  const thread = group.threads.find(t=>t.id===currentThreadId);
  const msg = thread.messages.find(m=>m.id===messageId);
  if(!msg) return;
  msg.reactions = msg.reactions || {};
  msg.reactions[reaction] = (msg.reactions[reaction] || 0) + 1;
  saveState(state); renderMessages(searchMessages.value);
}

// edit/delete
function editMessage(messageId){
  const g = state.groups.find(g=>g.id===currentGroupId);
  const t = g.threads.find(x=>x.id===currentThreadId);
  const m = t.messages.find(x=>x.id===messageId);
  const newText = prompt('Edit message', m.text);
  if(newText !== null){ m.text = newText; saveState(state); renderMessages(); toast('Edited'); }
}
function deleteMessage(messageId){
  const g = state.groups.find(g=>g.id===currentGroupId);
  const t = g.threads.find(x=>x.id===currentThreadId);
  t.messages = t.messages.filter(x=>x.id!==messageId);
  saveState(state); renderMessages(); toast('Deleted');
}

// attachments
attachBtn.onclick = ()=> fileInput.click();
fileInput.onchange = ()=> {
  const f = fileInput.files[0];
  if(!f) return;
  const attachment = { name: f.name, size: f.size };
  // store as simulated attachment and send message
  sendMessage(`Shared: ${f.name}`, {attachments:[attachment], type: 'resource'});
};

// simulate download
function simulateDownload(name){
  const blob = new Blob([`This is a demo file: ${name}`], {type:'text/plain'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  toast('Download started');
}

// search
searchMessages.oninput = ()=> {
  renderMessages(searchMessages.value);
};

// presence toggle
togglePresenceBtn.onclick = ()=> {
  state.presence.online = !state.presence.online;
  togglePresenceBtn.textContent = state.presence.online ? 'Go Offline' : 'Go Online';
  toast(`You are now ${state.presence.online ? 'online' : 'offline'}`);
};

// create group
createGroupBtn.onclick = ()=> {
  createGroup(newGroupName.value.trim());
  newGroupName.value='';
};

// thread modal
openCreateThread.onclick = ()=> threadModal.classList.remove('hidden');
closeThreadModal.onclick = ()=> threadModal.classList.add('hidden');
createThreadConfirm.onclick = ()=> {
  createThread(threadTitle.value.trim(), threadBody.value.trim());
  threadTitle.value=''; threadBody.value=''; threadModal.classList.add('hidden');
};

// send message
sendBtn.onclick = ()=> {
  const text = msgInput.value.trim();
  const attachments = []; // attachments handled earlier
  const options = { attachments, type: messageType.value, pin: pinToggle.checked, anon: anonymousToggle.checked };
  sendMessage(text, options);
  msgInput.value=''; pinToggle.checked=false; anonymousToggle.checked=false;
};

// simple profile editing (demo)
document.getElementById('saveProfile').onclick = ()=> {
  state.me.name = profileName.value || state.me.name;
  state.me.role = profileRole.value || state.me.role;
  saveState(state); profileModal.classList.add('hidden'); toast('Profile saved'); renderMembers();
};
document.getElementById('closeProfile').onclick = ()=> profileModal.classList.add('hidden');

// helpers
function escapeHtml(t){ if(!t) return ''; return t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

// Render all
function renderAll(){
  renderGroupList();
  renderDMs();
  renderThreads();
  renderMessages(searchMessages.value);
  renderMembers();
  renderActivity();
}

// initial small simulation: typing indicator & presence ping
function simulateActivity(){
  // add a demo message every 60-90s
  setInterval(()=>{
    const g = state.groups[Math.floor(Math.random()*state.groups.length)];
    const t = g.threads[Math.floor(Math.random()*g.threads.length)];
    const user = DEMO_USERS[Math.floor(Math.random()*DEMO_USERS.length)];
    const text = ['Shared a useful template','Anyone tried this?','I posted a quick video','Here is a resource'][Math.floor(Math.random()*4)];
    t.messages.push({ id: id('m'), from: user.id, text, time: Date.now(), reactions:{} });
    state.activity.push(`${user.name} added a message to ${g.name}`);
    saveState(state);
    renderAll();
  }, 60000);
}

// start
renderAll();
simulateActivity();
