const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const today = new Date(); today.setHours(0,0,0,0);
const plan = [
["2026-12-28","AL","Vocabulary Modules 2 & 3","AL","Present Perfect Simple vs. Progressive","AL","Novel: Chapters 1–3","OL","Units 1–2"],
["2026-12-29","AL","Remaining grammar topics and exercises","AL","Novel: Chapters 4–6","OL","Units 3–4","2nd Language","Vocabulary and grammar revision"],
["2026-12-30","AL","Novel: Chapters 7–10","AL","O.L. Units 1–3","OL","Units 5–6","2nd Language","Quick revision"],
["2026-12-31","AL","O.L. Units 4–6 and Story Chapters 1–3","AL","Opinion essay","OL","Story Chapters 1–3","AL","Solve part of the 38-page practice sheet"],
["2027-01-01","AL","Story Chapters 4–6","AL","Descriptive and Narrative essays","AL","Solve practice-sheet questions","OL","Story Chapters 4–6"],
["2027-01-02","AL","Finish practice sheet and correct mistakes","AL","Solve 2 model exams","OL","Quick full-course revision","2nd Language","Final revision"],
["2027-01-03","English AL","Exam-day vocabulary, grammar, novel and writing review"],
["2027-01-04","2nd Language","Exam-day quick vocabulary and grammar review"],
["2027-01-05","Arabic","Solve 2 Al-Adwaa book exams","Social Studies","Solve 2 El-Emtehan book exams","Science","Solve 1 El-Moasser book exam","Religion","Solve 2 model exams"],
["2027-01-06","Arabic","Solve 1 Al-Adwaa book exam","Math","Solve 2 El-Moasser book exams","Social Studies","Solve 2 El-Emtehan book exams","OL","Grammar revision"],
["2027-01-07","Science","Solve 2 El-Moasser book exams","Social Studies","Solve 2 El-Emtehan book exams","Arabic","Solve 2 model exams","OL","Units revision"],
["2027-01-08","Arabic","Solve 2 Al-Adwaa book exams","Math","Solve 2 El-Moasser book exams","Social Studies","Solve 2 El-Emtehan book exams","Religion","Solve 2 model exams"],
["2027-01-09","Science","Solve 2 El-Moasser book exams","Arabic","Solve 1 Al-Adwaa book exam","Math","Solve 2 El-Moasser book exams","OL","Story revision"],
["2027-01-10","Social Studies","Solve 2 El-Emtehan book exams","Arabic","Solve 2 Al-Adwaa book exams","Science","Solve 2 model exams","Religion","Solve 2 model exams"],
["2027-01-11","Math","Solve 2 El-Moasser book exams","Social Studies","Solve 2 El-Emtehan book exams","Arabic","Solve 2 model exams","OL","Writing revision"],
["2027-01-12","Math","Solve 2 El-Moasser book exams","Science","Solve 1 El-Moasser book exam","Social Studies","Solve 2 model exams","OL","Solve 1 model exam and correct it"],
["2027-01-13","Religion","Solve 3 model exams","Arabic","Solve 2 model exams","Social Studies","Solve 2 model exams","Art","Review the full syllabus","ALL","Review mistakes from practice"],
["2027-01-14","Religion","Final revision before exam","Art","Final revision before exam","Arabic","Review full syllabus after exams"],
["2027-01-15","Arabic","Solve 2 model exams and correct mistakes","Social Studies","Review syllabus and solve 1 model exam"],
["2027-01-16","Arabic","Exam day: quick final review","Social Studies","Review maps, dates and key information after exam"],
["2027-01-17","Social Studies","Exam day: final review","OL","Grammar, Units 1–6, Story and Writing revision"],
["2027-01-18","English OL","Exam day: final revision","Math","Review formulas and solve 2 model exams","Computer","Review syllabus"],
["2027-01-19","Math","Solve 2 model exams and review mistakes","Computer","Review terms and solve practice questions"],
["2027-01-20","Math","Exam-day formula review","Computer","Exam-day syllabus review","Science","Review syllabus and solve 3 model exams after exams"],
["2027-01-21","Science","Final review: definitions, laws, diagrams and mistakes"]
];
const exams=[["3 JAN","English AL","9:00 – 11:00"],["4 JAN","2nd Language","9:00 – 10:30"],["14 JAN","Religion + Art","9:00 – 10:30 / 11:00"],["16 JAN","Arabic","9:00 – 11:30"],["17 JAN","Social Studies","9:00 – 11:00"],["18 JAN","English OL","9:00 – 11:00"],["20 JAN","Math + Computer","9:00 – 11:00 / 11:30"],["21 JAN","Science","9:00 – 11:00"]];
const bookData=[["Arabic · Al-Adwaa",15,7,"Arabic"],["Science · El-Moasser",10,5,"Science"],["Math · El-Moasser",15,5,"Math"],["Social Studies · El-Emtehan",15,1,"Social Studies"]];
const modelData=[["Arabic",21,2],["Science",21,0],["Math",21,0],["Social Studies",21,0],["Religion",21,0],["English OL",21,2]];
let mode="login", currentUser=null, data=null, toastTimer;
const keyFor=u=>"examflow_data_"+u.toLowerCase();
const usersKey="examflow_users";
function getUsers(){try{return JSON.parse(localStorage.getItem(usersKey)||"{}")}catch{return {}}}
async function hash(s){const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("")}
function defaultData(){return {checks:{},books:bookData.map(x=>x[2]),models:modelData.map(x=>x[2])}}
function save(){localStorage.setItem(keyFor(currentUser),JSON.stringify(data));renderStats()}
function showToast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2100)}
function setMode(m){mode=m;$$(".auth-tab").forEach(b=>b.classList.toggle("active",b.dataset.mode===m));$("#authSubmit").innerHTML=m==="login"?'Log in <span>→</span>':'Create account <span>→</span>';$("#authError").textContent="";$("#password").autocomplete=m==="login"?"current-password":"new-password"}
$$(".auth-tab").forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.mode)));
$("#authForm").addEventListener("submit",async e=>{e.preventDefault();const u=$("#username").value.trim(),p=$("#password").value;const users=getUsers(),h=await hash(p);if(mode==="register"){if(u.length<3||p.length<4){$("#authError").textContent="Use at least 3 characters for username and 4 for password.";return}if(users[u.toLowerCase()]){$("#authError").textContent="This username already exists.";return}users[u.toLowerCase()]={username:u,hash:h};localStorage.setItem(usersKey,JSON.stringify(users));currentUser=u;data=defaultData();save();enterApp()}else{if(!users[u.toLowerCase()]||users[u.toLowerCase()].hash!==h){$("#authError").textContent="Incorrect username or password.";return}currentUser=users[u.toLowerCase()].username;try{data=JSON.parse(localStorage.getItem(keyFor(currentUser)))||defaultData()}catch{data=defaultData()}enterApp()}});
function enterApp(){$("#authScreen").classList.add("hidden");$("#app").classList.remove("hidden");$("#sideUsername").textContent=currentUser;$("#userAvatar").textContent=currentUser[0].toUpperCase();renderAll();showView("overview")}
$("#logoutBtn").addEventListener("click",()=>{currentUser=null;data=null;$("#app").classList.add("hidden");$("#authScreen").classList.remove("hidden");$("#password").value="";$("#username").value="";setMode("login")});
function showView(v){$$(".view").forEach(x=>x.classList.add("hidden"));$("#"+v+"View").classList.remove("hidden");$$(".nav-item").forEach(x=>x.classList.toggle("active",x.dataset.view===v));$("#pageTitle").textContent=({overview:"Overview",daily:"Daily checklist",books:"External books",models:"Model exams"})[v];if(v==="daily")renderDaily();if(v==="books")renderCounters("books");if(v==="models")renderCounters("models");}
$$(".nav-item").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
$$("[data-goto]").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.goto)));
function allTasks(){let arr=[];plan.forEach((row,idx)=>{let date=row[0];for(let i=1;i<row.length;i+=2)arr.push({id:date+"_"+(i-1),date,subject:row[i],task:row[i+1],idx})});return arr}
function renderAll(){renderExams();renderFilter();renderDaily();renderCounters("books");renderCounters("models");renderStats();renderToday()}
function renderExams(){$("#examGrid").innerHTML=exams.map((e,i)=>`<div class="exam-card ${i===0?"next":""}"><div class="exam-date">${e[0]}</div><b>${e[1]}</b><small>${e[2]}</small></div>`).join("")}
function renderFilter(){const sel=$("#dayFilter");sel.innerHTML=plan.map((r,i)=>`<option value="${r[0]}">${new Date(r[0]+"T12:00:00").toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"})}</option>`).join("");let d=new Date();let iso=d.toISOString().slice(0,10);if(plan.some(r=>r[0]===iso))sel.value=iso;else sel.value=plan[0][0];sel.onchange=renderDaily}
function renderDaily(){if(!data)return;const date=$("#dayFilter").value||plan[0][0];const tasks=allTasks().filter(t=>t.date===date);const done=tasks.filter(t=>data.checks[t.id]).length;$("#dayProgressText").textContent=`${done} of ${tasks.length} completed` ;$("#dayProgressBar").style.width=(tasks.length?done/tasks.length*100:0)+"%";let groups={};tasks.forEach(t=>(groups[t.subject]??=[]).push(t));$("#dailyTaskList").innerHTML=Object.entries(groups).map(([s,ts])=>`<div class="task-group"><h4>${s}</h4>${ts.map(t=>`<label class="task-row ${data.checks[t.id]?"done":""}"><input type="checkbox" data-task="${t.id}" ${data.checks[t.id]?"checked":""}><span>${t.task}</span></label>`).join("")}</div>`).join("")||'<div class="panel">No tasks planned for this day.</div>';$$("[data-task]").forEach(c=>c.addEventListener("change",()=>{data.checks[c.dataset.task]=c.checked;save();renderDaily();renderToday()}))}
function renderToday(){if(!data)return;let d=new Date().toISOString().slice(0,10);if(!plan.some(r=>r[0]===d))d=plan[0][0];const ts=allTasks().filter(t=>t.date===d).slice(0,4);$("#todayTasks").innerHTML=ts.map(t=>`<label class="today-row"><input type="checkbox" data-today="${t.id}" ${data.checks[t.id]?"checked":""}><span>${t.subject}: ${t.task}</span></label>`).join("")||"<p class='muted'>No tasks for today.</p>";$$("[data-today]").forEach(c=>c.addEventListener("change",()=>{data.checks[c.dataset.today]=c.checked;save();renderToday();renderDaily()}))}
function renderCounters(type){if(!data)return;const arr=type==="books"?bookData:modelData;const values=data[type];$("#"+(type==="books"?"bookCounters":"modelCounters")).innerHTML=arr.map((x,i)=>{let name=x[0],total=x[1],val=values[i];return `<div class="counter-card"><h4>${name}</h4><p>${type==="books"?"External book exams completed":"Model exams completed"}</p><div class="counter-line"><div class="counter-number">${val}<small> / ${total}</small></div><div class="counter-actions"><button data-counter="${type}" data-index="${i}" data-delta="-1" ${val===0?"disabled":""}>−</button><button class="plus" data-counter="${type}" data-index="${i}" data-delta="1" ${val===total?"disabled":""}>+</button></div></div><div class="progress-track"><div class="progress-fill ${type==="books"?"blue-fill":"purple-fill"}" style="width:${val/total*100}%"></div></div></div>`}).join("");$$(`[data-counter="${type}"]`).forEach(b=>b.addEventListener("click",()=>{let i=+b.dataset.index;data[type][i]=Math.max(0,Math.min(arr[i][1],data[type][i]+Number(b.dataset.delta)));save();renderCounters(type);showToast("Progress updated")}))}
function renderStats(){if(!data)return;let tasks=allTasks(),done=tasks.filter(t=>data.checks[t.id]).length;let b=data.books.reduce((a,v)=>a+v,0),bt=bookData.reduce((a,v)=>a+v[1],0),m=data.models.reduce((a,v)=>a+v,0),mt=modelData.reduce((a,v)=>a+v[1],0);$("#taskStat").textContent=done;$("#taskSub").textContent=`of ${tasks.length} planned tasks`;$("#taskProgress").style.width=done/tasks.length*100+"%";$("#bookStat").textContent=b;$("#bookProgress").style.width=b/bt*100+"%";$("#modelStat").textContent=m;$("#modelProgress").style.width=m/mt*100+"%"}
$("#resetBtn").addEventListener("click",()=>{if(confirm("Reset all checklist and exam-counter progress for this account?")){data=defaultData();save();renderAll();showToast("Progress reset")}});
$("#todayLabel").textContent=new Date().toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long"}).toUpperCase();
