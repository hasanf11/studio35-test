# Builds the mockups from template.html. Logo teal is #528086.
# Local copies use live map tiles; the published copies (pub/) draw the map from bundled countries.json.
import os, shutil
A = dict(LABEL='A · Dark teal', BG='#0e1a1c', BAND='#13252a', INK='#eef4f3', SOFT='#9db5b4', LINE='#25403f',
         ACCENT='#86bcc1', ACCHEX='86bcc1', ACCRGB='134,188,193', ONACC='#0b1a1c', BRAND='#3e7379', TILES='World_Dark_Gray_Base',
         LAND='#1c3236', LANDLINE='#2d4b4f', LANDSEL='#2b4a4e', OTHERNAME='light version')
B = dict(LABEL='B · Soft off-white', BG='#f6f4f0', BAND='#e9eeec', INK='#17282a', SOFT='#5b6e6f', LINE='#d3dcda',
         ACCENT='#3f6f75', ACCHEX='528086', ACCRGB='82,128,134', ONACC='#ffffff', BRAND='#3e7379', TILES='World_Light_Gray_Base',
         LAND='#dfe6e4', LANDLINE='#c3cfcc', LANDSEL='#c9dad8', OTHERNAME='dark version')
t = open('template.html', encoding='utf-8').read()
def out(path, v):
    s = t
    for k, x in v.items(): s = s.replace('{{' + k + '}}', x)
    assert '{{' not in s, path
    open(path, 'w', encoding='utf-8').write(s)
LOCAL = dict(VECTOR='false', COUNTRIES='countries.json')
PUB = dict(VECTOR='true', COUNTRIES='countries.json')
out('mockup-a-espresso.html', {**A, **LOCAL, 'OTHER': 'mockup-b-offwhite.html'})
out('mockup-b-offwhite.html', {**B, **LOCAL, 'OTHER': 'mockup-a-espresso.html'})
os.makedirs('pub/img', exist_ok=True); os.makedirs('pub/src', exist_ok=True)
out('pub/index.html', {**A, **PUB, 'OTHER': 'light.html'})
out('pub/light.html', {**B, **PUB, 'OTHER': 'index.html'})
shutil.copy('countries.json', 'pub/countries.json'); shutil.copy('villa.json', 'pub/villa.json'); shutil.copy('detail.json', 'pub/detail.json')
shutil.rmtree('pub/img', ignore_errors=True); os.makedirs('pub/img')
for f in ['logo.webp', 'mark.webp', 'favicon.png', 'apple-touch-icon.png']: shutil.copy('img/' + f, 'pub/img/' + f)
shutil.rmtree('pub/src', ignore_errors=True); os.makedirs('pub/src/t'); os.makedirs('pub/src/m')
for f in os.listdir('src'):
    if f.endswith('.webp'): shutil.copy('src/' + f, 'pub/src/' + f)
for d in ('t', 'm'):
    for f in os.listdir('src/' + d): shutil.copy(f'src/{d}/{f}', f'pub/src/{d}/{f}')
shutil.rmtree('pub/tower', ignore_errors=True); shutil.copytree('tower', 'pub/tower')
print('built', sorted(os.listdir('pub')))
