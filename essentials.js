const form=document.querySelector('#spares');
const answer=document.querySelector('#answer');
const unit=document.querySelector('#unit');
const stock=document.querySelector('#owned');
function showUnit(){
 const loose=unit.value==='cells';
 stock.max=loose?'48000':'2000';
 document.querySelector('#ownedLabel').textContent=loose?'Batteries on hand (0–48,000)':'Sets on hand, total (0–2,000)';
}
unit.addEventListener('change',()=>{
 stock.value='';
 showUnit();
 countSpares();
});
function countSpares(){
 const [lights,cells,sets,owned]=['lights','cells','sets','owned'].map(id=>form.elements.namedItem(id).valueAsNumber);
 if(!form.checkValidity()||![lights,cells,sets,owned].every(Number.isInteger)){
  answer.textContent='Use whole numbers within the limits shown. Enter 0 if you have no spares.';
  return;
 }
 const target=lights*sets, gap=Math.max(0,target-owned);
 if(unit.value==='cells'){
  const needed=Math.max(0,target*cells-owned);
  answer.textContent=needed===0?'You have enough batteries for this target.':needed+' more '+(needed===1?'battery':'batteries')+' needed.';
 }else answer.textContent=gap===0?'You have enough spare sets for this target.':gap+' more '+(gap===1?'set':'sets')+' needed · '+gap*cells+' '+(gap*cells===1?'battery.':'batteries.');
 answer.textContent+=' Your target is '+target+' complete spare '+(target===1?'set':'sets')+' ('+target*cells+(target*cells===1?' cell':' cells')+'), excluding installed batteries.';
}
form.addEventListener('input',countSpares);
form.addEventListener('submit',e=>{e.preventDefault();countSpares()});
form.addEventListener('reset',()=>setTimeout(()=>{showUnit();countSpares()},0));
countSpares();
