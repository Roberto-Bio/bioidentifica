export const ALPHABET='ABCDEFGH';
export const W=1240,H=1754;
export const CORNERS=[{x:70,y:90},{x:1170,y:90},{x:1170,y:1660},{x:70,y:1660}];
export const ANSWER_RECT={x:86,y:936,w:1068,h:702};
export function label(i){return i<26?String.fromCharCode(65+i):`V${i+1}`}
export function makeId(){return 'p'+Math.random().toString(36).slice(2,10)}
export function seededShuffle(items,seed){const a=items.slice();let s=(seed>>>0)||1;function rnd(){s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/4294967296}for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function generateVersions(project){const {qCount,aCount,vCount,questions,shuffleChoices=false}=project;const n=Number(qCount),m=Number(aCount),v=Number(vCount);if(!Number.isInteger(n)||n<1||n>40)throw Error('O protótipo aceita entre 1 e 40 questões por avaliação.');if(!Number.isInteger(m)||m<2||m>8)throw Error('Selecione entre 2 e 8 alternativas.');if(questions.length<n)throw Error(`O banco precisa ter ao menos ${n} questões completas.`);const bank=questions.map((q,i)=>({...q,id:q.id||`q${i+1}`,options:q.options.slice(0,m)}));for(const q of bank){if(!q.text.trim()||q.options.length<m||q.options.some(x=>!x.trim())||q.answer<0||q.answer>=m)throw Error('Há uma questão incompleta ou sem resposta correta selecionada.');}
const versions=[];let previous='';for(let z=0;z<v;z++){let salt=z+Math.round(Math.random()*1000000),items;for(let tries=0;tries<20;tries++){items=seededShuffle(bank,salt+tries).slice(0,n);const signature=items.map(q=>q.id).join('|');if(signature!==previous||n===1){previous=signature;break;}}const variant=items.map((q,k)=>{if(!shuffleChoices)return{questionId:q.id,text:q.text,options:q.options,answer:q.answer};const choices=seededShuffle(q.options.map((t,i)=>({t,old:i})),salt+k+1);return{questionId:q.id,text:q.text,options:choices.map(x=>x.t),answer:choices.findIndex(x=>x.old===q.answer)};});versions.push({id:label(z),questions:variant});}return versions;}
export function payload(project,version){return `PQR1|${project.id}|${version}|${project.qCount}|${project.aCount}`}
export function parsePayload(t){const a=(t||'').split('|');if(a[0]!=='PQR1'||a.length!==5)return null;return{examId:a[1],version:a[2],qCount:Number(a[3]),aCount:Number(a[4])}}
// Cartão de leitura: os 40% inferiores da última página A4.
// O scanner utiliza exatamente esta geometria (não altere sem ajustar os testes).
export function layout(qCount,aCount){
  const columns=qCount>12?2:1;
  const firstCol=columns===2?Math.ceil(qCount/2):qCount;
  const secondCol=qCount-firstCol;
  const innerLeft=ANSWER_RECT.x+42,innerRight=ANSWER_RECT.x+ANSWER_RECT.w-42;
  const colGap=20, usableW=innerRight-innerLeft;
  const colW=columns===1?usableW:(usableW-colGap)/2;
  const beginY=ANSWER_RECT.y+215, endY=ANSWER_RECT.y+ANSWER_RECT.h-55;
  const maxRows=Math.max(firstCol,secondCol||0);
  const radius=maxRows>15?9:maxRows>11?10:11;
  const cells=[];
  for(let q=0;q<qCount;q++){
    const col=columns===2&&q>=firstCol?1:0;
    const row=col===0?q:q-firstCol;
    const rowsInCol=col===0?firstCol:secondCol;
    const colX=innerLeft+col*(colW+colGap);
    const y=rowsInCol===1?(beginY+endY)/2:beginY+(endY-beginY)*row/(rowsInCol-1);
    const numX=colX+20;
    const optionStart=colX+(columns===1?210:100);
    const optionEnd=colX+colW-40;
    const bubbles=Array.from({length:aCount},(_,a)=>({
      x:optionStart+(aCount===1?0:a*(optionEnd-optionStart)/(aCount-1)),y,radius
    }));
    cells.push({number:q+1,x:colX,y,bubbles,col,numX});
  }
  return{cells,columns,aCount,qCount,markers:CORNERS,firstCol,secondCol,rect:ANSWER_RECT};
}

export function parseQuestions(text,choices=4){const raw=String(text||'').replace(/\r/g,'').replace(/\u00a0/g,' ');const lines=raw.split('\n').map(x=>x.trim()).filter(Boolean);const out=[];let current=null,opt=-1;for(const s of lines){let m=s.match(/^(?:QUESTÃO\s*)?(\d{1,3})\s*[.)-]\s*(.+)/i);if(m&&(+m[1]<=200)){current={id:makeId(),text:m[2],options:[],answer:-1};out.push(current);opt=-1;continue;}m=s.match(/^([A-Ha-h])\s*[).:-]\s*(.+)/);if(m&&current){opt=m[1].toUpperCase().charCodeAt(0)-65;if(opt<choices)current.options[opt]=m[2];continue;}if(current){if(opt>=0&&current.options[opt])current.options[opt]+=' '+s;else current.text+=' '+s;}}
return out.filter(q=>q.text&&q.options.length>=2).map(q=>({...q,options:Array.from({length:choices},(_,i)=>q.options[i]||''),answer:0}));}
export function escapeXml(s){return String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;')}
export function csvEscape(s){return '"'+String(s??'').replace(/"/g,'""')+'"'}
