import React, { useState } from 'react';
import { Star, ShoppingCart, Plus, Minus, Heart, Filter, Grid, List, Search, ShieldCheck, Truck, Award, ArrowLeft, ChevronDown, X, Activity, Zap } from 'lucide-react';

/* ══════════════════════ PRODUCT DATA (original 25 + 25 new) ══════════════════════ */
const products = [
  // ─── ORIGINAL 25 (unchanged) ───
  { id:1,  name:"Paracetamol 500mg Tablets",    category:"Pain Relief",   price:8.99,  originalPrice:12.99, rating:4.7, reviews:234, image:"https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&q=80", description:"Fast-acting pain and fever relief, 20 tablets",                   featured:true,  inStock:true,  fastDelivery:true,  bestseller:true,  brand:"MediCare",     prescription:false },
  { id:2,  name:"Ibuprofen 200mg Capsules",     category:"Pain Relief",   price:12.50, originalPrice:null,  rating:4.5, reviews:189, image:"https://images.unsplash.com/photo-1550572017-edd951b55104?w=500&q=80", description:"Anti-inflammatory pain relief, 24 capsules",                    featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"PainRelief Co",prescription:false },
  { id:3,  name:"Aspirin 75mg Heart Care",      category:"Pain Relief",   price:6.99,  originalPrice:null,  rating:4.6, reviews:156, image:"https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=500&q=80",description:"Low-dose aspirin for heart health, 28 tablets",                  featured:false, inStock:true,  fastDelivery:false, bestseller:false, brand:"HeartGuard",   prescription:false },
  { id:4,  name:"Premium First Aid Kit",        category:"First Aid",    price:29.99, originalPrice:39.99, rating:4.8, reviews:324, image:"https://images.unsplash.com/photo-1603398938378-e54eab446dde?w=500&q=80", description:"Comprehensive first aid kit for home and travel with 150+ pieces", featured:true,  inStock:true,  fastDelivery:true,  bestseller:true,  brand:"SafetyFirst",  prescription:false },
  { id:5,  name:"Travel First Aid Kit",         category:"First Aid",    price:19.99, originalPrice:null,  rating:4.4, reviews:98,  image:"https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&q=80", description:"Compact kit perfect for travel and outdoor activities",         featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"TravelSafe",   prescription:false },
  { id:6,  name:"Adhesive Bandages - 100pk",    category:"Bandages",     price:4.99,  originalPrice:null,  rating:4.5, reviews:156, image:"https://images.unsplash.com/photo-1559757175-5700dde675bc?w=500&q=80", description:"Assorted sizes for various wound types, latex-free",            featured:false, inStock:true,  fastDelivery:false, bestseller:false, brand:"BandagePlus",  prescription:false },
  { id:7,  name:"Elastic Bandage 4inch",        category:"Bandages",     price:6.49,  originalPrice:null,  rating:4.3, reviews:78,  image:"https://images.unsplash.com/photo-1559757175-5700dde675bc?w=500&q=80", description:"Provides support for sprains and strains, reusable",            featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"SupportPlus",  prescription:false },
  { id:8,  name:"Cough Syrup 150ml",            category:"Cold & Cough", price:15.49, originalPrice:18.99, rating:4.6, reviews:203, image:"https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=500&q=80",description:"Fast relief from cough and chest congestion",                   featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"CoughRelief",  prescription:false },
  { id:9,  name:"Cold & Flu Tablets",           category:"Cold & Cough", price:12.99, originalPrice:null,  rating:4.4, reviews:145, image:"https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&q=80", description:"Multi-symptom relief for cold and flu",                         featured:false, inStock:true,  fastDelivery:false, bestseller:false, brand:"FluGuard",     prescription:false },
  { id:10, name:"Vitamin C 1000mg",             category:"Vitamins",     price:15.99, originalPrice:null,  rating:4.7, reviews:267, image:"https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=500&q=80",description:"Immune support with high potency Vitamin C",                    featured:true,  inStock:true,  fastDelivery:true,  bestseller:true,  brand:"NutriWell",    prescription:false },
  { id:11, name:"Vitamin D3 1000 IU",           category:"Vitamins",     price:24.50, originalPrice:29.99, rating:4.8, reviews:189, image:"https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=500&q=80",description:"Bone health and immune support supplement",                    featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"HealthPlus",   prescription:false },
  { id:12, name:"Multivitamin Complex",         category:"Vitamins",     price:32.99, originalPrice:39.99, rating:4.6, reviews:312, image:"https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=500&q=80",description:"Complete daily multivitamin for overall health",                featured:true,  inStock:true,  fastDelivery:true,  bestseller:false, brand:"DailyHealth",  prescription:false },
  { id:13, name:"Antacid Tablets",              category:"Digestive",    price:11.99, originalPrice:14.99, rating:4.5, reviews:178, image:"https://images.unsplash.com/photo-1550572017-edd951b55104?w=500&q=80", description:"Fast relief from heartburn and acid indigestion",               featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"StomachEase",  prescription:false },
  { id:14, name:"Probiotic Capsules",           category:"Digestive",    price:28.50, originalPrice:null,  rating:4.7, reviews:223, image:"https://images.unsplash.com/photo-1550572017-edd951b55104?w=500&q=80", description:"Supports gut health and digestion, 30 capsules",               featured:false, inStock:true,  fastDelivery:false, bestseller:false, brand:"GutHealth",    prescription:false },
  { id:15, name:"Antiseptic Cream",             category:"Skin Care",    price:6.99,  originalPrice:null,  rating:4.4, reviews:134, image:"https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=500&q=80",description:"Prevents infection in minor cuts and scrapes",                  featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"FirstAid Pro", prescription:false },
  { id:16, name:"Hydrocortisone Cream",         category:"Skin Care",    price:9.49,  originalPrice:11.99, rating:4.6, reviews:167, image:"https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=500&q=80",description:"Relieves itching and skin irritation",                          featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"SkinSooth",    prescription:false },
  { id:17, name:"Omega-3 Fish Oil",             category:"Supplements",  price:34.99, originalPrice:42.99, rating:4.7, reviews:289, image:"https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=500&q=80",description:"Supports heart and brain health, 120 capsules",                featured:true,  inStock:true,  fastDelivery:true,  bestseller:false, brand:"MarineHealth", prescription:false },
  { id:18, name:"Calcium + Vitamin D",          category:"Vitamins",     price:22.75, originalPrice:null,  rating:4.5, reviews:156, image:"https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=500&q=80",description:"Bone strength and calcium absorption support",                  featured:false, inStock:true,  fastDelivery:false, bestseller:false, brand:"BoneStrong",   prescription:false },
  { id:19, name:"Iron Supplement",              category:"Vitamins",     price:18.50, originalPrice:22.99, rating:4.4, reviews:134, image:"https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=500&q=80",description:"Supports healthy blood and energy levels",                     featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"EnergyPlus",   prescription:false },
  { id:20, name:"Zinc Lozenges",                category:"Cold & Cough", price:8.99,  originalPrice:null,  rating:4.3, reviews:98,  image:"https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=500&q=80",description:"Immune support and throat relief",                               featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"ImmuneBoost",  prescription:false },
  { id:21, name:"Nasal Spray",                  category:"Cold & Cough", price:9.99,  originalPrice:12.50, rating:4.2, reviews:87,  image:"https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=500&q=80",description:"Relieves nasal congestion and sinus pressure",                  featured:false, inStock:true,  fastDelivery:false, bestseller:false, brand:"BreatheEasy",  prescription:false },
  { id:22, name:"Throat Lozenges",              category:"Cold & Cough", price:6.25,  originalPrice:null,  rating:4.5, reviews:156, image:"https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=500&q=80",description:"Soothes sore throat and reduces coughing",                      featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"ThroatCare",   prescription:false },
  { id:23, name:"Bandages Pack",                category:"Bandages",     price:8.49,  originalPrice:10.99, rating:4.6, reviews:203, image:"https://images.unsplash.com/photo-1559757175-5700dde675bc?w=500&q=80", description:"Various sizes for comprehensive wound care",                     featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"WoundCare",    prescription:false },
  { id:24, name:"Hydrogen Peroxide",            category:"First Aid",    price:4.99,  originalPrice:null,  rating:4.3, reviews:89,  image:"https://images.unsplash.com/photo-1603398938378-e54eab446dde?w=500&q=80", description:"Antiseptic solution for wound cleaning",                        featured:false, inStock:true,  fastDelivery:false, bestseller:false, brand:"FirstAid Pro", prescription:false },
  { id:25, name:"Gauze Pads",                   category:"Bandages",     price:7.25,  originalPrice:null,  rating:4.4, reviews:112, image:"https://images.unsplash.com/photo-1559757175-5700dde675bc?w=500&q=80", description:"Sterile gauze pads for wound dressing",                          featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"SterileCare",  prescription:false },
  // ─── NEW 25 ───
  { id:26, name:"Blood Pressure Monitor",       category:"Medical Devices",price:49.99,originalPrice:64.99,rating:4.9, reviews:412, image:"https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=500&q=80", description:"Auto upper-arm BP monitor with 60-reading memory",              featured:true,  inStock:true,  fastDelivery:true,  bestseller:true,  brand:"VitalCheck",   prescription:false },
  { id:27, name:"Digital Thermometer",          category:"Medical Devices",price:14.99,originalPrice:19.99,rating:4.7, reviews:356, image:"https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&q=80", description:"1-second forehead reading with fever alert",                    featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"TempRight",    prescription:false },
  { id:28, name:"Pulse Oximeter",               category:"Medical Devices",price:24.99,originalPrice:32.99,rating:4.8, reviews:287, image:"https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=500&q=80", description:"Fingertip SpO2 & pulse rate monitor, OLED display",            featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"OxyMed",       prescription:false },
  { id:29, name:"Glucometer Kit",               category:"Medical Devices",price:39.99,originalPrice:49.99,rating:4.6, reviews:198, image:"https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=500&q=80", description:"Blood glucose kit with 25 test strips included",               featured:false, inStock:true,  fastDelivery:false, bestseller:false, brand:"GlucoCheck",   prescription:false },
  { id:30, name:"Nebulizer Machine",            category:"Medical Devices",price:59.99,originalPrice:79.99,rating:4.8, reviews:156, image:"https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=500&q=80", description:"Portable compressor nebulizer for respiratory care",            featured:true,  inStock:true,  fastDelivery:true,  bestseller:false, brand:"BreatheMed",   prescription:false },
  { id:31, name:"Antihistamine 24hr Tablets",   category:"Allergy",      price:11.50, originalPrice:null,  rating:4.5, reviews:178, image:"https://images.unsplash.com/photo-1550572017-edd951b55104?w=500&q=80", description:"Non-drowsy 24-hour allergy relief, 30 tablets",                featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"AllerEase",    prescription:false },
  { id:32, name:"Eye Allergy Drops",            category:"Allergy",      price:13.99, originalPrice:17.99, rating:4.4, reviews:134, image:"https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=500&q=80",description:"Relieves itchy, watery eyes from allergens",                    featured:false, inStock:true,  fastDelivery:false, bestseller:false, brand:"EyeRelief",    prescription:false },
  { id:33, name:"Melatonin Sleep Aid 5mg",      category:"Sleep & Stress",price:18.99,originalPrice:24.99, rating:4.6, reviews:223, image:"https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=500&q=80",description:"Natural sleep support, regulates sleep-wake cycles",            featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"DreamWell",    prescription:false },
  { id:34, name:"Magnesium Glycinate 400mg",    category:"Supplements",  price:27.99, originalPrice:34.99, rating:4.7, reviews:189, image:"https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=500&q=80",description:"Promotes relaxation, muscle recovery and quality sleep",       featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"MineralPlus",  prescription:false },
  { id:35, name:"Collagen Peptides Powder",     category:"Supplements",  price:44.99, originalPrice:54.99, rating:4.8, reviews:312, image:"https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=500&q=80",description:"Hydrolysed collagen for joints, skin and hair health",           featured:true,  inStock:true,  fastDelivery:true,  bestseller:true,  brand:"CollagenPro",  prescription:false },
  { id:36, name:"Betadine Antiseptic Solution", category:"First Aid",    price:8.75,  originalPrice:null,  rating:4.5, reviews:167, image:"https://images.unsplash.com/photo-1603398938378-e54eab446dde?w=500&q=80", description:"Broad-spectrum antiseptic for wound disinfection",              featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"WoundCare",    prescription:false },
  { id:37, name:"Muscle Rub Pain Gel",          category:"Pain Relief",  price:12.99, originalPrice:16.99, rating:4.6, reviews:245, image:"https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=500&q=80",description:"Cooling gel for sore muscles, joints and back pain",            featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"PainAway",     prescription:false },
  { id:38, name:"Diclofenac Gel 1%",            category:"Pain Relief",  price:14.50, originalPrice:18.99, rating:4.7, reviews:198, image:"https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=500&q=80",description:"Topical NSAID for arthritis and sports injury relief",          featured:false, inStock:true,  fastDelivery:false, bestseller:false, brand:"JointEase",    prescription:false },
  { id:39, name:"Antifungal Cream",             category:"Skin Care",    price:7.99,  originalPrice:9.99,  rating:4.4, reviews:145, image:"https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=500&q=80",description:"Treats athlete's foot, ringworm and fungal skin infections",    featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"FungiClear",   prescription:false },
  { id:40, name:"Loperamide Capsules",          category:"Digestive",    price:9.25,  originalPrice:null,  rating:4.5, reviews:134, image:"https://images.unsplash.com/photo-1550572017-edd951b55104?w=500&q=80", description:"Fast relief from acute diarrhoea and loose stools",             featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"BowelCalm",    prescription:false },
  { id:41, name:"Oral Rehydration Salts",       category:"Digestive",    price:5.99,  originalPrice:null,  rating:4.6, reviews:178, image:"https://images.unsplash.com/photo-1550572017-edd951b55104?w=500&q=80", description:"Electrolyte sachets to prevent dehydration, 10 pack",           featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"HydraPlus",    prescription:false },
  { id:42, name:"Lubricating Eye Drops",        category:"Eye Care",     price:16.99, originalPrice:21.99, rating:4.7, reviews:212, image:"https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=500&q=80",description:"Lubricating drops for dry, tired or irritated eyes",            featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"EyeRelief",    prescription:false },
  { id:43, name:"Ear Wax Removal Drops",        category:"Eye Care",     price:8.50,  originalPrice:null,  rating:4.3, reviews:98,  image:"https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=500&q=80",description:"Softens and removes excess ear wax safely",                     featured:false, inStock:true,  fastDelivery:false, bestseller:false, brand:"EarCare",      prescription:false },
  { id:44, name:"Pregnacare Prenatal Vitamins", category:"Vitamins",     price:38.99, originalPrice:46.99, rating:4.9, reviews:267, image:"https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=500&q=80",description:"Complete prenatal supplement with folic acid and iron",        featured:true,  inStock:true,  fastDelivery:true,  bestseller:true,  brand:"MumsCare",     prescription:false },
  { id:45, name:"Children's Paracetamol Syrup", category:"Pain Relief",  price:7.50,  originalPrice:9.99,  rating:4.8, reviews:356, image:"https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=500&q=80", description:"Strawberry-flavour fever & pain relief for 6+ years",          featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"KidsCare",     prescription:false },
  { id:46, name:"Nitrile Gloves 50 Pack",       category:"First Aid",    price:11.99, originalPrice:null,  rating:4.5, reviews:145, image:"https://images.unsplash.com/photo-1603398938378-e54eab446dde?w=500&q=80", description:"Latex-free nitrile gloves, powder-free, one size fits all",    featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"SafetyFirst",  prescription:false },
  { id:47, name:"Surgical Face Masks 50pk",     category:"First Aid",    price:14.99, originalPrice:19.99, rating:4.6, reviews:289, image:"https://images.unsplash.com/photo-1603398938378-e54eab446dde?w=500&q=80", description:"3-layer disposable face masks, CE certified protection",       featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"SafetyFirst",  prescription:false },
  { id:48, name:"Turmeric & Black Pepper",      category:"Supplements",  price:21.99, originalPrice:27.99, rating:4.6, reviews:178, image:"https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=500&q=80",description:"Anti-inflammatory support with 95% curcuminoids",               featured:false, inStock:true,  fastDelivery:false, bestseller:false, brand:"HerbalMed",    prescription:false },
  { id:49, name:"Activated Charcoal Capsules",  category:"Digestive",    price:16.75, originalPrice:null,  rating:4.4, reviews:134, image:"https://images.unsplash.com/photo-1550572017-edd951b55104?w=500&q=80", description:"Digestive detox and bloating relief, 100 capsules",            featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"DetoxPlus",    prescription:false },
  { id:50, name:"Cetirizine 10mg",              category:"Allergy",      price:9.75,  originalPrice:13.99, rating:4.6, reviews:221, image:"https://images.unsplash.com/photo-1550572017-edd951b55104?w=500&q=80", description:"Non-drowsy antihistamine for hay fever, dust & pet allergy",  featured:false, inStock:true,  fastDelivery:true,  bestseller:false, brand:"AllerEase",    prescription:false },
];

const categories = ["All","Pain Relief","First Aid","Bandages","Cold & Cough","Vitamins","Digestive","Skin Care","Supplements","Medical Devices","Allergy","Sleep & Stress","Eye Care"];
const brands = [...new Set(products.map(p => p.brand))];
const sortOptions = [
  { value:"featured",   label:"Featured" },
  { value:"price-low",  label:"Price: Low to High" },
  { value:"price-high", label:"Price: High to Low" },
  { value:"rating",     label:"Highest Rated" },
  { value:"name",       label:"Name: A to Z" },
];
const CAT_ICON = {"All":"🏥","Pain Relief":"💊","First Aid":"🩺","Bandages":"🩹","Cold & Cough":"🤧","Vitamins":"🌿","Digestive":"🫀","Skin Care":"🧴","Supplements":"💪","Medical Devices":"🔬","Allergy":"🌸","Sleep & Stress":"😴","Eye Care":"👁️"};

/* ══════════════════════ SHARED LABEL STYLE ══════════════════════ */
const SL = {fontSize:10.5,fontWeight:800,color:"#0A2342",textTransform:"uppercase" as const,letterSpacing:1.3,marginBottom:8,display:"flex",alignItems:"center",gap:5};

/* ══════════════════════ SHOW-MORE FILTER PANEL ══════════════════════ */
const ShowMoreFilterPanel = ({ filter, setFilter, onClose }) => (
  <div style={{background:"#fff",borderRadius:20,border:"2px solid #C8DFF0",padding:"22px 24px",marginBottom:18,boxShadow:"0 20px 60px rgba(10,35,66,.14)",position:"relative",animation:"panelPop .32s cubic-bezier(.34,1.3,.64,1)",transformOrigin:"top center"}}>
    <button onClick={onClose} style={{position:"absolute",top:14,right:14,background:"#EEF3F8",border:"1.5px solid #C8DFF0",borderRadius:10,width:30,height:30,display:"flex",alignItems:"center",justifyContent:"center",cursor:"pointer",color:"#0D7377",fontWeight:900,fontSize:14}}>✕</button>
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))",gap:22}}>

      {/* Quick Category */}
      <div>
        <div style={SL}>🏥 Quick Category</div>
        <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
          {categories.map(c=>(
            <button key={c} onClick={()=>setFilter(f=>({...f,category:c}))}
              style={{padding:"5px 10px",borderRadius:50,fontSize:11,fontWeight:700,border:"1.5px solid",cursor:"pointer",transition:"all .18s",
                background:filter.category===c?"linear-gradient(135deg,#0A2342,#0D7377)":"#EEF3F8",
                color:filter.category===c?"white":"#0A2342",
                borderColor:filter.category===c?"transparent":"#C8DFF0"}}>
              {CAT_ICON[c]} {c}
            </button>
          ))}
        </div>
      </div>

      {/* Rating */}
      <div>
        <div style={SL}>⭐ Rating Filter</div>
        <div style={{display:"flex",flexDirection:"column",gap:5}}>
          {[{r:0,l:"Any Rating"},{r:3,l:"3+ Stars"},{r:4,l:"4+ Stars"},{r:4.5,l:"4.5+ Stars"}].map(({r,l})=>(
            <button key={r} onClick={()=>setFilter(f=>({...f,rating:r}))}
              style={{textAlign:"left",padding:"8px 12px",borderRadius:10,fontSize:12.5,fontWeight:700,border:`1.5px solid ${filter.rating===r?"#14A9AD":"#C8DFF0"}`,cursor:"pointer",background:filter.rating===r?"#E8F4FD":"#fff",color:filter.rating===r?"#0D7377":"#475569"}}>
              {l}
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div>
        <div style={SL}>💰 Price: ₹{filter.minPrice} – ₹{filter.maxPrice}</div>
        {[{label:"Min",key:"minPrice"},{label:"Max",key:"maxPrice"}].map(({label,key})=>(
          <div key={key} style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
            <span style={{fontSize:11,fontWeight:700,color:"#94A3B8",width:28}}>{label}</span>
            <input type="range" min="0" max="100" value={filter[key]} onChange={e=>setFilter(f=>({...f,[key]:+e.target.value}))}/>
          </div>
        ))}
      </div>

      {/* Quick Toggles */}
      <div>
        <div style={SL}>🔧 Quick Filters</div>
        <div style={{display:"flex",flexDirection:"column",gap:7}}>
          {[{k:"bestseller",icon:"🏆",label:"Bestsellers Only"},{k:"fastDelivery",icon:"🚀",label:"Fast Delivery Only"},{k:"inStock",icon:"✅",label:"In Stock Only"},{k:"featured",icon:"⭐",label:"Featured Only"}].map(({k,icon,label})=>(
            <label key={k} style={{display:"flex",alignItems:"center",gap:9,cursor:"pointer",background:filter[k]?"#E8F4FD":"#FAFCFF",border:`1.5px solid ${filter[k]?"#14A9AD":"#E2EDF8"}`,borderRadius:12,padding:"9px 12px",transition:"all .2s"}}>
              <input type="checkbox" checked={!!filter[k]} onChange={e=>setFilter(f=>({...f,[k]:e.target.checked}))} style={{width:14,height:14,accentColor:"#0D7377",cursor:"pointer"}}/>
              <span style={{fontSize:13,fontWeight:700,color:"#475569"}}>{icon} {label}</span>
            </label>
          ))}
        </div>
      </div>

    </div>
    <div style={{display:"flex",gap:10,marginTop:18,justifyContent:"flex-end"}}>
      <button onClick={()=>setFilter(f=>({...f,category:"All",rating:0,minPrice:0,maxPrice:100,bestseller:false,fastDelivery:false,inStock:false,featured:false}))}
        style={{padding:"9px 20px",borderRadius:12,border:"1.5px solid #C8DFF0",background:"#fff",color:"#475569",fontWeight:700,fontSize:13,cursor:"pointer",fontFamily:"'Nunito',sans-serif"}}>
        Reset
      </button>
      <button onClick={onClose}
        style={{padding:"9px 24px",borderRadius:12,border:"none",color:"white",fontWeight:800,fontSize:13,cursor:"pointer",fontFamily:"'Nunito',sans-serif",background:"linear-gradient(90deg,#0A2342,#0D7377,#14A9AD)",backgroundSize:"200% 100%"}}>
        Apply Filters ✓
      </button>
    </div>
  </div>
);

/* ══════════════════════ MAIN COMPONENT ══════════════════════ */
export default function MedicalPharmacy() {
  // ─── ORIGINAL STATE (preserved) ───
  const [filter, setFilter] = useState({
    category:"All", minPrice:0, maxPrice:100, rating:0,
    inStock:false, fastDelivery:false, bestseller:false, featured:false,
    brands:[], sortBy:"featured"
  });
  const [cart,         setCart]     = useState([]);
  const [showCart,     setShowCart] = useState(false);
  const [viewMode,     setViewMode] = useState('grid');
  const [searchQuery,  setSearch]   = useState('');
  const [wishlist,     setWishlist] = useState([]);
  const [expandedSections, setExpanded] = useState({category:true,price:true,rating:true,features:true,brand:false});

  // ─── NEW STATE ───
  const [showMoreFilters, setShowMoreFilters] = useState(false);

  // ─── ORIGINAL HANDLERS (preserved) ───
  const toggleSection   = s  => setExpanded(p=>({...p,[s]:!p[s]}));
  const handleBrandToggle = b=> setFilter(p=>({...p,brands:p.brands.includes(b)?p.brands.filter(x=>x!==b):[...p.brands,b]}));
  const clearAllFilters = () => setFilter({category:"All",minPrice:0,maxPrice:100,rating:0,inStock:false,fastDelivery:false,bestseller:false,featured:false,brands:[],sortBy:"featured"});

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || product.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = (filter.category==="All"||product.category===filter.category) && product.price>=filter.minPrice && product.price<=filter.maxPrice && product.rating>=filter.rating && (!filter.inStock||product.inStock) && (!filter.fastDelivery||product.fastDelivery) && (!filter.bestseller||product.bestseller) && (!filter.featured||product.featured) && (filter.brands.length===0||filter.brands.includes(product.brand));
    return matchesSearch && matchesFilter;
  });

  const sortedProducts = [...filteredProducts].sort((a,b)=>{
    switch(filter.sortBy){
      case "price-low":  return a.price-b.price;
      case "price-high": return b.price-a.price;
      case "rating":     return b.rating-a.rating;
      case "name":       return a.name.localeCompare(b.name);
      default:           return (b.featured?1:0)-(a.featured?1:0);
    }
  });

  const activeFiltersCount = [filter.category!=="All",filter.minPrice>0,filter.maxPrice<100,filter.rating>0,filter.inStock,filter.fastDelivery,filter.bestseller,filter.featured,filter.brands.length>0].filter(Boolean).length;
  const addToCart    = p  => setCart(c=>[...c,p]);
  const removeFromCart = id=> setCart(c=>c.filter(i=>i.id!==id));
  const cartTotal    = cart.reduce((t,i)=>t+i.price,0);

  return (
    <div style={{minHeight:"100vh",background:"#EEF3F8",fontFamily:"'Nunito',sans-serif"}}>
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800;900&family=Outfit:wght@700;800;900&display=swap');
      *{box-sizing:border-box;margin:0;padding:0}
      .outfit{font-family:'Outfit',sans-serif}

      /* 3D cards */
      .mc{transition:transform .38s cubic-bezier(.34,1.2,.64,1),box-shadow .38s ease;transform-style:preserve-3d}
      .mc:hover{transform:translateY(-10px) rotateX(4deg) rotateY(-2deg) scale(1.02);box-shadow:0 28px 60px rgba(13,115,119,.2),0 0 0 2px rgba(13,115,119,.12)}

      /* Buttons */
      .bm{transition:all .22s cubic-bezier(.34,1.5,.64,1)}
      .bm:hover{transform:translateY(-2px) scale(1.04)}
      .bm:active{transform:scale(.97)}

      /* Image zoom */
      .iz{transition:transform .5s cubic-bezier(.34,1.1,.64,1)}
      .mc:hover .iz{transform:scale(1.08)}

      @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
      @keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
      @keyframes panelPop{from{opacity:0;transform:scaleY(.9) translateY(-10px)}to{opacity:1;transform:scaleY(1) translateY(0)}}
      @keyframes ticker{from{transform:translateX(100%)}to{transform:translateX(-100%)}}
      @keyframes crossDrift{0%,100%{opacity:.07;transform:translateY(0)}50%{opacity:.14;transform:translateY(-8px)}}
      @keyframes pulseLogo{0%,100%{box-shadow:0 0 0 0 rgba(13,115,119,.45)}50%{box-shadow:0 0 0 10px rgba(13,115,119,0)}}

      .fu{animation:fadeUp .4s ease both}
      .shbg{background:linear-gradient(90deg,#0A2342 0%,#0D7377 40%,#14A9AD 60%,#0A2342 100%);background-size:200% 100%;animation:shimmer 3s linear infinite}
      .cross{animation:crossDrift 5s ease-in-out infinite}
      .pl{animation:pulseLogo 3s ease-in-out infinite}

      input[type=range]{-webkit-appearance:none;width:100%;height:5px;border-radius:3px;background:#C8DFF0;outline:none;cursor:pointer}
      input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:17px;height:17px;border-radius:50%;background:linear-gradient(135deg,#0D7377,#14A9AD);box-shadow:0 2px 8px rgba(13,115,119,.45);cursor:pointer}
      ::-webkit-scrollbar{width:4px}
      ::-webkit-scrollbar-thumb{background:#14A9AD;border-radius:10px}
    `}</style>

    {/* ── TICKER ── */}
    <div style={{background:"linear-gradient(90deg,#0A2342,#0D7377)",color:"white",padding:"6px 0",overflow:"hidden"}}>
      <div style={{display:"flex",alignItems:"center",gap:12,padding:"0 16px"}}>
        <span style={{fontWeight:800,fontSize:10,letterSpacing:1.5,whiteSpace:"nowrap",background:"rgba(255,255,255,.15)",padding:"3px 9px",borderRadius:20}}>HEALTH TIPS</span>
        <div style={{flex:1,overflow:"hidden"}}>
          <div style={{display:"inline-flex",gap:60,animation:"ticker 26s linear infinite",whiteSpace:"nowrap"}}>
            {["💊 Always complete your antibiotic course","🌡️ Store medicines below 25°C","🩺 Regular check-ups save lives","💧 Stay hydrated — 8 glasses daily","🛡️ Wash hands 20 seconds","💊 Always complete your antibiotic course","🌡️ Store medicines below 25°C"].map((t,i)=><span key={i} style={{fontSize:12,fontWeight:600,opacity:.9}}>{t}</span>)}
          </div>
        </div>
      </div>
    </div>

    {/* ── HEADER ── */}
    <header style={{background:"rgba(255,255,255,.97)",backdropFilter:"blur(20px)",borderBottom:"2px solid #C8DFF0",position:"sticky",top:0,zIndex:60,boxShadow:"0 4px 22px rgba(10,35,66,.09)"}}>
      <div style={{maxWidth:1440,margin:"0 auto",padding:"0 20px",height:66,display:"flex",alignItems:"center",justifyContent:"space-between",gap:14}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <button onClick={()=>window.history.back()} className="bm" style={{background:"#EEF3F8",border:"1.5px solid #C8DFF0",color:"#0A2342",borderRadius:12,padding:"7px 12px",cursor:"pointer",display:"flex",alignItems:"center",gap:5,fontSize:13,fontWeight:700}}>
            <ArrowLeft size={14}/> Back
          </button>
          <div className="pl" style={{width:44,height:44,borderRadius:14,background:"linear-gradient(135deg,#0A2342,#0D7377)",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 4px 14px rgba(13,115,119,.38),0 3px 0 #095e62"}}>
            <ShieldCheck size={22} color="white"/>
          </div>
          <div>
            <div className="outfit" style={{fontSize:20,color:"#0A2342",fontWeight:800,lineHeight:1.1}}>MediMart Pharmacy</div>
            <div style={{fontSize:10,color:"#14A9AD",fontWeight:800,letterSpacing:1.5}}>TRUSTED HEALTHCARE PARTNER</div>
          </div>
        </div>

        <div style={{flex:1,maxWidth:420,position:"relative"}}>
          <Search style={{position:"absolute",left:13,top:"50%",transform:"translateY(-50%)",color:"#14A9AD",width:15,height:15}}/>
          <input type="text" placeholder="Search medicines, vitamins, devices…" value={searchQuery} onChange={e=>setSearch(e.target.value)}
            style={{width:"100%",paddingLeft:38,paddingRight:14,paddingTop:9,paddingBottom:9,border:"2px solid #C8DFF0",borderRadius:50,background:"#F0F7FF",fontSize:13.5,fontWeight:600,color:"#0A2342",outline:"none",fontFamily:"'Nunito',sans-serif",transition:"all .2s"}}
            onFocus={e=>{e.target.style.borderColor="#14A9AD";e.target.style.boxShadow="0 0 0 3px rgba(20,169,173,.14)"}}
            onBlur={e=>{e.target.style.borderColor="#C8DFF0";e.target.style.boxShadow="none"}}/>
        </div>

        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <button className="bm" style={{background:"#FFF5F5",border:"1.5px solid #FCA5A5",color:"#DC2626",borderRadius:12,padding:"8px 14px",cursor:"pointer",display:"flex",alignItems:"center",gap:5,fontWeight:700,fontSize:13}}>
            <Heart size={15} fill={wishlist.length>0?"#DC2626":"none"}/>
            {wishlist.length>0&&<span style={{background:"#DC2626",color:"white",borderRadius:"50%",width:18,height:18,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:900}}>{wishlist.length}</span>}
          </button>

          <div style={{position:"relative"}}>
            <button onClick={()=>setShowCart(!showCart)} className="bm shbg" style={{color:"white",border:"none",borderRadius:14,padding:"10px 22px",fontWeight:800,fontSize:14,cursor:"pointer",display:"flex",alignItems:"center",gap:8,fontFamily:"'Nunito',sans-serif",boxShadow:"0 5px 18px rgba(13,115,119,.42),0 3px 0 rgba(10,35,66,.3)"}}>
              <ShoppingCart size={16}/> Cart
              {cart.length>0&&<span style={{background:"white",color:"#0D7377",borderRadius:"50%",width:22,height:22,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:900}}>{cart.length}</span>}
            </button>

            {showCart&&(
              <div style={{position:"absolute",right:0,top:"calc(100% + 12px)",width:390,background:"white",borderRadius:22,boxShadow:"0 28px 76px rgba(10,35,66,.18),0 0 0 2px #C8DFF0",zIndex:100,overflow:"hidden",animation:"panelPop .3s ease",transformOrigin:"top right"}}>
                <div style={{padding:"14px 20px",background:"linear-gradient(135deg,#0A2342,#0D7377)",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <span className="outfit" style={{fontSize:17,color:"white",fontWeight:800}}>🛒 Your Cart</span>
                  <button onClick={()=>setShowCart(false)} style={{background:"rgba(255,255,255,.2)",border:"none",borderRadius:8,padding:"4px 9px",cursor:"pointer",color:"white",fontWeight:900}}>✕</button>
                </div>
                <div style={{padding:"14px 16px",maxHeight:300,overflowY:"auto"}}>
                  {cart.length===0?(
                    <div style={{textAlign:"center",padding:"36px 20px"}}>
                      <ShoppingCart size={48} color="#C8DFF0" style={{margin:"0 auto 12px"}}/>
                      <div style={{fontWeight:700,color:"#94A3B8"}}>Your cart is empty</div>
                    </div>
                  ):(
                    <div style={{display:"flex",flexDirection:"column",gap:10}}>
                      {cart.map((item,i)=>(
                        <div key={i} style={{display:"flex",alignItems:"center",gap:11,background:"#F0F7FF",borderRadius:14,padding:"10px 12px",border:"1.5px solid #C8DFF0"}}>
                          <div style={{width:48,height:48,borderRadius:10,overflow:"hidden",flexShrink:0}}>
                            <img src={item.image} alt={item.name} style={{width:"100%",height:"100%",objectFit:"cover"}}/>
                          </div>
                          <div style={{flex:1}}>
                            <div style={{fontWeight:700,fontSize:13,color:"#0A2342"}}>{item.name}</div>
                            <div style={{fontWeight:800,color:"#0D7377",fontSize:14}}>₹{item.price.toFixed(2)}</div>
                          </div>
                          <button onClick={()=>removeFromCart(item.id)} style={{background:"#FEE2E2",border:"none",borderRadius:8,padding:"4px 8px",cursor:"pointer",color:"#DC2626",fontWeight:800}}><Minus size={13}/></button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {cart.length>0&&(
                  <div style={{padding:"14px 18px 18px",borderTop:"1.5px solid #C8DFF0"}}>
                    <div style={{display:"flex",justifyContent:"space-between",marginBottom:14}}>
                      <span style={{fontWeight:700,color:"#475569"}}>Total</span>
                      <span style={{fontWeight:900,fontSize:20,color:"#0A2342"}}>₹{cartTotal.toFixed(2)}</span>
                    </div>
                    <button className="bm shbg" style={{width:"100%",color:"white",border:"none",borderRadius:14,padding:"13px",fontWeight:800,fontSize:15,cursor:"pointer",fontFamily:"'Nunito',sans-serif"}}>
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

    {/* ── HERO ── */}
    <section style={{background:"linear-gradient(135deg,#0A2342 0%,#0D7377 55%,#14A9AD 100%)",position:"relative",overflow:"hidden",padding:"52px 24px"}}>
      {[...Array(10)].map((_,i)=><div key={i} className="cross" style={{position:"absolute",color:"rgba(255,255,255,.08)",fontSize:32,fontWeight:900,left:`${8+i*10}%`,top:`${18+(i%3)*28}%`,animationDelay:`${i*.55}s`,pointerEvents:"none"}}>✚</div>)}
      <div style={{position:"absolute",top:-100,right:-80,width:300,height:300,background:"rgba(20,169,173,.14)",borderRadius:"60% 40% 70% 30%/50% 60% 40% 50%",pointerEvents:"none"}}/>
      <div style={{maxWidth:1000,margin:"0 auto",textAlign:"center",position:"relative",zIndex:2}}>
        <div style={{display:"inline-flex",alignItems:"center",gap:8,background:"rgba(255,255,255,.12)",backdropFilter:"blur(8px)",borderRadius:50,padding:"8px 20px",marginBottom:20,border:"1px solid rgba(255,255,255,.2)"}}>
          <ShieldCheck size={13} color="#80DEEA"/>
          <span style={{color:"white",fontWeight:700,fontSize:12.5}}>WHO-GMP Certified · 100% Authentic · 50,000+ Customers</span>
        </div>
        <h1 className="outfit" style={{fontSize:"clamp(32px,6vw,62px)",color:"white",lineHeight:1.1,marginBottom:16,fontWeight:900,textShadow:"0 4px 22px rgba(0,0,0,.18)"}}>
          Your Trusted Online
          <span style={{display:"block",background:"linear-gradient(90deg,#80DEEA,#4FC3F7)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>Pharmacy & Medical Store</span>
        </h1>
        <p style={{color:"rgba(255,255,255,.85)",fontSize:15.5,fontWeight:500,marginBottom:30,maxWidth:500,margin:"0 auto 30px",lineHeight:1.7}}>
          50+ genuine medicines, vitamins, devices & first aid — delivered fast
        </p>
        <div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap",marginBottom:40}}>
          <button onClick={()=>setFilter(f=>({...f,category:"All"}))} className="bm" style={{background:"white",color:"#0D7377",border:"none",borderRadius:50,padding:"12px 28px",fontWeight:800,fontSize:14.5,cursor:"pointer",boxShadow:"0 7px 22px rgba(0,0,0,.2)",fontFamily:"'Nunito',sans-serif",display:"flex",alignItems:"center",gap:7}}>
            <Zap size={16}/> Shop All Products
          </button>
          <button onClick={()=>setFilter(f=>({...f,bestseller:true}))} className="bm" style={{background:"rgba(255,255,255,.14)",color:"white",border:"2px solid rgba(255,255,255,.32)",borderRadius:50,padding:"12px 26px",fontWeight:700,fontSize:14.5,cursor:"pointer",backdropFilter:"blur(8px)",fontFamily:"'Nunito',sans-serif"}}>
            🏆 Bestsellers
          </button>
        </div>
        <div style={{display:"flex",justifyContent:"center",gap:28,flexWrap:"wrap"}}>
          {[{i:"💊",v:"50+",l:"Products"},{i:"⭐",v:"4.7",l:"Avg Rating"},{i:"🚀",v:"24hr",l:"Delivery"},{i:"🔬",v:"100%",l:"Authenticated"}].map(s=>(
            <div key={s.l} style={{textAlign:"center",background:"rgba(255,255,255,.1)",backdropFilter:"blur(8px)",borderRadius:14,padding:"11px 18px",border:"1px solid rgba(255,255,255,.14)"}}>
              <div style={{fontSize:20,marginBottom:2}}>{s.i}</div>
              <div style={{fontWeight:900,fontSize:19,color:"white",lineHeight:1}}>{s.v}</div>
              <div style={{color:"rgba(255,255,255,.68)",fontWeight:600,fontSize:11,marginTop:2}}>{s.l}</div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* ── CATEGORY PILLS ── */}
    <div style={{background:"rgba(255,255,255,.95)",backdropFilter:"blur(16px)",borderBottom:"2px solid #C8DFF0",overflowX:"auto",position:"sticky",top:66,zIndex:50,boxShadow:"0 3px 12px rgba(10,35,66,.06)"}}>
      <div style={{maxWidth:1440,margin:"0 auto",padding:"12px 20px",display:"flex",gap:6}}>
        {categories.map(cat=>(
          <button key={cat} className="bm" onClick={()=>setFilter(f=>({...f,category:cat}))}
            style={{whiteSpace:"nowrap",display:"inline-flex",alignItems:"center",gap:5,padding:"7px 15px",borderRadius:50,fontSize:12,fontWeight:700,border:"none",cursor:"pointer",
              background:filter.category===cat?"linear-gradient(135deg,#0A2342,#0D7377)":"#EEF3F8",
              color:filter.category===cat?"white":"#0A2342",
              boxShadow:filter.category===cat?"0 5px 15px rgba(13,115,119,.38),0 2px 0 rgba(10,35,66,.2)":"0 1px 3px rgba(10,35,66,.06)"}}>
            {CAT_ICON[cat]} {cat}
          </button>
        ))}
      </div>
    </div>

    {/* ── MAIN LAYOUT ── */}
    <div style={{maxWidth:1440,margin:"0 auto",padding:"22px 20px",display:"flex",gap:20}}>

      {/* ── SIDEBAR ── */}
      <aside style={{width:252,flexShrink:0}}>
        <div style={{background:"white",borderRadius:22,border:"2px solid #C8DFF0",boxShadow:"0 5px 24px rgba(10,35,66,.07)",position:"sticky",top:114,overflow:"hidden"}}>
          <div style={{background:"linear-gradient(135deg,#0A2342,#0D7377)",padding:"13px 17px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <div style={{display:"flex",alignItems:"center",gap:7,color:"white",fontWeight:800,fontSize:14.5}}>
              <Filter size={14}/> Filters
              {activeFiltersCount>0&&<span style={{background:"#14A9AD",color:"white",borderRadius:"50%",width:19,height:19,display:"flex",alignItems:"center",justifyContent:"center",fontSize:10,fontWeight:900}}>{activeFiltersCount}</span>}
            </div>
            {activeFiltersCount>0&&<button onClick={clearAllFilters} style={{background:"rgba(255,255,255,.2)",border:"none",color:"white",fontSize:11,fontWeight:800,padding:"4px 10px",borderRadius:7,cursor:"pointer",fontFamily:"'Nunito',sans-serif"}}>Clear</button>}
          </div>

          <div style={{padding:"15px",display:"flex",flexDirection:"column",gap:17,maxHeight:"calc(100vh - 230px)",overflowY:"auto"}}>

            {/* Sort */}
            <div>
              <div style={SL}>Sort By</div>
              <select value={filter.sortBy} onChange={e=>setFilter(f=>({...f,sortBy:e.target.value}))}
                style={{width:"100%",padding:"8px 11px",border:"1.5px solid #C8DFF0",borderRadius:11,fontSize:12.5,fontWeight:600,color:"#0A2342",outline:"none",background:"#F0F7FF",fontFamily:"'Nunito',sans-serif",cursor:"pointer"}}>
                {sortOptions.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>

            {/* Category */}
            <div>
              <div style={SL}>Category</div>
              <div style={{display:"flex",flexDirection:"column",gap:2}}>
                {categories.map(cat=>(
                  <button key={cat} onClick={()=>setFilter(f=>({...f,category:cat}))}
                    style={{textAlign:"left",padding:"7px 10px",borderRadius:9,fontSize:12,fontWeight:600,border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"space-between",transition:"all .15s",
                      background:filter.category===cat?"#E8F4FD":"transparent",
                      color:filter.category===cat?"#0D7377":"#475569",
                      borderLeft:filter.category===cat?"3px solid #14A9AD":"3px solid transparent"}}>
                    <span>{CAT_ICON[cat]} {cat}</span>
                    {filter.category===cat&&<div style={{width:6,height:6,background:"#14A9AD",borderRadius:"50%"}}/>}
                  </button>
                ))}
              </div>
            </div>

            {/* Price */}
            <div>
              <div style={SL}>Price: ₹{filter.minPrice} – ₹{filter.maxPrice}</div>
              {[{label:"Min",key:"minPrice"},{label:"Max",key:"maxPrice"}].map(({label,key})=>(
                <div key={key} style={{display:"flex",alignItems:"center",gap:7,marginBottom:8}}>
                  <span style={{fontSize:10.5,fontWeight:700,color:"#94A3B8",width:24}}>{label}</span>
                  <input type="range" min="0" max="100" value={filter[key]} onChange={e=>setFilter(f=>({...f,[key]:+e.target.value}))}/>
                </div>
              ))}
            </div>

            {/* Rating */}
            <div>
              <div style={SL}>Minimum Rating</div>
              <div style={{display:"flex",flexDirection:"column",gap:2}}>
                {[4.5,4,3,0].map(r=>(
                  <button key={r} onClick={()=>setFilter(f=>({...f,rating:r}))}
                    style={{textAlign:"left",padding:"7px 10px",borderRadius:9,fontSize:12,fontWeight:600,border:"none",cursor:"pointer",transition:"all .15s",
                      background:filter.rating===r?"#E8F4FD":"transparent",
                      color:filter.rating===r?"#0D7377":"#475569",
                      borderLeft:filter.rating===r?"3px solid #14A9AD":"3px solid transparent"}}>
                    {r===0?"⭐ Any Rating":`${"⭐".repeat(Math.floor(r))} ${r}+ Stars`}
                  </button>
                ))}
              </div>
            </div>

            {/* Features collapsible */}
            <div style={{borderTop:"1.5px solid #E8F4FD",paddingTop:13}}>
              <button onClick={()=>toggleSection('features')} style={{display:"flex",alignItems:"center",justifyContent:"space-between",width:"100%",background:"none",border:"none",cursor:"pointer",marginBottom:expandedSections.features?9:0}}>
                <span style={SL}>Features</span>
                <ChevronDown size={13} color="#14A9AD" style={{transform:expandedSections.features?"rotate(180deg)":"none",transition:"transform .2s"}}/>
              </button>
              {expandedSections.features&&(
                <div style={{display:"flex",flexDirection:"column",gap:7}}>
                  {[{key:"inStock",label:"✅ In Stock Only"},{key:"fastDelivery",label:"🚀 Fast Delivery"},{key:"bestseller",label:"🏆 Bestsellers"},{key:"featured",label:"⭐ Featured"}].map(({key,label})=>(
                    <label key={key} style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer",background:filter[key]?"#E8F4FD":"#FAFCFF",border:`1.5px solid ${filter[key]?"#14A9AD":"#E2EDF8"}`,borderRadius:10,padding:"8px 10px",transition:"all .18s"}}>
                      <input type="checkbox" checked={!!filter[key]} onChange={e=>setFilter(f=>({...f,[key]:e.target.checked}))} style={{width:13,height:13,accentColor:"#0D7377",cursor:"pointer"}}/>
                      <span style={{fontSize:12,fontWeight:700,color:"#475569"}}>{label}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>

            {/* Brand collapsible */}
            <div style={{borderTop:"1.5px solid #E8F4FD",paddingTop:13}}>
              <button onClick={()=>toggleSection('brand')} style={{display:"flex",alignItems:"center",justifyContent:"space-between",width:"100%",background:"none",border:"none",cursor:"pointer",marginBottom:expandedSections.brand?9:0}}>
                <span style={{...SL,display:"flex",alignItems:"center",gap:5}}>
                  Brand {filter.brands.length>0&&<span style={{background:"#14A9AD",color:"white",borderRadius:50,padding:"1px 7px",fontSize:9,marginLeft:4}}>{filter.brands.length}</span>}
                </span>
                <ChevronDown size={13} color="#14A9AD" style={{transform:expandedSections.brand?"rotate(180deg)":"none",transition:"transform .2s"}}/>
              </button>
              {expandedSections.brand&&(
                <div style={{maxHeight:180,overflowY:"auto",display:"flex",flexDirection:"column",gap:3}}>
                  {brands.map(b=>(
                    <label key={b} style={{display:"flex",alignItems:"center",gap:7,cursor:"pointer",padding:"5px 7px",borderRadius:7,transition:"background .12s"}}
                      onMouseEnter={e=>e.currentTarget.style.background="#E8F4FD"}
                      onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                      <input type="checkbox" checked={filter.brands.includes(b)} onChange={()=>handleBrandToggle(b)} style={{width:12,height:12,accentColor:"#0D7377",cursor:"pointer"}}/>
                      <span style={{fontSize:11.5,fontWeight:600,color:"#475569"}}>{b}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* ── MAIN CONTENT ── */}
      <main style={{flex:1,minWidth:0}}>

        {/* Results bar */}
        <div style={{background:"white",borderRadius:18,padding:"13px 17px",marginBottom:15,border:"2px solid #C8DFF0",display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:10,boxShadow:"0 3px 12px rgba(10,35,66,.06)"}}>
          <div>
            <span className="outfit" style={{fontSize:18,color:"#0A2342",fontWeight:800}}>
              {filter.category==="All"?"🏥 All Pharmacy Products":`${CAT_ICON[filter.category]} ${filter.category}`}
            </span>
            <span style={{color:"#14A9AD",fontWeight:800,fontSize:13,marginLeft:10}}>{sortedProducts.length} items</span>
            {searchQuery&&<span style={{color:"#94A3B8",fontSize:12,marginLeft:8}}>for "{searchQuery}"</span>}
          </div>
          <div style={{display:"flex",gap:8,alignItems:"center"}}>

            {/* ★★★ SHOW MORE FILTERS BUTTON ★★★ */}
            <button onClick={()=>setShowMoreFilters(v=>!v)} className="bm"
              style={{display:"flex",alignItems:"center",gap:7,padding:"8px 17px",borderRadius:13,cursor:"pointer",fontWeight:800,fontSize:13,fontFamily:"'Nunito',sans-serif",
                background:showMoreFilters?"linear-gradient(135deg,#E8F4FD,#E6F7F7)":"white",
                color:showMoreFilters?"#0D7377":"#0A2342",
                border:`2px solid ${showMoreFilters?"#14A9AD":"#C8DFF0"}`,
                boxShadow:showMoreFilters?"0 5px 16px rgba(13,115,119,.18),0 2px 0 #14A9AD":"0 2px 7px rgba(10,35,66,.08),0 2px 0 #C8DFF0"}}>
              <Filter size={13}/> {showMoreFilters?"Hide Filters":"Show More Filters"}
              {activeFiltersCount>0&&<span style={{background:"#DC2626",color:"white",borderRadius:50,width:18,height:18,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:900}}>{activeFiltersCount}</span>}
              <ChevronDown size={11} style={{transform:showMoreFilters?"rotate(180deg)":"none",transition:"transform .2s"}}/>
            </button>

            {activeFiltersCount>0&&(
              <button onClick={clearAllFilters} className="bm" style={{padding:"8px 13px",borderRadius:13,border:"1.5px solid #FCA5A5",background:"#FFF5F5",color:"#DC2626",fontWeight:700,fontSize:12,cursor:"pointer",display:"flex",alignItems:"center",gap:4,fontFamily:"'Nunito',sans-serif"}}>
                <X size={11}/> Reset ({activeFiltersCount})
              </button>
            )}

            <div style={{display:"flex",background:"#EEF3F8",borderRadius:11,padding:3,gap:2}}>
              {["grid","list"].map(m=>(
                <button key={m} onClick={()=>setViewMode(m)}
                  style={{padding:"5px 13px",borderRadius:8,border:"none",cursor:"pointer",fontWeight:700,fontSize:11.5,background:viewMode===m?"white":"transparent",color:viewMode===m?"#0D7377":"#94A3B8",boxShadow:viewMode===m?"0 2px 7px rgba(10,35,66,.09)":"none",transition:"all .18s",fontFamily:"'Nunito',sans-serif"}}>
                  {m==="grid"?"⊞ Grid":"≡ List"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ★★★ SHOW MORE FILTER PANEL ★★★ */}
        {showMoreFilters&&(
          <ShowMoreFilterPanel filter={filter} setFilter={setFilter} onClose={()=>setShowMoreFilters(false)}/>
        )}

        {/* Product Grid/List */}
        <div style={viewMode==="grid"
          ?{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(265px,1fr))",gap:18}
          :{display:"flex",flexDirection:"column",gap:13}}>

          {sortedProducts.map((product,idx)=>(
            <div key={product.id} className="mc fu"
              style={{background:"white",borderRadius:22,overflow:"hidden",border:"2px solid #C8DFF0",display:viewMode==="list"?"flex":"block",boxShadow:"0 4px 16px rgba(10,35,66,.07)",animationDelay:`${idx*.04}s`}}>

              {/* Image zone */}
              <div style={{position:"relative",overflow:"hidden",height:viewMode==="list"?"auto":188,width:viewMode==="list"?148:"auto",minHeight:viewMode==="list"?148:"auto",flexShrink:0,background:"#EEF3F8"}}>
                <img src={product.image} alt={product.name} className="iz" style={{width:"100%",height:"100%",objectFit:"cover",display:"block",minHeight:viewMode==="list"?148:188}}/>
                <div style={{position:"absolute",inset:0,background:"linear-gradient(to top,rgba(10,35,66,.1) 0%,transparent 60%)",pointerEvents:"none"}}/>

                <div style={{position:"absolute",top:9,left:9,display:"flex",flexDirection:"column",gap:4,zIndex:2}}>
                  {product.bestseller&&<span style={{background:"linear-gradient(135deg,#F59E0B,#D97706)",color:"white",fontSize:9,padding:"2px 7px",borderRadius:50,fontWeight:800,boxShadow:"0 2px 7px rgba(245,158,11,.4)"}}>🏆 BESTSELLER</span>}
                  {product.featured  &&<span style={{background:"linear-gradient(135deg,#0A2342,#0D7377)",color:"white",fontSize:9,padding:"2px 7px",borderRadius:50,fontWeight:800}}>⭐ FEATURED</span>}
                  {!product.inStock  &&<span style={{background:"#94A3B8",color:"white",fontSize:9,padding:"2px 7px",borderRadius:50,fontWeight:800}}>OUT OF STOCK</span>}
                </div>

                <button className="bm" onClick={()=>setWishlist(w=>w.includes(product.id)?w.filter(i=>i!==product.id):[...w,product.id])}
                  style={{position:"absolute",top:9,right:9,width:33,height:33,background:"rgba(255,255,255,.92)",border:"none",borderRadius:"50%",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",boxShadow:"0 3px 10px rgba(0,0,0,.11)",zIndex:2,backdropFilter:"blur(4px)"}}>
                  <Heart size={14} fill={wishlist.includes(product.id)?"#DC2626":"none"} color={wishlist.includes(product.id)?"#DC2626":"#64748B"}/>
                </button>

                {product.fastDelivery&&(
                  <div style={{position:"absolute",bottom:9,left:9,background:"rgba(5,150,105,.9)",color:"white",fontSize:10,padding:"3px 7px",borderRadius:7,fontWeight:700,display:"flex",alignItems:"center",gap:3,zIndex:2,backdropFilter:"blur(4px)"}}>
                    <Truck size={9}/> Fast Delivery
                  </div>
                )}
              </div>

              {/* Content */}
              <div style={{padding:viewMode==="list"?"15px 17px":"13px 15px 15px",flex:1,display:"flex",flexDirection:"column"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:7,marginBottom:5}}>
                  <h3 style={{fontWeight:800,fontSize:14,color:"#0A2342",lineHeight:1.3,flex:1}}>{product.name}</h3>
                  <div style={{display:"flex",alignItems:"center",gap:2,background:"#FEF3C7",padding:"3px 7px",borderRadius:7,flexShrink:0}}>
                    <Star size={10} fill="#F59E0B" color="#F59E0B"/>
                    <span style={{fontWeight:800,fontSize:11,color:"#92400E"}}>{product.rating}</span>
                    <span style={{fontSize:9.5,color:"#9CA3AF"}}>({product.reviews})</span>
                  </div>
                </div>

                <div style={{display:"flex",alignItems:"center",gap:5,marginBottom:7}}>
                  <span style={{background:"#E8F4FD",color:"#0D7377",fontSize:9.5,padding:"2px 7px",borderRadius:20,fontWeight:700}}>{product.category}</span>
                  <span style={{background:"#EEF3F8",color:"#0A2342",fontSize:9.5,padding:"2px 7px",borderRadius:20,fontWeight:600}}>{product.brand}</span>
                </div>

                <p style={{color:"#64748B",fontSize:12,lineHeight:1.5,marginBottom:11,flex:1}}>{product.description}</p>

                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:7}}>
                  <div style={{display:"flex",alignItems:"center",gap:4,flexWrap:"wrap"}}>
                    {product.originalPrice&&<span style={{fontSize:11.5,color:"#9CA3AF",textDecoration:"line-through"}}>₹{product.originalPrice.toFixed(2)}</span>}
                    <span style={{fontWeight:900,fontSize:17,color:"#0A2342"}}>₹{product.price.toFixed(2)}</span>
                    {product.originalPrice&&<span style={{background:"linear-gradient(135deg,#FDE68A,#FCA5A5)",color:"#7C2D12",fontSize:9.5,padding:"2px 6px",borderRadius:20,fontWeight:800}}>{Math.round((1-product.price/product.originalPrice)*100)}% OFF</span>}
                  </div>
                  <button className="bm"
                    onClick={()=>product.inStock&&addToCart(product)}
                    disabled={!product.inStock}
                    style={{display:"flex",alignItems:"center",gap:4,padding:"7px 13px",borderRadius:11,border:"none",fontWeight:800,fontSize:12,cursor:product.inStock?"pointer":"not-allowed",fontFamily:"'Nunito',sans-serif",
                      background:product.inStock?"linear-gradient(135deg,#0A2342,#0D7377)":"#E2E8F0",
                      color:product.inStock?"white":"#9CA3AF",
                      boxShadow:product.inStock?"0 4px 13px rgba(13,115,119,.38),0 2px 0 rgba(10,35,66,.2)":"none"}}>
                    <Plus size={12}/> {product.inStock?"Add to Cart":"Out of Stock"}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* No Results */}
        {sortedProducts.length===0&&(
          <div style={{textAlign:"center",padding:"72px 40px",background:"white",borderRadius:22,border:"2px dashed #C8DFF0"}}>
            <Search size={56} color="#C8DFF0" style={{margin:"0 auto 14px"}}/>
            <div className="outfit" style={{fontSize:20,color:"#0A2342",marginBottom:7}}>No products found</div>
            <div style={{color:"#94A3B8",marginBottom:22}}>Try adjusting your filters or search terms</div>
            <button onClick={clearAllFilters} className="bm shbg" style={{color:"white",border:"none",borderRadius:50,padding:"11px 28px",fontWeight:800,fontSize:13.5,cursor:"pointer",fontFamily:"'Nunito',sans-serif"}}>
              Reset All Filters
            </button>
          </div>
        )}

        {/* Pharmacist Tips */}
        <div style={{marginTop:28,background:"linear-gradient(135deg,#E8F4FD,#E6F7F7)",borderRadius:20,padding:22,border:"2px solid #C8DFF0"}}>
          <div className="outfit" style={{fontSize:16,color:"#0A2342",marginBottom:14,fontWeight:800,display:"flex",alignItems:"center",gap:7}}>
            <Activity size={17} color="#0D7377"/> Pharmacist Tips for Safe Medicine Use
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(195px,1fr))",gap:11}}>
            {[{icon:"💊",t:"Check Expiry",d:"Always verify expiry date before taking any medicine"},{icon:"🌡️",t:"Store Properly",d:"Keep medicines below 25°C away from sunlight"},{icon:"🍽️",t:"Food Interaction",d:"Some medicines should be taken with food — read labels"},{icon:"🚫",t:"No Self-Prescribing",d:"Consult your doctor before starting prescription drugs"}].map(tip=>(
              <div key={tip.t} style={{background:"rgba(255,255,255,.72)",borderRadius:13,padding:"13px 15px",backdropFilter:"blur(4px)",border:"1px solid rgba(13,115,119,.1)"}}>
                <div style={{fontSize:22,marginBottom:5}}>{tip.icon}</div>
                <div style={{fontWeight:800,fontSize:12.5,color:"#0A2342",marginBottom:3}}>{tip.t}</div>
                <div style={{fontSize:11.5,color:"#475569",lineHeight:1.5}}>{tip.d}</div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>

    {/* ── TRUST BADGES ── */}
    <section style={{background:"white",borderTop:"2px solid #C8DFF0",padding:"40px 24px"}}>
      <div style={{maxWidth:1200,margin:"0 auto"}}>
        <div style={{textAlign:"center",marginBottom:28}}>
          <div className="outfit" style={{fontSize:26,color:"#0A2342",marginBottom:3,fontWeight:800}}>Why 50,000+ Patients Trust MediMart 🏥</div>
          <div style={{color:"#94A3B8",fontSize:13.5}}>Your health is our top priority — guaranteed</div>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(175px,1fr))",gap:14}}>
          {[{e:"🔬",t:"Lab Authenticated",d:"All medicines verified for authenticity & quality",bg:"#E8F4FD",c:"#0D7377"},{e:"🚚",t:"Fast Delivery",d:"Same-day dispatch for orders placed before 2pm",bg:"#E6F7F7",c:"#059669"},{e:"👨‍⚕️",t:"Pharmacist Advised",d:"Expert pharmacists review every product listing",bg:"#FEF3C7",c:"#D97706"},{e:"🛡️",t:"Genuine Medicines",d:"100% authentic from licensed manufacturers",bg:"#EDE9FE",c:"#7C3AED"},{e:"↩️",t:"Easy Returns",d:"Hassle-free 30-day returns on eligible items",bg:"#FEE2E2",c:"#DC2626"},{e:"🔒",t:"Secure Payment",d:"Bank-grade PCI-DSS compliant checkout",bg:"#E8F4FD",c:"#0A2342"}].map(item=>(
            <div key={item.t} className="bm" style={{background:item.bg,borderRadius:17,padding:"18px 15px",textAlign:"center",border:`2px solid ${item.c}22`,cursor:"default",boxShadow:`0 3px 12px ${item.c}16`,transition:"transform .3s ease,box-shadow .3s ease"}}>
              <div style={{fontSize:32,marginBottom:9}}>{item.e}</div>
              <div style={{fontWeight:800,fontSize:13,color:item.c,marginBottom:5}}>{item.t}</div>
              <div style={{color:"#475569",fontSize:11,lineHeight:1.6}}>{item.d}</div>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* ── NEWSLETTER ── */}
    <section style={{background:"linear-gradient(135deg,#0A2342,#0D7377)",padding:"40px 24px"}}>
      <div style={{maxWidth:540,margin:"0 auto",textAlign:"center"}}>
        <div style={{fontSize:34,marginBottom:9}}>💌</div>
        <div className="outfit" style={{fontSize:22,color:"white",marginBottom:5,fontWeight:800}}>Health Newsletter & Exclusive Offers</div>
        <div style={{color:"rgba(255,255,255,.72)",fontSize:13.5,marginBottom:22}}>Join 30,000+ patients for weekly tips & medicine discount alerts</div>
        <div style={{display:"flex",gap:9,justifyContent:"center",flexWrap:"wrap"}}>
          <input placeholder="Enter your email address" style={{flex:1,minWidth:200,padding:"11px 17px",borderRadius:50,border:"none",fontSize:13,fontWeight:600,outline:"none",fontFamily:"'Nunito',sans-serif",color:"#0A2342"}}/>
          <button className="bm" style={{background:"linear-gradient(135deg,#14A9AD,#0D7377)",color:"white",border:"none",borderRadius:50,padding:"11px 24px",fontWeight:800,fontSize:13.5,cursor:"pointer",fontFamily:"'Nunito',sans-serif",boxShadow:"0 5px 16px rgba(20,169,173,.4)"}}>Subscribe 💊</button>
        </div>
        <div style={{color:"rgba(255,255,255,.4)",fontSize:10.5,marginTop:9}}>No spam · Medical privacy guaranteed</div>
      </div>
    </section>

    {/* ── FOOTER ── */}
    <footer style={{background:"#071A33",color:"rgba(255,255,255,.68)",padding:"16px 24px",textAlign:"center",display:"flex",alignItems:"center",justifyContent:"center",gap:12,flexWrap:"wrap",fontSize:12.5}}>
      <span className="outfit" style={{fontSize:17,color:"white",fontWeight:800}}>🏥 MediMart Pharmacy</span>
      <span>·</span><span>Trusted Healthcare Partner</span><span>·</span>
      <span style={{display:"flex",alignItems:"center",gap:3}}><ShieldCheck size={12}/> WHO-GMP Certified</span>
    </footer>

    </div>
  );
}