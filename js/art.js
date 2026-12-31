const ART={"1f330":"img/e_1f330.webp","1f331":"img/e_1f331.webp","1f332":"img/e_1f332.webp","1f333":"img/e_1f333.webp","1f338":"img/e_1f338.webp","1f33f":"img/e_1f33f.webp","1f343":"img/e_1f343.webp","1f345":"img/e_1f345.webp","1f389":"img/e_1f389.webp","1f3a7":"img/e_1f3a7.webp","1f3a8":"img/e_1f3a8.webp","1f3af":"img/e_1f3af.webp","1f3b2":"img/e_1f3b2.webp","1f3c5":"img/e_1f3c5.webp","1f3c6":"img/e_1f3c6.webp","1f3e0":"img/e_1f3e0.webp","1f3eb":"img/e_1f3eb.webp","1f451":"img/e_1f451.webp","1f4a4":"img/e_1f4a4.webp","1f4aa":"img/e_1f4aa.webp","1f4be":"img/e_1f4be.webp","1f4c5":"img/e_1f4c5.webp","1f4c6":"img/e_1f4c6.webp","1f4ca":"img/e_1f4ca.webp","1f4d6":"img/e_1f4d6.webp","1f4da":"img/e_1f4da.webp","1f4f2":"img/e_1f4f2.webp","1f4f8":"img/e_1f4f8.webp","1f508":"img/e_1f508.webp","1f525":"img/e_1f525.webp","1f5bc":"img/e_1f5bc.webp","1f5d3":"img/e_1f5d3.webp","1f9ee":"img/e_1f9ee.webp","1f9f0":"img/e_1f9f0.webp","23f1":"img/e_23f1.webp","23f3":"img/e_23f3.webp","26a1":"img/e_26a1.webp","2705":"img/e_2705.webp","2728":"img/e_2728.webp","2753":"img/e_2753.webp","2b50":"img/e_2b50.webp"};
const ART_RE=/([\u23F1\u23F3\u2705\u2728\u2753\u26A1\u2B50]|\uD83C[\uDF00-\uDFFF]|\uD83D[\uDC00-\uDDFF])\uFE0F?/g;
const artKey=s=>s.codePointAt(0).toString(16);
const ART_IMG={};
for(const k in ART){ART_IMG[k]=new Image();ART_IMG[k].src=ART[k];}
(()=>{
  const SKIP={SCRIPT:1,STYLE:1,OPTION:1,TEXTAREA:1,TITLE:1};
  function swap(node){
    const p=node.parentNode;
    if(!p||SKIP[p.nodeName])return;
    const s=node.nodeValue;
    ART_RE.lastIndex=0;
    let m,last=0,frag=null;
    while((m=ART_RE.exec(s))){
      const src=ART[artKey(m[1])];
      if(!src)continue;
      if(!frag)frag=document.createDocumentFragment();
      if(m.index>last)frag.appendChild(document.createTextNode(s.slice(last,m.index)));
      const i=document.createElement("img");
      i.className="em";
      i.src=src;
      i.alt=m[0];
      i.draggable=false;
      frag.appendChild(i);
      last=m.index+m[0].length;
    }
    if(!frag)return;
    if(last<s.length)frag.appendChild(document.createTextNode(s.slice(last)));
    p.replaceChild(frag,node);
  }
  function walk(n){
    if(n.nodeType===3){swap(n);return;}
    if(n.nodeType!==1||SKIP[n.nodeName])return;
    const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);
    const list=[];
    while(w.nextNode())list.push(w.currentNode);
    list.forEach(swap);
  }
  new MutationObserver(rs=>{
    for(const r of rs){
      if(r.type==="characterData")swap(r.target);
      else r.addedNodes.forEach(walk);
    }
  }).observe(document.body,{childList:true,subtree:true,characterData:true});
  walk(document.body);
})();
function artCanvas(g){
  const fill=g.fillText.bind(g);
  g.fillText=(text,x,y,max)=>{
    const s=String(text);
    ART_RE.lastIndex=0;
    const parts=[];
    let m,last=0;
    while((m=ART_RE.exec(s))){
      const im=ART_IMG[artKey(m[1])];
      if(!im||!im.complete||!im.naturalWidth)continue;
      if(m.index>last)parts.push(s.slice(last,m.index));
      parts.push(im);
      last=m.index+m[0].length;
    }
    if(!parts.length){
      if(max===undefined)fill(s,x,y);else fill(s,x,y,max);
      return;
    }
    if(last<s.length)parts.push(s.slice(last));
    const px=parseFloat((/([\d.]+)px/.exec(g.font)||[0,16])[1]);
    const size=px*1.18;
    const widths=parts.map(p=>typeof p==="string"?g.measureText(p).width:size);
    const total=widths.reduce((a,b)=>a+b,0);
    const align=g.textAlign;
    let cur=align==="center"?x-total/2:align==="right"||align==="end"?x-total:x;
    g.textAlign="left";
    parts.forEach((p,i)=>{
      if(typeof p==="string")fill(p,cur,y);
      else g.drawImage(p,cur,y-size*0.86,size,size);
      cur+=widths[i];
    });
    g.textAlign=align;
  };
}
