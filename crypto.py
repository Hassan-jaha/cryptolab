import hashlib, os, unicodedata
from math import gcd
import numpy as np
from cryptography.hazmat.primitives import padding
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
try:
    from cryptography.hazmat.decrepit.ciphers.algorithms import TripleDES
except ImportError:
    TripleDES = algorithms.TripleDES

def need(c, m):
    if not c: raise ValueError(m)
def clean(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s).upper() if 'A' <= c <= 'Z')
N = lambda c: ord(c) - 65
L = lambda n: chr(65 + n)

def letters(t, fn):
    out, rows = '', [['Lettre', 'Calcul', 'Résultat']]
    for i, c in enumerate(clean(t)):
        calc, v = fn(N(c), i)
        out += L(v); rows.append([f'{c} = {N(c)}', calc, f'{L(v)} = {v}'])
    return out, rows

def cesar(t, k, d):
    s = int(k['k']); g = -s if d else s
    return letters(t, lambda x, i: (f'({x} + ({g})) mod 26', (x + g) % 26))

def affine(t, k, d):
    a, b = int(k['a']), int(k['b'])
    need(gcd(a, 26) == 1, 'a doit être premier avec 26.')
    ai = pow(a, -1, 26)
    if d: return letters(t, lambda x, i: (f'{ai} × ({x} − {b}) mod 26', ai * (x - b) % 26))
    return letters(t, lambda x, i: (f'({a} × {x} + {b}) mod 26', (a * x + b) % 26))

def vig(t, k, d):
    key = clean(k['cle']); need(key, 'Entrez une clé en lettres.')
    def f(x, i):
        s = N(key[i % len(key)]) * (-1 if d else 1)
        return f'({x} + ({s})) mod 26', (x + s) % 26
    return letters(t, f)

def unpad(s, n):
    k = len(s) - len(s.rstrip('X'))
    return s[:len(s) - min(k, n - 1)]

def trans(t, k, d):
    key = clean(k['cle']); need(key, 'Entrez une clé en lettres.')
    s, n = clean(t), len(key)
    s += 'X' * (-len(s) % n)
    order = sorted(range(n), key=lambda i: key[i])
    p = [order.index(i) for i in range(n)]  # rang de chaque lettre (cours)
    out, rows = '', [['Bloc', 'Permutation', 'Résultat']]
    for i in range(0, len(s), n):
        b, r = s[i:i+n], [''] * n
        for j, src in enumerate(p):
            if d: r[src] = b[j]
            else: r[j] = b[src]
        out += ''.join(r); rows.append([b, ' '.join(str(x+1) for x in p), ''.join(r)])
    if d: out = unpad(out, n)
    return out, rows

def det(M):
    return M[0][0] if len(M) == 1 else sum((-1)**j * M[0][j] * det(minor(M, 0, j)) for j in range(len(M)))

def minor(M, i, j):
    return [r[:j] + r[j+1:] for k, r in enumerate(M) if k != i]

def hill(t, k, d):
    v = [int(x) for x in k['m'].replace(',', ' ').split()]
    n = int(len(v)**.5)
    need(n in (2, 3, 4) and n*n == len(v), 'Entrez 4, 9 ou 16 entiers.')
    M = [v[i*n:(i+1)*n] for i in range(n)]
    D = det(M) % 26
    need(gcd(D, 26) == 1, 'Matrice non inversible modulo 26.')
    if d:
        Di = pow(D, -1, 26)
        M = [[(-1)**(i+j) * det(minor(M, j, i)) * Di % 26 for j in range(n)] for i in range(n)]
    s = clean(t); s += 'X' * (-len(s) % n)
    out, rows = '', [['Bloc', 'K × vecteur (mod 26)', 'Résultat']]
    for i in range(0, len(s), n):
        x = [N(ch) for ch in s[i:i+n]]
        r = ''.join(L(sum(a*b for a, b in zip(row, x)) % 26) for row in M)
        out += r; rows.append([s[i:i+n], f'{M} × {x}', r])
    if d: out = unpad(out, n)
    return out, rows

def block(name, sizes):
    def run(t, k, d):
        key = k['cle'].encode()
        need(len(key) in sizes, f'La clé doit avoir {sizes} caractères.')
        alg = TripleDES(key * 3) if name == 'DES' else algorithms.AES(key)
        size = alg.block_size
        if not d:
            iv = os.urandom(size // 8); p = padding.PKCS7(size).padder()
            e = Cipher(alg, modes.CBC(iv)).encryptor()
            c = e.update(p.update(t.encode()) + p.finalize()) + e.finalize()
            return iv.hex() + ':' + c.hex(), [['IV', iv.hex()], ['Chiffré', c.hex()]]
        try:
            iv, c = (bytes.fromhex(x) for x in t.strip().split(':'))
            x = Cipher(alg, modes.CBC(iv)).decryptor()
            u = padding.PKCS7(size).unpadder()
            return (u.update(x.update(c) + x.finalize()) + u.finalize()).decode(), []
        except Exception:
            raise ValueError('Déchiffrement impossible : vérifiez la clé et le format IV:chiffré.')
    return run

def rsa(t, k, d):
    p, q, e = int(k['p']), int(k['q']), int(k['e'])
    prime = lambda x: 1 < x <= 10**6 and all(x % i for i in range(2, int(x**.5) + 1))
    need(prime(p) and prime(q) and p != q, 'p et q doivent être premiers et distincts.')
    n, f = p*q, (p-1)*(q-1)
    need(n > 26, 'n doit dépasser 26.')
    need(1 < e < f and gcd(e, f) == 1, 'e invalide.')
    D = pow(e, -1, f); x = D if d else e
    if n <= 255:  # codage du cours : A=1 ... Z=26
        data = [int(v) for v in t.split()] if d else [N(ch)+1 for ch in clean(t)]
        need(all(0 <= v < n for v in data), 'Valeurs hors limites.')
        res = [pow(v, x, n) for v in data]
        need(not d or all(1 <= r <= 26 for r in res), 'Message ou clé invalide.')
        out = ''.join(L(r-1) for r in res) if d else ' '.join(f'{r:02d}' for r in res)
        return out, [['n, φ(n), d', f'{n}, {f}, {D}', '']] + [[v, f'{v}^{x} mod {n}', r] for v, r in zip(data, res)]
    data = [int(v) for v in t.split()] if d else list(t.encode())
    need(all(0 <= v < n for v in data), 'Valeurs hors limites.')
    res = [pow(v, x, n) for v in data]
    rows = [['n, φ(n), d', f'{n}, {f}, {D}', '']] + [[v, f'{v}^{x} mod {n}', r] for v, r in zip(data, res)]
    pf = next(i for i in range(2, n) if n % i == 0)
    rows.append(['Attaque par factorisation', f'n = {pf} × {n//pf}', 'd retrouvé'])
    return (bytes(res).decode() if d else ' '.join(map(str, res))), rows

def hashes(t, k, d):
    rows = [[n.upper(), hashlib.new(n, t.encode()).hexdigest()] for n in ('md5', 'sha1', 'sha256')]
    return rows[-1][1], rows

ALGOS = dict(trans=trans, cesar=cesar, affine=affine, vig=vig, hill=hill, rsa=rsa, hash=hashes,
             des=block('DES', [8]), aes=block('AES', [16, 24, 32]))

def image_cipher(img, x, mu, d):
    """img : tableau (N, M, 3) uint8. Schéma du cours : XOR, S-box, chaînage CBC."""
    need(0.5 < x < 1 and 3.57 <= mu <= 4, 'x0 dans ]0.5, 1[ et μ dans [3.57, 4].')
    flat = img.reshape(-1).tolist()
    V = []
    for i in range(max(len(flat), 256)):
        V.append(int(100 * x) % 256)   # formule du cours
        x = mu * x * (1 - x)
    P = np.argsort(V[:256], kind='stable').tolist()
    Pi = np.argsort(P).tolist()
    prev, out = V[0], []
    offs = [v * (v + 1) // 2 % 256 for v in V[:len(flat)]]
    if d:
        for v, o, pix in zip(V, offs, flat):
            out.append((Pi[pix] - o) % 256 ^ v ^ prev); prev = pix
    else:
        for v, o, pix in zip(V, offs, flat):
            prev = P[((pix ^ v ^ prev) + o) & 255]; out.append(prev)
    return np.array(out, np.uint8).reshape(img.shape)

def stats(a):
    h = np.bincount(a.reshape(-1), minlength=256)
    p = h[h > 0] / h.sum()
    g = a.mean(axis=2)
    x, y = g[:, :-1].ravel(), g[:, 1:].ravel()
    corr = float(np.corrcoef(x, y)[0, 1]) if x.std() and y.std() else 0.0
    def cr(u, v):
        return round(float(np.corrcoef(u.ravel(), v.ravel())[0, 1]), 4) if u.std() and v.std() else 0.0
    return {'vert': cr(g[:-1], g[1:]), 'diag': cr(g[:-1, :-1], g[1:, 1:]), 'entropie': round(float(-(p*np.log2(p)).sum()), 4), 'correlation': round(corr, 4), 'histo': h.tolist()}
