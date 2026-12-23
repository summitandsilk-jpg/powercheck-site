const el=id=>document.getElementById(id), form=document.querySelector('form'), num=id=>el(id).valueAsNumber;
const showNum=x=>x>0&&x<.1?'<0.1':x.toLocaleString('en-US',{maximumFractionDigits:1});
function runtime(){
 const out=el('result'), r=estimate(num('wh'),num('eff'),num('watts'),num('hours'));
 if(!form.checkValidity()||!r){document.querySelectorAll('[data-wh]').forEach(a=>a.textContent='Check inputs above');out.textContent='Enter positive values. Usable share must be 1–100%.';return}
 out.replaceChildren();
 let title=document.createElement('strong');title.textContent=showNum(r.runtime)+' hours estimated';out.append(title);
 out.append(showNum(r.usable)+' Wh usable. For '+showNum(num('hours'))+' hours, allow at least '+Math.ceil(r.required)+' Wh of rated capacity under these assumptions.');
 document.querySelectorAll('[data-wh]').forEach(a=>{
 const m=estimate(+a.dataset.wh,num('eff'),num('watts'),1);
 a.textContent=num('watts')>+a.dataset.limit?'Over continuous AC rating':showNum(m.runtime)+' h estimated';
 });
}
if(el('result')){
 const params=new URLSearchParams(location.search);
 if(params.has('wh')&&Number(params.get('wh'))>0)el('wh').value=Number(params.get('wh'));
 form.oninput=runtime;runtime()
}
form.onsubmit=e=>e.preventDefault();
if(el('report')){
 let report='';
 function refresh(){
 const actions=[...document.querySelectorAll('.actions button')],out=el('report');
 const devices=[1,2,3,4].map(n=>({name:el('name'+n).value.trim(),w:num('w'+n),h:num('h'+n)})).filter(x=>x.name||!isNaN(x.w)||!isNaN(x.h));
 const valid=form.checkValidity()&&devices.length&&devices.every(x=>x.name&&x.w>0&&x.h>0);
 actions.forEach(b=>b.disabled=!valid);
 if(!valid){report='';out.textContent='Complete all three fields for each device, or clear the whole row.';return}
 const energy=devices.reduce((s,x)=>s+x.w*x.h,0),peak=devices.reduce((s,x)=>s+x.w,0),usable=num('wh')*num('eff')/100;
 const checks=[[energy<=usable,'Add usable energy or reduce device hours.'],[peak<=num('max'),'Reduce the simultaneous load or check a higher continuous output rating.'],[el('start').checked,'Check startup demand and port compatibility for each device.'],[el('test').checked,'Test the setup with the devices you intend to use.'],[el('shared').checked,'Make sure everyone can find the plan and charging cables.']];
 const gaps=checks.filter(x=>!x[0]).map(x=>'• '+x[1]);
 report=['OutageOtter household backup plan',...devices.map(x=>x.name+' — '+x.w+' W × '+x.h+' h = '+showNum(x.w*x.h)+' Wh'),'','Total energy needed: '+showNum(energy)+' Wh','Estimated usable energy: '+showNum(usable)+' Wh ('+num('wh')+' Wh at '+num('eff')+'%)','Combined running load: '+showNum(peak)+' W / '+num('max')+' W continuous','','Plan readiness: '+(5-gaps.length)+'/5 checks met',...gaps,'','Each check counts once. This score measures planning progress only. Estimates exclude idle draw and assume steady average loads. Verify equipment limits and leave a reserve.'].join('\n');
 out.textContent=report
 }
 form.oninput=refresh;refresh();
 el('print').onclick=()=>window.print();
 el('download').onclick=()=>{let url=URL.createObjectURL(new Blob([report],{type:'text/plain;charset=utf-8'}));let a=document.createElement('a');a.download='OutageOtter-plan.txt';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)};
 el('share').onclick=async()=>{try{if(navigator.share)await navigator.share({title:'OutageOtter plan',text:report});else{await navigator.clipboard.writeText(report);el('notice').textContent='Plan copied.'}}catch(e){if(e.name!=='AbortError')el('notice').textContent='Select the plan text to copy it, or download a copy.'}};
 if(!navigator.share)el('share').textContent='Copy plan'
}

