const {chromium}=require('playwright'),fs=require('node:fs'),p=require('node:path'),{pathToFileURL}=require('node:url');
const root=p.resolve(__dirname,'..');
const get=f=>fs.readFileSync(p.join(root,f),'utf8');
const book=JSON.parse(get('book.json'));
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),headless:true,args:['--disable-background-networking','--disable-sync','--no-first-run']});
 try{
 const page=await browser.newPage({offline:true,viewport:{width:1000,height:1180}});
 await page.goto(pathToFileURL(p.join(root,'index.html')).href);
 const content=await page.evaluate(()=>[document.querySelector('h1').outerHTML,document.querySelector('.product-brand-icon').outerHTML,document.querySelector('.art').innerHTML,...['#start',...Array.from(document.querySelectorAll('article')).map(a=>'#'+a.id)].map(sel=>document.querySelector(sel).outerHTML)]);
 const print=await browser.newPage({offline:true,viewport:{width:1000,height:1180}});
 await print.setContent(`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>${book.title} ${book.edition}</title><style>${get('scripts/print.css')}</style></head><body></body></html>`);
 const report=await print.evaluate(async({content,book})=>{
   const [heading,brand,art,...articles]=content;
   const pn=n=>String(n).padStart(2,'0');
   const el=(c,html)=>{const t=document.createElement('section');t.className='page '+c;t.innerHTML=html;document.body.append(t);return t};
   el('cover',`<div class="line">AI 工具实用手册　 /　 FIELD GUIDE　　 1.0</div>${brand}${heading}<p>${book.subtitle}</p>${art}<div class="end"><span>20 篇图文教程　·　23 段可复制内容　·　3 组练习</span><span>Paul090515</span></div>`);
   function sheet(no,tag,html,cl=''){
    return el(cl,`<header><b>Orca　使用说明黑皮书</b><span>${tag}</span></header><div class="body">${html}</div><footer><a href="#toc">返回目录</a><span>FIELD GUIDE　/　1.0</span><b>${pn(no)}</b></footer>`).querySelector('.body');
   }
   const toc=sheet(2,'阅读索引','<h2 id="toc">目录</h2>','toc'),sizes=[];
   for(const [i,html] of articles.entries()){
    const body=sheet(i+3,i===0?'使用方法':i>20?'练习与答案':'实用教程　/　'+pn(i),html,i===0?'intro':'');
    const node=body.firstElementChild;
    if(!i){
     node.querySelectorAll(':scope > a').forEach(a=>a.remove());
     node.insertAdjacentHTML('beforeend',`<aside><b>版本及资料说明</b><p>本书为独立编写的使用指南。资料核对日期为 ${book.checked}，实际入口和使用条件可能改变。各篇末尾的官方参考均可点击。</p><a href="${book.url}">在线阅读</a><a href="${book.url}examples/check.html">借还核对表</a></aside>`);
    }
    if(node.querySelector('.sample')){
      const link=document.createElement('a');link.href=book.url+'#ch-13';link.textContent='在线查看参考交接单 ↗';
      node.querySelector('.sample').replaceWith(link);
    }
    node.querySelectorAll('details').forEach(d=>d.open=true);
    node.querySelectorAll('a.calc').forEach(a=>a.href=book.url+'examples/check.html');
    const no=i===0?'序章':i>20?'练习 '+pn(i-20):'第 '+pn(i)+' 篇';
    toc.insertAdjacentHTML('beforeend',`<a href="#${node.id}"><i>${no}</i>${node.querySelector('h2').textContent}<b>${pn(i+3)}</b></a>`);
   }
   await document.fonts.ready;
   for(const [i,b] of [...document.querySelectorAll('.body')].entries()){
    if(i){
     let size=i===1?19:i>21?18:17.5;
     do{b.style.fontSize=size+'px';if(b.offsetHeight<=985)break;size-=.25}while(size>=14.25);
     sizes.push(size);
    }
    if(b.offsetHeight>989||b.scrollWidth>b.clientWidth+1)throw Error('排版越界，第'+(i+2)+'页，高 '+b.offsetHeight);
   }
   return {pages:document.querySelectorAll('.page').length,minSize:Math.min(...sizes),maxSize:Math.max(...sizes),diagrams:document.querySelectorAll('figure').length};
 },{content,book});
 console.log(report);
 await print.pdf({path:p.join(root,'Orca使用说明黑皮书.pdf'),preferCSSPageSize:true,printBackground:true,tagged:true,outline:true});
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
