"""Run with Python 3 and fonttools. Pass NotoSansCJK-Regular.ttc as argument."""
import sys
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

# KS X 1001 rows 42-93, including compatibility ideographs used in names.
hanja = {ord(bytes((row, col)).decode('euc_kr'))
         for row in range(0xca, 0xfe) for col in range(0xa1, 0xff)}
assert len(hanja) == 4888
output = Path(__file__).resolve().parents[1] / 'public/fonts/NotoSansKR-CAD-v2.woff'
subset.main([sys.argv[1], '--font-number=1',
             '--unicodes=U+0020-024F,U+0300-052F,U+1100-11FF,U+2000-2BFF,'
             'U+3000-33FF,U+A960-A97F,U+AC00-D7FF,U+F900-FAFF,U+FE10-FEEF,U+FF00-FFEF,U+FFFD',
             '--text=' + ''.join(map(chr, sorted(hanja))),
             '--flavor=woff', '--output-file=' + str(output), '--no-hinting',
             '--layout-features=', '--name-IDs=0,1,2,3,4,5,6,13,14'])
with TTFont(output) as font:
    chars = font.getBestCmap().keys()
    assert not (set(range(0xac00, 0xd7a4)) | hanja) - chars
    print(len(chars), 'mapped code points')
