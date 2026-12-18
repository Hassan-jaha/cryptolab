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
const M=(g,id,name,icon,desc,fields,f,steps,text,two)=>[g,id,name,icon,desc,fields,0,f,steps,'Inverse',['Appliquer l’opération inverse.'],two?'two':'calc',text];
A.push(
 M('Arithmétique','pgcd','Division et PGCD','divide','Plus grand commun diviseur et divisions successives. Entrez a b.',[],'pgcd(a, b) = pgcd(b, a mod b)',['Décomposition en facteurs premiers.','Divisions successives.','Soustractions successives.'],'252 198'),
 M('Arithmétique','modu','Calcul modulaire','percent','Addition, multiplication et puissance modulo n. Entrez a b n.',[],'aᵇ mod n',['Addition et multiplication modulo n.','Exponentiation par carrés successifs.'],'3 13 17'),
 M('Arithmétique','inv','Inverse modulaire','undo-2','Euclide étendu pour trouver a⁻¹ modulo n. Entrez a n.',[],'a·u + n·v = 1',['Euclide étendu ; u mod n est l’inverse.'],'17 43'),
 M('Arithmétique','mat','Inverse de matrice','grid-3x3','Inverse d’une matrice 2 × 2, utilisée par Hill. Entrez a b c d.',[],'K⁻¹ = det⁻¹ · t(com K) mod 26',['Déterminant, son inverse, puis la matrice.'],'3 3 2 5'),
 M('Classique','freq','Analyse fréquentielle','bar-chart-3','Cryptanalyse de César : la lettre la plus fréquente est supposée être E (fiable surtout sur un texte long).',[],'k = (lettre fréquente − E) mod 26',['Compter les lettres.','Déduire la clé et déchiffrer.'],'SEGELAZEW AOP QJ LNKFAP Z AJYUYHKLAZEA'),
 M('Symétrique','bits','XOR, décalages, rotations','binary','Texte : mot binaire x.',[['y','Mot y','10111110'],['r','r','3']],'A = B ⊕ C ⇒ B = A ⊕ C',['Le décalage perd des bits, la rotation est réversible.'],'10010110'),
 M('Symétrique','feistel','Schéma de Feistel','repeat','Texte : L R (8 bits chacun). Ici f(R, k) = R ⊕ k, choisie pour l’exemple.',[['cles','Sous-clés','10110010 01011100']],'Lᵢ = Rᵢ₋₁ ; Rᵢ = Lᵢ₋₁ ⊕ f(Rᵢ₋₁, kᵢ)',['Un tour par sous-clé.'],'10011110 10001111',true),
 M('Symétrique','ecb','Mode ECB (AES)','blocks','Chaque bloc est chiffré indépendamment, à comparer avec CBC (module AES).',[['cle','Clé (16 caractères)','MasterSIE-2026!!']],'Cᵢ = E_K(Mᵢ)',['Découper en blocs de 128 bits et chiffrer chacun.'],'MASTERSIE MASTERSIE MASTERSIE MASTERSIE',true),
 M('Images','maps','Cartes chaotiques','activity','Texte : x₀ et paramètre. Pour la tente r ∈ ]0, 2], PWLCM p ∈ ]0, 0.5[, Hénon a = 1.4.',[['mu','μ1 μ2 μ3 μ4 (2D seulement)','3 0.17 3 0.14'],['carte','Carte (logistique, tente, pwlcm, chebyshev, sinus, henon, logistique2d ; pour 2D le texte est x₀ y₀)','logistique']],'xₙ₊₁ = F(xₙ)',['Génère les 15 premières valeurs.'],'0.79878796 3.756'));
A.push(
 M('Symétrique','desx','DES pas à pas','list-ordered','Un bloc : 8 caractères ou 16 chiffres hexadécimaux. Sous-clés et 16 tours affichés.',[['cle','Clé','133457799BBCDFF1']],'Rᵢ = Lᵢ₋₁ ⊕ P(S(E(Rᵢ₋₁) ⊕ Kᵢ))',['PC-1, rotations, PC-2.','IP, 16 tours, IP⁻¹. Déchiffrement : clés inversées.'],'CRYPTAGE',true),
 M('Symétrique','aesx','AES pas à pas','list-tree','Un bloc : 16 caractères ou 32 chiffres hexadécimaux. Expansion de clé et états affichés.',[['cle','Clé','2b7e151628aed2a6abf7158809cf4f3c']],'SubBytes → ShiftRows → MixColumns → AddRoundKey',['Expansion : RotWord, SubWord, Rcon.','Le dernier tour n’a pas de MixColumns.'],'3243f6a8885a308d313198a2e0370734',true));
A.find(a=>a[1]=='hash')[2]='MD5, MD6 et SHA';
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
 const ex=(f,s)=>`<p class="f">${f}</p><ol>${s.map(x=>'<li>'+x+'</li>').join('')}</ol>`;
 const inputs=fields.map(f=>`<label>${f[1]}<input id="k_${f[0]}" value="${f[2]}"></label>`).join('');
 $('main').innerHTML=`<h1>${name}</h1><p>${desc}</p><div class="two">${card(tool?'Principe':hash?'Hachage':'Chiffrement',ex(fe,se))}${(a[11]=='calc'?'':card(hash?'Intégrité':'Déchiffrement',ex(fd,sd)))}</div>`+
 card('Atelier',(img?'<label>Image (pour déchiffrer, utilisez le PNG téléchargé, jamais un JPG ou une capture d’écran)<input type="file" id="file" accept="image/*"></label>':'<label>Texte<textarea id="in" rows="4">'+(a[12]||'MASTERSIE')+'</textarea></label>')+inputs+
 `<button id="enc">${hash?'Calculer':'Chiffrer'}</button>${hash?'':'<button id="dec">Déchiffrer</button>'}<button id="use" class="alt">Reprendre le résultat en entrée</button>${img?'<button id="dl" class="alt">Télécharger PNG</button>':''}<p id="msg" class="err"></p>`+
 (img?'<div class="two">'+['Entrée','Résultat'].map((t,i)=>`<div><h2>${t}</h2><img class="pic" id="p${i}" alt=""><p id="s${i}"></p><canvas id="h${i}" width="256" height="100"></canvas></div>`).join('')+'</div>':'<label>Résultat<textarea id="out" rows="4" readonly></textarea></label><div class="wrap" id="trace"></div>'));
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
 const run=async decrypt=>{$('out').value='';$('trace').innerHTML='';const keys=Object.fromEntries(a[5].map(f=>[f[0],$('k_'+f[0]).value]));
  const j=await api('/api/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({algo:a[1],text:decrypt&&last&&last.inp==$('in').value?last.out:$('in').value,keys,decrypt})});
  if(j){if(!decrypt)last={inp:$('in').value,out:j.out};$('out').value=j.out;$('trace').innerHTML=table(j.rows)}};
 $('enc').onclick=()=>run(false);if($('dec'))$('dec').onclick=()=>run(true);
 $('use').onclick=()=>{if($('out').value)$('in').value=$('out').value};
}
function histo(c,h){const g=c.getContext('2d'),m=Math.max(...h);g.clearRect(0,0,256,100);g.fillStyle='#1676a8';h.forEach((v,i)=>g.fillRect(i,100,1,-v/m*100))}
function imageLab(){
 let file,result,cipher=null;
 $('file').onchange=e=>{file=e.target.files[0];result=null;cipher=null;$('p0').src=URL.createObjectURL(file);$('p1').removeAttribute('src')};
 const run=async mode=>{if(!file){$('msg').textContent='Choisissez une image.';return}
  const f=new FormData();const src=mode=='dec'&&cipher?cipher:file;f.append('file',src);f.append('x',$('k_x').value);f.append('mu',$('k_mu').value);f.append('mode',mode);
  $('msg').textContent='Calcul en cours';const j=await api('/api/image',{method:'POST',body:f});if(!j)return;
  result=j.image;$('p1').src=result;if(mode=='enc')cipher=new File([await(await fetch(result)).blob()],'chiffre.png');else $('p0').src=URL.createObjectURL(src);[j.avant,j.apres].forEach((s,i)=>{$('s'+i).textContent=`Entropie : ${s.entropie}. Corrélation horizontale : ${s.correlation}. Histogramme :`;$('s'+i).textContent+=` Verticale : ${s.vert}. Diagonale : ${s.diag}.`;histo($('h'+i),s.histo)});if(j.npcr!==undefined)$('s1').textContent+=` NPCR : ${j.npcr} %. UACI : ${j.uaci} % (premier pixel modifié).`};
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
