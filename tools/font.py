"""Build the small, renamed OFL font subset used by the site."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

font = TTFont('node_modules/@fontpkg/jf-openhuninn-2-0/jf-openhuninn-2.0.ttf')
sources = [*Path('src').glob('*.ts'), Path('index.html')]
chars = ''.join(p.read_text() for p in sources)
opts = subset.Options()
opts.name_IDs = ['*']
builder = subset.Subsetter(options=opts)
builder.populate(text=chars)
builder.subset(font)
for record in font['name'].names:
    if record.nameID in [1,3,4,6,16,18]:
        record.string = 'SeasonsRound'.encode(record.getEncoding())
font.save('public/round.ttf')
credits = ['World map • Natural Earth via world-atlas','SeasonsRound • subset of jf open 粉圓 2.0', font['name'].getDebugName(0),Path('tools/OFL.txt').read_text()]
for name in ['three','world-atlas','topojson-client']:
    credits += [name, Path('node_modules', name, 'LICENSE').read_text()]
Path('public/credits.txt').write_text('\n\n'.join(credits))
