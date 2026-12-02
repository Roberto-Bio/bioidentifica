import {W,H,ALPHABET,CORNERS,ANSWER_RECT,layout,payload,escapeXml} from './core.js';

const COLORS={ink:'#172b40',muted:'#526579',border:'#d9e2ea',teal:'#0e7490',pale:'#f4f8fa'};

export function waitForScripts(){const missing=[];if(!window.QRCode)missing.push('QR Code');if(!window.jspdf?.jsPDF)missing.push('PDF');if(!window.JSZip)missing.push('Word/ZIP');return missing;}
export function downloadBlob(blob,name){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);}
export async function qrDataUrl(text){
  if(!window.QRCode)throw Error('Gerador QR não carregado. Verifique sua internet.');
  const host=document.getElementById('qrHidden');host.innerHTML='';
  new window.QRCode(host,{text,width:190,height:190,colorDark:'#000000',colorLight:'#ffffff',correctLevel:window.QRCode.CorrectLevel.M});
  await new Promise(r=>setTimeout(r,100));
  const el=host.querySelector('canvas');if(el)return el.toDataURL('image/png');
  const img=host.querySelector('img');if(img?.src)return img.src;
  throw Error('Não foi possível gerar o QR Code.');
}
function loadImage(src){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;});}
function newCanvas(){const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const c=canvas.getContext('2d');c.fillStyle='#ffffff';c.fillRect(0,0,W,H);return canvas;}
function roundRect(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function textWrap(c,str,maxWidth){
  const lines=[];for(const raw of String(str).split('\n')){let line='';for(const word of raw.split(/\s+/)){
    const next=line?line+' '+word:word;
    if(line&&c.measureText(next).width>maxWidth){lines.push(line);line=word;}else line=next;
  }lines.push(line);}
  return lines;
}
function fittedText(c,text,maxWidth,maxSize=34,minSize=22){let size=maxSize;for(;size>minSize;size--){c.font=`bold ${size}px Arial`;if(c.measureText(text).width<=maxWidth)break;}c.font=`bold ${size}px Arial`;return size;}
function questionMetrics(c,q,index){
  c.font='bold 23px Arial';const title=textWrap(c,q.text,1014);
  c.font='21px Arial';const opts=q.options.map((value,j)=>textWrap(c,`${ALPHABET[j]})  ${value}`,1014));
  const height=title.length*31+opts.reduce((sum,lines)=>sum+lines.length*28+6,0)+34;
  return{title,opts,height,index,q};
}
function header(c,project,version,page){
  c.fillStyle=COLORS.ink;c.fillRect(0,0,W,13);
  c.fillStyle=COLORS.teal;c.fillRect(111,73,8,88);
  fittedText(c,project.title,980,35,25);
  c.fillStyle=COLORS.ink;c.fillText(project.title,140,105);
  c.fillStyle=COLORS.muted;c.font='21px Arial';
  c.fillText(`${project.teacher||'Professor(a)'}   •   MODELO ${version.id}`,140,145);
  c.fillStyle=COLORS.border;c.fillRect(80,173,1080,2);
  c.fillStyle=COLORS.muted;c.font='19px Arial';
  c.fillText(page===1?'Aluno(a): ___________________________________  Turma: __________  Data: ____/____/____':`Continuação da avaliação   •   Modelo ${version.id}`,82,206);
  c.fillStyle=COLORS.muted;c.font='17px Arial';c.fillText('Assinale as respostas na área de marcação da última página.',82,240);
}
function questionBlock(c,item,y){
  const {q,index,title,opts,height}=item;
  c.fillStyle='#e9f4f7';roundRect(c,80,y-28,42,41,10);c.fill();
  c.fillStyle=COLORS.teal;c.font='bold 20px Arial';c.textAlign='center';c.fillText(String(index+1),101,y);
  c.textAlign='left';c.fillStyle=COLORS.ink;c.font='bold 23px Arial';
  let pos=y;for(const line of title){c.fillText(line,140,pos);pos+=31;}
  pos+=3;c.fillStyle='#34485a';c.font='21px Arial';
  for(const lines of opts){for(const line of lines){c.fillText(line,140,pos);pos+=28;}pos+=6;}
  c.fillStyle='#edf1f4';c.fillRect(140,y+height-38,1004,1);
  return y+height;
}
function footer(c,page,pageTotal,version){c.fillStyle=COLORS.muted;c.font='16px Arial';c.textAlign='left';c.fillText(`ProvaQR  •  Modelo ${version.id}`,81,1716);c.textAlign='right';c.fillText(`${page} / ${pageTotal}`,1156,1716);c.textAlign='left';}
function blackMarkers(c){c.fillStyle='#111111';for(const p of CORNERS)c.fillRect(p.x-21,p.y-21,42,42);}
function answerSection(c,project,version,qr){
  const R=ANSWER_RECT,l=layout(project.qCount,project.aCount);
  c.fillStyle='#ffffff';c.strokeStyle='#b6c9d3';c.lineWidth=2;
  roundRect(c,R.x,R.y,R.w,R.h,18);c.fill();c.stroke();
  c.fillStyle=COLORS.teal;c.fillRect(R.x+1,R.y+1,8,115);
  c.drawImage(qr,R.x+28,R.y+27,132,132);
  c.fillStyle=COLORS.ink;c.font='bold 31px Arial';c.fillText('QUADRO DE RESPOSTAS',R.x+186,R.y+56);
  c.font='bold 24px Arial';c.fillText(`MODELO ${version.id}  |  ${project.qCount} questões`,R.x+186,R.y+96);
  c.fillStyle=COLORS.muted;c.font='20px Arial';c.fillText('Pinte completamente apenas uma bolinha por questão.',R.x+186,R.y+132);
  c.fillStyle=COLORS.border;c.fillRect(R.x+30,R.y+174,R.w-60,2);
  c.textAlign='center';c.fillStyle=COLORS.ink;c.font='bold 19px Arial';
  const columnGroups=l.columns===1?[l.cells]:[l.cells.filter(row=>row.col===0),l.cells.filter(row=>row.col===1)];
  for(const group of columnGroups){if(!group.length)continue;const first=group[0];first.bubbles.forEach((p,i)=>c.fillText(ALPHABET[i],p.x,R.y+199));}
  for(const row of l.cells){c.textAlign='right';c.fillStyle=COLORS.ink;c.font='bold 19px Arial';c.fillText(String(row.number).padStart(2,'0'),row.numX+20,row.y+6);
    for(const bubble of row.bubbles){c.beginPath();c.arc(bubble.x,bubble.y,bubble.radius,0,2*Math.PI);c.lineWidth=2.7;c.strokeStyle='#111111';c.stroke();}
  }
  c.textAlign='left';
  c.fillStyle=COLORS.muted;c.font='16px Arial';c.fillText('O QR Code identifica apenas a prova e seu modelo. Não contém o gabarito.',R.x+29,R.y+R.h-22);
}
/** The final sheet has questions in its top section and the 40% answer matrix at the foot. */
export async function composeExam(project,version){
  const qr=await loadImage(await qrDataUrl(payload(project,version.id)));
  const tmp=newCanvas(),m=tmp.getContext('2d');
  const items=version.questions.map((q,index)=>questionMetrics(m,q,index));
  const lastStartY=286, lastEndY=ANSWER_RECT.y-48; // 602 px usable for text
  let lastStart=items.length,lastH=0;
  for(let k=items.length-1;k>=0;k--){if(lastH+items[k].height>lastEndY-lastStartY)break;lastH+=items[k].height;lastStart=k;}
  // Extremely verbose individual item: avoid clipping, show the answer matrix on its own page.
  const early=items.slice(0,lastStart),tail=items.slice(lastStart);
  const groups=[],startY=285,normalBottom=1655;
  let group=[],y=startY;
  for(const item of early){if(group.length&&y+item.height>normalBottom){groups.push(group);group=[];y=startY;}group.push(item);y+=item.height;}
  if(group.length)groups.push(group);
  groups.push(tail); // always final page, even when zero items fit above the matrix
  const pages=groups.map((group,i)=>{
    const page=newCanvas(),c=page.getContext('2d'),isLast=i===groups.length-1;
    header(c,project,version,i+1);
    let position=startY;
    for(const item of group)position=questionBlock(c,item,position);
    if(isLast){blackMarkers(c);answerSection(c,project,version,qr);}
    footer(c,i+1,groups.length,version);
    return page;
  });
  return {pages,lastStart,integrated:true,answerFraction:ANSWER_RECT.h/H};
}
// Kept for callers expecting the list of question pages.
export function questionPages(project,version){throw Error('Use composeExam() para gerar a prova integrada.');}
function paragraph(s,bold=false){const size=bold?24:21;return `<w:p><w:pPr><w:spacing w:after="${bold?95:65}"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="${size}"/>${bold?'<w:b/>':''}</w:rPr><w:t xml:space="preserve">${escapeXml(s)}</w:t></w:r></w:p>`;}
function imageParagraph(rId,docPr){
  const w=10980*635,h=15525*635;
  return `<w:p><w:pPr><w:spacing w:after="0" w:before="0"/></w:pPr><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${w}" cy="${h}"/><wp:docPr id="${docPr}" name="Página diagramada da avaliação"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${docPr}" name="pagina-${docPr}.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rId}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${w}" cy="${h}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
}
/** Image-backed Word preserves registration geometry during printing. */
export async function makeDocx(project,version){
  if(!window.JSZip)throw Error('Biblioteca Word não carregada.');
  const {pages}=await composeExam(project,version),zip=new window.JSZip(),rels=[],body=[];
  pages.forEach((page,index)=>{
    if(index)body.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
    body.push(imageParagraph(`rId${index+1}`,index+1));
    zip.file(`word/media/pagina-${index+1}.png`,page.toDataURL('image/png').split(',')[1],{base64:true});
    rels.push(`<Relationship Id="rId${index+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/pagina-${index+1}.png"/>`);
  });
  body.push('<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="210" w:right="210" w:bottom="210" w:left="210" w:header="0" w:footer="0" w:gutter="0"/></w:sectPr>');
  zip.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');
  zip.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
  zip.file('word/_rels/document.xml.rels',`<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join('')}</Relationships>`);
  zip.file('word/document.xml',`<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><w:body>${body.join('')}</w:body></w:document>`);
  return zip.generateAsync({type:'blob',compression:'DEFLATE'});
}
export async function makePdf(project,version){
  const jsPDF=window.jspdf?.jsPDF;if(!jsPDF)throw Error('Biblioteca PDF não carregada.');
  const pdf=new jsPDF({unit:'mm',format:'a4',compress:true});
  const {pages}=await composeExam(project,version);
  for(let i=0;i<pages.length;i++){if(i)pdf.addPage();pdf.addImage(pages[i].toDataURL('image/jpeg',.91),'JPEG',0,0,210,297);}
  return pdf.output('blob');
}
export async function makeBatch(project,kind,onProgress=()=>{}){
  if(!window.JSZip)throw Error('Biblioteca ZIP não carregada.');
  const zip=new window.JSZip();
  for(let i=0;i<project.versions.length;i++){
    const v=project.versions[i],file=kind==='pdf'?await makePdf(project,v):await makeDocx(project,v);
    zip.file(`Modelo_${v.id}.${kind}`,file);onProgress(i+1,project.versions.length);
  }
  return zip.generateAsync({type:'blob',compression:'DEFLATE'});
}
