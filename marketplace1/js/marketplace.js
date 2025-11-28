// Marketplace behavior (Level 2 features)
(function(){
  // State
  let products = PRODUCTS.slice();
  let filtered = products.slice();
  let cart = JSON.parse(localStorage.getItem('tbc_cart') || "[]");
  let wishlist = JSON.parse(localStorage.getItem('tbc_wish') || "[]");
  let page = 1;
  let pageSize = Number(localStorage.getItem('tbc_pagesize') || 9);

  // DOM
  const productGrid = document.getElementById('productGrid');
  const catList = document.getElementById('catList');
  const categorySelect = document.getElementById('categorySelect');
  const searchInput = document.getElementById('searchInput');
  const sortSelect = document.getElementById('sortSelect');
  const pageSizeEl = document.getElementById('pageSize');
  const pagination = document.getElementById('pagination');
  const resultsInfo = document.getElementById('resultsInfo');
  const recommended = document.getElementById('recommended');
  const wishCount = document.getElementById('wishCount');
  const cartCount = document.getElementById('cartCount');

  const quickModal = document.getElementById('quickModal');
  const qclose = document.getElementById('qclose');
  const quickContent = document.getElementById('quickContent');

  const cartPanel = document.getElementById('cartPanel');
  const cartItems = document.getElementById('cartItems');
  const cartTotal = document.getElementById('cartTotal');
  const cartBtn = document.getElementById('cartBtn');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const closeCart = document.getElementById('closeCart');

  const wishPanel = document.getElementById('wishPanel');
  const wishItems = document.getElementById('wishItems');
  const wishBtn = document.getElementById('wishlistBtn');
  const closeWish = document.getElementById('closeWish');

  const toast = document.getElementById('toast');

  // init UI
  function init(){
    // build categories
    catList.innerHTML = `<div class="cat active" data-cat="all">All</div>`;
    CATS.forEach(c => {
      catList.innerHTML += `<div class="cat" data-cat="${c}">${c}</div>`;
      categorySelect.innerHTML += `<option value="${c}">${c}</option>`;
    });

    // event bindings
    catList.onclick = e => {
      const node = e.target.closest('.cat'); if(!node) return;
      catList.querySelectorAll('.cat').forEach(n=>n.classList.remove('active'));
      node.classList.add('active');
      applyFilters();
    };

    searchInput.oninput = debounce(()=>{ page = 1; applyFilters(); }, 300);
    sortSelect.onchange = ()=>{ page=1; applyFilters(); };
    pageSizeEl.onchange = ()=>{ pageSize = Number(pageSizeEl.value); localStorage.setItem('tbc_pagesize', pageSize); page=1; render(); };

    // quick modal
    qclose.onclick = ()=> quickModal.classList.add('hidden');

    // cart/wishlist
    cartBtn.onclick = ()=> { cartPanel.classList.add('show'); renderCart(); };
    closeCart.onclick = ()=> cartPanel.classList.remove('show');
    wishBtn.onclick = ()=> { wishPanel.classList.add('show'); renderWish(); };
    closeWish.onclick = ()=> wishPanel.classList.remove('show');

    checkoutBtn.onclick = ()=> {
      if(cart.length===0) return showToast('Cart is empty');
      showToast('Checkout simulated — order received');
      cart = []; localStorage.setItem('tbc_cart', JSON.stringify(cart)); renderCart(); renderCounts(); render();
    };

    // initial render
    renderCounts();
    applyFilters();
    renderRecommended();
  }

  // filters
  function applyFilters(){
    const q = searchInput.value.trim().toLowerCase();
    const activeCat = catList.querySelector('.cat.active')?.dataset.cat || 'all';

    filtered = products.filter(p=>{
      if(activeCat !== 'all' && p.cat !== activeCat) return false;
      if(q){
        if(!(p.title.toLowerCase().includes(q) || p.desc?.toLowerCase().includes(q) || p.teacher.toLowerCase().includes(q))) return false;
      }
      return true;
    });

    // sorting
    const sort = sortSelect.value;
    if(sort === 'low') filtered.sort((a,b)=>a.price - b.price);
    if(sort === 'high') filtered.sort((a,b)=>b.price - a.price);
    if(sort === 'rating') filtered.sort((a,b)=>b.rating - a.rating);

    page = 1;
    render();
  }

  // render page
  function render(){
    const total = filtered.length;
    resultsInfo.textContent = `${total} results`;
    const start = (page-1)*pageSize;
    const pageData = filtered.slice(start, start+pageSize);

    productGrid.innerHTML = pageData.map(p => `
      <div class="card product-card" data-id="${p.id}">
        <div class="product-image">${p.title.split(' ').slice(0,2).map(w=>w[0]).join('')}</div>
        <div class="product-title">${p.title}</div>
        <div class="meta"><div class="price">₦${p.price}</div><div class="rating">${p.rating} ★</div></div>
        <div style="display:flex;gap:8px;margin-top:8px">
          <button class="ghost quick" data-id="${p.id}">Quick view</button>
          <a href="product.html?id=${p.id}" class="outline">Open</a>
          <button class="primary add" data-id="${p.id}">Add</button>
        </div>
      </div>
    `).join('');

    // bind product card events
    document.querySelectorAll('.quick').forEach(b=>b.onclick = e => {
      const id = Number(e.target.dataset.id); openQuick(id);
    });
    document.querySelectorAll('.add').forEach(b=>b.onclick = e => {
      const id = Number(e.target.dataset.id); addToCart(id);
    });

    renderPagination(Math.ceil(total/pageSize));
  }

  function renderPagination(pages){
    const el = pagination;
    el.innerHTML = '';
    if(pages <= 1) return;
    for(let i=1;i<=pages;i++){
      const btn = document.createElement('button');
      btn.textContent = i; btn.className = 'page-btn'; if(i===page) btn.classList.add('active');
      btn.onclick = ()=>{ page = i; render(); window.scrollTo({top:200,behavior:'smooth'}); };
      el.appendChild(btn);
    }
  }

  // quick view
  function openQuick(id){
    const p = products.find(x=>x.id===id);
    quickContent.innerHTML = `
      <div class="product-title">${p.title}</div>
      <div class="meta"><div class="price">₦${p.price}</div><div class="rating">${p.rating} ★</div></div>
      <p style="margin-top:10px">${p.desc}</p>
      <div style="margin-top:12px">
        <button id="qAdd" class="primary">Add to cart</button>
        <a href="product.html?id=${p.id}" class="ghost">Open page</a>
        <button id="qWish" class="ghost">Wish</button>
      </div>
    `;
    document.getElementById('qAdd').onclick = ()=>{ addToCart(id); quickModal.classList.add('hidden'); };
    document.getElementById('qWish').onclick = ()=>{ toggleWish(id); quickModal.classList.add('hidden'); };
    quickModal.classList.remove('hidden');
  }

  // cart / wishlist
  function addToCart(id){
    const p = products.find(x=>x.id===id);
    cart.push({ ...p, qty: 1 });
    localStorage.setItem('tbc_cart', JSON.stringify(cart));
    renderCounts();
    renderCart();
    showToast('Added to cart');
  }
  function renderCart(){
    cartItems.innerHTML = '';
    let total = 0;
    cart.forEach((c, idx) => {
      total += c.price * (c.qty || 1);
      cartItems.innerHTML += `<div class="cart-item"><div><strong>${c.title}</strong><div>₦${c.price} × ${c.qty||1}</div></div>
        <div><button class="ghost remove" data-i="${idx}">Remove</button></div></div>`;
    });
    cartTotal.textContent = '₦' + total;
    document.querySelectorAll('.remove').forEach(b=>b.onclick = e => {
      const i = Number(e.target.dataset.i); cart.splice(i,1); localStorage.setItem('tbc_cart', JSON.stringify(cart)); renderCart(); renderCounts();
    });
  }

  function toggleWish(id){
    if(wishlist.includes(id)){
      wishlist = wishlist.filter(x=>x!==id);
    } else wishlist.push(id);
    localStorage.setItem('tbc_wish', JSON.stringify(wishlist));
    renderCounts();
    renderWish();
  }

  function renderWish(){
    wishItems.innerHTML = '';
    wishlist.forEach(id => {
      const p = products.find(x=>x.id===id);
      wishItems.innerHTML += `<div class="card"><strong>${p.title}</strong><div>₦${p.price}</div><div><button class="ghost removeWish" data-id="${id}">Remove</button><button class="primary addFromWish" data-id="${id}">Add to cart</button></div></div>`;
    });
    document.querySelectorAll('.removeWish').forEach(b=> b.onclick = e => { const id=Number(e.target.dataset.id); wishlist=wishlist.filter(x=>x!==id); localStorage.setItem('tbc_wish', JSON.stringify(wishlist)); renderCounts(); renderWish();});
    document.querySelectorAll('.addFromWish').forEach(b=> b.onclick = e => { addToCart(Number(e.target.dataset.id)); });
  }

  function renderCounts(){
    wishCount.textContent = wishlist.length;
    cartCount.textContent = cart.length;
  }

  // recommendations: top rated & not in current page
  function renderRecommended(){
    const rec = products.slice().sort((a,b)=>b.rating - a.rating).slice(0,6);
    recommended.innerHTML = rec.map(p=>`<div class="card"><div class="product-title">${p.title}</div><div class="price">₦${p.price}</div></div>`).join('');
  }

  // product page link generator
  function goToProduct(id){ window.location.href = `product.html?id=${id}`; }

  // helpers
  function showToast(msg, t=2200){ toast.textContent = msg; toast.classList.remove('hidden'); setTimeout(()=>toast.classList.add('hidden'), t); }

  // debounce
  function debounce(fn, wait){ let t; return function(){ clearTimeout(t); t=setTimeout(()=>fn.apply(this,arguments), wait); }; }

  // inits
  init();
})();
