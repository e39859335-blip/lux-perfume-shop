// script.js (shared for all pages)
// Key: lux_cart in localStorage

const STORAGE_KEY = 'lux_cart_v1';

// load cart from storage (array of items {id,name,price,qty})
function loadCart(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY);
    if(!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  }catch(e){
    return [];
  }
}

function saveCart(cart){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  updateCartBadge();
}

// find item index by id
function findIndex(cart,id){ return cart.findIndex(it=>it.id===id); }

// add item (increments qty if exists)
function addToCart(id,name,price){
  const cart = loadCart();
  const idx = findIndex(cart,id);
  if(idx>-1){ cart[idx].qty += 1; }
  else { cart.push({ id:String(id), name:String(name), price:Number(price), qty:1 }); }
  saveCart(cart);
  // small feedback
  flashCartBadge();
}

// remove completely
function removeFromCart(id){
  let cart = loadCart();
  cart = cart.filter(it=>it.id !== id);
  saveCart(cart);
}

// change quantity (delta can be negative)
function changeQty(id,delta){
  const cart = loadCart();
  const idx = findIndex(cart,id);
  if(idx===-1) return;
  cart[idx].qty += delta;
  if(cart[idx].qty <= 0) cart.splice(idx,1);
  saveCart(cart);
}

// clear all
function clearCart(){
  saveCart([]);
}

// total
function cartTotal(){
  const cart = loadCart();
  return cart.reduce((s,it)=> s + it.price * it.qty, 0);
}

// update nav badge (call on page load & after cart ops)
function updateCartBadge(){
  const cart = loadCart();
  const count = cart.reduce((s,it)=> s + it.qty, 0);
  const badges = document.querySelectorAll('.cart-count-badge');
  badges.forEach(b=> b.textContent = count);
}

// small flash animation
function flashCartBadge(){
  const badges = document.querySelectorAll('.cart-count-badge');
  badges.forEach(b=>{
    b.animate([{ transform:'scale(1)'},{ transform:'scale(1.15)'},{ transform:'scale(1)'}],{ duration:300 });
  });
  updateCartBadge();
}

/* --- Helpers to render Shop buttons (safety) --- */
// attach click listeners to all add buttons with data attributes
function attachAddButtons(){
  document.querySelectorAll('[data-add]').forEach(btn=>{
    btn.addEventListener('click', (e)=>{
      const id = btn.dataset.id || btn.dataset.add;
      const name = btn.datasetName || btn.dataset.name || btn.dataset.product || btn.dataset.title || btn.getAttribute('data-name');
      const price = Number(btn.dataset.price || btn.getAttribute('data-price')) || 0;
      addToCart(id,name,price);
    });
  });
}

/* Run on load */
document.addEventListener('DOMContentLoaded', ()=>{
  updateCartBadge();
  attachAddButtons();
});
