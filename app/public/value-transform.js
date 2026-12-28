// Shared conversion for values, curves and warning thresholds.
export function displayNumber(field,value){
 if(!Number.isFinite(value))return null;
 let number=field.ratio?value*100:value*(field.transform?.multiply??1);
 number+=field.transform?.add??0;
 if(field.deadband&&Math.abs(number)<field.deadband)number=0;
 return Number.isFinite(number)?number:null;
}
