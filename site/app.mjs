import {inspect} from './model.mjs';
const $=id=>document.getElementById(id);let beta=[1,1,1,1],k=1,M=1,stage=0,state=null,timer=null;
const desktopSummary=$('summary-chart').innerHTML;
const stop=()=>{clearInterval(timer);timer=null;$('play').textContent='Walk through';};
$('coefficients').innerHTML=beta.map((x,i)=>`<div class="coefficient"><label for="b${i}">Coefficient β${i+1}<output id="v${i}">1</output></label><input id="b${i}" type="range" min="-2" max="2" step="1" value="1"></div>`).join('');
function controls(){
 for(const [id,values,current]of [['k-controls',[1,2,3,4],k],['m-controls',[.5,1,2],M]]){
  $(id).innerHTML=values.map(v=>`<button type="button" data-kind="${id}" data-value="${v}" aria-label="${id==='k-controls'?'Allocation budget':'Box limit'} ${v}" aria-pressed="${v===current}">${v}</button>`).join('');
  for(const btn of $(id).querySelectorAll('button'))btn.onclick=()=>{stop();stage=0;if(id==='k-controls')k=Number(btn.dataset.value);else M=Number(btn.dataset.value);for(const b of $(id).querySelectorAll('button'))b.setAttribute('aria-pressed',String(Number(b.dataset.value)===(id==='k-controls'?k:M)));draw();};
 }
}
function draw(){
 const r=inspect(beta,k,M);state={beta:[...beta],k,M,result:r};const total=beta.reduce((s,b)=>s+Math.abs(b),0),max=Math.max(...beta.map(Math.abs));
 for(let i=0;i<4;i++){$('v'+i).textContent=beta[i];$('b'+i).setAttribute('aria-valuetext','Coefficient '+(i+1)+' equals '+beta[i]);}
 $('verdict').textContent=r.status==='infeasible'?'Outside the domain. A finite raw value is not valid here.':'Inside the domain. A feasible allocation exists.';
 const phone=matchMedia('(max-width:760px)').matches,w=phone?360:560,start=phone?65:95,end=w-25,scale=(end-start)/2;
 $('coeff-plot').setAttribute('viewBox',`0 0 ${w} 235`);
 $('coeff-plot').innerHTML=`<text x="${start}" y="17">Magnitude |β|</text><line class="limit" x1="${start+M*scale}" x2="${start+M*scale}" y1="28" y2="210"/><text x="${Math.min(end-55,start+M*scale+4)}" y="229">M = ${M}</text>`+beta.map((b,i)=>`<text x="0" y="${52+i*46}">β${i+1} = ${b}</text><rect class="track" x="${start}" y="${35+i*46}" width="${2*scale}" height="24"/><rect class="${Math.abs(b)>M?'bad':'good'}" x="${start}" y="${35+i*46}" width="${Math.abs(b)*scale}" height="24"/>`).join('');
 $('box').textContent=`${max} ≤ ${M} · ${r.box?'Pass':'Fails'}`;$('budget').textContent=`${total} ≤ ${k*M} · ${r.budget?'Pass':'Fails'}`;
 if(!r.box)$('box').textContent=`${max} > ${M} · Fails`;if(!r.budget)$('budget').textContent=`${total} > ${k*M} · Fails`;
 $('raw').textContent=r.raw.toFixed(4);$('checked').textContent=r.value===null?'Infeasible':r.value.toFixed(4);$('meaning').textContent=r.value===null?'g(β) = +∞; no finite checked value':'Regularizer only, not a solver certificate';
 $('allocation').innerHTML=r.allocation?`<table><caption>Feasible allocation witness z</caption><thead><tr><th scope="col">Coordinate</th><th scope="col">zj</th><th scope="col">|βj| ≤ Mzj</th></tr></thead><tbody>${r.allocation.map((z,i)=>`<tr><th scope="row">${i+1}</th><td>${z.toFixed(4)}</td><td>${Math.abs(beta[i])} ≤ ${(M*z).toFixed(4)}</td></tr>`).join('')}</tbody></table><p>Σz = ${r.allocation.reduce((a,b)=>a+b,0).toFixed(4)} ≤ ${k}. This vector has ${beta.filter(x=>x!==0).length} nonzero coefficients; domain feasibility is separate from k-sparsity.</p>`:'<p>No feasible allocation exists at these limits. Adjust the coefficients, sparsity budget or box limit.</p>';
 const descriptions=[`A coefficient vector has to pass both constraints. Here max |βj| is ${max} and total |βj| is ${total}.`,r.status==='infeasible'?'The unchecked scalar routine still computes a number. The review layer refuses to present it as a valid value of the constrained regularizer.':'The allocation satisfies all bounds and its budget. Evaluating ½Σβj²/zj gives the same value as the unchanged source routine.', 'This establishes the regularizer’s input contract only. A sparse model’s feasibility, objective and safe dual bound require separate checks.'];
 $('explanation').textContent=descriptions[stage];$('step').textContent=`${stage+1} / 3`;
 if(phone){$('summary-chart').setAttribute('viewBox','0 0 360 150');$('summary-chart').innerHTML='<rect x="0" y="5" width="280.32" height="28" class="bad"/><rect x="280.32" y="5" width="79.68" height="28" class="good"/><text x="0" y="66">5,840 outside the domain</text><text x="0" y="100">1,660 feasible</text><text x="0" y="128">Exact agreement on all feasible values</text>';}else{$('summary-chart').setAttribute('viewBox','0 0 800 110');$('summary-chart').innerHTML=desktopSummary;}
}
for(let i=0;i<4;i++)$('b'+i).oninput=()=>{stop();stage=0;beta[i]=Number($('b'+i).value);draw();};
function preset(b,kk,mm){stop();beta=b;k=kk;M=mm;stage=0;for(let i=0;i<4;i++)$('b'+i).value=beta[i];controls();draw();}
$('invalid').onclick=()=>preset([1,1,1,1],1,1);$('valid').onclick=()=>preset([1,-1,1,0],2,2);$('zero').onclick=()=>preset([0,0,0,0],1,.5);
$('controls').onsubmit=e=>e.preventDefault();$('next').onclick=()=>{stop();stage=(stage+1)%3;draw();};$('reset').onclick=()=>{stop();stage=0;draw();};
$('play').onclick=()=>{if(timer){stop();return;}stage=0;draw();if(matchMedia('(prefers-reduced-motion: reduce)').matches){$('explanation').textContent+=' Use Next for static stepping.';return;}$('coeff-plot').scrollIntoView({block:'center',behavior:'instant'});$('play').textContent='Pause';timer=setInterval(()=>{stage++;draw();$('coeff-plot').classList.remove('pulse');void $('coeff-plot').getBoundingClientRect();$('coeff-plot').classList.add('pulse');if(stage===2)stop();},1100);};
window.addEventListener('resize',draw);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});$('theme').onclick=()=>{$('theme').setAttribute('aria-pressed',String(document.body.classList.toggle('dark')));};matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',stop);$('note').addEventListener('focus',stop);new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)stop();},{threshold:.1}).observe($('coeff-plot'));
try{$('note').value=localStorage.getItem('domain-ledger-note')||'';}catch{}
$('save').onclick=()=>{try{localStorage.setItem('domain-ledger-note',$('note').value);$('saved').textContent='Saved in this browser.';}catch{$('saved').textContent='This browser could not save the note. Your text is still here; download a receipt to keep it.';}};
$('clear').onclick=()=>{stop();try{localStorage.removeItem('domain-ledger-note');$('note').value='';$('saved').textContent='Note cleared from this browser.';}catch{$('saved').textContent='This browser could not remove the saved note. Your text is still here.';}};
$('export').onclick=()=>{const body={schema:'domain-ledger/1',kind:'authored regularizer-domain review',...state,note:$('note').value,limits:['Not a sparse model objective or optimality certificate','No solver run in this browser','Raw scalar assumes a valid domain','Grid inputs only']};const url=URL.createObjectURL(new Blob([JSON.stringify(body,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='domain-ledger-receipt.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
controls();draw();
