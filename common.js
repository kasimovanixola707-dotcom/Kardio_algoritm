
function today(){return new Date().toISOString().slice(0,10)}
function hashString(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h+=(h<<1)+(h<<4)+(h<<7)+(h<<8)+(h<<24);}return Math.abs(h>>>0)}
function seededIndex(seed,max){return hashString(seed)%max}
function getSeed(){return localStorage.getItem(SEED_KEY)||today()}
function setNewSeed(){localStorage.setItem(SEED_KEY,today()+'-'+Date.now())}
function renderNav(){let btn=document.getElementById('menuBtn'),links=document.getElementById('navLinks');if(btn&&links)btn.addEventListener('click',()=>links.classList.toggle('show'))}
function escapeHtml(s){return String(s||'').replace(/[&<>'"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#039;','"':'&quot;'}[m]))}
function getProfile(){try{return JSON.parse(localStorage.getItem(STUDENT_KEY)||'{}')}catch(e){return {}}}
function saveProfile(p){localStorage.setItem(STUDENT_KEY,JSON.stringify(p))}
function getResults(){try{return JSON.parse(localStorage.getItem(APP_KEY)||'[]')}catch(e){return []}}
function saveResults(r){localStorage.setItem(APP_KEY,JSON.stringify(r))}
function levelByPercent(p){if(p>=86)return 'Yuqori';if(p>=71)return 'Yaxshi';if(p>=56)return 'Qoniqarli';return 'Past'}
function shuffleBySeed(arr,seed){return [...arr].map((x,i)=>({x,rank:seededIndex(seed+'|'+i+'|'+x.q,100000)})).sort((a,b)=>a.rank-b.rank).map(o=>o.x)}
function pickQuestions(arr,count,seed){return shuffleBySeed(arr,seed).slice(0,Math.min(count,arr.length))}
function renderDiagnosticCards(id){const el=document.getElementById(id);if(!el)return;el.innerHTML=diagnosticMethods.map(m=>`<article class="card"><div class="card-icon">${m.icon}</div><h3>${m.title}</h3><p>${m.desc}</p><div>${m.focus.map(x=>`<span class="badge">${escapeHtml(x)}</span>`).join('')}</div></article>`).join('')}
function renderDiagnosticTable(id){const el=document.getElementById(id);if(!el)return;el.innerHTML=diagnosticMethods.map((m,i)=>`<tr><td>${i+1}</td><td><b>${m.title}</b></td><td>${m.desc}</td><td>${m.focus.map(x=>`<span class="badge">${escapeHtml(x)}</span>`).join('')}</td></tr>`).join('')}
function renderModules(id){const el=document.getElementById(id);if(!el)return;el.innerHTML=modules.map((m,i)=>`<tr><td>${i+1}</td><td>${m[0]}</td><td>${m[1]}</td><td>${m[2]}</td></tr>`).join('')}
function renderRubric(id){const el=document.getElementById(id);if(!el)return;el.innerHTML=rubric.map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}
function checked(name){const x=document.querySelector(`input[name="${name}"]:checked`);return x?Number(x.value):null}
function simSvg(type){
 if(type==='ekg')return `<svg class="simsvg" viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg"><rect width="160" height="120" rx="16" fill="#fff7ed"/><path d="M8 72 H30 L38 72 L44 42 L52 95 L60 72 H82 L90 72 L98 50 L104 50 L112 72 H152" fill="none" stroke="#b91c1c" stroke-width="5" stroke-linejoin="round"/><path d="M92 50 H115" stroke="#f59e0b" stroke-width="6" stroke-linecap="round"/><text x="18" y="108" font-size="12" fill="#7f1d1d" font-weight="700">EKG: ST</text></svg>`;
 
 if(type==='blood')return `<svg class="simsvg" viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg"><rect width="160" height="120" rx="16" fill="#f8fafc"/><rect x="45" y="20" width="70" height="82" rx="12" fill="#fff" stroke="#0f766e" stroke-width="4"/><path d="M58 78 C70 56 86 56 102 78" fill="none" stroke="#dc2626" stroke-width="5"/><text x="52" y="50" font-size="14" fill="#0f172a" font-weight="900">LDL</text><text x="40" y="112" font-size="12" fill="#0f766e" font-weight="700">Lipid profil</text></svg>`;
 if(type==='stress')return `<svg class="simsvg" viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg"><rect width="160" height="120" rx="16" fill="#eff6ff"/><circle cx="70" cy="32" r="10" fill="#1d4ed8"/><path d="M70 42 L63 65 L88 64 L105 88" fill="none" stroke="#1d4ed8" stroke-width="6" stroke-linecap="round"/><path d="M62 65 L45 88" stroke="#1d4ed8" stroke-width="6" stroke-linecap="round"/><path d="M95 25 H145" stroke="#b91c1c" stroke-width="4"/><path d="M95 25 l8 -8 l8 16 l8 -16 l8 16 l8 -8 h10" fill="none" stroke="#b91c1c" stroke-width="3"/><text x="34" y="110" font-size="12" fill="#1e40af" font-weight="700">Stress-test</text></svg>`;
 return `<svg class="simsvg" viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg"><rect width="160" height="120" rx="16" fill="#eef2ff"/><circle cx="80" cy="60" r="42" fill="#fff" stroke="#3730a3" stroke-width="6"/><path d="M57 63 C70 42 95 42 105 63 C96 82 70 83 57 63Z" fill="#c7d2fe" stroke="#3730a3" stroke-width="3"/><path d="M80 21 V99 M38 60 H122" stroke="#64748b" stroke-width="2" opacity=".5"/><text x="42" y="110" font-size="12" fill="#3730a3" font-weight="700">KT / MRT</text></svg>`;
}
