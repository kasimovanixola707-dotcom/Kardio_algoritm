
let currentResult=null;

function currentProfileFromInputs(){
 const byId=(id)=>document.getElementById(id);
 return {
  name:(byId('studentName')?.value||'').trim(),
  group:(byId('groupName')?.value||'').trim(),
  studentId:(byId('studentId')?.value||'').trim()
 };
}

function renderQuestion(q,name,num){
 return `<div class="task-card">
   <p><span class="question-number">${num}.</span> <b>${escapeHtml(q.q)}</b></p>
   ${q.options.map((o,j)=>`<label class="option"><input type="radio" name="${name}" value="${j}"> ${escapeHtml(o)}</label>`).join('')}
 </div>`;
}

function renderMethodTests(){
 const profile=currentProfileFromInputs();
 const seedBase=getSeed()+'|'+(profile.studentId||'')+'|'+(profile.name||'');
 let html='';
 window.currentMethodTests={};
 diagnosticMethods.forEach((m)=>{
  const list=pickQuestions(m.questions,4,seedBase+'|method|'+m.key);
  window.currentMethodTests[m.key]=list;
  html+=`<section class="task-card" id="${m.key}">
    <div class="method-head"><div class="card-icon">${m.icon}</div><div><span class="method-tag">Tashxis usuli</span><h3>${m.title}</h3><p class="mini">${m.desc}</p></div></div>
    <div class="diagnostic-note">${m.focus.map(x=>`<span class="badge">${escapeHtml(x)}</span>`).join('')}</div>
    ${list.map((q,qi)=>renderQuestion(q,`method_${m.key}_${qi}`,qi+1)).join('')}
  </section>`;
 });
 document.getElementById('methodTestList').innerHTML=html;
}

function renderDiseaseTests(){
 const profile=currentProfileFromInputs();
 const seedBase=getSeed()+'|'+(profile.studentId||'')+'|'+(profile.name||'');
 window.currentDiseaseTests={};
 let html='';
 Object.keys(diseaseTests).forEach(key=>{
  const block=diseaseTests[key];
  const list=pickQuestions(block.questions,8,seedBase+'|disease|'+key);
  window.currentDiseaseTests[key]=list;
  html+=`<section class="task-card">
    <span class="pill">${block.tag}</span>
    <h3>${block.title}</h3>
    ${list.map((q,qi)=>renderQuestion(q,`disease_${key}_${qi}`,qi+1)).join('')}
  </section>`;
 });
 document.getElementById('diseaseTestList').innerHTML=html;
}

function renderCaseTests(){
 const profile=currentProfileFromInputs();
 const seedBase=getSeed()+'|'+(profile.studentId||'')+'|'+(profile.name||'');
 const list=pickQuestions(integratedCases,10,seedBase+'|cases');
 window.currentCaseTests=list;
 document.getElementById('caseTestList').innerHTML=list.map((c,i)=>`<div class="task-card">
   <span class="pill">Klinik vaziyat ${i+1}</span>
   <h3>${escapeHtml(c.title)}</h3>
   <p>${escapeHtml(c.text)}</p>
   <p><b>${escapeHtml(c.q)}</b></p>
   ${c.options.map((o,j)=>`<label class="option"><input type="radio" name="case_${i}" value="${j}"> ${escapeHtml(o)}</label>`).join('')}
 </div>`).join('');
}

function scoreList(list,prefix,label){
 let correct=0, total=list.length;
 const details=list.map((q,i)=>{
  const ans=checked(prefix+'_'+i);
  const ok=ans===q.a;
  if(ok)correct++;
  return {question:q.q,selected:ans,correct:q.a,isCorrect:ok};
 });
 return {label,correct,total,percent:total?Math.round(correct/total*100):0,details};
}

function calculate(e){
 e.preventDefault();
 const profile=currentProfileFromInputs();
 let sections=[];
 diagnosticMethods.forEach(m=>{
  const list=(window.currentMethodTests||{})[m.key]||[];
  sections.push(scoreList(list,'method_'+m.key,m.title));
 });
 Object.keys(diseaseTests).forEach(key=>{
  const list=(window.currentDiseaseTests||{})[key]||[];
  sections.push(scoreList(list,'disease_'+key,diseaseTests[key].title));
 });
 sections.push(scoreList(window.currentCaseTests||[],'case','Klinik vaziyatli testlar'));
 let correct=sections.reduce((a,b)=>a+b.correct,0);
 let total=sections.reduce((a,b)=>a+b.total,0);
 let percent=total?Math.round(correct/total*100):0;
 let weak=sections.slice().sort((a,b)=>a.percent-b.percent)[0]?.label||'—';
 currentResult={
  date:new Date().toLocaleString('uz-UZ'),
  seed:getSeed(),
  profile,
  correct,
  total,
  percent,
  level:levelByPercent(percent),
  weakSection:weak,
  sections,
  reflection:document.getElementById('reflection').value.trim()
 };
 let all=getResults();
 all.push(currentResult);
 saveResults(all);
 showResult();
}

function showResult(){
 const r=currentResult;
 document.getElementById('exportStudentWordBtn').disabled=false;
 document.getElementById('exportStudentExcelBtn').disabled=false;
 const sectionRows=r.sections.map(s=>`<tr><td>${escapeHtml(s.label)}</td><td>${s.correct}/${s.total}</td><td>${s.percent}%</td></tr>`).join('');
 const pills=r.sections.map(s=>`<span class="score-pill">${escapeHtml(s.label)}: ${s.percent}%</span>`).join('');
 document.getElementById('studentResult').innerHTML=`<div class="success">
   <b>Natija saqlandi.</b> To‘g‘ri javoblar: <b>${r.correct}/${r.total}</b>. Umumiy foiz: <b>${r.percent}%</b>. Daraja: <b>${r.level}</b>. Kuchaytirish zarur bo‘lim: <b>${escapeHtml(r.weakSection)}</b>.
  </div>
  <div class="top-space">${pills}</div>
  <div class="table-wrap top-space"><table><thead><tr><th>Bo‘lim</th><th>To‘g‘ri javob</th><th>Foiz</th></tr></thead><tbody>${sectionRows}</tbody></table></div>
  <div class="diagnostic-note"><b>Metodik tavsiya:</b> past foizli bo‘limdagi tashxis usulini YIK va gipertoniya klinik vaziyatlari bilan qayta bog‘lab o‘rganish tavsiya etiladi.</div>`;
}

function exportWordReport(){
 if(!currentResult)return;
 exportWord('kardiologiya_diagnostik_test_natijasi.doc','Kardiologiya diagnostik test natijasi',document.getElementById('studentResult').innerHTML);
}

function exportExcelReport(){
 if(!currentResult)return;
 const rows=currentResult.sections.map(s=>`<tr><td>${escapeHtml(s.label)}</td><td>${s.correct}</td><td>${s.total}</td><td>${s.percent}%</td></tr>`).join('');
 const table=`<table border="1"><tr><th>Sana</th><th>Talaba</th><th>Guruh</th><th>Umumiy natija</th><th>Daraja</th><th>Kuchaytirish zarur bo‘lim</th></tr>
 <tr><td>${currentResult.date}</td><td>${escapeHtml(currentResult.profile.name||'—')}</td><td>${escapeHtml(currentResult.profile.group||'—')}</td><td>${currentResult.correct}/${currentResult.total} (${currentResult.percent}%)</td><td>${currentResult.level}</td><td>${escapeHtml(currentResult.weakSection)}</td></tr></table>
 <br><table border="1"><tr><th>Bo‘lim</th><th>To‘g‘ri</th><th>Jami</th><th>Foiz</th></tr>${rows}</table>`;
 exportExcel('kardiologiya_diagnostik_test_natijasi.xls',table);
}

function initStudent(){
 renderNav();
 renderRubric('rubricRows');
 renderMethodTests();
 renderDiseaseTests();
 renderCaseTests();
 const refreshBtn=document.getElementById('refreshTasksBtn');
 if(refreshBtn){
  refreshBtn.onclick=()=>{
   setNewSeed();
   renderMethodTests();
   renderDiseaseTests();
   renderCaseTests();
   const msg=document.getElementById('taskRefreshMsg');
   if(msg) msg.innerHTML='<div class="success">Test savollari yangilandi.</div>';
  };
 }
 studentForm.addEventListener('submit',calculate);
 resetStudentBtn.onclick=()=>{
  studentForm.reset();
  studentResult.innerHTML='';
  currentResult=null;
  exportStudentWordBtn.disabled=true;
  exportStudentExcelBtn.disabled=true;
 };
 exportStudentWordBtn.onclick=exportWordReport;
 exportStudentExcelBtn.onclick=exportExcelReport;
}
document.addEventListener('DOMContentLoaded',initStudent);
