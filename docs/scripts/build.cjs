const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {marked}=require('marked'),{cover,figure,esc}=require('./art.cjs');
process.chdir(path.resolve(__dirname,'..'));
const read=f=>fs.readFileSync(f,'utf8').trim(),write=(f,s)=>fs.writeFileSync(f,s.trim()+'\n');
const book=JSON.parse(read('book.json')),tasks=JSON.parse(read('practice/tasks.json')),intro=read('chapters/00.md');
const {title,edition,subtitle,url,chapters,groups}=book,stem=title.replaceAll(' ','');
const refs=new Map(),catalog=[],pages=[],markdown=[`# ${title} ${edition}\n\n<img src="assets/brand.svg" alt="Orca 图标" width="88" height="88">\n\n${subtitle}\n\n${intro}\n\n[在线阅读](${url}) · [借还核对表](${url}examples/check.html)`];
const src=(file,mime)=>'data:'+mime+';base64,'+fs.readFileSync(file).toString('base64');
const badge=s=>`<div class="kicker">${s}</div>`;
const box=p=>`<div class="prompt"><div class="between"><span>试一试　/　可复制内容</span><button type="button" class="copy" aria-live="polite">复制内容</button></div><pre><code>${esc(p.trim())}</code></pre></div>`;
const back='<a class="back" href="#start">回到导读 ↑</a>';
function add(id,no,name,tag,body,group){
 catalog.push({id,no,name,group});
 pages.push(`<article class="${id.startsWith('ch-')?'chapter':'exercise'}" id="${id}">${badge(tag)}<h2>${esc(name)}</h2>${body}${back}</article>`);
}
write('assets/blackbook.svg',cover());
assert.equal(chapters.length,20);assert.equal(tasks.length,3);
for(const c of chapters){
 const {id,title:name,fig,steps}=c,group=groups.filter(([n])=>Number(id)>=n).at(-1)[1];
 const file='chapters/'+id+'.md',raw=read(file),svg=figure(c);
 assert.equal(raw.split('<!--FIG-->').length,2,file);assert.equal(raw.split('\`\`\`text').length,2,file);
 const [body,links]=raw.split('## 官方参考');
 assert.ok(links&&body.includes('<!--FIG-->'),file);
 for(const [,label,href] of links.matchAll(/\[([^\]]+)\]\((https:\/\/[^\)]+)\)/g)){
   assert.ok(href.startsWith('https://orca.dev/docs') || href.startsWith('https://github.com/stablyai/orca'));
   if(!refs.has(href))refs.set(href,{url:href,label,chapters:[]});
   refs.get(href).chapters.push(id);
 }
 const image=`assets/guide-${id}.svg`;write(image,svg);
 const graph=`<figure>${svg}<div class="smallfig"><b>图 ${id}　${esc(fig)}</b>${steps.map(([a,b])=>`<div><span>${esc(a)}</span><strong>${esc(b)}</strong></div>`).join('')}</div></figure>`;
 let html=marked.parse(body.replace('<!--FIG-->','\n\n<!--FIG-->\n\n').replace(/\`\`\`text\n([\s\S]*?)\`\`\`/g,'\n\n<!--TRY-->\n\n')).replace('<!--FIG-->',graph).replace('<!--TRY-->',()=>box(body.match(/\`\`\`text\n([\s\S]*?)\`\`\`/)[1])).replaceAll('<h2>','<h3>').replaceAll('</h2>','</h3>');
 html+=`<div class="refs"><h3>官方参考</h3>${marked.parse(links)}</div>`;
 if(id==='13')html+='<details class="sample"><summary>对照范例 · 放映室内部交接单</summary>'+marked.parse(read('examples/handoff.md').replace(/^# .*\n/,'')).replaceAll('<h2>','<h3>').replaceAll('</h2>','</h3>')+'</details>';
 add('ch-'+id,id,name,group+'　/　第 '+id+' 篇',html,group);
 markdown.push(`# ${id}　${name}\n\n${raw.replace('<!--FIG-->',`![${fig}](${image})`)}` + (id==='13'?'\n\n[查看对照交接单](examples/handoff.md)':''));
}
for(const [i,t] of tasks.entries()){
 const m=read('practice/'+t.file),id=String(i+1),tool=i===1?'<p><a class="calc" href="examples/check.html" target="_blank" rel="noopener">打开借还核对表 ↗</a>　把 L03 的归还数从 6 改成 7，再核对一次。</p>':'';
 const original=`<details class="raw"><summary>查看原始材料 · ${t.file}</summary><pre>${esc(m)}</pre><a download="${t.file}" href="${src('practice/'+t.file,t.file.endsWith('csv')?'text/csv':'text/plain')}">保存练习材料</a></details>`;
 add('task-'+id,'0'+id,t.title,'自测　/　练习 0'+id,`<p>${esc(t.brief)}</p>`+original+box(t.prompt)+tool+`<details class="answer"><summary>查看参考答案</summary><p>${esc(t.answer)}</p></details>`,'配套练习');
 markdown.push(`# 练习 0${id}　${t.title}\n\n${t.brief}\n\n[查看原始材料](practice/${t.file})\n\n\`\`\`text\n${t.prompt}\n\`\`\`\n\n**参考答案**　${t.answer}`);
}
const nav=['<a href="#start">如何使用这本书</a>',...[...new Set(catalog.map(o=>o.group))].map(group=>`<div class="group"><b>${group}</b>${catalog.filter(o=>o.group===group).map(o=>`<a href="#${o.id}"><span>${o.no}</span>${o.name}</a>`).join('')}</div>`),'<a href="#files">下载与版本说明</a>'].join('');
const bookFile=(suffix,label)=>`<a href="${stem}${suffix}" download>${label}</a>`;
const document=`<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} ${edition} · ${subtitle}</title><meta name="description" content="用一张器材借还表练习 Orca 的多 Agent 分工、Bot 协作和手机接续。20 篇图文教程，23 段可复制内容，附 3 组练习、答案和借还核对表。">
<link rel="icon" type="image/svg+xml" href="${src('assets/brand.svg','image/svg+xml')}"><style>${read('scripts/reader.css')}</style></head>
<body><div id="progress" aria-hidden="true"></div>
<header id="top"><div class="wrap"><div class="mast"><a href="https://paul090515.github.io/">← 返回系列书架</a><div class="stamp">FIELD GUIDE　 /　VOL. 1.0</div></div>
<div class="hero"><div><div class="label">AI 工具实用手册　 /　 黑皮书</div><div class="hero-brand"><img class="product-brand-icon" src="${src('assets/brand.svg','image/svg+xml')}" alt="" width="76" height="76" decoding="async"><h1>Orca<span>使用说明黑皮书</span></h1></div>
<p class="subtitle">${subtitle}</p><p class="stats">20 篇图文教程　·　23 段可复制内容　·　3 组练习</p>
<div class="actions"><a href="#start">开始阅读 ↓</a>${bookFile('.pdf','下载 PDF')}<a href="#task-1">配套练习</a></div></div>
<div class="art">${cover()}</div></div></div></header>
<div class="wrap reader"><nav aria-label="全书目录"><details open><summary>全书目录</summary><input type="search" class="search" placeholder="搜索标题或正文" aria-label="搜索标题或正文">${nav}<p hidden id="empty">没有匹配章节，换个词试试。</p></details></nav>
<main><section id="start">${badge('导读　/　使用方法')}<h2>从一张借还表开始</h2>${marked.parse(intro)}<a href="#ch-01">进入第 01 篇 →</a> <a class="jump" href="#task-1">领取练习材料 ↓</a></section>
${pages.join('\n')}
<section id="files">${badge('资源　/　下载与版本')}<h2>离线阅读与练习</h2>
<div class="downloads">${bookFile('.pdf','PDF 阅读版')}${bookFile('_完整资料包.zip','完整资料包 · 含离线网页、PDF、文稿和练习')}<a href="可编辑稿与配图.zip" download>可编辑稿与配图 · 含构建脚本</a><a href="examples/check.html">借还核对表 ↗</a><a href="https://github.com/Paul090515/orca-blackbook">在 GitHub 查看项目 ↗</a></div>
<p>本书为独立编写的中文使用指南，与 Orca 官方无隶属关系。版本 ${edition}，资料核对日期 ${book.checked}。依据 Orca 官方文档及桌面版 1.4.314 命令帮助编写。图解为操作示意，样本均为虚构。品牌图标归原权利人所有。</p><a href="#top">回到封面 ↑</a></section>
<footer>Orca 使用说明黑皮书　·　Paul090515</footer></main></div>
<script>${read('scripts/reader.js')}</script></body></html>`;
assert.equal((document.match(/class="copy"/g)||[]).length,23);
write('index.html',document);write(stem+'.html',document);write(stem+'.md',markdown.join('\n\n---\n\n'));
write('sources.json',JSON.stringify([...refs.values()],null,2));write('manifest.json',JSON.stringify(catalog,null,2));
console.log('已生成',catalog.length,'节，官方来源',refs.size,'个');
