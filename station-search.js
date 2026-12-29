(() => {
 const get = id => document.getElementById(id);
 const form = document.querySelector('form');
 const cards = [...document.querySelectorAll('[data-name]')];
 const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, '');
 const fmt = x => x < 0.1 ? 'under 0.1' : x.toLocaleString('en-US',{maximumFractionDigits:1});
 function render(){
   const value = id => get(id).valueAsNumber;
   const watts = value('watts'), hours = value('hours'), eff = value('eff')*value('charge')/100;
   const valid = form.checkValidity();
   const query = norm(get('search')?.value || '');
   function compare(wh,max) {
     if (!valid) return ['Check inputs','Enter positive values and percentages from 1 to 100.',false];
     if (watts > max) return ['Over AC rating','Reduce the simultaneous load before estimating runtime.',false];
     const {runtime} = estimate(wh,eff,watts,hours);
     const meets = runtime >= hours;
     const label = meets ? 'Meets the energy target' : 'Below the energy target';
     return [fmt(runtime)+' h estimated',label+(watts===max?' · No spare AC capacity':''),meets];
   }
   if(get('summary')){
     const [duration,detail] = compare(+form.dataset.main,+form.dataset.cap);
     const title = document.createElement('strong');
     title.textContent = duration;
     get('summary').replaceChildren(title,detail);
   }
   let count=0;
   for (const card of cards){
     const [duration,detail,meets] = compare(+card.dataset.wh,+card.dataset.limit);
     card.hidden = !norm(card.dataset.name).includes(query) || (valid && !meets && !!get('fits')?.checked);
     card.classList.toggle('miss',!meets);
     card.querySelector('.metric').textContent=duration;
     card.querySelector('.fit').textContent=detail;
     if (!card.hidden) count++;
   }
   if (get('count')){
     get('count').textContent=count+' of '+cards.length+' stations';
     get('hint').textContent=!valid?'Check the load, charge, usable share and target hours.':!count?'Try another model name or reset the filters.':'Estimates use your current settings. Check each outlet, startup demand and voltage separately.';
   }
 }
 form.addEventListener('submit',e=>e.preventDefault());
 form.addEventListener('input',render);
 form.addEventListener('reset',()=>queueMicrotask(render));
 render();
})();
