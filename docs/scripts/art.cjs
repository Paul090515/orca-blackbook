const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const font='Arial,PingFang SC,Microsoft YaHei,sans-serif';
function cover(){
 const holes=Array.from({length:20},(_,i)=>`<path d="M${i*18+43} 0h9v6h-9z"/>`).join('');
 const stars=[[82,128,2],[270,47,2],[337,66,3],[318,135,2],[376,158,2.5],[132,85,3.3],[94,187,2],[169,42,2],[375,219,2]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 440 400" role="img" aria-label="一只虎鲸从放映胶片形的海浪中跃起，身后是月亮和星光">
 <defs><linearGradient id="moon" x2="0" y2="1"><stop stop-color="#fff1c9"/><stop offset="1" stop-color="#eba969"/></linearGradient><linearGradient id="sea" x2=".3" y2="1"><stop stop-color="#92e3d6"/><stop offset="1" stop-color="#4d969a"/></linearGradient></defs>
 <g fill="none" stroke="#77c3c5" opacity=".32"><circle cx="228" cy="191" r="165"/><circle cx="228" cy="191" r="150" stroke-dasharray="2 8"/><path d="M24 191h391M228 12v349" stroke-dasharray="3 10"/></g>
 <circle cx="227" cy="172" r="110" fill="url(#moon)"/>
 <g fill="#f8e2ae">${stars}<path d="M84 64l3 9 9 3-9 3-3 10-3-10-9-3 9-3zM361 96l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/></g>
 <g transform="rotate(-12 220 185)" stroke="#eef5ed" stroke-linejoin="round" stroke-linecap="round">
 <path d="M103 234C144 207 141 164 202 134Q212 118 197 69Q235 81 250 123C304 121 369 166 360 191C350 217 300 229 246 220C196 212 145 255 109 254L80 268Q60 273 32 252Q57 252 67 239Q53 226 49 201Q75 208 103 234Z" fill="#10171f" stroke-width="3"/>
 <path d="M126 240C168 226 171 190 213 193C253 195 267 223 344 205Q316 226 251 219C196 210 155 249 126 240Z" fill="#fff9ea" stroke="none"/>
 <path d="M251 199Q228 220 205 246Q258 254 278 210" stroke-width="2.5" fill="#10171f"/>
 <path d="M266 157C277 146 302 149 309 161C310 173 268 175 262 170Q260 165 266 157Z" fill="#fff9ea" stroke="none"/>
 <circle cx="322" cy="181" r="2.5" fill="#fff" stroke="none"/><path d="M330 198q16 3 26-4" fill="none" stroke-width="1.6"/>
 </g>
 <path d="M33 288Q78 247 125 278T221 275T320 268T406 264Q375 300 344 307T259 320T135 329T33 288Z" fill="url(#sea)"/>
 <g transform="translate(0 284) rotate(-5 220 20)"><rect x="34" width="372" height="61" rx="6" fill="#111923" stroke="#98dacc" stroke-width="2"/>
 <g fill="#b9e4d7"><g transform="translate(0 5)">${holes}</g><g transform="translate(0 50)">${holes}</g></g>
 <g font-family="${font}" text-anchor="middle" font-size="15" font-weight="bold">${['01','02','03','04'].map((id,i)=>`<g transform="translate(${43+90*i} 15)"><rect width="83" height="31" rx="2" fill="${['#98dacc','#609299','#f2c386','#98dacc'][i]}"/><text fill="#121c26" x="41" y="21">${id}</text></g>`).join('')}</g></g>
 <text font-family="${font}" fill="#98dacc" font-size="11" text-anchor="middle" x="220" y="387" letter-spacing="4">TIDE CINEMA  /  ORCA</text></svg>`;
}
function figure({id,fig,steps}){
 const tuple=steps.map(([a,b])=>a+'，'+b).join('。');
 const cells=steps.map(([head,detail],i)=>{
  const dark=i===2,x=17+i*222;
  const size=detail.replace(/[ -~]/g,'.').length>10?16:18;
  return `<g transform="translate(${x} 49)"><rect width="198" height="104" rx="10" fill="${dark?'#14252c':'#fff'}" stroke="${dark?'#14252c':'#cedfdc'}"/>
  <circle cx="24" cy="28" r="12" fill="${dark?'#f4c582':'#d3efe8'}"/><text x="24" y="33" text-anchor="middle" font-size="14" font-weight="bold" fill="#14484a">${i+1}</text>
  <text x="45" y="34" font-size="16" fill="${dark?'#99e3d2':'#27685d'}">${esc(head)}</text>
  <text x="14" y="78" font-size="${size}" font-weight="600" fill="${dark?'#f6f8f3':'#16242c'}">${esc(detail)}</text></g>`;
 }).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" role="img" viewBox="0 0 676 170" aria-label="${esc(fig+'。'+tuple)}" font-family="${font}"><rect width="676" height="170" fill="#eef5f3" rx="12"/><text x="17" y="31" font-weight="600" font-size="16" fill="#28665f">图 ${id}</text><text x="83" y="32" font-size="19" font-weight="bold" fill="#16242c">${esc(fig)}</text>${cells}<path fill="none" d="M221 100h12m-5-5 5 5-5 5M443 100h12m-5-5 5 5-5 5" stroke="#47837b" stroke-width="2.5"/></svg>`;
}
module.exports={cover,figure,esc};
