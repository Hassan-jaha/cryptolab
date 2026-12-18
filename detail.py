import hashlib, math

def block_in(s, n):
    s = s.strip()
    try:
        if len(s) == 2*n: return bytes.fromhex(s)
    except ValueError: pass
    b = s.encode()
    if len(b) != n: raise ValueError(f'Entrez {n} caractères ou {2*n} chiffres hexadécimaux.')
    return b

# ---------- DES ----------
IP = [s - 8*i for s in (58,60,62,64,57,59,61,63) for i in range(8)]
FP = [IP.index(i)+1 for i in range(1, 65)]
EX = [(4*i + j - 1) % 32 + 1 for i in range(8) for j in range(6)]
P = [16,7,20,21,29,12,28,17,1,15,23,26,5,18,31,10,2,8,24,14,32,27,3,9,19,13,30,6,22,11,4,25]
PC1 = [57,49,41,33,25,17,9,1,58,50,42,34,26,18,10,2,59,51,43,35,27,19,11,3,60,52,44,36,63,55,47,39,31,23,15,7,62,54,46,38,30,22,14,6,61,53,45,37,29,21,13,5,28,20,12,4]
PC2 = [14,17,11,24,1,5,3,28,15,6,21,10,23,19,12,4,26,8,16,7,27,20,13,2,41,52,31,37,47,55,30,40,51,45,33,48,44,49,39,56,34,53,46,42,50,36,29,32]
S = ['e4d12fb83a6c59070f74e2d1a6cb953841e8d62bfc973a50fc8249175b3ea06d',
     'f18e6b34972dc05a3d47f28ec01a69b50e7ba4d158c6932fd8a13f42b67c05e9',
     'a09e63f51dc7b428d709346a285ecbf1d6498f30b12c5ae71ad069874fe3b52c',
     '7de3069a1285bc4fd8b56f03472c1ae9a690cb7df13e52843f06a1d8945bc72e',
     '2c417ab6853fd0e9eb2c47d150fa3986421bad78f9c5630eb8c71e2d6f09a453',
     'c1af92680d34e75baf427c9561de0b389ef528c3704a1db6432c95fabe17608d',
     '4b2ef08d3c975a61d0b7491ae35c2f8614bdc37eaf6805926bd814a7950fe23c',
     'd2846fb1a93e50c71fd8a374c56b0e927b419ce206adf35821e74a8dfc90356b']
perm = lambda b, t: ''.join(b[i-1] for i in t)
bits = lambda data: ''.join(f'{x:08b}' for x in data)
xor = lambda a, b: ''.join('1' if x != y else '0' for x, y in zip(a, b))

def des(t, k, d):
    m, key = bits(block_in(t, 8)), bits(block_in(k['cle'], 8))
    cd = perm(key, PC1); C, D, K = cd[:28], cd[28:], []
    for i in range(16):
        s = 1 if i in (0, 1, 8, 15) else 2
        C, D = C[s:]+C[:s], D[s:]+D[:s]; K.append(perm(C+D, PC2))
    x = perm(m, IP); L, R = x[:32], x[32:]
    rows = [['Étape', 'Valeur (binaire)'], ['Message', m], ['PC-1(K)', cd], ['IP', x], ['L0', L], ['R0', R]]
    for i, sk in enumerate(reversed(K) if d else K, 1):
        e = perm(R, EX); z = xor(e, sk)
        sb = ''.join(f"{int(S[j][int(g[0]+g[5], 2)*16 + int(g[1:5], 2)], 16):04b}" for j, g in enumerate(z[n:n+6] for n in range(0, 48, 6)))
        f = perm(sb, P); L, R = R, xor(L, f)
        n = 17-i if d else i
        rows += [[f'Tour {i} : K{n}', sk], ['E(R)', e], ['E(R) ⊕ K', z], ['S-boxes', sb], ['P', f], [f'R{i}', R]]
    out = f'{int(perm(R+L, FP), 2):016X}'
    rows.append(['IP⁻¹(R16 L16)', out])
    if d: rows.insert(1, ['Texte déchiffré (ASCII)', bytes.fromhex(out).decode('ascii', 'replace')])
    return out, rows

# ---------- AES ----------
def mul(a, b):
    r = 0
    while b:
        if b & 1: r ^= a
        a = (a << 1) ^ (0x11b if a & 0x80 else 0); b >>= 1
    return r
def sbox(x):
    i = next((v for v in range(256) if mul(x, v) == 1), 0)
    return (i ^ (i<<1|i>>7) ^ (i<<2|i>>6) ^ (i<<3|i>>5) ^ (i<<4|i>>4) ^ 0x63) & 255
SB = [sbox(x) for x in range(256)]
ISB = [SB.index(x) for x in range(256)]
hx = lambda b: ' '.join(bytes(b[i:i+4]).hex() for i in range(0, len(b), 4))

def aes(t, k, d):
    m = list(block_in(t, 16)); key = k['cle'].strip()
    key = bytes.fromhex(key) if len(key) in (32, 48, 64) and all(c in '0123456789abcdefABCDEF' for c in key) else key.encode()
    if len(key) not in (16, 24, 32): raise ValueError('Clé de 16, 24 ou 32 octets.')
    Nk = len(key)//4; Nr = Nk + 6
    W = [list(key[4*i:4*i+4]) for i in range(Nk)]; rc = 1
    rows = [['Étape', 'État ou mot (hexadécimal)']]
    for i in range(Nk, 4*(Nr+1)):
        w = W[-1][:]; info = ''
        if i % Nk == 0:
            rot = w[1:]+w[:1]; sub = [SB[v] for v in rot]; w = [sub[0]^rc]+sub[1:]
            info = f'RotWord {bytes(rot).hex()}, SubWord {bytes(sub).hex()}, Rcon {rc:02x} : '; rc = mul(rc, 2)
        elif Nk > 6 and i % Nk == 4: w = [SB[v] for v in w]
        W.append([a ^ b for a, b in zip(W[i-Nk], w)]); rows.append([f'w{i}', info + bytes(W[i]).hex()])
    RK = [sum(W[4*r:4*r+4], []) for r in range(Nr+1)]
    add = lambda s, r: [a ^ b for a, b in zip(s, RK[r])]
    shift = lambda s, g: [s[(i + g*4*(i % 4)) % 16] for i in range(16)]
    def mix(s, M):
        out = []
        for c in range(0, 16, 4):
            for r in range(4):
                v = 0
                for j in range(4): v ^= mul(s[c+j], M[(j-r) % 4])
                out.append(v)
        return out
    def log(name, s): rows.append([name, hx(s)]); return s
    if not d:
        s = log('AddRoundKey 0', add(m, 0))
        for r in range(1, Nr+1):
            s = log(f'Tour {r} SubBytes', [SB[v] for v in s]); s = log('ShiftRows', shift(s, 1))
            if r < Nr: s = log('MixColumns', mix(s, [2,3,1,1]))
            s = log('AddRoundKey', add(s, r))
    else:
        s = log(f'AddRoundKey {Nr}', add(m, Nr))
        for r in range(Nr-1, -1, -1):
            s = log('InvShiftRows', shift(s, -1)); s = log('InvSubBytes', [ISB[v] for v in s])
            s = log(f'AddRoundKey {r}', add(s, r))
            if r: s = log('InvMixColumns', mix(s, [14,11,13,9]))
    out = bytes(s).hex().upper()
    if d: rows.insert(1, ['Texte déchiffré (ASCII)', bytes(s).decode('ascii', 'replace')])
    return out, rows

# ---------- MD6 ----------
M64 = 2**64 - 1
Q = math.isqrt(6 << 1920) & ((1 << 960) - 1)
Q = [(Q >> (64*(14-i))) & M64 for i in range(15)]
RS = [10,5,13,10,11,12,2,7,14,15,7,13,11,7,6,12]
LS = [11,24,9,16,15,9,27,15,6,2,29,8,15,5,31,9]

def md6(data, d=256):
    r, level = 40 + d//4, 0
    while True:
        level += 1; out = b''
        count = max(1, -(-len(data)//512))
        for n in range(count):
            chunk = data[512*n:512*n+512]; pad = 512 - len(chunk)
            U = level << 56 | n
            V = r << 48 | 64 << 40 | (count == 1) << 36 | pad*8 << 20 | d
            chunk += bytes(pad)
            A = Q + [0]*8 + [U, V] + [int.from_bytes(chunk[i:i+8], 'big') for i in range(0, 512, 8)]
            s = 0x0123456789abcdef
            for i in range(89, 89 + 16*r):
                x = s ^ A[i-89] ^ A[i-17] ^ (A[i-18] & A[i-21]) ^ (A[i-31] & A[i-67])
                j = (i-89) % 16; x ^= x >> RS[j]
                A.append((x ^ (x << LS[j])) & M64)
                if j == 15: s = ((s << 1 | s >> 63) & M64) ^ (s & 0x7311c2812425cfa0)
            out += b''.join(v.to_bytes(8, 'big') for v in A[-16:])
        if count == 1: return out[-d//8:].hex()
        data = out

def hashes(t, k, d):
    b = t.encode()
    rows = [['MD5', hashlib.md5(b).hexdigest()], ['MD6-256', md6(b)], ['SHA-1', hashlib.sha1(b).hexdigest()], ['SHA-256', hashlib.sha256(b).hexdigest()]]
    f = bytes([b[0] ^ 1]) + b[1:]
    n = bin(int(hashlib.sha256(b).hexdigest(), 16) ^ int(hashlib.sha256(f).hexdigest(), 16)).count('1')
    rows.append(['Effet avalanche (SHA-256)', f'1 bit modifié en entrée : {n} bits sur 256 changent'])
    return rows[-2][1], rows

DETAIL = dict(desx=des, aesx=aes, hash=hashes)
