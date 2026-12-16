"""Collect copyright and source package details for the bundled Ubuntu libraries."""
from collections import defaultdict
from pathlib import Path
from subprocess import check_output
import re

# linuxdeploy copies shared libraries and can drop their version suffix.
def library(name):
    return re.sub(r'\.so(?:\.\d+)*$', '.so', name)
libs = {library(p.name) for p in Path('squashfs-root').rglob('*.so*') if p.is_file()}
owners = defaultdict(set)
for listing in Path('/var/lib/dpkg/info').glob('*.list'):
    package = listing.stem
    for file in listing.read_text(errors='replace').splitlines():
        name = library(file.rsplit('/', 1)[-1])
        if name in libs:
            owners[package].add(name)
print('\nLinux shared library notices • Ubuntu 24.04')
print('Source packages by name and version at https://launchpad.net/ubuntu/+source')
print('Bundled libraries:', ', '.join(sorted(libs)))
texts = set()
for package, names in sorted(owners.items()):
    info = check_output(['dpkg-query','-W','-f=${binary:Package} ${Version} | ${source:Package} ${source:Version}',package], text=True)
    print(info, ', '.join(sorted(names)))
    doc = Path('/usr/share/doc') / package.split(':')[0] / 'copyright'
    if doc.exists():
        texts.add(doc.read_text(errors='replace'))
for path in Path('/usr/share/common-licenses').iterdir():
    if path.is_file():
        texts.add(path.read_text(errors='replace'))
print('\n'.join(sorted(texts)))
