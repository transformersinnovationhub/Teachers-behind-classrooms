(function(){
  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get('id'));
  const p = PRODUCTS.find(x=>x.id===id);
  if(!p){ document.body.innerHTML = '<p>Product not found</p>'; return; }

  // DOM
  const gallery = document.getElementById('gallery');
  const pTitle = document.getElementById('pTitle');
  const pPrice = document.getElementById('pPrice');
  const pRating = document.getElementById('pRating');
  const pDesc = document.getElementById('pDesc');
  const pTeacher = document.getElementById('pTeacher');
  const pCurriculum = document.getElementById('pCurriculum');
  const reviews = document.getElementById('reviews');
  const related = document.getElementById('related');

  // fill fields
  pTitle.textContent = p.title;
  pPrice.textContent = '₦' + p.price;
  pRating.textContent = p.rating + ' ★';
  pDesc.textContent = p.desc;
  pTeacher.innerHTML = `<strong>${p.teacher}</strong><div>Format: ${p.format}</div>`;

  // gallery thumbnails
  gallery.innerHTML = `<div class="product-image" style="height:220px">${p.title.split(' ').slice(0,2).map(w=>w[0]).join('')}</div>
    <div class="thumbs">${(p.images||[]).map((im,idx)=>`<div class="thumb" data-i="${idx}">${idx+1}</div>`).join('')}</div>`;

  // curriculum
  pCurriculum.innerHTML = (p.curriculum||[]).map(x=>`<div class="row">${x}</div>`).join('');

  // reviews stored in localStorage under key tbc_reviews_{id}
  function getReviews(){ return JSON.parse(localStorage.getItem('tbc_reviews_'+id) || '[]'); }
  function renderReviews(){
    const r = getReviews();
    if(r.length===0) reviews.innerHTML = '<p>No reviews yet</p>';
    else reviews.innerHTML = r.map(rv=>`<div class="card"><strong>${rv.name}</strong> <span class="rating">${rv.rating}★</span><p>${rv.text}</p></div>`).join('');
  }
  renderReviews();

  // submit review
  document.getElementById('submitReview').onclick = () => {
    const name = document.getElementById('revName').value.trim() || 'Anonymous';
    const rating = Number(document.getElementById('revRating').value);
    const text = document.getElementById('revText').value.trim();
    const list = getReviews();
    list.unshift({ name, rating, text, time: new Date().toLocaleString() });
    localStorage.setItem('tbc_reviews_'+id, JSON.stringify(list));
    renderReviews();
    showToast('Review added');
  };

  // related: same category
  const rel = PRODUCTS.filter(x=>x.cat === p.cat && x.id !== p.id).slice(0,4);
  related.innerHTML = rel.map(r=>`<div class="card"><strong>${r.title}</strong><div>₦${r.price}</div><a href="product.html?id=${r.id}" class="ghost">Open</a></div>`).join('');

  // download sample (simulate blob)
  document.getElementById('downloadBtn').onclick = ()=>{
    const blob = new Blob([`Sample content for ${p.title}`], {type: 'text/plain'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${p.title}-sample.txt`; document.body.appendChild(a); a.click();
    a.remove(); URL.revokeObjectURL(url);
    showToast('Sample download started');
  };

  // add to cart & wishlist actions
  document.getElementById('addCart').onclick = ()=>{
    const cart = JSON.parse(localStorage.getItem('tbc_cart') || '[]');
    cart.push({...p, qty:1}); localStorage.setItem('tbc_cart', JSON.stringify(cart));
    showToast('Added to cart');
  };
  document.getElementById('addWish').onclick = ()=>{
    const wish = JSON.parse(localStorage.getItem('tbc_wish') || '[]');
    if(!wish.includes(p.id)) { wish.push(p.id); localStorage.setItem('tbc_wish', JSON.stringify(wish)); showToast('Added to wishlist'); }
  };

  function showToast(msg){
    let t = document.getElementById('toast');
    t.textContent = msg; t.classList.remove('hidden'); setTimeout(()=>t.classList.add('hidden'),2000);
  }

})();
