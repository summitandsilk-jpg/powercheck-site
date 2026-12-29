const form=document.querySelector('#spares');
const answer=document.querySelector('#answer');
function countSpares(){
 const [lights,cells,sets,owned]=['lights','cells','sets','owned'].map(id=>form.elements.namedItem(id).valueAsNumber);
 if(!form.checkValidity()||![lights,cells,sets,owned].every(Number.isInteger)){
  answer.textContent='Use whole numbers within the limits shown. Enter 0 if you have no spare sets.';
  return;
 }
 const target=lights*sets, gap=Math.max(0,target-owned);
 answer.textContent=gap===0?'You have enough spare sets for this target.':gap+' more '+(gap===1?'set':'sets')+' needed · '+gap*cells+' '+(gap*cells===1?'battery.':'batteries.');
 answer.textContent+=' Your target is '+target+' complete spare '+(target===1?'set':'sets')+' ('+target*cells+(target*cells===1?' cell':' cells')+'), excluding installed batteries.';
}
form.addEventListener('input',countSpares);
form.addEventListener('submit',e=>{e.preventDefault();countSpares()});
form.addEventListener('reset',()=>queueMicrotask(countSpares));
countSpares();
