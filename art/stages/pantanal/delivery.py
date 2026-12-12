"""GLB postprocess. One shared embedded copy of each diffuse plate and UV1 irradiance."""
import json
from pathlib import Path
from struct import unpack_from,pack
from yard import textures, deck, oak, hull


def pack_yard(path,cache,destination):
    src = path.read_bytes()
    length, = unpack_from('<I',src,12)
    gltf = json.loads(src[20:20+length])
    blob = bytearray(src[28+length:])
    gltf['extensionsUsed'].append('EXT_texture_webp')
    gltf.setdefault('extensionsRequired',[]).append('EXT_texture_webp')
    gltf['textures'],gltf['images'] = [],[]
    indexes = {}
    for asset in sorted({key for key,_,_ in textures.values()}|{'sun'}):
        raw = (cache/(asset+'.webp')).read_bytes()
        i = len(indexes)
        indexes[asset] = i
        gltf['textures'].append({'extensions':{'EXT_texture_webp':{'source':i}}})
        gltf['images'].append({'name':asset,'bufferView':len(gltf['bufferViews']),'mimeType':'image/webp'})
        gltf['bufferViews'].append({'buffer':0,'byteOffset':len(blob),'byteLength':len(raw)})
        blob += raw+b'\0'*(-len(raw)%4)
    for node in gltf['nodes']:
        name = node['name']
        if name not in textures:
            continue
        mat = dict(name=name,doubleSided=True,pbrMetallicRoughness={
            'baseColorTexture':{'index':indexes[textures[name][0]]},'metallicFactor':0.,'roughnessFactor':1.})
        if name in (deck,oak,hull):
            # Three loads the linear second UV map as occlusion. wildlife.ts restores RGB irradiance.
            mat['occlusionTexture']={'index':indexes['sun'],'texCoord':1}
        else:
            mat['extensions']={'KHR_materials_unlit':{}}
        gltf['meshes'][node['mesh']]['primitives'][0]['material'] = len(gltf['materials'])
        gltf['materials'].append(mat)
    gltf['buffers'][0]['byteLength']=len(blob)
    meta = json.dumps(gltf,separators=(',',':')).encode()
    meta += b' '*(-len(meta)%4)
    body = pack('<I4s',len(meta),b'JSON')+meta+pack('<I4s',len(blob),b'BIN\0')+blob
    dest = destination.with_suffix('.tmp')
    dest.write_bytes(pack('<4sII',b'glTF',2,len(body)+12)+body)
    dest.replace(destination)
