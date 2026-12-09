# Extrae de cada norma autonómica consolidada (BOE) los artículos sobre escala y mínimos del IRPF.
import json, re, subprocess, html, sys, os
NORMAS = {
 'andalucia':'BOE-A-2021-17915','aragon':'BOA-d-2005-90006','asturias':'BOE-A-2015-945','baleares':'BOE-A-2014-6925',
 'canarias':'BOC-j-2009-90008','cantabria':'BOCT-c-2008-90028','castilla-la-mancha':'BOE-A-2014-1368',
 'castilla-y-leon':'BOCL-h-2013-90254','cataluna':'BOE-A-2024-6951','comunitat-valenciana':'BOE-A-1998-8202',
 'extremadura':'BOE-A-2018-8159','galicia':'BOE-A-2011-18161','madrid':'BOCM-m-2010-90068','murcia':'BOE-A-2011-10542',
 'la-rioja':'BOE-A-2017-13750'}
SALIDA = sys.argv[1]
def get(url, acc):
  for _ in range(3):
    r = subprocess.run(['curl','-s','-m','60','-H',f'Accept: {acc}',url],capture_output=True,text=True).stdout
    if r: return r
  return ''
PAT = re.compile(r'[Ee]scala autonómica|[Mm]ínimo (del contribuyente|por descendientes|por ascendientes|por discapacidad)|tarifa autonómica|[Tt]ipos? de gravamen autonómic', re.I)
for ccaa, id_ in NORMAS.items():
  try:
    ind = json.loads(get(f'https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/{id_}/texto/indice','application/json'))['data']
    bloques = (ind[0] if isinstance(ind,list) else ind)['bloque']
  except Exception as e:
    print('FALLO indice', ccaa, e); continue
  arts = [b for b in bloques if b['titulo'].startswith('Artículo')][:25]
  out = [f'# {ccaa} · {id_} · consultado 2026-12-09']
  for b in arts:
    x = get(f'https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/{id_}/texto/bloque/{b["id"]}','application/xml')
    v = re.findall(r'<version[^>]*>(.*?)</version>', x, re.S)
    t = re.sub(r'\s+',' ', html.unescape(re.sub('<[^>]+>',' ', v[-1] if v else x))).strip()
    if PAT.search(t[:400]): out.append(f'## {b["id"]} ({b.get("fecha_actualizacion")})\n{t[:6000]}')
  open(os.path.join(SALIDA, ccaa+'.txt'),'w').write('\n\n'.join(out))
  print(ccaa, len(out)-1, 'artículos')
