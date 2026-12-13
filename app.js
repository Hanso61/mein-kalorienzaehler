const TARGET=2050; const $=id=>document.getElementById(id);
const today=()=>new Date().toISOString().slice(0,10);
let data=JSON.parse(localStorage.getItem('mkt-data')||'{}');
if(!data[today()]) data[today()]=[];
let weights=JSON.parse(localStorage.getItem('mkt-weights')||'[]');
function save(){localStorage.setItem('mkt-data',JSON.stringify(data))}
function num(id){return Math.max(0,Number($(id).value)||0)}
function totals(){return data[today()].reduce((a,m)=>{['kcal','sugar','protein','carbs','fat','fiber'].forEach(k=>a[k]+=Number(m[k])||0);return a},{kcal:0,sugar:0,protein:0,carbs:0,fat:0,fiber:0})}
function fmt(n){return (Math.round(n*10)/10).toLocaleString('de-DE')}
function render(){
 const t=totals(); $('dateLabel').textContent=new Date().toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'});
 $('calories').textContent=fmt(t.kcal);$('remaining').textContent=fmt(Math.max(0,TARGET-t.kcal));
 $('sugar').textContent=fmt(t.sugar)+' g';$('protein').textContent=fmt(t.protein)+' g';$('carbs').textContent=fmt(t.carbs)+' g';$('fat').textContent=fmt(t.fat)+' g';
 $('calorieBar').style.width=Math.min(100,t.kcal/TARGET*100)+'%';
 $('calorieRing').style.borderRightColor=t.kcal>TARGET?'#c16a42':'#218264';
 const list=$('mealList');list.innerHTML='';
 if(!data[today()].length){list.innerHTML='<p class="muted">Noch keine Mahlzeiten eingetragen.</p>'}
 data[today()].forEach((m,i)=>{const el=document.createElement('div');el.className='meal';el.innerHTML=`<div><strong>${escapeHtml(m.name)}</strong><small>Zucker ${fmt(m.sugar)} g · Eiweiß ${fmt(m.protein)} g · KH ${fmt(m.carbs)} g · Fett ${fmt(m.fat)} g</small></div><div class="meal-right"><b>${fmt(m.kcal)} kcal</b><button class="delete" data-i="${i}">Löschen</button></div>`;list.appendChild(el)});
 document.querySelectorAll('.delete').forEach(b=>b.onclick=()=>{data[today()].splice(Number(b.dataset.i),1);save();render()});
 const latest=weights.at(-1)?.weight??85;$('currentWeight').textContent=fmt(latest)+' kg';
 const lost=85-latest;$('weightBar').style.width=Math.max(0,Math.min(100,lost/10*100))+'%';
 $('weightMessage').textContent=latest<=75?'Ziel erreicht – stark gemacht!':`Noch ${fmt(Math.max(0,latest-75))} kg bis zu deinem Ziel.`;
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
$('mealForm').addEventListener('submit',e=>{e.preventDefault();const m={name:$('mealName').value.trim(),kcal:num('kcal'),sugar:num('sugarInput'),protein:num('proteinInput'),carbs:num('carbsInput'),fat:num('fatInput'),fiber:num('fiberInput')};if(!m.name)return;data[today()].push(m);save();$('mealForm').reset();$('photoPreview').classList.add('hidden');render()});
$('mealPhoto').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;$('photoPreview').src=URL.createObjectURL(f);$('photoPreview').classList.remove('hidden')});
$('clearDay').onclick=()=>{if(confirm('Alle Mahlzeiten von heute löschen?')){data[today()]=[];save();render()}};
$('saveWeight').onclick=()=>{const w=Number($('weightInput').value);if(w>=30&&w<=300){weights.push({date:today(),weight:w});localStorage.setItem('mkt-weights',JSON.stringify(weights));$('weightInput').value='';render()}};
render();
if('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('./sw.js');
let deferredPrompt;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;$('installBtn').classList.remove('hidden')});
$('installBtn').onclick=async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$('installBtn').classList.add('hidden')};