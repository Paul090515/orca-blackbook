"""Keep the printed glyphs and make extracted Chinese text match the manuscript."""
import os,re,unicodedata as ud
from pathlib import Path
from tempfile import TemporaryDirectory
from pypdf import PdfReader,PdfWriter
from pypdf.generic import NameObject,DecodedStreamObject
root=Path(__file__).resolve().parent.parent
path=root/'Orca使用说明黑皮书.pdf'
special=dict(zip('⻅⻆⻓⻔⻚⻬⻮⻛⻋⻄⻨⺠⺎⻜⻘⻢⻣⻁','见角长门页齐齿风车西麦民兀飞青马骨虎'))
def standard(n):
 if not 0x2E80<=n<0x3000:return n
 s=chr(n)
 return ord(special.get(s,ud.normalize('NFKC',s)))
def normalize(stream):
 data=stream.get_data().decode('ascii')
 def char(m):
  n=int(m[2],16)
  return m[1]+'<%04X>'%standard(n)
 def region(m):
  return m[1]+re.sub(r'(<[0-9a-fA-F]+>\s*)<([0-9a-fA-F]{4})>',char,m[2])+m[3]
 data=re.sub(r'(beginbfchar\b)([\s\S]*?)(endbfchar)',region,data)
 def ranges(m):
  a,b,c=[int(n,16) for n in m.groups()]
  if c>=0x3000 or c+b-a<0x2E80:return m[0]
  mapped=[standard(n) for n in range(c,c+b-a+1)]
  return '<'+m[1]+'> <'+m[2]+'> ['+' '.join('<%04X>'%n for n in mapped)+']'
 data=re.sub(r'<([0-9a-fA-F]+)>[ \t]+<([0-9a-fA-F]+)>[ \t]+<([0-9a-fA-F]{4})>',ranges,data)
 return data.encode('ascii')
writer=PdfWriter(clone_from=str(path))
seen=set();num=0
for page in writer.pages:
 for ref in page['/Resources']['/Font'].values():
  font=ref.get_object()
  if '/ToUnicode' not in font or ref.idnum in seen:continue
  seen.add(ref.idnum)
  old=font['/ToUnicode'];data=normalize(old)
  if data==old.get_data():continue
  new=DecodedStreamObject();new.set_data(data)
  font[NameObject('/ToUnicode')]=writer._add_object(new.flate_encode())
  num+=1
if num:
 with TemporaryDirectory(dir=root) as tmp:
  out=Path(tmp)/path.name
  writer.write(out)
  check=PdfReader(str(out));assert len(check.pages)==26
  assert not any(0x2e80<=ord(c)<0x3000 for pg in check.pages for c in pg.extract_text())
  os.replace(out,path)
print('已校正中文检索映射',num)
