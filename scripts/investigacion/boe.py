"""Utilidad: buscar bloques en el índice de una norma consolidada del BOE y descargar su texto."""
import json, re, sys, html, subprocess
def indice(id_):
    out = subprocess.run(['curl','-s','-m','60','-H','Accept: application/json',f'https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/{id_}/texto/indice'],capture_output=True,text=True).stdout
    return json.loads(out)['data'][0]['bloque']
def bloque(id_, b):
    out = subprocess.run(['curl','-s','-m','60','-H','Accept: application/xml',f'https://www.boe.es/datosabiertos/api/legislacion-consolidada/id/{id_}/texto/bloque/{b}'],capture_output=True,text=True).stdout
    # Solo la última versión
    versiones = re.findall(r'<version[^>]*>(.*?)</version>', out, re.S)
    v = versiones[-1] if versiones else out
    t = re.sub('<[^>]+>', ' ', v); t = html.unescape(t); return re.sub(r'\s+', ' ', t).strip()
if __name__ == '__main__':
    id_, patron = sys.argv[1], sys.argv[2]
    for b in indice(id_):
        if re.search(patron, b.get('titulo',''), re.I):
            print('##', b['id'], b['titulo'], b['fecha_actualizacion'])
            if len(sys.argv) > 3: print(bloque(id_, b['id'])[:int(sys.argv[3])])
