// Wallet JS - Complex interactions (demo)
(() => {
  // State
  let balance = 125000; // starting demo balance
  let transactions = [];
  let beneficiaries = [
    { id: genRef(), name: "Grace Oluchi", account: "TBC: grace" },
    { id: genRef(), name: "John Doe", account: "TBC: john_d" }
  ];
  let scheduled = [];

  // DOM
  const balanceEl = () => document.getElementById('balance');
  const inflowEl = () => document.getElementById('inflow');
  const outflowEl = () => document.getElementById('outflow');
  const schedCountEl = () => document.getElementById('scheduledCount');
  const txListEl = document.getElementById('txList');
  const txFilter = document.getElementById('txFilter');
  const catFilter = document.getElementById('categoryFilter');
  const txSearch = document.getElementById('txSearch');

  // Init
  function init(){
    // sample transactions
    addTx('credit', 50000, 'Donation', 'Startup grant');
    addTx('debit', 4000, 'Purchase', 'Books - Maths');
    addTx('debit', 12000, 'Withdrawal', 'Bank transfer');
    addTx('credit', 8000, 'Classes', 'Tutoring payment');
    renderAll();
    bindUI();
    animateBalance();
    drawChart();
    renderBeneficiaries();
  }

  // Helpers
  function genRef(){ return 'TBC-'+Math.random().toString(36).slice(2,9).toUpperCase(); }
  function formatN(n){ return '₦' + Number(n).toLocaleString(); }
  function now(){ return new Date().toLocaleString(); }

  // Transactions
  function addTx(type, amount, category, note){
    const tx = { id: genRef(), type, amount, category, note, time: now() };
    if(type === 'credit') balance += amount; else balance -= amount;
    transactions.unshift(tx);
  }

  function renderTxList(){
    const filter = txFilter ? txFilter.value : 'all';
    const cat = catFilter ? catFilter.value : 'all';
    const q = txSearch ? txSearch.value.trim().toLowerCase() : '';

    const list = transactions.filter(t=>{
      if(filter !== 'all' && t.type !== filter) return false;
      if(cat !== 'all' && t.category.toLowerCase() !== cat) return false;
      if(q){
        return t.id.toLowerCase().includes(q) || (t.note && t.note.toLowerCase().includes(q)) || String(t.amount).includes(q);
      }
      return true;
    });

    txListEl.innerHTML = list.map(t=>`
      <div class="tx-item" data-id="${t.id}">
        <div class="tx-left">
          <div class="tx-icon" style="background:${t.type==='credit'? '#059669' : '#ef4444'}">${t.category[0].toUpperCase()}</div>
          <div class="tx-info">
            <h4>${t.category} • ${t.note || ''}</h4>
            <div class="tx-meta">${t.time} • Ref ${t.id}</div>
          </div>
        </div>
        <div class="amount ${t.type==='credit'? 'credit':'debit'}">${t.type==='credit'? '+':'-'}${formatN(t.amount)}</div>
      </div>
    `).join('');
  }

  // Beneficiaries
  function renderBeneficiaries(){
    const el = document.getElementById('benefList');
    el.innerHTML = beneficiaries.map(b=>`
      <div class="benef-item">
        <div>
          <div style="font-weight:700">${b.name}</div>
          <div style="font-size:13px;color:#6b7280">${b.account}</div>
        </div>
        <div>
          <button class="ghost" onclick="window.sendToBenef('${b.id}')">Send</button>
        </div>
      </div>
    `).join('');
  }

  // UI bindings
  function bindUI(){
    // buttons
    document.getElementById('btnAdd').onclick = ()=>openModal('modalAdd');
    document.getElementById('openAdd').onclick = ()=>openModal('modalAdd');
    document.getElementById('openWithdraw').onclick = ()=>openModal('modalWithdraw');
    document.getElementById('btnTransfer').onclick = ()=>openModal('modalTransfer');
    document.getElementById('openSchedule').onclick = ()=>openModal('modalSchedule');

    document.querySelectorAll('.closeModal').forEach(b=>b.onclick = ()=>closeAllModals());

    document.getElementById('confirmAdd').onclick = ()=> {
      const amt = Number(document.getElementById('addAmt').value);
      if(!amt || amt<=0){ toast('Enter valid amount'); return; }
      addTx('credit', amt, 'Deposit', 'Add funds via card');
      renderAll();
      toast('Funds added: '+formatN(amt));
      closeAllModals();
      drawChart();
    };

    document.getElementById('confirmWith').onclick = ()=> {
      const amt = Number(document.getElementById('withAmt').value);
      if(!amt || amt<=0){ toast('Enter valid amount'); return; }
      if(amt>balance){ toast('Insufficient balance'); return; }
      addTx('debit', amt, 'Withdrawal', 'Withdrawal to bank');
      renderAll();
      toast('Withdrawn: '+formatN(amt));
      closeAllModals();
      drawChart();
    };

    document.getElementById('confirmTransfer').onclick = ()=> {
      const user = document.getElementById('transferUser').value.trim();
      const amt = Number(document.getElementById('transferAmt').value);
      if(!user){ toast('Enter recipient'); return; }
      if(!amt || amt<=0){ toast('Enter amount'); return; }
      if(amt>balance){ toast('Insufficient'); return; }
      addTx('debit', amt, 'Transfer', 'Transfer to '+user);
      renderAll();
      toast('Sent '+formatN(amt)+' to '+user);
      closeAllModals();
      drawChart();
    };

    document.getElementById('confirmSched').onclick = ()=> {
      const amt = Number(document.getElementById('schedAmt').value);
      const payee = document.getElementById('schedPayee').value.trim();
      const date = document.getElementById('schedDate').value;
      if(!amt || !payee || !date){ toast('Complete schedule form'); return; }
      scheduled.push({ id: genRef(), amt, payee, date });
      schedCountEl().textContent = scheduled.length;
      toast('Payment scheduled for '+date);
      closeAllModals();
    };

    document.getElementById('loadMore').onclick = ()=> { toast('No more historical items in demo'); };
    document.getElementById('txFilter').onchange = renderTxList;
    document.getElementById('categoryFilter').onchange = renderTxList;
    document.getElementById('txSearch').oninput = renderTxList;

    document.getElementById('darkToggle').onclick = ()=> {
      document.documentElement.classList.toggle('dark');
      toast('Toggled theme');
    };

    // exposing send to benef for buttons
    window.sendToBenef = function(id){
      const b = beneficiaries.find(x=>x.id===id);
      if(!b){ toast('Benef not found'); return; }
      const amt = prompt('Amount to send to ' + b.name);
      const n = Number(amt);
      if(!n || n<=0) return toast('Invalid amount');
      if(n>balance) return toast('Insufficient balance');
      addTx('debit', n, 'Transfer', 'To '+b.name);
      renderAll();
      toast('Sent '+formatN(n)+' to '+b.name);
      drawChart();
    };
  }

  // Rendering
  function renderAll(){
    // balance
    balanceEl().textContent = formatN(balance);
    inflowEl().textContent = formatN(transactions.filter(t=>t.type==='credit').reduce((s,i)=>s+i.amount,0));
    outflowEl().textContent = formatN(transactions.filter(t=>t.type==='debit').reduce((s,i)=>s+i.amount,0));
    schedCountEl().textContent = scheduled.length;
    renderTxList();
  }

  // Animations
  function animateBalance(){
    const el = balanceEl();
    let start = 0;
    const end = balance;
    const duration = 800;
    const step = Math.ceil(end / (duration / 16));
    const timer = setInterval(()=>{
      start += step;
      if(start >= end){ el.textContent = formatN(end); clearInterval(timer); }
      else el.textContent = formatN(start);
    },16);
  }

  // Chart (simple bar chart)
  function drawChart(){
    const canvas = document.getElementById('spendChart');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);

    // fake monthly data based on transactions
    const months = 6;
    const data = new Array(months).fill(0).map((_,i)=> Math.round(Math.random()*20000 + 2000));
    const max = Math.max(...data);
    const padding = 30;
    const w = canvas.width - padding*2;
    const h = canvas.height - padding*2;
    const barW = w / months - 12;

    data.forEach((val,i)=>{
      const x = padding + i*(barW+12);
      const barH = (val / max) * h;
      // bar background
      ctx.fillStyle = '#e6f0ff';
      ctx.fillRect(x, padding + (h - barH), barW, barH);
      // label
      ctx.fillStyle = '#10213f';
      ctx.font = '12px Inter, Arial';
      ctx.fillText('M'+(i+1), x+6, padding + h + 18);
    });
  }

  // Modal helpers
  function openModal(id){ document.getElementById('modalOverlay').classList.remove('hidden'); document.getElementById(id).classList.remove('hidden'); }
  function closeAllModals(){ document.getElementById('modalOverlay').classList.add('hidden'); document.querySelectorAll('.modal').forEach(m=>m.classList.add('hidden')); }

  // Toast
  function toast(msg, timeout=2500){
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    setTimeout(()=> t.classList.add('hidden'), timeout);
  }

  // Initial render
  init();

  // Expose some for debugging
  window._wallet = { addTx, transactions, beneficiaries, scheduled, balance };
})();
