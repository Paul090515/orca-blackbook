const $=q=>document.querySelector(q), $$=q=>[...document.querySelectorAll(q)];
const menu=$('nav details'),compact=matchMedia('(max-width:870px)'),links=$$('nav a');
function fitMenu(){menu.open=!compact.matches}
fitMenu();compact.addEventListener('change',fitMenu);
$('nav').addEventListener('click',event=>{if(compact.matches&&event.target.closest('a'))menu.open=false});
$('.search').addEventListener('input',event=>{
 const key=event.target.value.toLowerCase().trim();
 for(const a of links)a.hidden=!(a.textContent+$(a.hash).textContent).toLowerCase().includes(key);
 for(const group of $$('nav .group'))group.hidden=!group.querySelector('a:not([hidden])');
 $('#empty').hidden=links.some(a=>!a.hidden);
});
for(const copy of $$('.copy')){
 copy.onclick=async()=>{
  const code=copy.closest('.prompt').querySelector('code');
  try{await navigator.clipboard.writeText(code.textContent.trim());copy.textContent='已复制'}
  catch{
   const range=document.createRange();range.selectNodeContents(code);getSelection().removeAllRanges();getSelection().addRange(range);
   copy.textContent='已选中，请手动复制';
  }
  setTimeout(()=>copy.textContent='复制内容',2600);
 };
}
let current;
function locate(){
 const chosen=links.filter(a=>$(a.hash).getBoundingClientRect().top<145).pop();
 if(current!==chosen){
  current?.removeAttribute('aria-current');chosen?.setAttribute('aria-current','location');current=chosen;
  if(chosen&&!compact.matches&&menu.open&&!$('.search').value){
   const nav=$('nav'),box=chosen.getBoundingClientRect();if(box.bottom>innerHeight-34||box.top<18)nav.scrollTop+=box.top-innerHeight*.45;
  }
 }
 $('#progress').style.width=(100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))+'%';
}
addEventListener('scroll',locate,{passive:true});locate();
