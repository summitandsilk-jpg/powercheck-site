function estimate(capacity,efficiency,watts,hours){
  if (![capacity,efficiency,watts,hours].every(x=>Number.isFinite(x)&&x>0)||efficiency>100) return null;
  const usable=capacity*efficiency/100, runtime=usable/watts, required=watts*hours*100/efficiency;
  if (![usable,runtime,required].every(x=>Number.isFinite(x)&&x>0)) return null;
  return {usable,runtime,required};
}
if(typeof module!=='undefined')module.exports=estimate;
