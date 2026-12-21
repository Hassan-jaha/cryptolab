import base64, io, time
import numpy as np
from PIL import Image
from flask import Flask, jsonify, render_template, request
from crypto import ALGOS, image_cipher, stats
from modules import EXTRA
ALGOS.update(EXTRA)
from detail import DETAIL, S, SB
ALGOS.update(DETAIL)

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 10 * 1024 * 1024

@app.get('/')
def index():
    return render_template('index.html')

@app.get('/api/tables')
def tables():
    h = lambda v: f'{v:02x}'
    return jsonify(des=[[list(int(c, 16) for c in box[r*16:r*16+16]) for r in range(4)] for box in S],
                   aes=[[h(v) for v in SB[r*16:r*16+16]] for r in range(16)])

@app.post('/api/run')
def run():
    j = request.get_json(); t0 = time.perf_counter()
    try:
        if not j.get('text'): raise ValueError('Entrez un texte.')
        out, rows = ALGOS[j['algo']](j['text'][:5000], j['keys'], j['decrypt'])
        return jsonify(out=out, rows=rows[:200], ms=round((time.perf_counter() - t0) * 1000, 2))
    except (ValueError, KeyError, TypeError, IndexError, ZeroDivisionError, OverflowError) as e:
        m = str(e)
        if isinstance(e, KeyError) or m.startswith(('could not', 'invalid literal', 'not enough', 'too many', 'math domain', 'cannot', 'unsupported')) or not isinstance(e, ValueError):
            m = 'Valeurs invalides : vérifiez le format des données saisies.'
        return jsonify(error=m), 400

@app.post('/api/image')
def image():
    try:
        t0 = time.perf_counter()
        im = Image.open(request.files['file'])
        if request.form['mode'] == 'dec' and im.format == 'JPEG':
            raise ValueError('Image JPEG : la compression détruit le chiffrement. Utilisez le PNG téléchargé.')
        im = im.convert('RGB')
        im.thumbnail((600, 600))
        a = np.array(im)
        f = request.form
        r = image_cipher(a, float(f['x']), float(f['mu']), f['mode'] == 'dec')
        extra = {}
        if f['mode'] == 'enc':
            b = a.copy(); b[0, 0, 0] ^= 1
            r2 = image_cipher(b, float(f['x']), float(f['mu']), False)
            extra = {'npcr': round(float((r != r2).mean()*100), 4),
                     'uaci': round(float(np.abs(r.astype(int) - r2).mean()/255*100), 4)}
        buf = io.BytesIO(); Image.fromarray(r).save(buf, 'PNG')
        return jsonify(image='data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode(),
                       avant=stats(a), apres=stats(r), ms=round((time.perf_counter() - t0) * 1000), **extra)
    except (ValueError, KeyError, OSError) as e:
        return jsonify(error=str(e)), 400

if __name__ == '__main__':
    app.run(debug=False)
