import React, {useState, useEffect} from 'react';
import {createRoot} from 'react-dom/client';
import { Smartphone, Monitor, Laptop, Medal, Crown, Store, Truck, Factory, Gem, ShieldCheck, ArrowLeft, ClipboardList } from 'lucide-react';
import './style.css';

// Edit prices and WhatsApp number here.
// Edit PRICES.Stable and PRICES.Latest below. Enter all prices in PKR only.
// Other currencies and lifetime service charges convert automatically from PKR.
const WHATSAPP_NUMBER = '923057027172';
const PACKAGES = ['Mobile','Desktop','Desktop + Mobile'];
const LICENSES = ['1 Year','3 Years','5 Years','Lifetime'];
const STABLE_PLANS = ['Gold Plan','Platinum Plan'];
const LATEST_PLANS = ['Silver Plan','Gold Plan','Retail Pro Plan','Distributor Plan','Manufacturing Plan','Platinum Plan'];
const PRICES = {
  Stable: {
    Desktop: {'Gold Plan': {'1 Year':9999,'3 Years':14999,'5 Years':19999,Lifetime:24999}, 'Platinum Plan': {'1 Year':14999,'3 Years':19999,'5 Years':24999,Lifetime:29999}},
    Mobile: {'Gold Plan': {'1 Year':4999,'3 Years':9999,'5 Years':14999,Lifetime:19999}, 'Platinum Plan': {'1 Year':9999,'3 Years':14999,'5 Years':19999,Lifetime:24999}},
    'Desktop + Mobile': {'Gold Plan': {'1 Year':14999,'3 Years':19999,'5 Years':24999,Lifetime:29999}, 'Platinum Plan': {'1 Year':19999,'3 Years':24999,'5 Years':29999,Lifetime:34999}}
  },
  Latest: {
    Desktop: {'Silver Plan': {'1 Year':3999,'3 Years':5999,'5 Years':7999}, 'Gold Plan': {'1 Year':4999,'3 Years':7999,'5 Years':9999}, 'Retail Pro Plan': {'1 Year':6999,'3 Years':9999,'5 Years':12999}, 'Distributor Plan': {'1 Year':7999,'3 Years':11999,'5 Years':14999}, 'Manufacturing Plan': {'1 Year':8999,'3 Years':13999,'5 Years':17999}, 'Platinum Plan': {'1 Year':9999,'3 Years':15999,'5 Years':19999}},
    Mobile: {'Silver Plan': {'1 Year':2999,'3 Years':4999,'5 Years':6999}, 'Gold Plan': {'1 Year':3999,'3 Years':5999,'5 Years':7999}, 'Retail Pro Plan': {'1 Year':4999,'3 Years':7999,'5 Years':9999}, 'Distributor Plan': {'1 Year':5999,'3 Years':8999,'5 Years':11999}, 'Manufacturing Plan': {'1 Year':6999,'3 Years':9999,'5 Years':13999}, 'Platinum Plan': {'1 Year':7999,'3 Years':11999,'5 Years':15999}},
    'Desktop + Mobile': {'Silver Plan': {'1 Year':4999,'3 Years':7999,'5 Years':9999}, 'Gold Plan': {'1 Year':6999,'3 Years':9999,'5 Years':12999}, 'Retail Pro Plan': {'1 Year':8999,'3 Years':12999,'5 Years':15999}, 'Distributor Plan': {'1 Year':10999,'3 Years':15999,'5 Years':18999}, 'Manufacturing Plan': {'1 Year':12999,'3 Years':18999,'5 Years':22999}, 'Platinum Plan': {'1 Year':14999,'3 Years':19999,'5 Years':24999}}
  }
};
const CURRENCIES = {
  PKR: {label:'Pakistan (PKR)', symbol:'Rs'}, INR:{label:'India (INR)',symbol:'₹'}, OMR:{label:'Oman (OMR)',symbol:'ر.ع.'}, AED:{label:'Dubai / UAE (AED)',symbol:'د.إ'}, SAR:{label:'Saudi Arabia (SAR)',symbol:'﷼'}, BDT:{label:'Bangladesh (BDT)',symbol:'৳'}, USD:{label:'US Dollar (USD)',symbol:'$'}, NPR:{label:'Nepal (NPR)',symbol:'रु'}
};
// All plan prices are entered in PKR in PRICES above. Other currencies are
// converted automatically using the latest published daily PKR exchange rates.
// Rates are cached in the browser until the provider's next update.
const RATE_CACHE_KEY = '7star-pkr-exchange-rates-v1';
const RATE_API = 'https://open.er-api.com/v6/latest/PKR';
// LIFETIME SERVICE CHARGES (EDIT HERE)
// Set the Lifetime service charge separately for each currency.
// These are editable sample values; change them to your own rates.
const LIFETIME_SERVICE_CHARGES = {
  PKR: 2000, // Enter service charge in PKR; it converts automatically
  INR: 0, OMR: 0, AED: 0, SAR: 0, BDT: 0, USD: 0, NPR: 0
};
const PLAN_ICONS = {'Silver Plan':Medal,'Gold Plan':Crown,'Retail Pro Plan':Store,'Distributor Plan':Truck,'Manufacturing Plan':Factory,'Platinum Plan':Gem};
const PACKAGE_ICONS = {'Mobile':Smartphone,'Desktop':Monitor};
const PLAN_ICON_COLORS = {'Silver Plan':'#94a3b8','Gold Plan':'#eab308','Retail Pro Plan':'#0ea5e9','Distributor Plan':'#8b5cf6','Manufacturing Plan':'#f97316','Platinum Plan':'#06b6d4'};
function App(){
 const [version,setVersion]=useState(null);
 const [pkg,setPkg]=useState('Mobile');
 const [plan,setPlan]=useState('Gold Plan');
 const [license,setLicense]=useState('1 Year');
 const [currency,setCurrency]=useState('PKR');
 const [rates,setRates]=useState({PKR:1});
 const [rateStatus,setRateStatus]=useState('Loading exchange rates…');
 useEffect(()=>{let active=true;const loadRates=async()=>{try{const cached=JSON.parse(localStorage.getItem(RATE_CACHE_KEY)||'null');const now=Date.now();if(cached?.rates&&cached.expiresAt>now){if(active){setRates(cached.rates);setRateStatus('Exchange rates updated '+(cached.updatedAt||'recently'));}return;}const response=await fetch(RATE_API);if(!response.ok)throw new Error('Rate service unavailable');const data=await response.json();if(data.result!=='success'||!data.rates)throw new Error('Invalid rate response');const next={PKR:1,...data.rates};const expiry=(data.time_next_update_unix?data.time_next_update_unix*1000:now+86400000);localStorage.setItem(RATE_CACHE_KEY,JSON.stringify({rates:next,expiresAt:expiry,updatedAt:data.time_last_update_utc}));if(active){setRates(next);setRateStatus('Rates by ExchangeRate-API · updated '+(data.time_last_update_utc||'daily'));}}catch(e){const cached=JSON.parse(localStorage.getItem(RATE_CACHE_KEY)||'null');if(active&&cached?.rates){setRates(cached.rates);setRateStatus('Using saved exchange rates');}else if(active){setRateStatus('Exchange rate unavailable — showing PKR equivalent');}}};loadRates();return()=>{active=false;};},[]);
 const plans=version==='Latest'?LATEST_PLANS:STABLE_PLANS;
 const licenses=version==='Latest'?LICENSES.slice(0,3):LICENSES;
 const safePlan=plans.includes(plan)?plan:plans[0];
 const safeLicense=licenses.includes(license)?license:licenses[0];
 const pkrPrice=PRICES[version||'Stable']?.[pkg]?.[safePlan]?.[safeLicense] ?? 0;
 const rate=currency==='PKR'?1:(rates[currency]||1);
 const price=pkrPrice*rate;
 const serviceCharge=(LIFETIME_SERVICE_CHARGES.PKR||0)*rate;
 const currencyInfo=CURRENCIES[currency];
 const money=n=>new Intl.NumberFormat('en-US').format(n);
 const order=()=>{const serviceLine=safeLicense==='Lifetime'?`\nService charges: ${currencyInfo.symbol} ${money(serviceCharge)} (support and service are not included).`:'';const msg=`Hello 7STAR SOFTWARE, I want to order:\nVersion: ${version}\nPackage: ${pkg}\nPlan: ${safePlan}\nLicense: ${safeLicense}\nPrice: ${currencyInfo.symbol} ${money(price)}${serviceLine}`;window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`,'_blank');};
 if(!version) return <><header><a className="brand" href="#top"><img className="brand-logo" src="/logo.png" alt="7STAR Software logo"/><span><b>7STAR</b><small>SOFTWARE</small></span></a></header><main className="version-main" id="top"><section className="intro"><h1>Choose Your Software Version</h1><p>Select the version you want to view.</p></section><div className="version-options"><button className="version-card" onClick={()=>{setVersion('Stable');setPkg('Mobile');setPlan('Gold Plan');setLicense('1 Year')}}><ShieldCheck/><strong>Stable Version</strong><span>View the current stable plans and pricing.</span></button><button className="version-card" onClick={()=>{setVersion('Latest');setPkg('Mobile');setPlan('Silver Plan');setLicense('1 Year')}}><Gem/><strong>Latest Version</strong><span>Explore all the latest plans and license options.</span></button><a className="version-card compare-version-card" href="/plans-compare.html"><ClipboardList/><strong>Plans Compare</strong><span>Compare Vyapar plans and features side by side.</span><em>Open Comparison →</em></a></div></main></>;
 return <><header><a className="brand" href="#top"><img className="brand-logo" src="/logo.png" alt="7STAR Software logo"/><span><b>7STAR</b><small>SOFTWARE</small></span></a><button className="view" onClick={()=>setVersion(null)}><ArrowLeft size={15}/> Change Version</button></header>
 <main id="top"><section className="intro"><div className="version-badge">{version} Version</div><h1>Choose the right plan for your<br className="desktop"/> business</h1><p>Select your package, plan and license duration. Your total price updates<br className="desktop"/> automatically.</p></section>
 <section className="layout" id="plans"><div className="chooser">
 <Group title="Choose Package" number="1"><div className="grid two">{PACKAGES.map(x=>{const Icon=PACKAGE_ICONS[x];return <button className={pkg===x?'selected':''} onClick={()=>setPkg(x)} key={x}>{x==='Desktop + Mobile'?<span className="device-icons"><Monitor/><Smartphone/></span>:<Icon/>}<span>{x}</span></button>})}</div></Group>
 <Group title="Choose Plan" number="2"><div className="grid two">{plans.map(x=>{const Icon=PLAN_ICONS[x];return <button className={safePlan===x?'selected':''} onClick={()=>setPlan(x)} key={x}><Icon style={{color:PLAN_ICON_COLORS[x]}}/><span>{x}</span></button>})}</div></Group>
 <Group title="Choose License" number="3"><div className="grid two">{licenses.map(x=><button className={safeLicense===x?'selected':''} onClick={()=>setLicense(x)} key={x}>{x}</button>)}</div></Group>
 </div><aside className="summary"><div className="topline"><span>SELECTED PLAN</span><label>{safeLicense}</label></div><div className="currency-label">Choose Currency</div><div className="rate-status">{rateStatus}</div><div className="grid two currency-buttons">{Object.entries(CURRENCIES).map(([code,item])=><button type="button" className={currency===code?"selected":""} onClick={()=>setCurrency(code)} key={code}>{item.symbol} <span>{item.label}</span></button>)}</div><h2>{pkg} • {safePlan.replace(' Plan','')}</h2><div className="price"><small className="price-symbol">{currencyInfo.symbol}</small><strong>{money(price)}</strong></div><div className="detail"><span>Package</span><b>{pkg}</b></div><div className="detail"><span>Plan</span><b>{safePlan}</b></div><div className="detail"><span>License</span><b>{safeLicense}</b></div>{safeLicense==='Lifetime'&&<div className="lifetime-notice">Service charges: {currencyInfo.symbol} {money(serviceCharge)}. Support and service are not included with the Lifetime license.</div>}<button className="order" onClick={order}>Order Now <span>→</span></button><p className="note">You will be redirected to WhatsApp with your selected plan details.</p></aside></section></main></>;
}
function Group({title,number,children}){return <section className="group"><h3><span>{number}</span>{title}</h3>{children}</section>}
createRoot(document.getElementById('root')).render(<App/>);
