import math
from cryptography.hazmat.primitives import padding
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes

def nums(t, n):
    v = [int(x) for x in t.split()]
    if len(v) != n: raise ValueError(f'Entrez {n} entiers séparés par des espaces.')
    return v

def factors(n):
    f, i = [], 2
    while i * i <= n:
        while n % i == 0: f.append(i); n //= i
        i += 1
    return f + ([n] if n > 1 else [])

def pgcd(t, k, d):
    a, b = nums(t, 2)
    if not (0 < a <= 10**6 and 0 < b <= 10**6): raise ValueError('a et b entre 1 et 1 000 000.')
    rows = [['Facteurs premiers', f'{a} : {factors(a)}', f'{b} : {factors(b)}']]
    x, y = a, b
    while y:
        rows.append(['Division euclidienne', f'{x} = {y} × {x//y} + {x%y}', '']); x, y = y, x % y
    u, v, i = a, b, 0
    while u != v and i < 100:
        rows.append(['Soustraction', f'({u}, {v})', abs(u - v)])
        u, v, i = (u - v, v, i+1) if u > v else (u, v - u, i+1)
    return str(x), rows

def inverse(t, k, d):
    a, n = nums(t, 2)
    if n < 2: raise ValueError('n doit être au moins 2.')
    r0, r1, u0, u1, rows = n, a % n, 0, 1, [['Quotient', 'Reste', 'Coefficient u']]
    while r1:
        q = r0 // r1; r0, r1, u0, u1 = r1, r0 - q*r1, u1, u0 - q*u1; rows.append([q, r1, u1])
    if r0 != 1: raise ValueError("Pas d'inverse : pgcd différent de 1.")
    if n <= 100:
        rows.append(['Essais successifs', '', ''])
        for i in range(1, u0 % n + 1): rows.append([f'{a} × {i}', f'mod {n}', a*i % n])
    return f'{a}⁻¹ mod {n} = {u0 % n}', rows

def modular(t, k, d):
    a, b, n = nums(t, 3)
    if n < 2 or b < 0: raise ValueError('n ≥ 2 et b ≥ 0.')
    r, p, e, rows = 1, a % n, b, [['Bit', 'Puissance carrée', 'Résultat partiel']]
    while e:
        if e & 1: r = r * p % n
        rows.append([e & 1, p, r]); p = p * p % n; e >>= 1
    rows += [['a mod n (reste toujours positif)', a, a % n], ['a ≡ b (mod n) ?', f'({a} − {b}) mod {n} = {(a-b)%n}', 'oui' if (a-b) % n == 0 else 'non']]
    return f'(a+b) mod n = {(a+b)%n}\n(a×b) mod n = {a*b%n}\na^b mod n = {r}', rows

def matrix(t, k, d):
    a, b, c, e = nums(t, 4); det = (a*e - b*c) % 26
    if math.gcd(det, 26) != 1: raise ValueError('Matrice non inversible modulo 26.')
    i = pow(det, -1, 26); m = [v * i % 26 for v in (e, -b, -c, a)]
    return ' '.join(map(str, m)), [['det mod 26', det], ['det⁻¹', i], ['K⁻¹', f'[{m[0]} {m[1]} ; {m[2]} {m[3]}]']]

def freq(t, k, d):
    s = [c for c in t.upper() if 'A' <= c <= 'Z']
    if not s: raise ValueError('Entrez un texte chiffré en lettres.')
    f = sorted({c: s.count(c) for c in s}.items(), key=lambda x: -x[1])
    key = (ord(f[0][0]) - ord('E')) % 26
    out = ''.join(chr((ord(c) - 65 - key) % 26 + 65) if 'A' <= c <= 'Z' else c for c in t.upper())
    fr = dict(zip('EASINTRLUODCPMVGFBQHXJYZKW', [14.7,7.6,7.9,7.5,7.1,7.2,6.6,5.5,6.3,5.8,3.7,3.3,2.5,3,1.8,.9,1.1,.9,1.4,.7,.4,.6,.1,.3,.1,.1]))
    f_rows = [[c, n, round(100*n/len(s), 1), fr[c]] for c, n in f]
    return f'Clé probable : {key}\n{out}', [['Lettre', 'Nombre', '% texte', '% français (approx.)']] + f_rows

def bits(t, k, d):
    x, y, r = t.strip(), k['y'].strip(), int(k['r'])
    n = len(x)
    if not (0 < n <= 64 and len(y) == n and set(x + y) <= {'0', '1'} and 0 <= r < n):
        raise ValueError('Deux mots binaires de même longueur et 0 ≤ r < n.')
    z = format(int(x, 2) ^ int(y, 2), f'0{n}b')
    return z, [['x ⊕ y', z], ['x ≪ r', x[r:] + '0'*r], ['x ≫ r', '0'*r + x[:n-r]],
               ['x ⋘ r', x[r:] + x[:r]], ['x ⋙ r', x[n-r:] + x[:n-r]]]

def feistel(t, k, d):
    L, R = (int(v, 2) for v in t.split()); keys = [int(v, 2) for v in k['cles'].split()]
    if max([L, R] + keys) > 255: raise ValueError('Blocs et clés de 8 bits.')
    b = lambda v: format(v, '08b'); rows = [['Tour', 'L', 'R']]
    for i, key in enumerate(reversed(keys) if d else keys, 1):
        if d: L, R = R ^ (L ^ key), L
        else: L, R = R, L ^ (R ^ key)
        rows.append([i, b(L), b(R)])
    return f'{b(L)} {b(R)}', rows

def ecb(t, k, d):
    key = k['cle'].encode()
    if len(key) != 16: raise ValueError('Clé de 16 caractères.')
    c = Cipher(algorithms.AES(key), modes.ECB()); p = padding.PKCS7(128)
    if d:
        x = c.decryptor(); u = p.unpadder()
        return (u.update(x.update(bytes.fromhex(t.strip())) + x.finalize()) + u.finalize()).decode(), []
    e, q = c.encryptor(), p.padder()
    h = (e.update(q.update(t.encode()) + q.finalize()) + e.finalize()).hex()
    return h, [['Bloc', 'Chiffré (des blocs identiques se répètent)']] + [[i//32 + 1, h[i:i+32]] for i in range(0, len(h), 32)]

def maps(t, k, d):
    x, a = (float(v) for v in t.split()); name = k['carte'].strip().lower(); y = 0.0; out = []
    dom = {'logistique': (0, 4), 'tente': (0, 2), 'pwlcm': (0, .5), 'sinus': (0, 1), 'chebyshev': (1, 8)}
    if name != 'henon' and name != 'logistique2d' and not 0 < x < 1: raise ValueError('x₀ doit être dans ]0, 1[.')
    if name in dom and not dom[name][0] < a <= dom[name][1]: raise ValueError(f'Paramètre hors domaine pour {name} : ]{dom[name][0]}, {dom[name][1]}].')
    if name == 'logistique2d':
        y = a
        u1, u2, u3, u4 = (float(v) for v in k['mu'].split())
        for i in range(15):
            x, y = u1*x*(1-x) + u2*y*y, u3*y*(1-y) + u4*x*x
            out.append([i+1, f'{x:.8f} ; {y:.8f}'])
        return '\n'.join(v for _, v in out), [['n', 'xₙ ; yₙ']] + out
    one = {'logistique': lambda x: a*x*(1-x), 'tente': lambda x: a*x if x < .5 else a*(1-x),
           'chebyshev': lambda x: math.cos(a*math.acos(x)), 'sinus': lambda x: a*math.sin(math.pi*x)}
    def pw(x):
        if x > .5: x = 1 - x
        return x/a if x < a else (x-a)/(.5-a)
    one['pwlcm'] = pw
    if name not in one and name != 'henon': raise ValueError('Carte : logistique, tente, pwlcm, chebyshev, sinus ou henon.')
    for i in range(15):
        if name == 'henon': x, y = 1 - a*x*x + y, .3*x
        else: x = one[name](x)
        out.append([i+1, round(x, 8)])
    return ' '.join(str(v) for _, v in out), [['n', 'xₙ']] + out

EXTRA = dict(pgcd=pgcd, inv=inverse, modu=modular, mat=matrix, freq=freq, bits=bits, feistel=feistel, ecb=ecb, maps=maps)
