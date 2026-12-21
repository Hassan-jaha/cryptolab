const trans=0,cesar=0,affine=0,vig=0,hill=0,rsa=0,block=()=>0;
const A=[
['Classique','trans','Transposition','shuffle','Les lettres changent de place, pas de valeur. L’ordre alphabétique de la clé donne la permutation.',[['cle','Clé','MSIE']],trans,'C[j] = M[π(j)] dans chaque bloc',['Découper le texte en blocs de la longueur de la clé.','Compléter le dernier bloc avec X.','Appliquer la permutation π à chaque bloc.'],'M[π(j)] = C[j]',['Calculer la même permutation π.','Remettre chaque lettre à sa position d’origine.']],
['Classique','cesar','César','rotate-cw','Substitution monoalphabétique par décalage dans ℤ/26ℤ.',[['k','Clé k','3']],cesar,'C = (P + k) mod 26',['Numéroter les lettres de A = 0 à Z = 25.','Ajouter la clé, modulo 26.','Reconvertir en lettre.'],'P = (C − k) mod 26',['Numéroter la lettre chiffrée.','Soustraire la clé, modulo 26.']],
['Classique','affine','Affine','function-square','Substitution définie par une fonction affine.',[['a','a','5'],['b','b','8']],affine,'C = (a·P + b) mod 26',['Vérifier que pgcd(a, 26) = 1.','Multiplier P par a, ajouter b, réduire modulo 26.'],'P = a⁻¹·(C − b) mod 26',['Calculer a⁻¹ tel que a·a⁻¹ ≡ 1 (mod 26).','Appliquer la fonction inverse.']],
['Classique','vig','Vigenère','key-round','Substitution polyalphabétique : chaque lettre de la clé donne un décalage.',[['cle','Clé','CLEF']],vig,'Cᵢ = (Pᵢ + K_(i mod m)) mod 26',['Répéter la clé sur toute la longueur du texte.','Décaler chaque lettre selon la lettre de clé.'],'Pᵢ = (Cᵢ − K_(i mod m)) mod 26',['Répéter la même clé.','Appliquer le décalage inverse.']],
['Classique','hill','Hill','grid-2x2','Chiffrement polygraphique par matrice n × n (n = 2, 3 ou 4 ; entrez n² entiers).',[['m','Matrice K (a b c d)','3 3 2 5']],hill,'C = K · P mod 26',['Découper en blocs de 2 lettres (X si besoin).','Multiplier chaque vecteur par K, modulo 26.'],'P = K⁻¹ · C mod 26, avec K⁻¹ = det(K)⁻¹ · [d −b ; −c a]',['Calculer det(K) et son inverse modulo 26.','Construire K⁻¹ puis multiplier.']],
['Symétrique','des','DES','binary','Chiffrement par blocs de 64 bits, clé de 56 bits utiles (8 caractères), schéma de Feistel à 16 tours. Mode CBC.',[['cle','Clé (8 caractères)','SIE2026!']],block('DES',[8]),'Lᵢ = Rᵢ₋₁ ; Rᵢ = Lᵢ₋₁ ⊕ P(S(E(Rᵢ₋₁) ⊕ Kᵢ))',['CBC : Cⱼ = E_K(Mⱼ ⊕ Cⱼ₋₁), C₀ = IV.','Permutation initiale IP, puis division en L₀ et R₀.','16 tours : expansion E, XOR avec Kᵢ, S-boxes, permutation P.','Permutation finale IP⁻¹.'],'Rᵢ₋₁ = Lᵢ ; Lᵢ₋₁ = Rᵢ ⊕ f(Lᵢ, Kᵢ)',['Même réseau de Feistel avec les sous-clés de K₁₆ à K₁.','CBC : Mⱼ = D_K(Cⱼ) ⊕ Cⱼ₋₁.']],
['Symétrique','aes','AES','shield-check','Chiffrement par blocs de 128 bits, clé de 128, 192 ou 256 bits. Mode CBC.',[['cle','Clé (16, 24 ou 32 caractères)','MasterSIE-2026!!']],block('AES',[16,24,32]),'État ← MixColumns(ShiftRows(SubBytes(État))) ⊕ Kᵢ',['Expansion de la clé (RotWord, SubWord, Rcon).','AddRoundKey initial.','10, 12 ou 14 tours ; le dernier sans MixColumns.'],'État ← InvSubBytes(InvShiftRows(InvMixColumns(État ⊕ Kᵢ)))',['Appliquer les clés de tour dans l’ordre inverse.','Au premier tour inverse, pas d’InvMixColumns.']],
['Asymétrique','rsa','RSA','lock-keyhole','Clé publique pour chiffrer, clé privée pour déchiffrer. Chaque octet est chiffré séparément (version pédagogique).',[['p','p','61'],['q','q','53'],['e','e','17']],rsa,'C = Mᵉ mod n',['n = p·q et φ(n) = (p−1)(q−1).','Choisir e premier avec φ(n).','Élever chaque octet M à la puissance e.'],'M = Cᵈ mod n, avec e·d ≡ 1 (mod φ(n))',['Calculer d par l’algorithme d’Euclide étendu.','Élever chaque C à la puissance d.']],
['Images','img','Chiffrement chaotique','image','Carte logistique, S-box issue d’une permutation, puis diffusion en chaîne (schéma du cours).',[['x','x₀ (entre 0 et 1)','0.79878796'],['mu','μ (3.57 à 4)','3.756']],null,'Yᵢ = ST[Vᵢ, Xᵢ ⊕ Vᵢ ⊕ Yᵢ₋₁]',['xₙ₊₁ = μ·xₙ·(1 − xₙ) ; Vᵢ = ⌊10⁶·xᵢ⌋ mod 256.','P = tri des 256 premières valeurs de V ; chaque ligne i de la S-box est la précédente décalée de i.','Vectoriser les canaux R, V, B puis substituer en chaîne, avec Y₋₁ = V₀.'],'Xᵢ = ST⁻¹[Vᵢ, Yᵢ] ⊕ Vᵢ ⊕ Yᵢ₋₁',['Régénérer V et P avec les mêmes x₀ et μ.','Inverser la S-box puis les deux XOR.']],
['Hachage','hash','MD5 et SHA','fingerprint','Empreinte de taille fixe. Une fonction de hachage est à sens unique : il n’existe pas de déchiffrement.',[],null,'h = H(M)',['Compléter le message et le découper en blocs.','Mettre à jour l’état interne bloc après bloc.','Sortie : MD5 128 bits, SHA-1 160 bits, SHA-256 256 bits.'],'Vérification : H(M′) = h ?',['Recalculer l’empreinte du message reçu.','Comparer : toute différence signale une modification.']]
];


window.lucide=window.lucide||{createIcons(){}};
const $=id=>document.getElementById(id);
const esc=c=>String(c).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const table=r=>'<table>'+r.map(x=>'<tr>'+x.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</table>';
const card=(t,b)=>`<section><h2>${t}</h2>${b}</section>`;
const active=id=>document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.id==id));
const M=(g,id,name,icon,desc,fields,f,steps,text,two,join)=>[g,id,name,icon,desc,fields,0,f,steps,'Inverse',['Appliquer l’opération inverse.'],two?'two':'calc',text,join];
A.push(
 M('Arithmétique','pgcd','Division et PGCD','divide','Plus grand commun diviseur et divisions successives. Entrez a b.',[['a','a','252'],['b','b','198']],'pgcd(a, b) = pgcd(b, a mod b)',['Décomposition en facteurs premiers.','Divisions successives.','Soustractions successives.'],'252 198',false,['a','b']),
 M('Arithmétique','modu','Calcul modulaire','percent','Addition, multiplication et puissance modulo n. Entrez a b n.',[['a','a','3'],['b','b','13'],['n','n','17']],'aᵇ mod n',['Addition et multiplication modulo n.','Exponentiation par carrés successifs.'],'3 13 17',false,['a','b','n']),
 M('Arithmétique','inv','Inverse modulaire','undo-2','Euclide étendu pour trouver a⁻¹ modulo n. Entrez a n.',[['a','a','17'],['n','n','43']],'a·u + n·v = 1',['Euclide étendu ; u mod n est l’inverse.'],'17 43',false,['a','n']),
 M('Arithmétique','mat','Inverse de matrice','grid-3x3','Inverse d’une matrice 2 × 2, utilisée par Hill. Entrez a b c d.',[['a','K₁₁','3'],['b','K₁₂','3'],['c','K₂₁','2'],['d','K₂₂','5']],'K⁻¹ = det⁻¹ · t(com K) mod 26',['Déterminant, son inverse, puis la matrice.'],'3 3 2 5',false,['a','b','c','d']),
 M('Classique','freq','Analyse fréquentielle','bar-chart-3','Cryptanalyse de César : la lettre la plus fréquente est supposée être E (fiable surtout sur un texte long).',[],'k = (lettre fréquente − E) mod 26',['Compter les lettres.','Déduire la clé et déchiffrer.'],'SEGELAZEW AOP QJ LNKFAP Z AJYUYHKLAZEA'),
 M('Symétrique','bits','XOR, décalages, rotations','binary','Texte : mot binaire x.',[['y','Mot y','10111110'],['r','r','3']],'A = B ⊕ C ⇒ B = A ⊕ C',['Le décalage perd des bits, la rotation est réversible.'],'10010110'),
 M('Symétrique','feistel','Schéma de Feistel','repeat','Texte : L R (8 bits chacun). Ici f(R, k) = R ⊕ k, choisie pour l’exemple.',[['cles','Sous-clés','10110010 01011100']],'Lᵢ = Rᵢ₋₁ ; Rᵢ = Lᵢ₋₁ ⊕ f(Rᵢ₋₁, kᵢ)',['Un tour par sous-clé.'],'10011110 10001111',true),
 M('Symétrique','ecb','Mode ECB (AES)','blocks','Chaque bloc est chiffré indépendamment, à comparer avec CBC (module AES).',[['cle','Clé (16 caractères)','MasterSIE-2026!!']],'Cᵢ = E_K(Mᵢ)',['Découper en blocs de 128 bits et chiffrer chacun.'],'MASTERSIE MASTERSIE MASTERSIE MASTERSIE',true),
 M('Images','maps','Cartes chaotiques','activity','Suites pseudo-aléatoires qui fournissent la clé du chiffrement d’images (vecteur V du chapitre 5). Domaines du paramètre : logistique ]0, 4], tente ]0, 2], PWLCM ]0, 0.5], sinus ]0, 1], Chebyshev entier de 2 à 8, Hénon a = 1.4 ; en 2D, le paramètre est y₀.',[['x','Condition initiale x₀','0.79878796'],['p','Paramètre','3.756'],['mu','μ₁ μ₂ μ₃ μ₄ (2D seulement)','3 0.17 3 0.14'],['carte','Carte','logistique',['logistique','tente','pwlcm','chebyshev','sinus','henon','logistique2d']]],'xₙ₊₁ = F(xₙ)',['Génère les 15 premières valeurs de la suite.'],'',false,['x','p']));
A.push(
 M('Symétrique','desx','DES pas à pas','list-ordered','Un bloc : 8 caractères ou 16 chiffres hexadécimaux. Sous-clés et 16 tours affichés.',[['cle','Clé','133457799BBCDFF1']],'Rᵢ = Lᵢ₋₁ ⊕ P(S(E(Rᵢ₋₁) ⊕ Kᵢ))',['PC-1, rotations, PC-2.','IP, 16 tours, IP⁻¹. Déchiffrement : clés inversées.'],'CRYPTAGE',true),
 M('Symétrique','aesx','AES pas à pas','list-tree','Un bloc : 16 caractères ou 32 chiffres hexadécimaux. Expansion de clé et états affichés.',[['cle','Clé','2b7e151628aed2a6abf7158809cf4f3c']],'SubBytes → ShiftRows → MixColumns → AddRoundKey',['Expansion : RotWord, SubWord, Rcon.','Le dernier tour n’a pas de MixColumns.'],'3243f6a8885a308d313198a2e0370734',true));
A.find(a=>a[1]=='hash')[2]='MD5, MD6 et SHA';
const TEX={
 trans:[String.raw`C_j = M_{\pi(j)},\qquad j=1,\dots,m`,String.raw`M_{\pi(j)} = C_j`],
 cesar:[String.raw`C \equiv P + k \pmod{26}`,String.raw`P \equiv C - k \pmod{26}`],
 affine:[String.raw`C \equiv aP + b \pmod{26},\quad \gcd(a,26)=1`,String.raw`P \equiv a^{-1}(C-b) \pmod{26}`],
 vig:[String.raw`C_i \equiv P_i + K_{i \bmod m} \pmod{26}`,String.raw`P_i \equiv C_i - K_{i \bmod m} \pmod{26}`],
 hill:[String.raw`C \equiv K\,P \pmod{26}`,String.raw`P \equiv K^{-1}C \pmod{26},\quad K^{-1}\equiv \det(K)^{-1}\,\mathrm{adj}(K)`],
 des:[String.raw`L_i=R_{i-1},\quad R_i=L_{i-1}\oplus P\big(S(E(R_{i-1})\oplus K_i)\big)`,String.raw`R_{i-1}=L_i,\quad L_{i-1}=R_i\oplus P\big(S(E(L_i)\oplus K_i)\big)`],
 aes:[String.raw`\text{État}_r=\mathrm{AddRoundKey}\big(\mathrm{MixColumns}(\mathrm{ShiftRows}(\mathrm{SubBytes}(\text{État}_{r-1}))),K_r\big)`,String.raw`\text{État}_{r-1}=\mathrm{InvSubBytes}\big(\mathrm{InvShiftRows}(\mathrm{InvMixColumns}(\text{État}_r\oplus K_r))\big)`],
 rsa:[String.raw`C \equiv M^{e} \pmod{n}`,String.raw`M \equiv C^{d} \pmod{n},\quad ed\equiv 1 \pmod{\varphi(n)}`],
 img:[String.raw`Y_i = ST\big[V_i,\;X_i\oplus V_i\oplus Y_{i-1}\big],\quad x_{n+1}=\mu x_n(1-x_n)`,String.raw`X_i = ST^{-1}[V_i,Y_i]\oplus V_i\oplus Y_{i-1}`],
 hash:[String.raw`h = H(M)`,String.raw`H(M')\overset{?}{=}h`],
 pgcd:[String.raw`\gcd(a,b)=\gcd(b,\;a \bmod b)`],
 modu:[String.raw`a^{b} \bmod n`],
 inv:[String.raw`a\,u + n\,v = 1 \;\Rightarrow\; a^{-1}\equiv u \pmod{n}`],
 mat:[String.raw`K^{-1}\equiv \det(K)^{-1}\,\mathrm{adj}(K) \pmod{26}`],
 freq:[String.raw`k \equiv x_{\max} - 4 \pmod{26}`],
 bits:[String.raw`A = B\oplus C \;\Rightarrow\; B = A\oplus C`],
 feistel:[String.raw`L_i=R_{i-1},\quad R_i=L_{i-1}\oplus f(R_{i-1},k_i)`,String.raw`R_{i-1}=L_i,\quad L_{i-1}=R_i\oplus f(L_i,k_i)`],
 ecb:[String.raw`C_i = E_K(M_i)`,String.raw`M_i = D_K(C_i)`],
 maps:[String.raw`x_{n+1}=F(x_n)`]};
TEX.desx=TEX.des;TEX.aesx=TEX.aes;
const REF={'Arithmétique':'Chapitre 2','Classique':'Chapitre 3','Symétrique':'Chapitre 4','Asymétrique':'Chapitre 4','Images':'Chapitre 5','Hachage':'Chapitre 6'};
const att=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
function mathify(){document.querySelectorAll('[data-tex]').forEach(e=>{if(window.katex&&e.dataset.tex)try{katex.render(e.dataset.tex,e,{displayMode:true,throwOnError:false})}catch(x){}})}
const ORDER=['Arithmétique','Classique','Symétrique','Asymétrique','Images','Hachage'];
A.sort((x,y)=>ORDER.indexOf(x[0])-ORDER.indexOf(y[0]));
function intro(){
 active('intro');
 $('main').innerHTML='<h1>Introduction à la cryptographie</h1>'+
 card('Vocabulaire',table([['Cryptanalyse','Retrouver le clair sans la clé (fréquences, force brute)'],['Cryptosystème','Algorithmes, textes clairs et chiffrés, clés'],['Clé','Paramètre du chiffrement et du déchiffrement'],['Texte clair / chiffré','Avant / après chiffrement'],['Cryptologie','Science du secret : cryptographie et cryptanalyse'],['Chiffrement','C = E(M, k)'],['Déchiffrement','M = D(C, k)'],['Symétrique','Même clé : César, Vigenère, Hill, DES, 3DES, AES'],['Asymétrique','Clés publique et privée : RSA, ECC, El Gamal']]))+
 card('Objectifs',table([['Confidentialité','Chiffrement'],['Intégrité','Hachage'],['Authenticité','Signature et certificats'],['Non-répudiation','Signature numérique']]))+
 card('Principes',table([['Kerckhoffs','La sécurité repose sur le secret de la clé seulement'],['Confusion (Shannon)','Relation complexe entre la clé et le chiffré'],['Diffusion (Shannon)','Un symbole clair influence plusieurs symboles chiffrés']]));
}
function home(){
 active('home');
 $('main').innerHTML=`<h1>Tableau de bord</h1><p>Chaque carte ouvre un module avec ses formules, ses étapes et un atelier pratique.</p>
 <div class="grid">${[...new Set(A.map(a=>a[0]))].map(g=>card(g,`<p class="f">${A.filter(a=>a[0]==g).length} module(s)</p>`)).join('')}</div>
 <div class="grid">${A.map(a=>`<section data-go="${a[1]}"><i data-lucide="${a[3]}"></i><h2>${a[2]}</h2><p>${a[4]}</p></section>`).join('')}</div>`;
 document.querySelectorAll('[data-go]').forEach(s=>s.onclick=()=>show(A.find(a=>a[1]==s.dataset.go)));
 lucide.createIcons();
}
async function api(url,opt){$('msg').textContent='';const r=await fetch(url,opt),j=await r.json();if(!r.ok){$('msg').textContent=j.error;return}return j}
function show(a){
 const [,id,name,,desc,fields,,fe,se,fd,sd]=a,img=id=='img',hash=id=='hash'||a[11]=='calc',tool=!!a[11];active(id);
 const ex=(f,s,tx)=>`<p class="f" data-tex="${att(tx||'')}">${f}</p><ol>${s.map(x=>'<li>'+x+'</li>').join('')}</ol>`;
 const inputs=fields.map(f=>f[3]?`<label>${f[1]}<select id="k_${f[0]}">${f[3].map(o=>`<option${o==f[2]?' selected':''}>${o}</option>`).join('')}</select></label>`:`<label>${f[1]}<input id="k_${f[0]}" value="${f[2]}"></label>`).join('');
 $('main').innerHTML=`<h1>${name}</h1><p>${desc}</p><p class="ref">Référence : cours de cryptographie et sécurité informatique, ${REF[a[0]]}.</p><div class="two">${card(tool?'Principe':hash?'Hachage':'Chiffrement',ex(fe,se,(TEX[id]||[])[0]))}${(a[11]=='calc'?'':card(hash?'Intégrité':'Déchiffrement',ex(fd,sd,(TEX[id]||[])[1])))}</div>`+
 card('Atelier',(img?'<label>Image (pour déchiffrer, utilisez le PNG téléchargé, jamais un JPG ou une capture d’écran)<input type="file" id="file" accept="image/*"></label>':(a[13]?'':'<label>Texte<textarea id="in" rows="4">'+(a[12]||'MASTERSIE')+'</textarea></label>'))+inputs+
 `<button id="enc">${hash?'Calculer':'Chiffrer'}</button>${hash?'':'<button id="dec">Déchiffrer</button>'}<button id="use" class="alt">Reprendre le résultat en entrée</button>${img?'<button id="dl" class="alt">Télécharger PNG</button>':''}<p id="msg" class="err"></p><p id="tm" class="ref"></p>`+
 (img?'<div class="two">'+['Entrée','Résultat'].map((t,i)=>`<div><h2>${t}</h2><img class="pic" id="p${i}" alt=""><p id="s${i}"></p><canvas id="h${i}" width="256" height="100"></canvas></div>`).join('')+'</div>':'<label>Résultat<textarea id="out" rows="4" readonly></textarea></label><div class="wrap" id="trace"></div>'));
 mathify();
 if(NOTES[id])$('main').insertAdjacentHTML('beforeend',NOTES[id]());
 if(id=='desx'||id=='aesx')sboxes(id);
 img?imageLab():textLab(a);
}
const T=(title,rows)=>card(title,'<div class="wrap">'+table(rows)+'</div>');
const NOTES={
 vig:()=>T('Carré de Vigenère (ligne : clé, colonne : clair)',[...Array(27)].map((_,r)=>[...Array(27)].map((_,c)=>r||c?String.fromCharCode(65+(!r?c-1:!c?r-1:(r+c-2)%26)):''))),
 des:()=>T('DES et AES',[['','DES','AES'],['Clé','56 bits','128, 192, 256 bits'],['Bloc','64 bits','128 bits'],['Structure','Feistel, 16 tours','Substitution et permutation, 10 à 14 tours'],['Sécurité','Inadéquat','Sûr']])+T('Chiffrement par blocs et par flots',[['Par blocs','Traite des blocs de taille fixe (DES, AES)'],['Par flots','Traite bit par bit ou caractère par caractère (RC4)']]),
 rsa:()=>T('Sécurité de RSA',[['Principe','La sécurité repose sur la difficulté de factoriser n'],['Risque','Avec de petits p et q, d se retrouve facilement'],['En pratique','Utiliser de très grands nombres premiers']]),
 img:()=>T('Théorie du chiffrement d’images',[['DES, AES, RSA','Peu adaptés : blocs indépendants, attaques statistiques'],['Cartes chaotiques','Déterministes, non périodiques, très sensibles à la clé'],['Espace de clés','x₀ et μ réels sur 64 bits : environ 2^128, supérieur à 2^100'],['Valeurs attendues','Entropie ≈ 8, corrélation ≈ 0, NPCR > 99,6 %, UACI > 33,34 %']]),
 hash:()=>T('Propriétés des fonctions de hachage',[['Taille fixe','Quelle que soit la longueur du message'],['Sens unique','Impossible de retrouver x à partir de H(x)'],['Collision faible','Pour x donné, trouver y avec H(y) = H(x) est impraticable'],['Collision forte','Trouver x, y avec H(x) = H(y) est impraticable'],['Avalanche','Un bit modifié change environ la moitié des bits']])
};
NOTES.aes=NOTES.des;
async function sboxes(id){const j=await(await fetch('/api/tables')).json();
 $('main').insertAdjacentHTML('beforeend',id=='desx'?j.des.map((b,i)=>T('S-box S'+(i+1),b)).join(''):T('S-Box AES (ligne et colonne : chiffres hexadécimaux)',j.aes))}
function textLab(a){
 let last=null;
 const run=async decrypt=>{$('out').value='';$('trace').innerHTML='';$('tm').textContent='';const txt=a[13]?a[13].map(i=>$('k_'+i).value).join(' '):$('in').value;const keys=Object.fromEntries(a[5].map(f=>[f[0],$('k_'+f[0]).value]));
  const j=await api('/api/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({algo:a[1],text:decrypt&&last&&last.inp==txt?last.out:txt,keys,decrypt})});
  if(j){$('tm').textContent='Temps de calcul : '+j.ms+' ms';if(!decrypt)last={inp:txt,out:j.out};$('out').value=j.out;$('trace').innerHTML=table(j.rows)}};
 $('enc').onclick=()=>run(false);if($('dec'))$('dec').onclick=()=>run(true);
 $('use').onclick=()=>{if($('in')&&$('out').value)$('in').value=$('out').value};
}
function histo(c,h){const g=c.getContext('2d'),m=Math.max(...h);g.clearRect(0,0,256,100);g.fillStyle='#1676a8';h.forEach((v,i)=>g.fillRect(i,100,1,-v/m*100))}
function imageLab(){
 let file,result,cipher=null;
 $('file').onchange=e=>{file=e.target.files[0];result=null;cipher=null;$('p0').src=URL.createObjectURL(file);$('p1').removeAttribute('src')};
 const run=async mode=>{if(!file){$('msg').textContent='Choisissez une image.';return}
  const f=new FormData();const src=mode=='dec'&&cipher?cipher:file;f.append('file',src);f.append('x',$('k_x').value);f.append('mu',$('k_mu').value);f.append('mode',mode);
  $('msg').textContent='Calcul en cours';const j=await api('/api/image',{method:'POST',body:f});if(!j)return;
  result=j.image;$('p1').src=result;if(mode=='enc')cipher=new File([await(await fetch(result)).blob()],'chiffre.png');else $('p0').src=URL.createObjectURL(src);[j.avant,j.apres].forEach((s,i)=>{$('s'+i).textContent=`Entropie : ${s.entropie}. Corrélation horizontale : ${s.correlation}. Histogramme :`;$('s'+i).textContent+=` Verticale : ${s.vert}. Diagonale : ${s.diag}.`;histo($('h'+i),s.histo)});if(j.npcr!==undefined)$('s1').textContent+=` NPCR : ${j.npcr} %. UACI : ${j.uaci} % (premier pixel modifié).`;$('s1').textContent+=` Temps de calcul : ${j.ms} ms.`};
 $('enc').onclick=()=>run('enc');$('dec').onclick=()=>run('dec');
 $('use').onclick=async()=>{if(!result)return;file=new File([await(await fetch(result)).blob()],'resultat.png');$('p0').src=result;$('p1').removeAttribute('src')};
 $('dl').onclick=()=>{if(!result)return;const l=document.createElement('a');l.href=result;l.download='resultat.png';l.click()};
}
let group='';
const add=(id,icon,label,fn)=>{const b=document.createElement('button');b.dataset.id=id;b.innerHTML=`<i data-lucide="${icon}"></i>${label}`;b.onclick=fn;$('nav').appendChild(b)};
add('home','layout-dashboard','Tableau de bord',home);
add('intro','book-open','Introduction',intro);
A.forEach(a=>{if(a[0]!=group){group=a[0];$('nav').insertAdjacentHTML('beforeend',`<p>${group}</p>`)}add(a[1],a[3],a[2],()=>{show(a);lucide.createIcons()})});
home();
