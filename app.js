const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const storeKey="ruta1071-progress-v1";
let stats=JSON.parse(localStorage.getItem(storeKey)||'{"attempts":0,"correct":0,"bestStreak":0,"mistakes":[]}');
let session=[],answers=[],bookmarks=new Set(),current=0,seconds=0,ticker=null,mode="test";
const topics=[...new Set(QUESTION_BANK.map(q=>q.topic))];

function shuffle(a){return [...a].sort(()=>Math.random()-.5)}
function save(){localStorage.setItem(storeKey,JSON.stringify(stats));renderStats()}
function renderStats(){
  const accuracy=stats.attempts?Math.round(stats.correct/stats.attempts*100):0;
  $("#mastery").textContent=accuracy+"%"; $("#mastery-bar").style.width=accuracy+"%";
  $("#answered-stat").textContent=stats.attempts; $("#accuracy-stat").textContent=stats.attempts?accuracy+"%":"—"; $("#streak-stat").textContent=stats.bestStreak;
}
function renderTopics(){
  $("#topic-list").innerHTML=topics.map((t,i)=>`<div class="topic"><b>${t}</b><span>${String(i+1).padStart(2,"0")}</span></div>`).join("");
}
function show(id){["home-view","exam-view","results-view"].forEach(v=>$("#"+v).classList.toggle("hidden",v!==id));$(".mode-grid").classList.toggle("hidden",id!=="home-view");$(".topics").classList.toggle("hidden",id!=="home-view");$(".official-note").classList.toggle("hidden",id!=="home-view");window.scrollTo({top:0,behavior:"smooth"})}
function start(which){
  mode=which;
  if(which==="cases")session=shuffle(CASE_BANK);
  else if(which==="mistakes"){session=shuffle(QUESTION_BANK.filter(q=>stats.mistakes.includes(q.id)));if(!session.length){alert("Aún no tienes preguntas falladas. Haz primero un test.");return}}
  else session=shuffle(QUESTION_BANK).slice(0,Math.min(20,QUESTION_BANK.length));
  answers=Array(session.length).fill(null);bookmarks=new Set();current=0;seconds=0;clearInterval(ticker);ticker=setInterval(()=>{seconds++;renderTime()},1000);
  $("#exam-mode").textContent=which==="cases"?"Casos prácticos":which==="mistakes"?"Repaso de fallos":"Simulacro teórico";show("exam-view");renderQuestion();
}
function renderTime(){const m=Math.floor(seconds/60),s=seconds%60;$("#timer").textContent=`${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`}
function renderQuestion(){
  const q=session[current],letters="ABCDEFGH";
  $("#exam-title").textContent=`Pregunta ${current+1} de ${session.length}`;$("#exam-progress").style.width=((current+1)/session.length*100)+"%";$("#question-topic").textContent=q.topic;$("#question-text").textContent=q.q;
  $("#case-context").textContent=q.context||"";$("#case-context").classList.toggle("hidden",!q.context);$("#bookmark").textContent=(bookmarks.has(current)?"★":"☆")+" Marcar";
  $("#answers").innerHTML=q.a.map((a,i)=>`<button class="answer ${answers[current]===i?'selected':''}" data-answer="${i}"><span>${letters[i]}</span>${a}</button>`).join("");
  $$('[data-answer]').forEach(b=>b.onclick=()=>{answers[current]=+b.dataset.answer;renderQuestion()});
  $("#prev-question").disabled=current===0;$("#next-question").classList.toggle("hidden",current===session.length-1);$("#finish-exam").classList.toggle("hidden",current!==session.length-1);
  $("#question-nav").innerHTML=session.map((_,i)=>`<button data-jump="${i}" class="${i===current?'active':''} ${answers[i]!==null?'done':''}">${i+1}</button>`).join("");$$('[data-jump]').forEach(b=>b.onclick=()=>{current=+b.dataset.jump;renderQuestion()});
}
function finish(){
  clearInterval(ticker);let correct=0,wrong=0,blank=0,streak=0,best=0;
  session.forEach((q,i)=>{if(answers[i]===null)blank++;else if(answers[i]===q.correct){correct++;streak++;best=Math.max(best,streak)}else{wrong++;streak=0;if(!stats.mistakes.includes(q.id))stats.mistakes.push(q.id)}});
  session.forEach((q,i)=>{if(answers[i]===q.correct)stats.mistakes=stats.mistakes.filter(id=>id!==q.id)});
  stats.attempts+=correct+wrong;stats.correct+=correct;stats.bestStreak=Math.max(stats.bestStreak,best);save();
  const net=correct-wrong/3,percent=Math.max(0,Math.round(net/session.length*100));
  $("#result-score").textContent=percent+"%";$("#result-label").textContent=percent>=60?"Ruta despejada.":percent>=40?"Vas por buen camino.":"Toca reforzar.";$("#result-copy").textContent=`Has completado ${session.length} ejercicios en ${Math.floor(seconds/60)} min ${seconds%60} s.`;
  $("#correct-count").textContent=correct;$("#wrong-count").textContent=wrong;$("#blank-count").textContent=blank;$("#net-score").textContent=net.toFixed(2);
  const letters="ABCDEFGH";$("#review-list").innerHTML=session.map((q,i)=>`<article class="review-item ${answers[i]===q.correct?'correct':'wrong'}"><h3>${i+1}. ${q.q}</h3><p>Tu respuesta: ${answers[i]===null?'En blanco':letters[answers[i]]+' · '+q.a[answers[i]]}</p><p><b>Correcta: ${letters[q.correct]} · ${q.a[q.correct]}</b></p><p>Referencia: ${q.law}</p></article>`).join("");show("results-view")
}
$$('[data-start]').forEach(b=>b.onclick=()=>start(b.dataset.start));
$("#prev-question").onclick=()=>{if(current>0){current--;renderQuestion()}};$("#next-question").onclick=()=>{if(current<session.length-1){current++;renderQuestion()}};$("#finish-exam").onclick=finish;
$("#bookmark").onclick=()=>{bookmarks.has(current)?bookmarks.delete(current):bookmarks.add(current);renderQuestion()};
$("#close-exam").onclick=()=>{if(confirm("¿Salir de esta sesión? No se guardarán las respuestas.")){clearInterval(ticker);show("home-view")}};$("#back-home").onclick=()=>show("home-view");
$("#reset-progress").onclick=()=>{if(confirm("¿Borrar todo tu progreso guardado en este dispositivo?")){localStorage.removeItem(storeKey);stats={attempts:0,correct:0,bestStreak:0,mistakes:[]};renderStats()}};
renderTopics();renderStats();renderTime();
