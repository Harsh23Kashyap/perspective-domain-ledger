export function inspect(beta,k,M){
 if(beta.length!==4||beta.some(x=>!Number.isInteger(x)||x< -2||x>2)||![1,2,3,4].includes(k)||![.5,1,2].includes(M))throw Error('Choose four integer coefficients from −2 to 2, k from 1 to 4, and a listed box limit.');
 const abs=beta.map(Math.abs),sorted=[...abs].sort((a,b)=>b-a);let sum=abs.reduce((a,b)=>a+b,0),raw=0;
 for(let j=0;j<k;j++){const avg=sum/(k-j);if(avg>=sorted[j]){raw+=.5*(k-j)*avg*avg;break;}raw+=.5*sorted[j]*sorted[j];sum-=sorted[j];}
 const box=Math.max(...abs)<=M,budget=abs.reduce((a,b)=>a+b,0)<=k*M;
 if(!box||!budget)return {raw,value:null,box,budget,status:'infeasible',allocation:null};
 const positive=sorted.filter(x=>x>0);let z;
 if(positive.length<=k)z=abs.map(x=>Number(x>0));
 else{let tau=0;for(let m=0;m<k;m++){tau=positive.slice(m).reduce((a,b)=>a+b,0)/(k-m);if((m===0||positive[m-1]>=tau)&&positive[m]<=tau)break;}z=abs.map(x=>Math.min(1,x/tau));}
 return {raw,value:raw,box,budget,status:'feasible',allocation:z};
}
