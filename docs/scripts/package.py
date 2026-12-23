"""Check the published editions and package only the reader and source files."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from pypdf import PdfReader
from xml.etree import ElementTree
import json, re
root=Path(__file__).resolve().parent.parent
stem='Orca使用说明黑皮书'
def read(name):
    return (root/name).read_text(encoding='utf-8')
def files(pattern):
    return sorted(p.relative_to(root).as_posix() for p in root.glob(pattern) if p.is_file())
html=read('index.html')
assert html==read(stem+'.html')
assert html.count('class="copy"')==23 and html.count('<figure>')==20
assert html.count('class="answer"')==3 and '<!--FIG-->' not in html
assert read(stem+'.md').count(chr(96)*3+'text')==23
assert len(files('assets/*.svg'))==22 and len(files('chapters/*.md'))==21
for svg in files('assets/*.svg'):
    ElementTree.parse(root/svg)
for target in re.findall(r'href="#([^"]+)"',html):
    assert 'id="'+target+'"' in html
pdf=PdfReader(str(root/(stem+'.pdf')))
assert len(pdf.pages)==26
compact=lambda text: re.sub(r'\s+','',text)
for entry,page in zip(json.loads(read('manifest.json')),pdf.pages[3:]):
    assert compact(entry['name']) in compact(page.extract_text()),entry['name']
uris={a.get_object()['/A'].get('/URI','') for p in pdf.pages for a in p.get('/Annots',[]) if '/A' in a.get_object()}
assert all(u.startswith('https://') for u in uris)
assert all(item['url'] in uris for item in json.loads(read('sources.json')))
shared=['使用说明.md',stem+'.md','sources.json']+files('assets/*.svg')+files('examples/*.html')+files('examples/*.md')+files('practice/*.*')
sources=shared+['book.json','package.json','维护说明.md','manifest.json']+files('chapters/*.md')+files('scripts/*.*')
reader=shared+[stem+'.pdf',stem+'.html']
for output,items in [('可编辑稿与配图.zip',sources),(stem+'_完整资料包.zip',reader)]:
    with ZipFile(root/output,'w',ZIP_DEFLATED,compresslevel=9) as z:
        for name in items:
            assert not any(s.startswith('.') for s in name.split('/'))
            assert (root/name).suffix in {'.md','.json','.txt','.csv','.pdf','.html','.svg','.py','.cjs','.js','.css'}
            z.write(root/name,name)
    with ZipFile(root/output) as z:
        assert z.testzip() is None and len(z.namelist())==len(set(items))
        print(output,len(items),'份文件')
