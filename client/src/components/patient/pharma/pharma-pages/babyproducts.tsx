import React, { useState, useRef } from 'react';
import {
  Star, ShoppingCart, Minus, Heart, Filter, Grid, List,
  Search, ShieldCheck, Truck, Award, ArrowLeft, Zap, Clock,
  Users, ChevronDown, ChevronUp, X, Plus, Sparkles, Leaf
} from 'lucide-react';

/* ─────────────────────────────────────────────────────────────
   PRODUCT DATA
───────────────────────────────────────────────────────────── */
const products = [
  { id:1,  name:"Gentle Baby Shampoo",          category:"Shampoo & Bath",    price:299,  orig:399,  rating:4.9, reviews:512,  desc:"Tear-free, sulfate-free shampoo with oat extract — safe for newborns",                   featured:true,  bestseller:true,  natural:true,  inStock:true,  fastDelivery:true,  skinTypes:["Newborn","Sensitive Scalp","All Hair Types"], img:"https://th-test-11.slatic.net/p/649bedeaa13543657c71e75564875c26.jpg", bg:"#DBEAFE", shadow:"59,130,246" },
  { id:2,  name:"2-in-1 Baby Wash & Shampoo",   category:"Shampoo & Bath",    price:349,  orig:null, rating:4.7, reviews:384,  desc:"Gentle head-to-toe cleansing with chamomile & aloe vera — no harsh chemicals",              featured:false, bestseller:false, natural:true,  inStock:true,  fastDelivery:true,  skinTypes:["All Skin Types","Sensitive Skin","Newborn"],   img:"https://images.unsplash.com/photo-1590779033100-9f60a05a013d?w=500&q=80", bg:"#FCE7F3", shadow:"236,72,153" },
  { id:3,  name:"Calming Bubble Bath",           category:"Shampoo & Bath",    price:249,  orig:null, rating:4.6, reviews:267,  desc:"Lavender-infused bubble bath for a soothing bedtime routine",                              featured:false, bestseller:false, natural:true,  inStock:true,  fastDelivery:false, skinTypes:["All Skin Types","Dry Skin"],                    img:"https://images.unsplash.com/photo-1556228578-9c360e1d8d34?w=500&q=80",    bg:"#EDE9FE", shadow:"124,58,237" },
  { id:4,  name:"Baby Daily Moisturizing Lotion",category:"Moisturizers",     price:349,  orig:449,  rating:4.8, reviews:621,  desc:"24-hr moisture with shea butter & vitamin E — keeps baby skin silky soft",                  featured:true,  bestseller:true,  natural:true,  inStock:true,  fastDelivery:true,  skinTypes:["Dry Skin","Sensitive Skin","All Skin Types"],  img:"https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=500&q=80",    bg:"#D1FAE5", shadow:"5,150,105" },
  { id:5,  name:"Eczema Relief Cream",           category:"Moisturizers",     price:599,  orig:799,  rating:4.9, reviews:445,  desc:"Dermatologist-recommended cream for eczema-prone baby skin — steroid-free",                 featured:true,  bestseller:true,  natural:false, inStock:true,  fastDelivery:true,  skinTypes:["Eczema","Very Dry Skin","Sensitive Skin"],     img:"https://images.unsplash.com/photo-1612817288484-6f916006741a?w=500&q=80", bg:"#FEF3C7", shadow:"217,119,6" },
  { id:6,  name:"Overnight Nourishing Cream",    category:"Moisturizers",     price:449,  orig:null, rating:4.7, reviews:312,  desc:"Rich night cream with calendula & cocoa butter for deep overnight nourishment",             featured:false, bestseller:false, natural:true,  inStock:true,  fastDelivery:false, skinTypes:["Dry Skin","Winter Care"],                      img:"https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=500&q=80", bg:"#E0E7FF", shadow:"79,70,229" },
  { id:7,  name:"Pure Coconut Baby Oil",         category:"Baby Oil",         price:279,  orig:349,  rating:4.8, reviews:738,  desc:"100% pure cold-pressed coconut oil — ideal for baby massage & soft skin",                  featured:true,  bestseller:true,  natural:true,  inStock:true,  fastDelivery:true,  skinTypes:["All Skin Types","Dry Skin","Newborn"],          img:"https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=500&q=80", bg:"#FEF9C3", shadow:"202,138,4" },
  { id:8,  name:"Baby Massage Oil with Almond",  category:"Baby Oil",         price:329,  orig:null, rating:4.7, reviews:503,  desc:"Sweet almond oil blend with lavender — promotes bonding and improves sleep",               featured:false, bestseller:false, natural:true,  inStock:true,  fastDelivery:true,  skinTypes:["Newborn","Sensitive Skin","All Skin Types"],   img:"https://images.unsplash.com/photo-1526045612212-70caf35c14df?w=500&q=80", bg:"#DCFCE7", shadow:"22,163,74" },
  { id:9,  name:"3-in-1 Baby Oil Serum",         category:"Baby Oil",         price:499,  orig:649,  rating:4.6, reviews:289,  desc:"Jojoba, rosehip & argan blend — moisturizes, soothes & strengthens skin barrier",          featured:false, bestseller:false, natural:false, inStock:true,  fastDelivery:false, skinTypes:["Dry Skin","Sensitive Skin","Eczema"],          img:"https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80", bg:"#FCE7F3", shadow:"192,38,211" },
  { id:10, name:"Talc-Free Baby Powder",         category:"Baby Powder",      price:199,  orig:249,  rating:4.8, reviews:892,  desc:"Cornstarch-based talc-free powder — absorbs moisture, prevents rashes & chafing",          featured:true,  bestseller:true,  natural:true,  inStock:true,  fastDelivery:true,  skinTypes:["All Skin Types","Sensitive Skin","Newborn"],   img:"https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=500&q=80", bg:"#E0F2FE", shadow:"2,132,199" },
  { id:11, name:"Organic Scented Baby Powder",   category:"Baby Powder",      price:249,  orig:null, rating:4.6, reviews:415,  desc:"Organic arrowroot & chamomile powder with a delicate fresh baby scent",                   featured:false, bestseller:false, natural:true,  inStock:true,  fastDelivery:true,  skinTypes:["Normal Skin","Sensitive Skin","All Skin Types"],img:"https://images.unsplash.com/photo-1541233349642-6e425fe6190e?w=500&q=80", bg:"#FEF9C3", shadow:"180,83,9" },
  { id:12, name:"Ultra-Soft Baby Wipes (80s)",   category:"Wipes",            price:149,  orig:199,  rating:4.9, reviews:1204, desc:"99% pure water wipes — fragrance-free, alcohol-free, dermatologist tested",                featured:true,  bestseller:true,  natural:true,  inStock:true,  fastDelivery:true,  skinTypes:["Newborn","Sensitive Skin","All Skin Types"],   img:"https://images.unsplash.com/photo-1584464491033-06628f3a6b7b?w=500&q=80", bg:"#D1FAE5", shadow:"4,120,87" },
  { id:13, name:"Cucumber & Aloe Wipes (120s)",  category:"Wipes",            price:179,  orig:null, rating:4.7, reviews:876,  desc:"Thick soothing wipes with cucumber extract & aloe vera",                                  featured:false, bestseller:false, natural:true,  inStock:true,  fastDelivery:true,  skinTypes:["All Skin Types","Sensitive Skin","Toddler"],   img:"https://images.unsplash.com/photo-1527613426441-4da17471b66d?w=500&q=80", bg:"#DCFCE7", shadow:"21,128,61" },
  { id:14, name:"Biodegradable Wipes (60s)",     category:"Wipes",            price:229,  orig:279,  rating:4.8, reviews:567,  desc:"Eco-friendly plastic-free biodegradable wipes — planet safe, baby safe",                  featured:false, bestseller:false, natural:true,  inStock:true,  fastDelivery:false, skinTypes:["All Skin Types","Eco-Friendly","Sensitive Skin"],img:"https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?w=500&q=80",bg:"#D1FAE5", shadow:"6,95,70" },
  { id:15, name:"Ultra-Dry Diapers — Newborn",   category:"Diapers",          price:549,  orig:699,  rating:4.8, reviews:2341, desc:"12-hour leak protection with soft inner layer — keeps skin dry & rash-free",              featured:true,  bestseller:true,  natural:false, inStock:true,  fastDelivery:true,  skinTypes:["Newborn","0-3 months","Sensitive Skin"],       img:"https://images.unsplash.com/photo-1519689680058-324335c77eba?w=500&q=80", bg:"#EDE9FE", shadow:"109,40,217" },
  { id:16, name:"Premium Diapers — Size M (40s)",category:"Diapers",          price:749,  orig:899,  rating:4.9, reviews:1876, desc:"Super-absorbent with breathable cover — fits 6–11 kg babies comfortably",                 featured:true,  bestseller:true,  natural:false, inStock:true,  fastDelivery:true,  skinTypes:["6-11 kg","3-12 months","All Skin Types"],     img:"https://images.unsplash.com/photo-1604881991720-f91add269bed?w=500&q=80", bg:"#FCE7F3", shadow:"190,24,93" },
  { id:17, name:"Eco Bamboo Diapers — Size L",   category:"Diapers",          price:899,  orig:null, rating:4.7, reviews:943,  desc:"Bamboo-based biodegradable diapers — chlorine-free, ultra-soft inner",                   featured:false, bestseller:false, natural:true,  inStock:true,  fastDelivery:false, skinTypes:["9-14 kg","9-18 months","Eco-Friendly"],       img:"https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=500&q=80", bg:"#DCFCE7", shadow:"22,101,52" },
  { id:18, name:"Swim Diapers — 2 Pack",         category:"Diapers",          price:349,  orig:449,  rating:4.6, reviews:612,  desc:"Reusable swim diapers — machine-washable, snug fit for pool & beach fun",                featured:false, bestseller:false, natural:false, inStock:true,  fastDelivery:true,  skinTypes:["6m+","All Skin Types","Reusable"],             img:"https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500&q=80",    bg:"#DBEAFE", shadow:"29,78,216" },
  { id:19, name:"Zinc Diaper Rash Cream",        category:"Skin Care",        price:299,  orig:399,  rating:4.9, reviews:1124, desc:"40% zinc oxide formula — fast rash relief and overnight skin recovery",                  featured:true,  bestseller:true,  natural:false, inStock:true,  fastDelivery:true,  skinTypes:["Diaper Rash","Sensitive Skin","All Skin Types"],img:"https://images.unsplash.com/photo-1576426863848-c21f53c60b19?w=500&q=80",bg:"#FEE2E2", shadow:"220,38,38" },
  { id:20, name:"Baby Sunscreen SPF 50+",        category:"Skin Care",        price:449,  orig:null, rating:4.7, reviews:489,  desc:"Mineral-based reef-safe sunscreen — gentle on baby skin, water-resistant",               featured:false, bestseller:false, natural:true,  inStock:true,  fastDelivery:true,  skinTypes:["6m+","Sensitive Skin","All Skin Types"],      img:"https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=500&q=80",    bg:"#FEF3C7", shadow:"245,158,11" },
  { id:21, name:"Anti-Colic Baby Bottles 3-Pack",category:"Feeding",          price:799,  orig:999,  rating:4.8, reviews:1567, desc:"Vented anti-colic system reduces gas & fussing — BPA-free borosilicate glass",          featured:true,  bestseller:true,  natural:false, inStock:true,  fastDelivery:true,  skinTypes:["Newborn","0-6 months","All Types"],           img:"https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=500&q=80",    bg:"#E0F2FE", shadow:"3,105,161" },
  { id:22, name:"Silicone Pacifier — 2 Pack",    category:"Feeding",          price:249,  orig:299,  rating:4.7, reviews:934,  desc:"Orthodontic symmetrical design — soft medical-grade silicone, BPA-free",                featured:false, bestseller:false, natural:false, inStock:true,  fastDelivery:true,  skinTypes:["Newborn","0-6 months","6-18 months"],         img:"https://images.unsplash.com/photo-1590005354167-6da97870c757?w=500&q=80", bg:"#FCE7F3", shadow:"157,23,77" },
  { id:23, name:"Organic Cotton Swaddle Blanket",category:"Sleep & Comfort",  price:699,  orig:899,  rating:4.9, reviews:823,  desc:"GOTS-certified organic cotton muslin — breathable, soft & grows with baby",             featured:true,  bestseller:true,  natural:true,  inStock:true,  fastDelivery:true,  skinTypes:["Newborn","All Ages","Sensitive Skin"],        img:"https://images.unsplash.com/photo-1522771930-78848d9293e8?w=500&q=80",    bg:"#E0E7FF", shadow:"55,48,163" },
  { id:24, name:"White Noise Sound Machine",     category:"Sleep & Comfort",  price:1299, orig:1599, rating:4.8, reviews:1089, desc:"15 soothing sounds with nightlight & timer — longer sleep for babies & parents",        featured:false, bestseller:false, natural:false, inStock:true,  fastDelivery:true,  skinTypes:["All Ages","Newborn","Toddler"],                img:"https://images.unsplash.com/photo-1512446816042-444d641267d4?w=500&q=80", bg:"#F3E8FF", shadow:"126,34,206" },
  { id:25, name:"Digital Baby Thermometer",      category:"Health & Safety",  price:599,  orig:null, rating:4.9, reviews:2103, desc:"1-second forehead reading — non-contact, hygienic, with fever alert & memory",         featured:true,  bestseller:true,  natural:false, inStock:true,  fastDelivery:true,  skinTypes:["All Ages","Newborn","Medical Grade"],         img:"https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&q=80", bg:"#FEE2E2", shadow:"225,29,72" },
  { id:26, name:"Baby Nail Care Kit",            category:"Health & Safety",  price:399,  orig:499,  rating:4.7, reviews:678,  desc:"7-piece grooming set with soft-tip scissors, file & brush — safe for newborns",        featured:false, bestseller:false, natural:false, inStock:true,  fastDelivery:true,  skinTypes:["Newborn","All Ages","Safety Tested"],         img:"https://images.unsplash.com/photo-1607619056574-7b8d3ee536b2?w=500&q=80", bg:"#D1FAE5", shadow:"6,95,70" },
];

const CATEGORIES  = ["All","Shampoo & Bath","Moisturizers","Baby Oil","Baby Powder","Wipes","Diapers","Skin Care","Feeding","Sleep & Comfort","Health & Safety"];
const SKIN_TYPES  = ["All Skin Types","Newborn","Sensitive Skin","Dry Skin","Normal Skin","Eczema","Diaper Rash","All Ages","Toddler","0-3 months","3-12 months","6m+","Eco-Friendly","Medical Grade"];
const CAT_EMOJI   = {"All":"🧸","Shampoo & Bath":"🛁","Moisturizers":"🧴","Baby Oil":"🥥","Baby Powder":"☁️","Wipes":"🧻","Diapers":"👶","Skin Care":"💆","Feeding":"🍼","Sleep & Comfort":"🌙","Health & Safety":"🌡️"};

/* ─────────────────────────────────────────────────────────────
   SHOW-MORE FILTER PANEL  (inline, slides open below grid row)
───────────────────────────────────────────────────────────── */
const ShowMorePanel = ({ filter, setFilter, visible, onClose }) => {
  if (!visible) return null;
  const toggle = type => setFilter(f => ({
    ...f,
    skinTypes: f.skinTypes.includes(type) ? f.skinTypes.filter(s=>s!==type) : [...f.skinTypes, type]
  }));

  return (
    <div style={{
      background:"white",
      borderRadius:20,
      border:"2.5px solid #FBCFE8",
      padding:"22px 24px",
      marginBottom:18,
      boxShadow:"0 20px 60px rgba(244,114,182,.14), 0 4px 16px rgba(0,0,0,.06)",
      position:"relative",
      animation:"panelSlide .35s cubic-bezier(.34,1.36,.64,1)"
    }}>
      {/* corner close */}
      <button onClick={onClose} style={{position:"absolute",top:14,right:14,background:"#FFF0F6",border:"1.5px solid #FECDD3",borderRadius:10,width:30,height:30,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:"#F43F5E",fontWeight:900,fontSize:14}}>✕</button>

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:22}}>

        {/* Skin & Baby Types */}
        <div>
          <div style={sectionLabel}>👶 Baby Skin Types {filter.skinTypes.length>0 && <span style={badge}>{filter.skinTypes.length}</span>}</div>
          <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
            {SKIN_TYPES.map(t=>(
              <button key={t} onClick={()=>toggle(t)}
                style={{
                  padding:"5px 12px",borderRadius:50,fontSize:12,fontWeight:700,border:"1.5px solid",cursor:"pointer",transition:"all .2s",
                  background: filter.skinTypes.includes(t)?"linear-gradient(135deg,#F472B6,#C084FC)":"#FFF0F6",
                  color:        filter.skinTypes.includes(t)?"white":"#BE185D",
                  borderColor:  filter.skinTypes.includes(t)?"transparent":"#FBCFE8",
                  boxShadow:    filter.skinTypes.includes(t)?"0 3px 10px rgba(244,114,182,.35)":"none",
                }}>
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Rating */}
        <div>
          <div style={sectionLabel}>⭐ Minimum Rating</div>
          <div style={{display:"flex",flexDirection:"column",gap:6}}>
            {[0,4,4.5].map(r=>(
              <button key={r} onClick={()=>setFilter(f=>({...f,rating:r}))}
                style={{
                  textAlign:"left",padding:"9px 13px",borderRadius:12,fontSize:13,fontWeight:700,border:"1.5px solid",cursor:"pointer",transition:"all .2s",
                  background:    filter.rating===r?"linear-gradient(135deg,#FCE7F3,#EDE9FE)":"#FAFAFA",
                  color:         filter.rating===r?"#881337":"#6B7280",
                  borderColor:   filter.rating===r?"#F9A8D4":"#E5E7EB",
                  boxShadow:     filter.rating===r?"0 2px 8px rgba(244,114,182,.2)":"none",
                }}>
                {r===0?"⭐ Any Rating":`${"⭐".repeat(Math.floor(r))} ${r}+ Stars`}
              </button>
            ))}
          </div>
        </div>

        {/* Price */}
        <div>
          <div style={sectionLabel}>💰 Price Range: ₹{filter.minPrice} – ₹{filter.maxPrice}</div>
          <div style={{display:"flex",flexDirection:"column",gap:10}}>
            {[{label:"Min",key:"minPrice"},{label:"Max",key:"maxPrice"}].map(({label,key})=>(
              <div key={key} style={{display:"flex",alignItems:"center",gap:10}}>
                <span style={{fontSize:11,fontWeight:700,color:"#9CA3AF",width:28}}>{label}</span>
                <input type="range" min="0" max="2000" value={filter[key]}
                  onChange={e=>setFilter(f=>({...f,[key]:+e.target.value}))}
                  style={{flex:1,accentColor:"#F472B6"}} />
              </div>
            ))}
          </div>
        </div>

        {/* Toggles */}
        <div>
          <div style={sectionLabel}>🔧 Quick Options</div>
          <div style={{display:"flex",flexDirection:"column",gap:9}}>
            {[{k:"inStock",icon:"✅",label:"In Stock Only"},{k:"natural",icon:"🌿",label:"Natural Ingredients Only"},{k:"bestseller",icon:"🏆",label:"Bestsellers Only"},{k:"featured",icon:"⭐",label:"Featured Only"},{k:"fastDelivery",icon:"🚀",label:"Fast Delivery Only"}].map(({k,icon,label})=>(
              <label key={k} style={{
                display:"flex",alignItems:"center",gap:9,cursor:"pointer",
                background:filter[k]?"#FCE7F3":"#FAFAFA",
                border:`1.5px solid ${filter[k]?"#F9A8D4":"#E5E7EB"}`,
                borderRadius:12,padding:"9px 12px",transition:"all .2s"
              }}>
                <input type="checkbox" checked={!!filter[k]} onChange={e=>setFilter(f=>({...f,[k]:e.target.checked}))}
                  style={{width:15,height:15,accentColor:"#F472B6",cursor:"pointer"}} />
                <span style={{fontSize:13,fontWeight:700,color:"#4B5563"}}>{icon} {label}</span>
              </label>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};

const sectionLabel = {fontSize:11,fontWeight:800,color:"#BE185D",textTransform:"uppercase" as const,letterSpacing:1.2,marginBottom:10,display:"flex",alignItems:"center",gap:5};
const badge = {background:"#F472B6",color:"white",borderRadius:50,padding:"1px 7px",marginLeft:5,fontSize:10};

/* ─────────────────────────────────────────────────────────────
   MAIN COMPONENT
───────────────────────────────────────────────────────────── */
export default function BabyCare3D() {
  const [filter, setFilter] = useState({
    category:"All", skinTypes:[], minPrice:0, maxPrice:2000,
    rating:0, inStock:true, natural:false,
    bestseller:false, featured:false, fastDelivery:false
  });
  const [cart,        setCart]       = useState([]);
  const [showCart,    setShowCart]   = useState(false);
  const [viewMode,    setViewMode]   = useState('grid');
  const [search,      setSearch]     = useState('');
  const [wishlist,    setWishlist]   = useState([]);
  const [showMore,    setShowMore]   = useState(false);
  const [hovered,     setHovered]    = useState(null);

  /* ── helpers ── */
  const filtered = products.filter(p=>{
    if (!p.name.toLowerCase().includes(search.toLowerCase()) && !p.desc.toLowerCase().includes(search.toLowerCase())) return false;
    if (filter.category!=="All" && p.category!==filter.category) return false;
    if (p.price < filter.minPrice || p.price > filter.maxPrice) return false;
    if (p.rating < filter.rating) return false;
    if (filter.inStock && !p.inStock) return false;
    if (filter.natural && !p.natural) return false;
    if (filter.bestseller && !p.bestseller) return false;
    if (filter.featured && !p.featured) return false;
    if (filter.fastDelivery && !p.fastDelivery) return false;
    if (filter.skinTypes.length>0 && !p.skinTypes.some(t=>filter.skinTypes.includes(t))) return false;
    return true;
  });

  const addToCart   = p => setCart(c=>[...c,p]);
  const removeCart  = id=> setCart(c=>c.filter(i=>i.id!==id));
  const toggleWish  = id=> setWishlist(w=>w.includes(id)?w.filter(i=>i!==id):[...w,id]);
  const resetFilter = ()=> setFilter({category:"All",skinTypes:[],minPrice:0,maxPrice:2000,rating:0,inStock:true,natural:false,bestseller:false,featured:false,fastDelivery:false});
  const cartTotal   = cart.reduce((t,i)=>t+i.price,0);

  /* active filter count for badge */
  const activeCount = (filter.category!=="All"?1:0)+(filter.skinTypes.length)+(filter.rating>0?1:0)+(!filter.inStock?1:0)+(filter.natural?1:0)+(filter.bestseller?1:0)+(filter.featured?1:0)+(filter.fastDelivery?1:0)+(filter.minPrice>0||filter.maxPrice<2000?1:0);

  return (
    <div style={{minHeight:"100vh",background:"linear-gradient(145deg,#FFF0F7 0%,#F0F4FF 45%,#F5F3FF 100%)",fontFamily:"'Nunito',sans-serif",perspective:"1200px"}}>

    {/* ─── CSS ─────────────────────────────────────────── */}
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800;900&family=Baloo+2:wght@700;800;900&display=swap');
      *{box-sizing:border-box;margin:0;padding:0}

      /* ── 3-D card ── */
      .card3d{
        transition:transform .4s cubic-bezier(.34,1.26,.64,1), box-shadow .4s ease;
        transform-style:preserve-3d; will-change:transform;
      }
      .card3d:hover{
        transform:translateY(-14px) rotateX(5deg) rotateY(-3deg) scale(1.03);
      }

      /* ── Button 3D press ── */
      .btn3d{transition:all .22s cubic-bezier(.34,1.5,.64,1);transform-style:preserve-3d;}
      .btn3d:hover{transform:translateY(-3px) scale(1.05);}
      .btn3d:active{transform:translateY(2px) scale(.97);}

      /* ── Category pill ── */
      .cpill{transition:all .22s cubic-bezier(.34,1.5,.64,1);cursor:pointer;border:none;}
      .cpill:hover{transform:translateY(-3px) scale(1.04);}

      /* ── Wishlist ── */
      .wbtn{transition:transform .2s cubic-bezier(.34,1.8,.64,1);}
      .wbtn:hover{transform:scale(1.3);}
      .wbtn:active{transform:scale(.85);}

      /* ── Animations ── */
      @keyframes floatUp{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-11px) rotate(4deg)}}
      @keyframes blobMorph{0%,100%{border-radius:60% 40% 70% 30%/50% 60% 40% 50%}50%{border-radius:40% 60% 30% 70%/60% 40% 70% 30%}}
      @keyframes panelSlide{from{opacity:0;transform:translateY(-14px) scaleY(.93)}to{opacity:1;transform:translateY(0) scaleY(1)}}
      @keyframes shimmerBtn{0%{background-position:-200% 0}100%{background-position:200% 0}}
      @keyframes cartBounce{0%{transform:scale(1)}40%{transform:scale(1.22)}70%{transform:scale(.94)}100%{transform:scale(1)}}
      @keyframes fadeIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
      @keyframes starSpin{0%{transform:rotate(0)}100%{transform:rotate(360deg)}}
      @keyframes heroFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}

      .float-icon{animation:floatUp 3.5s ease-in-out infinite;}
      .blob{animation:blobMorph 8s ease-in-out infinite;}
      .hero-float{animation:heroFloat 5s ease-in-out infinite;}
      .shimmer-bg{
        background:linear-gradient(90deg,#F472B6 0%,#C084FC 40%,#818CF8 60%,#F472B6 100%);
        background-size:200% 100%;
        animation:shimmerBtn 2.5s linear infinite;
      }

      /* ── Range input ── */
      input[type=range]{-webkit-appearance:none;width:100%;height:6px;border-radius:3px;background:#F3E8FF;outline:none;cursor:pointer}
      input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:18px;height:18px;border-radius:50%;background:linear-gradient(135deg,#F472B6,#C084FC);box-shadow:0 3px 8px rgba(244,114,182,.45);cursor:pointer}

      /* ── Scrollbar ── */
      ::-webkit-scrollbar{width:5px}
      ::-webkit-scrollbar-thumb{background:#FCA5A5;border-radius:10px}
      ::-webkit-scrollbar-track{background:#FFF0F6}
    `}</style>

    {/* ════════ HEADER ════════ */}
    <header style={{
      background:"rgba(255,255,255,.88)", backdropFilter:"blur(24px)",
      borderBottom:"2.5px solid #FCE7F3",
      position:"sticky",top:0,zIndex:60,
      boxShadow:"0 4px 24px rgba(244,114,182,.12), 0 1px 0 rgba(255,255,255,.9) inset"
    }}>
      <div style={{maxWidth:1440,margin:"0 auto",padding:"0 20px",height:68,display:"flex",alignItems:"center",justifyContent:"space-between",gap:14}}>

        {/* Logo */}
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <button onClick={()=>window.history.back()} className="btn3d"
            style={{background:"linear-gradient(135deg,#FFF0F6,#F9F5FF)",border:"2px solid #FECDD3",color:"#F43F5E",borderRadius:12,padding:"7px 11px",cursor:"pointer",display:"flex",alignItems:"center",gap:5,fontSize:13,fontWeight:700,boxShadow:"0 2px 8px rgba(244,114,182,.18), 0 4px 0 #FECDD3"}}>
            <ArrowLeft size={14}/> Back
          </button>
          <div style={{width:44,height:44,borderRadius:15,background:"linear-gradient(135deg,#FBCFE8,#DDD6FE)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,boxShadow:"0 6px 18px rgba(244,114,182,.35), 0 3px 0 #F9A8D4",animation:"floatUp 4s ease-in-out infinite"}}>🍼</div>
          <div>
            <div style={{fontFamily:"'Baloo 2',sans-serif",fontSize:21,color:"#881337",lineHeight:1.05,fontWeight:800}}>Baby Bliss Care</div>
            <div style={{fontSize:10,color:"#FB7185",fontWeight:800,letterSpacing:1.4}}>GENTLE · SAFE · CERTIFIED</div>
          </div>
        </div>

        {/* Search */}
        <div style={{flex:1,maxWidth:400,position:"relative"}}>
          <Search style={{position:"absolute",left:13,top:"50%",transform:"translateY(-50%)",color:"#F9A8D4",width:15,height:15}}/>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search baby products…"
            style={{width:"100%",paddingLeft:38,paddingRight:14,paddingTop:9,paddingBottom:9,border:"2.5px solid #FBCFE8",borderRadius:50,background:"#FFF8FB",fontSize:13.5,fontWeight:600,color:"#881337",outline:"none",fontFamily:"'Nunito',sans-serif",transition:"border-color .2s, box-shadow .2s",boxShadow:"0 2px 8px rgba(244,114,182,.08)"}}
            onFocus={e=>{e.target.style.borderColor="#F472B6";e.target.style.boxShadow="0 0 0 3px rgba(244,114,182,.15)"}}
            onBlur ={e=>{e.target.style.borderColor="#FBCFE8";e.target.style.boxShadow="0 2px 8px rgba(244,114,182,.08)"}}
          />
        </div>

        {/* Actions */}
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <button className="btn3d wbtn"
            style={{background:"linear-gradient(135deg,#FFF0F6,#F9F5FF)",border:"2px solid #FECDD3",color:"#F43F5E",borderRadius:12,padding:"8px 14px",cursor:"pointer",display:"flex",alignItems:"center",gap:5,fontWeight:700,fontSize:13,boxShadow:"0 3px 10px rgba(244,114,182,.18),0 3px 0 #FECDD3"}}>
            <Heart size={15} fill={wishlist.length>0?"#F43F5E":"none"}/>
            {wishlist.length>0&&<span style={{background:"#F43F5E",color:"white",borderRadius:"50%",width:18,height:18,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:900}}>{wishlist.length}</span>}
          </button>

          <div style={{position:"relative"}}>
            <button onClick={()=>setShowCart(!showCart)} className="btn3d shimmer-bg"
              style={{color:"white",border:"none",borderRadius:14,padding:"10px 22px",fontWeight:800,fontSize:14,cursor:"pointer",display:"flex",alignItems:"center",gap:8,fontFamily:"'Nunito',sans-serif",boxShadow:"0 6px 20px rgba(244,114,182,.45), 0 3px 0 rgba(192,38,211,.4)"}}>
              <ShoppingCart size={16}/>
              Cart
              {cart.length>0&&<span style={{background:"white",color:"#C026D3",borderRadius:"50%",width:22,height:22,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:900,animation:"cartBounce .4s ease"}}>{cart.length}</span>}
            </button>

            {showCart&&(
              <div style={{position:"absolute",right:0,top:"calc(100% + 12px)",width:380,background:"white",borderRadius:24,boxShadow:"0 30px 80px rgba(0,0,0,.15), 0 0 0 2.5px #FBCFE8",zIndex:100,overflow:"hidden",animation:"panelSlide .3s ease"}}>
                <div style={{padding:"15px 20px",background:"linear-gradient(135deg,#FCE7F3,#F5F3FF)",borderBottom:"1.5px solid #FBCFE8",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <span style={{fontFamily:"'Baloo 2',sans-serif",fontSize:18,color:"#881337",fontWeight:800}}>🛒 Shopping Cart</span>
                  <button onClick={()=>setShowCart(false)} style={{background:"#FECDD3",border:"none",borderRadius:9,padding:"4px 9px",cursor:"pointer",color:"#DC2626",fontWeight:900,fontSize:13}}>✕</button>
                </div>
                <div style={{padding:"14px 16px",maxHeight:300,overflowY:"auto"}}>
                  {cart.length===0?(
                    <div style={{textAlign:"center",padding:"36px 20px"}}>
                      <div style={{fontSize:52,marginBottom:10}}>🧸</div>
                      <div style={{fontWeight:700,color:"#94A3B8",fontSize:15}}>Your cart is empty</div>
                      <div style={{color:"#CBD5E1",fontSize:13,marginTop:4}}>Add some baby goodies!</div>
                    </div>
                  ):(
                    <div style={{display:"flex",flexDirection:"column",gap:10}}>
                      {cart.map((item,i)=>(
                        <div key={i} style={{display:"flex",alignItems:"center",gap:11,background:`rgba(${item.shadow},.07)`,borderRadius:14,padding:"10px 12px",border:`1.5px solid rgba(${item.shadow},.15)`}}>
                          <div style={{width:48,height:48,borderRadius:10,overflow:"hidden",flexShrink:0,boxShadow:`0 3px 10px rgba(${item.shadow},.25)`,background:item.bg}}>
                            <img src={item.img} alt={item.name} style={{width:"100%",height:"100%",objectFit:"cover",display:"block"}}/>
                          </div>
                          <div style={{flex:1}}>
                            <div style={{fontWeight:700,fontSize:13,color:"#881337"}}>{item.name}</div>
                            <div style={{fontWeight:800,color:`rgb(${item.shadow})`,fontSize:14}}>₹{item.price}</div>
                          </div>
                          <button onClick={()=>removeCart(item.id)} style={{background:"#FECDD3",border:"none",borderRadius:8,padding:"4px 8px",cursor:"pointer",color:"#DC2626",fontWeight:800,fontSize:12}}>✕</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {cart.length>0&&(
                  <div style={{padding:"14px 18px 18px",borderTop:"1.5px solid #FBCFE8"}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:14}}>
                      <span style={{fontWeight:700,color:"#4B5563"}}>Total</span>
                      <span style={{fontWeight:900,fontSize:20,color:"#881337"}}>₹{cartTotal.toFixed(2)}</span>
                    </div>
                    <button className="btn3d shimmer-bg" style={{width:"100%",color:"white",border:"none",borderRadius:14,padding:"13px",fontWeight:800,fontSize:15,cursor:"pointer",boxShadow:"0 4px 16px rgba(244,114,182,.35)",fontFamily:"'Nunito',sans-serif"}}>
                      Proceed to Checkout 🔒
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </header>

    {/* ════════ HERO ════════ */}
    <section style={{background:"linear-gradient(145deg,#FFF0F7 0%,#EFF6FF 50%,#F5F3FF 100%)",position:"relative",overflow:"hidden",padding:"56px 24px 52px"}}>
      {/* Background blobs */}
      <div className="blob" style={{position:"absolute",top:-90,right:-70,width:340,height:340,background:"rgba(251,207,232,.4)",pointerEvents:"none"}}/>
      <div className="blob" style={{position:"absolute",bottom:-70,left:-50,width:260,height:260,background:"rgba(196,181,253,.3)",pointerEvents:"none",animationDelay:"2s"}}/>
      {/* Floating decorations */}
      {["🌸","✨","🌼","💫","⭐","🎀"].map((s,i)=>(
        <div key={i} style={{position:"absolute",fontSize:28,opacity:.2,left:`${10+i*15}%`,top:`${15+(i%3)*28}%`,animation:`floatUp ${3.5+i*.6}s ease-in-out infinite`,animationDelay:`${i*.5}s`,pointerEvents:"none"}}>{s}</div>
      ))}
      {/* 3D floating product emojis */}
      {["🍼","🧴","👶","☁️","🧻"].map((e,i)=>(
        <div key={i} style={{position:"absolute",fontSize:42,opacity:.12,right:`${5+i*18}%`,bottom:`${10+(i%2)*35}%`,filter:"drop-shadow(0 8px 16px rgba(0,0,0,.15))",animation:`floatUp ${4+i*.7}s ease-in-out infinite`,animationDelay:`${i*.8}s`,pointerEvents:"none",transform:"perspective(200px) rotateX(15deg)"}}>{e}</div>
      ))}

      <div style={{maxWidth:920,margin:"0 auto",textAlign:"center",position:"relative",zIndex:2}}>
        <div style={{display:"inline-flex",alignItems:"center",gap:8,background:"rgba(255,255,255,.75)",backdropFilter:"blur(12px)",borderRadius:50,padding:"8px 22px",marginBottom:22,border:"2px solid #FBCFE8",boxShadow:"0 4px 16px rgba(244,114,182,.12)"}}>
          <Users size={14} style={{color:"#F472B6"}}/>
          <span style={{color:"#881337",fontWeight:700,fontSize:13}}>Loved by 2,00,000+ Happy Parents Across India</span>
        </div>

        <h1 className="hero-float" style={{fontFamily:"'Baloo 2',sans-serif",fontSize:"clamp(34px,7vw,70px)",lineHeight:1.08,marginBottom:18,color:"#881337",fontWeight:900,textShadow:"0 4px 20px rgba(244,114,182,.2)"}}>
          Pure Care for Your
          <span style={{display:"block",background:"linear-gradient(90deg,#F472B6,#A78BFA,#60A5FA)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",filter:"drop-shadow(0 2px 8px rgba(244,114,182,.3))"}}>
            Precious Little One ✨
          </span>
        </h1>

        <p style={{color:"#9F1239",fontSize:16,fontWeight:500,marginBottom:32,maxWidth:520,margin:"0 auto 32px",lineHeight:1.75,opacity:.85}}>
          Clinically tested, dermatologist-approved baby products — shampoos, diapers, wipes, oils & more
        </p>

        <div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap",marginBottom:44}}>
          <button onClick={()=>setFilter(f=>({...f,category:"All"}))} className="btn3d shimmer-bg"
            style={{color:"white",border:"none",borderRadius:50,padding:"13px 32px",fontWeight:800,fontSize:15,cursor:"pointer",boxShadow:"0 8px 24px rgba(244,114,182,.45), 0 4px 0 rgba(192,38,211,.35)",fontFamily:"'Nunito',sans-serif",display:"flex",alignItems:"center",gap:8}}>
            <Zap size={17}/> Shop All Products
          </button>
          <button onClick={()=>setFilter(f=>({...f,natural:true}))} className="btn3d"
            style={{background:"rgba(255,255,255,.85)",color:"#065F46",border:"2.5px solid #A7F3D0",borderRadius:50,padding:"13px 28px",fontWeight:700,fontSize:15,cursor:"pointer",backdropFilter:"blur(8px)",fontFamily:"'Nunito',sans-serif",boxShadow:"0 4px 14px rgba(16,185,129,.18), 0 3px 0 #A7F3D0"}}>
            🌿 Natural Products
          </button>
        </div>

        {/* Stats */}
        <div style={{display:"flex",justifyContent:"center",gap:36,flexWrap:"wrap"}}>
          {[{i:"🍼",v:"500+",l:"Products"},{i:"⭐",v:"4.8",l:"Avg Rating"},{i:"🚀",v:"24hr",l:"Delivery"},{i:"🛡️",v:"100%",l:"Safe & Certified"}].map(s=>(
            <div key={s.l} style={{textAlign:"center",background:"rgba(255,255,255,.6)",backdropFilter:"blur(8px)",borderRadius:16,padding:"12px 18px",border:"1.5px solid #FBCFE8",boxShadow:"0 4px 14px rgba(244,114,182,.1)"}}>
              <div style={{fontSize:24,marginBottom:2}}>{s.i}</div>
              <div style={{fontWeight:900,fontSize:20,color:"#881337",lineHeight:1}}>{s.v}</div>
              <div style={{color:"#9F1239",fontWeight:600,fontSize:11,opacity:.7,marginTop:2}}>{s.l}</div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* ════════ CATEGORY PILLS ════════ */}
    <div style={{background:"rgba(255,255,255,.9)",backdropFilter:"blur(16px)",borderBottom:"2px solid #FCE7F3",overflowX:"auto",position:"sticky",top:68,zIndex:50,boxShadow:"0 4px 16px rgba(244,114,182,.08)"}}>
      <div style={{maxWidth:1440,margin:"0 auto",padding:"14px 20px",display:"flex",gap:8}}>
        {CATEGORIES.map(cat=>(
          <button key={cat} className="cpill"
            onClick={()=>setFilter(f=>({...f,category:cat}))}
            style={{
              display:"inline-flex",alignItems:"center",gap:6,padding:"8px 18px",borderRadius:50,fontSize:13,fontWeight:700,whiteSpace:"nowrap",
              background:    filter.category===cat?"linear-gradient(135deg,#F472B6,#C084FC)":"#FFF0F6",
              color:         filter.category===cat?"white":"#BE185D",
              boxShadow:     filter.category===cat?"0 6px 18px rgba(244,114,182,.38), 0 2px 0 rgba(192,38,211,.25)":"0 2px 6px rgba(244,114,182,.1)"
            }}>
            {CAT_EMOJI[cat]} {cat}
          </button>
        ))}
      </div>
    </div>

    {/* ════════ MAIN LAYOUT ════════ */}
    <div style={{maxWidth:1440,margin:"0 auto",padding:"26px 20px"}}>

      {/* ── RESULTS BAR + SHOW MORE FILTERS ── */}
      <div style={{marginBottom:18}}>
        <div style={{background:"rgba(255,255,255,.9)",backdropFilter:"blur(12px)",borderRadius:20,padding:"14px 18px",border:"2px solid #FCE7F3",display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:10,boxShadow:"0 4px 18px rgba(244,114,182,.08), 0 2px 0 rgba(255,255,255,.95) inset",marginBottom:showMore?14:0}}>
          <div>
            <span style={{fontFamily:"'Baloo 2',sans-serif",fontSize:19,color:"#881337",fontWeight:800}}>
              {filter.category==="All"?"🧸 All Baby Products":`${CAT_EMOJI[filter.category]} ${filter.category}`}
            </span>
            <span style={{color:"#F472B6",fontWeight:800,fontSize:14,marginLeft:10}}>{filtered.length} products</span>
            {search&&<span style={{color:"#9CA3AF",fontSize:13,marginLeft:8}}>for "{search}"</span>}
            {filter.skinTypes.length>0&&<span style={{color:"#9CA3AF",fontSize:12,marginLeft:8}}>· {filter.skinTypes.slice(0,3).join(", ")}{filter.skinTypes.length>3&&` +${filter.skinTypes.length-3} more`}</span>}
          </div>

          <div style={{display:"flex",gap:8,alignItems:"center"}}>
            {/* ★ SHOW MORE FILTERS BUTTON ★ */}
            <button onClick={()=>setShowMore(v=>!v)} className="btn3d"
              style={{
                display:"flex",alignItems:"center",gap:7,
                padding:"9px 18px",borderRadius:14,border:"2.5px solid",cursor:"pointer",
                fontWeight:800,fontSize:13,fontFamily:"'Nunito',sans-serif",
                background:    showMore?"linear-gradient(135deg,#FCE7F3,#EDE9FE)":"linear-gradient(135deg,#FFF0F6,#F5F3FF)",
                color:         showMore?"#881337":"#BE185D",
                borderColor:   showMore?"#F9A8D4":"#FBCFE8",
                boxShadow:     showMore?"0 6px 20px rgba(244,114,182,.25),0 3px 0 #F9A8D4":"0 3px 10px rgba(244,114,182,.14),0 2px 0 #FECDD3",
              }}>
              <Filter size={14}/>
              {showMore?"Hide Filters":"Show More Filters"}
              {activeCount>0&&<span style={{background:"#F43F5E",color:"white",borderRadius:50,width:19,height:19,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:900}}>{activeCount}</span>}
              {showMore?<ChevronUp size={13}/>:<ChevronDown size={13}/>}
            </button>

            {activeCount>0&&(
              <button onClick={resetFilter} className="btn3d"
                style={{padding:"9px 14px",borderRadius:14,border:"2px solid #FECDD3",background:"#FFF0F6",color:"#F43F5E",fontWeight:700,fontSize:12,cursor:"pointer",display:"flex",alignItems:"center",gap:5,fontFamily:"'Nunito',sans-serif",boxShadow:"0 2px 8px rgba(244,114,182,.14)"}}>
                <X size={12}/> Reset ({activeCount})
              </button>
            )}

            {/* View toggle */}
            <div style={{display:"flex",background:"#FFF0F6",borderRadius:12,padding:4,gap:3,boxShadow:"inset 0 2px 6px rgba(244,114,182,.1)"}}>
              {["grid","list"].map(m=>(
                <button key={m} onClick={()=>setViewMode(m)}
                  style={{padding:"6px 14px",borderRadius:8,border:"none",cursor:"pointer",fontWeight:700,fontSize:12,background:viewMode===m?"white":"transparent",color:viewMode===m?"#BE185D":"#F9A8D4",boxShadow:viewMode===m?"0 3px 10px rgba(244,114,182,.18)":"none",transition:"all .2s",fontFamily:"'Nunito',sans-serif"}}>
                  {m==="grid"?"⊞ Grid":"≡ List"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── SHOW MORE FILTER PANEL ── */}
        <ShowMorePanel filter={filter} setFilter={setFilter} visible={showMore} onClose={()=>setShowMore(false)}/>
      </div>

      {/* ── PRODUCT GRID ── */}
      <div style={viewMode==="grid"
        ?{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(268px,1fr))",gap:22}
        :{display:"flex",flexDirection:"column",gap:16}
      }>
        {filtered.map((p,idx)=>{
          const isHov = hovered===p.id;
          return (
            <div key={p.id} className="card3d"
              onMouseEnter={()=>setHovered(p.id)}
              onMouseLeave={()=>setHovered(null)}
              style={{
                background:"white", borderRadius:24, overflow:"hidden",
                border:"2.5px solid #FCE7F3",
                display:viewMode==="list"?"flex":"block",
                boxShadow:isHov
                  ?`0 30px 70px rgba(${p.shadow},.22), 0 0 0 2px rgba(${p.shadow},.15), inset 0 1px 0 rgba(255,255,255,.9)`
                  :`0 6px 22px rgba(${p.shadow},.10), 0 2px 0 rgba(${p.shadow},.06)`,
                animation:`fadeIn .4s ease both`, animationDelay:`${idx*.04}s`
              }}>

              {/* ── IMAGE ZONE ── */}
              <div style={{
                position:"relative", overflow:"hidden", flexShrink:0,
                height:       viewMode==="list"?"auto":200,
                width:        viewMode==="list"?160:"auto",
                minHeight:    viewMode==="list"?160:"auto",
                background:   p.bg,
              }}>
                {/* Product image with zoom on hover */}
                <img
                  src={p.img}
                  alt={p.name}
                  style={{
                    width:"100%", height:"100%",
                    objectFit:"cover", display:"block",
                    transition:"transform .5s cubic-bezier(.34,1.2,.64,1)",
                    transform: isHov ? "scale(1.08)" : "scale(1)",
                    minHeight: viewMode==="list" ? 160 : 200,
                  }}
                  onError={e=>{
                    const target = e.currentTarget;
                    target.style.display="none";
                    const parent = target.parentElement;
                    if (parent) {
                      parent.style.display="flex";
                      parent.style.alignItems="center";
                      parent.style.justifyContent="center";
                      parent.style.fontSize="56px";
                      parent.setAttribute("data-fallback","true");
                    }
                  }}
                />

                {/* Soft gradient overlay at bottom for readability */}
                <div style={{position:"absolute",inset:0,background:`linear-gradient(to top, rgba(${p.shadow},.18) 0%, transparent 55%)`,pointerEvents:"none"}}/>

                {/* Top-left badges */}
                <div style={{position:"absolute",top:10,left:10,display:"flex",flexDirection:"column",gap:5,zIndex:2}}>
                  {p.bestseller&&<span style={{background:"linear-gradient(135deg,#FCD34D,#F97316)",color:"white",fontSize:9,padding:"3px 8px",borderRadius:50,fontWeight:800,boxShadow:"0 3px 8px rgba(249,115,22,.4),0 2px 0 rgba(234,88,12,.4)",backdropFilter:"blur(4px)"}}>🏆 BESTSELLER</span>}
                  {p.featured  &&<span style={{background:"linear-gradient(135deg,#F472B6,#C084FC)",color:"white",fontSize:9,padding:"3px 8px",borderRadius:50,fontWeight:800,boxShadow:"0 3px 8px rgba(244,114,182,.4),0 2px 0 rgba(192,38,211,.3)",backdropFilter:"blur(4px)"}}>⭐ FEATURED</span>}
                  {p.natural   &&<span style={{background:"linear-gradient(135deg,#34D399,#059669)",color:"white",fontSize:9,padding:"3px 8px",borderRadius:50,fontWeight:800,boxShadow:"0 3px 8px rgba(5,150,105,.35),0 2px 0 rgba(4,120,87,.3)",backdropFilter:"blur(4px)"}}>🌿 NATURAL</span>}
                </div>

                {/* Wishlist button */}
                <button className="wbtn"
                  onClick={()=>toggleWish(p.id)}
                  style={{position:"absolute",top:10,right:10,width:36,height:36,background:"rgba(255,255,255,.92)",border:"2px solid rgba(255,255,255,.7)",borderRadius:"50%",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 4px 14px rgba(0,0,0,.14)",fontSize:17,zIndex:2,backdropFilter:"blur(6px)"}}>
                  {wishlist.includes(p.id)?"❤️":"🤍"}
                </button>

                {/* Fast delivery badge */}
                {p.fastDelivery&&(
                  <div style={{position:"absolute",bottom:10,left:10,background:"rgba(220,252,231,.95)",color:"#166534",fontSize:10,padding:"4px 9px",borderRadius:8,fontWeight:700,display:"flex",alignItems:"center",gap:3,boxShadow:"0 2px 8px rgba(22,163,74,.25)",backdropFilter:"blur(4px)",zIndex:2}}>
                    <Truck size={9}/> Fast Delivery
                  </div>
                )}
              </div>

              {/* Content zone */}
              <div style={{padding:viewMode==="list"?"18px 20px":"16px 18px 18px",flex:1,display:"flex",flexDirection:"column",gap:0}}>
                {/* Name + rating */}
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8,marginBottom:6}}>
                  <h3 style={{fontWeight:800,fontSize:14.5,color:"#881337",lineHeight:1.3,flex:1}}>{p.name}</h3>
                  <div style={{display:"flex",alignItems:"center",gap:3,background:"#FEF9C3",padding:"3px 8px",borderRadius:8,flexShrink:0,boxShadow:"0 2px 6px rgba(245,158,11,.15)"}}>
                    <Star size={11} fill="#F59E0B" color="#F59E0B"/>
                    <span style={{fontWeight:800,fontSize:11.5,color:"#92400E"}}>{p.rating}</span>
                    <span style={{fontSize:10,color:"#9CA3AF"}}>({p.reviews})</span>
                  </div>
                </div>

                <p style={{color:"#64748B",fontSize:12.5,lineHeight:1.55,marginBottom:10}}>{p.desc}</p>

                {/* Skin type tags */}
                <div style={{display:"flex",flexWrap:"wrap",gap:4,marginBottom:13}}>
                  {p.skinTypes.map(t=>(
                    <span key={t} style={{background:"#FFF0F6",color:"#BE185D",fontSize:10,padding:"3px 8px",borderRadius:20,fontWeight:700,border:"1px solid #FECDD3"}}>
                      {t}
                    </span>
                  ))}
                </div>

                {/* Price + CTA */}
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,marginTop:"auto"}}>
                  <div style={{display:"flex",alignItems:"center",gap:5,flexWrap:"wrap"}}>
                    <span style={{fontWeight:900,fontSize:18,color:"#881337"}}>₹{p.price.toFixed(2)}</span>
                    {p.orig&&<>
                      <span style={{fontSize:12,color:"#9CA3AF",textDecoration:"line-through"}}>₹{p.orig}</span>
                      <span style={{background:"linear-gradient(135deg,#FDE68A,#FCA5A5)",color:"#7C2D12",fontSize:10,padding:"2px 7px",borderRadius:20,fontWeight:800}}>
                        {Math.round((1-p.price/p.orig)*100)}% OFF
                      </span>
                    </>}
                  </div>
                  <button className="btn3d"
                    onClick={()=>p.inStock&&addToCart(p)}
                    disabled={!p.inStock}
                    style={{
                      display:"flex",alignItems:"center",gap:5,padding:"8px 15px",borderRadius:12,border:"none",fontWeight:800,fontSize:12.5,cursor:p.inStock?"pointer":"not-allowed",fontFamily:"'Nunito',sans-serif",
                      background:p.inStock?`linear-gradient(135deg, rgb(${p.shadow}), rgba(${p.shadow},.75))`:"#E5E7EB",
                      color:p.inStock?"white":"#9CA3AF",
                      boxShadow:p.inStock?`0 5px 14px rgba(${p.shadow},.38), 0 2px 0 rgba(${p.shadow},.3)`:"none"
                    }}>
                    <ShoppingCart size={13}/>
                    {p.inStock?"Add to Cart":"Out of Stock"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Empty state */}
      {filtered.length===0&&(
        <div style={{textAlign:"center",padding:"80px 40px",background:"rgba(255,255,255,.85)",borderRadius:24,border:"2.5px dashed #FBCFE8",backdropFilter:"blur(12px)"}}>
          <div style={{fontSize:60,marginBottom:14}}>🔍</div>
          <div style={{fontFamily:"'Baloo 2',sans-serif",fontSize:22,color:"#881337",marginBottom:8}}>No products found</div>
          <div style={{color:"#94A3B8",marginBottom:24}}>Try adjusting your filters or search terms</div>
          <button onClick={()=>{resetFilter();setSearch("");}} className="btn3d shimmer-bg"
            style={{color:"white",border:"none",borderRadius:50,padding:"12px 30px",fontWeight:800,fontSize:14,cursor:"pointer",fontFamily:"'Nunito',sans-serif",boxShadow:"0 6px 20px rgba(244,114,182,.4)"}}>
            Reset All Filters
          </button>
        </div>
      )}
    </div>

    {/* ════════ TRUST BADGES ════════ */}
    <section style={{background:"rgba(255,255,255,.85)",backdropFilter:"blur(16px)",borderTop:"2px solid #FCE7F3",padding:"44px 24px"}}>
      <div style={{maxWidth:1200,margin:"0 auto"}}>
        <div style={{textAlign:"center",marginBottom:32}}>
          <div style={{fontFamily:"'Baloo 2',sans-serif",fontSize:28,color:"#881337",marginBottom:4,fontWeight:800}}>Why Parents Trust Baby Bliss 💛</div>
          <div style={{color:"#9CA3AF",fontSize:14}}>Every product meets our strict safety & quality standards</div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(190px,1fr))",gap:18}}>
          {[
            {e:"🧪",t:"Dermatologist Tested",d:"All skincare clinically tested by certified dermatologists",bg:"#DBEAFE",sh:"59,130,246"},
            {e:"🚚",t:"Fast Delivery",       d:"Same-day delivery so you never run out of essentials",    bg:"#D1FAE5",sh:"5,150,105"},
            {e:"🏆",t:"Premium Quality",     d:"High-quality safe ingredients for healthy baby skin",      bg:"#FEF3C7",sh:"217,119,6"},
            {e:"🌿",t:"Natural Certified",   d:"No parabens, sulfates or harsh chemicals — ever",          bg:"#DCFCE7",sh:"22,163,74"},
            {e:"♻️",t:"Eco-Friendly",        d:"Biodegradable packaging safe for baby & planet",           bg:"#D1FAE5",sh:"4,120,87"},
            {e:"🔒",t:"100% Authentic",      d:"Direct from certified brands with tamper-proof QR",        bg:"#FCE7F3",sh:"244,114,182"},
          ].map(item=>(
            <div key={item.t} className="card3d"
              style={{background:item.bg,borderRadius:20,padding:"22px 18px",textAlign:"center",border:`2px solid rgba(${item.sh},.15)`,cursor:"default",boxShadow:`0 4px 18px rgba(${item.sh},.1), 0 2px 0 rgba(${item.sh},.08)`}}>
              <div style={{fontSize:36,marginBottom:10}}>{item.e}</div>
              <div style={{fontWeight:800,fontSize:14,color:`rgb(${item.sh})`,marginBottom:7}}>{item.t}</div>
              <div style={{color:"#64748B",fontSize:12,lineHeight:1.6}}>{item.d}</div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* ════════ NEWSLETTER ════════ */}
    <section style={{background:"linear-gradient(145deg,#FDF2F8,#F5F3FF)",borderTop:"2px solid #FCE7F3",padding:"44px 24px"}}>
      <div style={{maxWidth:580,margin:"0 auto",textAlign:"center"}}>
        <div style={{fontSize:38,marginBottom:10}}>📩</div>
        <div style={{fontFamily:"'Baloo 2',sans-serif",fontSize:24,color:"#881337",marginBottom:6,fontWeight:800}}>Get Baby Care Tips & Exclusive Deals</div>
        <div style={{color:"#9F1239",fontSize:14,opacity:.75,marginBottom:24}}>Join 60,000+ parents for weekly tips & early access to new arrivals</div>
        <div style={{display:"flex",gap:10,justifyContent:"center",flexWrap:"wrap"}}>
          <input placeholder="Enter your email address"
            style={{flex:1,minWidth:210,padding:"12px 18px",borderRadius:50,border:"2.5px solid #FBCFE8",fontSize:13.5,fontWeight:600,outline:"none",fontFamily:"'Nunito',sans-serif",color:"#881337",background:"white",boxShadow:"0 2px 8px rgba(244,114,182,.08)"}}/>
          <button className="btn3d shimmer-bg"
            style={{color:"white",border:"none",borderRadius:50,padding:"12px 26px",fontWeight:800,fontSize:14,cursor:"pointer",fontFamily:"'Nunito',sans-serif",boxShadow:"0 6px 18px rgba(244,114,182,.38), 0 3px 0 rgba(192,38,211,.3)"}}>
            Subscribe 🎀
          </button>
        </div>
        <div style={{color:"#9CA3AF",fontSize:11,marginTop:10}}>No spam · Unsubscribe anytime · Privacy protected</div>
      </div>
    </section>

    {/* ════════ FOOTER ════════ */}
    <footer style={{background:"#881337",color:"rgba(255,255,255,.8)",padding:"18px 24px",textAlign:"center",display:"flex",alignItems:"center",justifyContent:"center",gap:14,flexWrap:"wrap",fontSize:13}}>
      <span style={{fontFamily:"'Baloo 2',sans-serif",fontSize:18,color:"white",fontWeight:800}}>🍼 Baby Bliss Care</span>
      <span>·</span>
      <span>Gentle & Safe Baby Products</span>
      <span>·</span>
      <span style={{display:"flex",alignItems:"center",gap:4}}><ShieldCheck size={13}/> Dermatologist Certified</span>
    </footer>

    </div>
  );
}