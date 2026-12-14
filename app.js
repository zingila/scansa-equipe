/* Suivi d'équipe Scansa. Données : Supabase (table elements, une collection par onglet).
   Mode démo (uniquement en local, ?demo) : localStorage, pour essayer sans base. */
'use strict';
{
/* ---------- définitions ---------- */
const COLS=['taches','pistes','contacts','mails','reunions','pitch','journal','documents','notes','propositions','contenus','veille'];
const S={};COLS.forEach(c=>S[c]={});
let P={louis:'Louis',br:'Br.',nesrine:'Nesrine',tous:'Les trois'};
let ALIAS=[[/\s(br\.?|brandon)\s/i,'br'],[/\s(nesrine|fatiha)\s/i,'nesrine'],[/\s(louis)\s/i,'louis'],[/\s(tous|les trois|équipe)\s/i,'tous']];
const ET={'a-contacter':'À contacter','en-preparation':'En préparation','contacte':'Contacté','rdv':'Rendez-vous','en-cours':'En cours','gagne':'Accord','pause':'En pause'};
const MS={'brouillon':'Brouillon','a-confirmer':'Envoi à confirmer','envoye':'Envoyé'};
const CS={'idee':'Idée','brouillon':'Brouillon','valide':'Validé','publie':'Publié'};
const CANAL={'linkedin':'LinkedIn','instagram':'Instagram','site':'Site scansa.fr','presse':'Presse','autre':'Autre'};
const VT={'appel-offres':'Appel d’offres','subvention':'Subvention, aide','concours':'Concours, prix, label','evenement':'Événement','presse':'Presse, média','partenaire':'Partenaire possible','autre':'Autre'};
const VS={'a-traiter':'À traiter','retenu':'Retenu','ecarte':'Écarté'};
const CATC={'':'Autre','mairie':'Mairie'};const estMairie=c=>c.categorie==='mairie';
const PRIO={'':'—','haute':'Haute','moyenne':'Moyenne','basse':'Basse'};
const NOM={taches:'tâche',pistes:'piste',contacts:'contact',mails:'mail',reunions:'réunion',pitch:'partie du pitch',journal:'entrée du journal',documents:'document',notes:'note de réunion',contenus:'contenu',veille:'signal de veille'};
const V=[
 ['Accueil'],['jour','Aujourd’hui'],['valider','À valider'],
 ['Suivi'],['taches','Tâches'],['pistes','Pipeline'],['reunions','Réunions'],['notes','Notes de réunion'],
 ['Marketing'],['mails','Mails'],['contenus','Contenu'],['veille','Veille'],['pitch','Pitch'],
 ['Carnet'],['contacts','Contacts'],['journal','Journal'],['stats','Statistiques']];
const F={
taches:[['titre','Tâche'],['qui','Qui (une ou plusieurs personnes)','quis'],['echeance','Échéance','date'],['heure','Heure','time'],['piste','Piste','piste'],['statut','Statut',{'a-faire':'À faire','fait':'Fait'}],['note','Note','area']],
pistes:[['nom','Nom'],['type','Type'],['etape','Étape',ET],['priorite','Priorité',PRIO],['qui','Qui suit','qui'],['prochaine','Prochaine étape'],['relance','Date de relance','date'],['pourquoi','Pourquoi elle compte','area'],['contacts','Personnes','area'],['note','Note','area']],
contacts:[['nom','Nom'],['org','Organisation (pour une mairie : la commune)'],['categorie','Catégorie',CATC],['role','Rôle'],['mail','Mail','email'],['tel','Téléphone','tel'],['piste','Piste','piste'],['note','Note','area']],
mails:[['titre','Nom court'],['qui','Qui envoie','qui'],['a','À'],['cc','Copie'],['objet','Objet'],['pj','Pièce jointe'],['corps','Texte','lg'],['statut','Statut',MS],['envoye_le','Envoyé le','date'],['piste','Piste','piste']],
reunions:[['titre','Titre'],['date','Date','date'],['heure','Heure','time'],['duree','Durée (min)','number'],['lieu','Lieu'],['ordre','Ordre du jour','area'],['compte_rendu','Compte rendu','area']],
pitch:[['ordre','Ordre','number'],['partie','Partie'],['qui','Qui parle','qui'],['duree','Durée (s)','number'],['texte','Texte (___ = à remplir)','lg']],
journal:[['date','Date','date'],['qui','Qui','qui'],['texte','Ce qui s’est passé','area']],
documents:[['titre','Titre'],['ou','Où le trouver'],['lien','Lien (https)'],['note','Note','area']],
notes:[['date','Date de la réunion','date'],['titre','Titre'],['qui','Déposé par','qui'],['texte','Notes, transcription ou compte rendu','lg'],['statut','Statut',{'a-traiter':'À traiter','traitee':'Traitée'}],['resume','Ce que l’agent en a tiré','area']],
contenus:[['titre','Sujet'],['canal','Canal',CANAL],['statut','Statut',CS],['qui','Qui s’en occupe','qui'],['date_pub','Date de publication','date'],['texte','Texte','lg'],['visuel','Visuel prévu'],['lien','Lien une fois publié'],['note','Note','area']],
veille:[['titre','Signal'],['type','Type',VT],['statut','Statut',VS],['source','Source'],['lien','Lien (https)'],['echeance','Échéance','date'],['piste','Piste','piste'],['qui','Qui regarde','qui'],['note','Note','area']]};
const DEF=()=>({contacts:{categorie:catC==='mairie'?'mairie':''},taches:{qui:moi||'tous',statut:'a-faire',echeance:TODAY},pistes:{etape:'a-contacter',qui:moi},mails:{statut:'brouillon',qui:moi},reunions:{date:TODAY,heure:'21:00',duree:'60',lieu:'Google Meet'},pitch:{duree:'30'},journal:{date:TODAY,qui:moi},notes:{date:TODAY,qui:moi,statut:'a-traiter'},contenus:{canal:'linkedin',statut:'idee',qui:moi},veille:{type:'appel-offres',statut:'a-traiter',qui:moi}});

/* ---------- outils ---------- */
const $=s=>document.querySelector(s);
const h=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const pd=s=>{const[a,b,c]=String(s).split('-').map(Number);return new Date(a,b-1,c)};
const TODAY=ymd(new Date());
const addD=n=>{const d=new Date();d.setDate(d.getDate()+n);return ymd(d)};
const JOURS=['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
const MOIS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const fd=s=>{if(!s)return'';const d=pd(s);return isNaN(d)?h(s):d.getDate()+' '+MOIS[d.getMonth()]};
const fdl=s=>{const d=pd(s);return JOURS[d.getDay()]+' '+d.getDate()+' '+['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'][d.getMonth()]};
const rel=s=>{if(!s)return'Sans date';if(s===TODAY)return'Aujourd’hui';if(s===addD(1))return'Demain';if(s===addD(-1))return'Hier';const k=(pd(s)-pd(TODAY))/864e5;return k>0&&k<7?JOURS[pd(s).getDay()].replace(/^./,c=>c.toUpperCase()):fd(s)};
// Colonne de date : « Lundi » + la vraie date dessous (et l'heure), pour qu'on voie toujours le jour exact.
const quand=(d,hr)=>{const r=rel(d);const sous=[d&&r!==fd(d)?fd(d):'',hr||''].filter(Boolean).join(' · ');return h(r)+`<small>${h(sous)}</small>`};
const arr=c=>Object.entries(S[c]||{}).map(([id,o])=>({id,...o}));
const nid=c=>c.slice(0,1)+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const lien=u=>/^https:\/\//.test(u||'')?u:'';
let moi='',filtre='',sb=null,mode='',undo=null,monMail='';
try{filtre=localStorage.getItem('scansa-filtre')||''}catch(e){}
let catC='';try{catC=localStorage.getItem('scansa-cat-contacts')||''}catch(e){}
let vueT='liste',calMois=TODAY.slice(0,7);try{vueT=localStorage.getItem('scansa-vue-taches')==='cal'?'cal':'liste'}catch(e){}

/* ---------- stockage ---------- */
const LK='scansa-suivi-demo';
const CFG=window.SUIVI_CONFIG||{};
try{if(location.hash==='#telephone')localStorage.setItem('suivi_tel','1')}catch(e){}
const local=/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
function lsave(){try{localStorage.setItem(LK,JSON.stringify(S))}catch(e){}}
async function save(c,id,o){S[c][id]=o;render();
  if(mode==='db'){const{error}=await sb.from('elements').upsert({collection:c,id,data:o,supprime:false},{onConflict:'collection,id'});if(error)fail(error)}else lsave()}
async function del(c,id){const o=S[c][id];delete S[c][id];render();undo=()=>restore(c,id,o);toast('Mis à la corbeille.');
  if(mode==='db'){const{error}=await sb.from('elements').update({supprime:true}).eq('collection',c).eq('id',id);if(error)fail(error)}else lsave()}
async function restore(c,id,o){if(mode==='db'){const{data,error}=await sb.from('elements').update({supprime:false}).eq('collection',c).eq('id',id).select('data');if(error)return fail(error);S[c][id]=data&&data[0]?data[0].data:o}else S[c][id]=o;lsave();render()}
function fail(e){note('Enregistrement impossible ('+h(e&&(e.message||e.code)||'erreur')+'). Rechargez la page ; si cela continue, prévenez Br.')}
function note(t){const b=$('#ban');b.innerHTML=t;b.classList.add('on')}

async function chargerDb(){
  const out={};COLS.forEach(c=>out[c]={});
  for(let from=0;;from+=1000){
    const{data,error}=await sb.from('elements').select('collection,id,data').eq('supprime',false).range(from,from+999);
    if(error)throw error;
    data.forEach(r=>{(out[r.collection]=out[r.collection]||{})[r.id]=r.data});
    if(data.length<1000)break}
  Object.keys(out).forEach(c=>S[c]=out[c]);
}
function ecouter(){
  sb.channel('elements').on('postgres_changes',{event:'*',schema:'public',table:'elements'},p=>{
    const r=p.new;if(!r||!r.collection)return;
    S[r.collection]=S[r.collection]||{};
    if(r.supprime)delete S[r.collection][r.id];else S[r.collection][r.id]=r.data;
    if(!$('#dlg').open)render()}).subscribe(st=>{if(st==='CHANNEL_ERROR'||st==='TIMED_OUT')note('La synchronisation en direct est coupée : rechargez la page pour voir les derniers changements.')});
}

/* ---------- démarrage ---------- */
async function boot(){
  const demo=local&&(new URLSearchParams(location.search).has('demo')||!CFG.url);
  if(demo)return bootDemo();
  if(!CFG.url||!window.supabase){$('#login').hidden=false;$('#lmsg').textContent='Page pas encore reliée à sa base.';$('#lform').hidden=true;return}
  sb=supabase.createClient(CFG.url,CFG.cle,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
  const{data:{session}}=await sb.auth.getSession();
  if(session)return entrer(session);
  ecranConnexion();
  sb.auth.onAuthStateChange((ev,s)=>{if(s&&mode!=='db')entrer(s)});
}
function ecranConnexion(){
  $('#app').hidden=true;$('#login').hidden=false;
  const msg=t=>$('#lmsg').textContent=t;
  // Décompte avant un nouvel envoi : Supabase refuse un second mail vers la même adresse avant DELAI secondes.
  const DELAI=30,btn=$('#lbtn');let minuteur=null;
  const decompte=fin=>{clearInterval(minuteur);const pas=()=>{const s=Math.ceil((fin-Date.now())/1000);
      if(s>0){btn.disabled=true;btn.textContent='Renvoyer dans '+s+' s'}else{clearInterval(minuteur);btn.disabled=false;btn.textContent='Renvoyer le lien';localStorage.removeItem('suivi_envoi');if(/décompte/.test($('#lmsg').textContent))msg('Vous pouvez redemander un lien : seul le dernier mail reçu fonctionnera.')}};
    pas();minuteur=setInterval(pas,1000)};
  const dernier=+localStorage.getItem('suivi_envoi')||0;
  if(dernier+DELAI*1000>Date.now()){decompte(dernier+DELAI*1000);$('#lcode').hidden=false}
  $('#lform').onsubmit=async e=>{e.preventDefault();const m=$('#lmail').value.trim().toLowerCase();if(!m||btn.disabled)return;
    btn.disabled=true;msg('Envoi…');
    const{error}=await sb.auth.signInWithOtp({email:m,options:{shouldCreateUser:false,emailRedirectTo:location.origin+location.pathname}});
    btn.disabled=false;
    if(error){if(/rate|limit|security purposes|seconds/i.test(error.message)){const n=+((error.message.match(/(\d+)\s*sec/)||[])[1])||DELAI;decompte(Date.now()+n*1000);msg('Un mail vient déjà de partir : attendez la fin du décompte avant d’en redemander un.')}
      else msg('Cette adresse n’a pas accès, ou l’envoi a échoué.');return}
    const fin=Date.now()+DELAI*1000;localStorage.setItem('suivi_envoi',String(fin-DELAI*1000));decompte(fin);
    msg('Mail envoyé. Il arrive en général en moins d’une minute : regardez aussi les indésirables. Si vous en redemandez un, seul le dernier mail reçu fonctionne.');$('#lcode').hidden=false};
  $('#lcode').onsubmit=async e=>{e.preventDefault();const{error}=await sb.auth.verifyOtp({email:$('#lmail').value.trim().toLowerCase(),token:$('#lcodev').value.trim(),type:'email'});if(error)msg('Code refusé ou expiré.')};
}
async function entrer(session){
  if(mode==='db')return;mode='db';monMail=(session.user.email||'').toLowerCase();
  $('#login').hidden=true;$('#app').hidden=false;
  const{data:m,error}=await sb.from('membres').select('email,cle,prenom,alias');
  if(error||!m||!m.some(x=>x.email===monMail)){$('#app').hidden=true;$('#login').hidden=false;$('#lform').hidden=true;$('#lsub').textContent='L’adresse '+monMail+' n’a pas accès à ce suivi.';
    $('#lmsg').innerHTML='<button class="btn s" id="lout" type="button">Changer d’adresse</button>';$('#lout').onclick=async()=>{await sb.auth.signOut();location.reload()};return}
  P={tous:'Les trois'};ALIAS=[[/\s(tous|les trois|équipe)\s/i,'tous']];
  m.forEach(x=>{P[x.cle]=x.prenom;const n=[x.prenom.replace(/\.$/,''),...(x.alias||[])].map(a=>a.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));ALIAS.unshift([new RegExp('\\s('+n.join('|')+')\\.?\\s','i'),x.cle])});
  moi=(m.find(x=>x.email===monMail)||{}).cle||'';
  $('#who').innerHTML=`<div>Connecté : <b>${h(P[moi]||monMail)}</b></div><button type="button" data-tel>Calendrier sur mon téléphone</button><button type="button" id="out">Se déconnecter</button>`;
  $('#who [data-tel]').onclick=()=>calTel();
  $('#out').onclick=async()=>{await sb.auth.signOut();location.reload()};
  render();note('Chargement…');
  try{await chargerDb();$('#ban').classList.remove('on');ecouter();render()}catch(e){note('Données indisponibles ('+h(e.message||e.code)+').')}
  // Lien « Ajouter mes tâches au calendrier » du récap du matin : equipe.scansa.fr/#telephone
  // (le lien de connexion par mail perd le « #telephone » : on s'en souvient dans le navigateur)
  if(location.hash==='#telephone'||localStorage.getItem('suivi_tel')){localStorage.removeItem('suivi_tel');history.replaceState(null,'',location.pathname+location.search+'#taches');render();calTel()}
}
async function bootDemo(){
  mode='demo';$('#app').hidden=false;
  try{const l=JSON.parse(localStorage.getItem(LK)||'null');if(l)COLS.forEach(c=>S[c]=l[c]||{})}catch(e){}
  if(!Object.values(S).some(o=>Object.keys(o).length)){try{const j=await (await fetch('../prive/depart_site1_9dec.json')).json();COLS.forEach(c=>S[c]=j[c]||{});lsave()}catch(e){}}
  try{moi=localStorage.getItem('scansa-moi')||''}catch(e){}
  $('#who').innerHTML=`<div>Mode démo (local)</div><select id="moi"><option value="">Je suis…</option>${['louis','br','nesrine'].map(k=>`<option value="${k}" ${moi===k?'selected':''}>${P[k]}</option>`).join('')}</select><button type="button" id="raz">Repartir du site 1</button>`;
  $('#moi').onchange=()=>{moi=$('#moi').value;try{localStorage.setItem('scansa-moi',moi)}catch(e){}render()};
  $('#raz').onclick=()=>{localStorage.removeItem(LK);location.reload()};
  note('Mode démo : les changements restent dans ce navigateur. La vraie version est sur equipe.scansa.fr.');render();
}

/* ---------- rendu ---------- */
const vue=()=>{const v=location.hash.slice(1);return V.some(x=>x[0]===v&&x[1])?v:'jour'};
const aValider=()=>arr('propositions').filter(p=>p.statut==='a-valider');
function navs(){const v=vue();const n={taches:arr('taches').filter(t=>t.statut!=='fait'&&t.echeance&&t.echeance<=TODAY).length,mails:arr('mails').filter(m=>m.statut!=='envoye').length,valider:aValider().length,notes:arr('notes').filter(x=>x.statut==='a-traiter').length,veille:arr('veille').filter(x=>x.statut==='a-traiter').length};
  $('#nav').innerHTML=V.map(([k,l])=>l?`<a href="#${k}" class="${k===v?'on':''}">${l}${n[k]?`<b class="${k==='valider'?'hot':''}">${n[k]}</b>`:''}</a>`:`<div class="grp">${k}</div>`).join('');
  $('#mob').innerHTML=V.filter(x=>x[1]).map(([k,l])=>`<a href="#${k}" class="${k===v?'on':''}">${l}${n[k]?`<b>${n[k]}</b>`:''}</a>`).join('')}
function render(){if($('#app').hidden)return;navs();const v=vue();$('#view').innerHTML=(R[v]||R.jour)();bind();if(v==='journal')histo()}
// Une tâche peut avoir plusieurs responsables : qui = « br,nesrine » (ou « tous », ou une seule clé).
const quis=k=>String(k||'').split(',').map(x=>x.trim()).filter(Boolean);
const nomQui=k=>k==='tous'?P.tous:quis(k).map(x=>P[x]||x).join(' et ');
const qui=k=>k?`<span class="tag n">${h(nomQui(k))}</span>`:'';
const chips=()=>`<div class="bar">${[['','Tout le monde'],...Object.entries(P).filter(([k])=>k!=='tous')].map(([k,l])=>`<button class="chip ${filtre===k?'on':''}" data-f="${k}" type="button">${h(l)}</button>`).join('')}</div>`;
const pourMoi=t=>!filtre||t.qui==='tous'||quis(t.qui).includes(filtre);
function trow(t){const late=t.statut!=='fait'&&t.echeance&&t.echeance<TODAY;const p=t.piste&&S.pistes[t.piste];
  return `<div class="row ${late?'late':''} ${t.statut==='fait'?'done':''}" data-o="taches/${h(t.id)}"><div class="when">${quand(t.echeance,t.heure)}</div><button class="tick" type="button" aria-label="Fait" data-tick="${h(t.id)}"></button><div><div class="t">${h(t.titre)}</div>${t.note||p?`<div class="meta">${p?h(p.nom)+(t.note?' · ':''):''}${h(t.note||'')}</div>`:''}</div>${qui(t.qui)}</div>`}
function tlist(l,vide){return l.length?`<div class="list">${l.map(trow).join('')}</div>`:`<div class="list"><div class="empty">${vide}</div></div>`}
/* ---------- calendrier des tâches ---------- */
const bascule=()=>`<div class="seg" role="group" aria-label="Affichage des tâches"><button type="button" data-vt="liste" class="${vueT==='liste'?'on':''}">Liste</button><button type="button" data-vt="cal" class="${vueT==='cal'?'on':''}">Calendrier</button></div>`;
function calendrier(taches){const[y,m]=calMois.split('-').map(Number);const d1=new Date(y,m-1,1);const d=new Date(d1);d.setDate(1-((d1.getDay()+6)%7));
  const reu=arr('reunions').filter(r=>r.date);const nomMois=['Janvier','Février','Mars','Avril','Mai','Juin','Juillet','Août','Septembre','Octobre','Novembre','Décembre'][m-1]+' '+y;
  let cases='';do{for(let i=0;i<7;i++){const j=ymd(d),hors=d.getMonth()!==m-1;
      const it=taches.filter(t=>t.echeance===j).sort((a,b)=>(a.heure||'99')<(b.heure||'99')?-1:1).map(t=>`<div class="ce ${t.statut==='fait'?'fait':t.echeance<TODAY?'late':''}" data-o="taches/${h(t.id)}" title="${h(t.titre)} · ${h(nomQui(t.qui))}">${t.heure?`<i>${h(t.heure)}</i> `:''}${h(t.titre)}${t.qui&&t.qui!=='tous'?`<em>${h(quis(t.qui).map(x=>(P[x]||'').slice(0,1)).join(''))}</em>`:''}</div>`).join('')
        +reu.filter(r=>r.date===j).map(r=>`<div class="ce reu" data-o="reunions/${h(r.id)}" title="Réunion : ${h(r.titre||'')}">${r.heure?`<i>${h(r.heure)}</i> `:''}${h(r.titre||'Réunion')}</div>`).join('');
      cases+=`<div class="cj ${hors?'hors':''} ${j===TODAY?'auj':''}" data-cday="${j}" title="Ajouter une tâche le ${h(fd(j))}"><b>${d.getDate()}</b>${it}</div>`;d.setDate(d.getDate()+1)}}
  while(d.getMonth()===m-1);
  const sans=taches.filter(t=>!t.echeance&&t.statut!=='fait');
  return `<div class="calh"><button class="btn s" type="button" data-cm="-1" aria-label="Mois précédent">‹</button><b>${nomMois}</b><button class="btn s" type="button" data-cm="1" aria-label="Mois suivant">›</button>${calMois!==TODAY.slice(0,7)?'<button class="btn s" type="button" data-cm="0">Ce mois-ci</button>':''}<span class="meta">Cliquez un jour pour y ajouter une tâche.</span><button class="btn s tel" type="button" data-tel>Sur mon téléphone</button></div>
  <div class="cal"><div class="cjs">${['Lun.','Mar.','Mer.','Jeu.','Ven.','Sam.','Dim.'].map(x=>`<span>${x}</span>`).join('')}</div><div class="cg">${cases}</div></div>${sans.length?'<h2>Sans date</h2>'+tlist(sans):''}`}
const tri=(a,b)=>(a.echeance||'9')+(a.heure||'')<(b.echeance||'9')+(b.heure||'')?-1:1;
const linkRow=(href,when,titre,meta,q)=>`<a class="row" href="${href}" style="color:inherit;text-decoration:none"><div class="when">${when}</div><span></span><div><div class="t">${titre}</div>${meta?`<div class="meta">${meta}</div>`:''}</div>${q||''}</a>`;

const R={
jour(){const t=arr('taches').filter(x=>x.statut!=='fait'&&pourMoi(x)).sort(tri);
  const late=t.filter(x=>x.echeance&&x.echeance<TODAY),auj=t.filter(x=>x.echeance===TODAY),sem=t.filter(x=>x.echeance>TODAY&&x.echeance<=addD(7));
  const m=arr('mails').filter(x=>x.statut!=='envoye'&&(!filtre||quis(x.qui).includes(filtre)));
  const rl=arr('pistes').filter(x=>x.relance&&x.relance<=addD(2)&&x.etape!=='gagne'&&x.etape!=='pause'&&(!filtre||quis(x.qui).includes(filtre)));
  const r=arr('reunions').filter(x=>x.date>=TODAY).sort((a,b)=>a.date<b.date?-1:1)[0];
  const ve=arr('veille').filter(x=>x.statut!=='ecarte'&&x.echeance&&x.echeance>=TODAY&&x.echeance<=addD(10)).sort((a,b)=>a.echeance<b.echeance?-1:1);
  const nv=aValider().length;
  const cal=vueT==='cal';
  return `<h1>${h(fdl(TODAY).replace(/^./,c=>c.toUpperCase()))}</h1><p class="sub">${moi?'Bonjour '+h(P[moi])+'. ':''}Ce qui attend l’équipe, du plus pressé au plus loin.</p><div class="bar">${chips()}${bascule()}</div>
  <div class="big"><div class="r"><b>${late.length}</b><span>en retard</span></div><div><b>${auj.length}</b><span>aujourd’hui</span></div><div><b>${sem.length}</b><span>dans les 7 jours</span></div><a href="#valider" class="${nv?'r':''}"><b>${nv}</b><span>à valider</span></a></div>
  ${(()=>{const l=cal?late.filter(x=>x.echeance.slice(0,7)!==calMois):late;return l.length?`<h2>En retard${cal?' (hors du mois affiché)':''}</h2>`+tlist(l):''})()}${cal?'<h2>Calendrier des tâches</h2>'+calendrier(arr('taches').filter(pourMoi)):`<h2>Aujourd’hui</h2>${tlist(auj,'Rien de prévu aujourd’hui.')}`}
  ${m.length?`<h2>Mails à envoyer ou à confirmer</h2><div class="list">${m.map(x=>linkRow('#mails','Mail',h(x.titre)+' : '+h(x.objet),h(MS[x.statut]||''),qui(x.qui))).join('')}</div>`:''}
  ${r?`<h2>Prochaine réunion</h2><div class="list">${linkRow('#reunions',h(rel(r.date))+`<small>${h(r.heure||'heure à fixer')}</small>`,h(r.titre),h(r.lieu||''))}</div>`:''}
  ${rl.length?`<h2>Pistes à relancer</h2><div class="list">${rl.map(x=>`<div class="row" data-o="pistes/${h(x.id)}"><div class="when">${quand(x.relance)}</div><span></span><div><div class="t">${h(x.nom)}</div><div class="meta">${h(x.prochaine||'')}</div></div>${qui(x.qui)}</div>`).join('')}</div>`:''}
  ${ve.length?`<h2>Échéances de la veille</h2><div class="list">${ve.map(x=>`<div class="row" data-o="veille/${h(x.id)}"><div class="when">${quand(x.echeance)}</div><span></span><div><div class="t">${h(x.titre)}</div><div class="meta">${h(VT[x.type]||'')}${x.source?' · '+h(x.source):''}</div></div>${qui(x.qui)}</div>`).join('')}</div>`:''}
  ${cal?'':`<h2>Cette semaine</h2>${tlist(sem,'Rien d’autre cette semaine.')}`}`},

valider(){return rValider()},

taches(){const t=arr('taches').filter(pourMoi).sort(tri);const a=t.filter(x=>x.statut!=='fait'),f=t.filter(x=>x.statut==='fait').sort((a,b)=>(b.fait_le||b.echeance||'')<(a.fait_le||a.echeance||'')?-1:1);
  return `<h1>Tâches</h1><p class="sub">${a.length} à faire. Cochez le rond quand c’est fait.</p><div class="bar">${chips()}${bascule()}</div><div class="bar"><button class="btn p" data-new="taches" type="button">Nouvelle tâche</button></div>${vueT==='cal'?calendrier(t):tlist(a,'Tout est fait.')+(f.length?'<h2>Fait</h2>'+tlist(f):'')}`},

pistes(){const l=arr('pistes').filter(x=>!filtre||quis(x.qui).includes(filtre));const po={haute:0,moyenne:1,'':2,basse:3};
  return `<h1>Pipeline</h1><p class="sub">Qui on a vu, où on en est, la prochaine étape. Glissez une carte pour changer d’étape.</p>${chips()}<div class="bar"><button class="btn p" data-new="pistes" type="button">Nouvelle piste</button></div>
  <div class="lane">${Object.keys(ET).map(k=>{const c=l.filter(x=>(x.etape||'a-contacter')===k).sort((a,b)=>(po[a.priorite||'']-po[b.priorite||''])||((a.relance||'9')<(b.relance||'9')?-1:1));
    return `<div data-lane="${k}"><h4>${ET[k]}<span>${c.length}</span></h4>${c.map(pcard).join('')||'<div class="meta" style="padding:0 4px">Aucune</div>'}</div>`}).join('')}</div>`},

mails(){const l=arr('mails').filter(x=>!filtre||quis(x.qui).includes(filtre)).sort((a,b)=>(a.statut==='envoye')-(b.statut==='envoye')||((b.envoye_le||'')<(a.envoye_le||'')?-1:1));
  return `<h1>Mails</h1><p class="sub">Textes prêts à copier dans votre messagerie. Rien ne part d’ici : une fois envoyé, cliquez « Marquer envoyé ».</p>${chips()}<div class="bar"><button class="btn p" data-new="mails" type="button">Nouveau mail</button></div>
  ${l.map(m=>`<div class="mail"><div class="bar" style="margin:0;justify-content:space-between"><h3 style="margin:0">${h(m.titre)}</h3><span class="tag ${m.statut==='envoye'?'g':''}">${h(MS[m.statut]||'')}${m.envoye_le?' le '+h(fd(m.envoye_le)):''}</span></div>
  <dl><dt>Envoie</dt><dd>${h(P[m.qui]||'')}</dd><span></span><dt>À</dt><dd>${h(m.a)}</dd><button class="btn s" data-cp="${h(m.a)}" type="button">Copier</button><dt>Copie</dt><dd>${h(m.cc)}</dd><button class="btn s" data-cp="${h(m.cc)}" type="button">Copier</button><dt>Objet</dt><dd>${h(m.objet)}</dd><button class="btn s" data-cp="${h(m.objet)}" type="button">Copier</button><dt>Joindre</dt><dd>${h(m.pj)}</dd><span></span></dl>
  ${angles('mails',m)}<pre>${h(m.corps)}</pre><div class="acts"><button class="btn s" data-o="mails/${h(m.id)}" type="button">Modifier</button>${m.statut!=='envoye'?`<button class="btn s" data-sent="${h(m.id)}" type="button">Marquer envoyé</button>`:''}<button class="btn s p" data-cp="${h(m.corps)}" type="button">Copier le texte</button></div></div>`).join('')||'<div class="empty">Aucun mail.</div>'}`},

contenus(){const l=arr('contenus').filter(x=>!filtre||quis(x.qui).includes(filtre));
  const cal=l.filter(x=>x.date_pub&&x.statut!=='idee').sort((a,b)=>a.date_pub<b.date_pub?-1:1);
  const sel=S.contenus[vueSel]?{id:vueSel,...S.contenus[vueSel]}:null;
  return `<h1>Contenu</h1><p class="sub">Posts et articles : de l’idée à la publication. L’agent propose trois angles, vous choisissez.</p>${chips()}<div class="bar"><button class="btn p" data-new="contenus" type="button">Nouvelle idée</button></div>
  <div class="lane">${Object.keys(CS).map(k=>{const c=l.filter(x=>(x.statut||'idee')===k).sort((a,b)=>(a.date_pub||'9')<(b.date_pub||'9')?-1:1);
    return `<div data-clane="${k}"><h4>${CS[k]}<span>${c.length}</span></h4>${c.map(x=>`<div class="card" draggable="true" data-drag="contenus/${h(x.id)}" data-sel="${h(x.id)}" tabindex="0"><h3>${h(x.titre)}</h3><div><span class="tag n">${h(CANAL[x.canal]||x.canal||'')}</span> ${qui(x.qui)}</div>${x.date_pub?`<p class="meta">${h(rel(x.date_pub))}</p>`:''}${(x.variantes||[]).length&&!x.texte?'<p class="meta">'+x.variantes.length+' angles proposés</p>':''}</div>`).join('')||'<div class="meta" style="padding:0 4px">Aucun</div>'}</div>`}).join('')}</div>
  ${sel?`<h2>Aperçu</h2><div class="li"><div class="hd"><div class="av">S</div><div><b>Scansa</b><div class="meta">${h(CANAL[sel.canal]||'')}${sel.date_pub?' · '+h(fd(sel.date_pub)):''}</div></div></div><pre>${h(sel.texte||'Pas encore de texte : choisissez un angle ou écrivez-le.')}</pre>${angles('contenus',sel)}<div class="acts"><button class="btn s" data-o="contenus/${h(sel.id)}" type="button">Modifier</button>${sel.texte?`<button class="btn s p" data-cp="${h(sel.texte)}" type="button">Copier le texte</button>`:''}</div></div>`:'<p class="meta">Cliquez une carte pour voir l’aperçu ; double-cliquez pour la modifier.</p>'}
  ${cal.length?`<h2>Calendrier</h2><div class="list">${cal.map(x=>`<div class="row" data-o="contenus/${h(x.id)}"><div class="when">${h(rel(x.date_pub))}</div><span></span><div><div class="t">${h(x.titre)}</div><div class="meta">${h(CANAL[x.canal]||'')} · ${h(CS[x.statut]||'')}</div></div>${qui(x.qui)}</div>`).join('')}</div>`:''}`},

veille(){const l=arr('veille').filter(x=>!filtre||quis(x.qui).includes(filtre)||!x.qui);const tri2=(a,b)=>(a.echeance||'9')<(b.echeance||'9')?-1:1;
  const sec=(k,vide)=>{const c=l.filter(x=>(x.statut||'a-traiter')===k).sort(tri2);return c.length?`<h2>${VS[k]} · ${c.length}</h2><div class="list">${c.map(x=>{const p=x.piste&&S.pistes[x.piste];return `<div class="row ${x.echeance&&x.echeance<TODAY&&k!=='ecarte'?'late':''}" data-o="veille/${h(x.id)}"><div class="when">${x.echeance?h(rel(x.echeance)):'—'}<small>${x.echeance?'échéance':''}</small></div><span></span><div><div class="t">${h(x.titre)}</div><div class="meta">${h(VT[x.type]||'')}${x.source?' · '+h(x.source):''}${p?' · '+h(p.nom):''}${x.note?' · '+h(x.note):''}</div>${lien(x.lien)?`<div class="meta"><a href="${h(x.lien)}" target="_blank" rel="noopener noreferrer" style="color:var(--acc)">Ouvrir la source</a></div>`:''}</div><div class="bar" style="margin:0">${k==='a-traiter'?`<button class="btn s" data-vs="${h(x.id)}/retenu" type="button">Retenir</button><button class="btn s" data-vs="${h(x.id)}/ecarte" type="button">Écarter</button>`:''}${qui(x.qui)}</div></div>`}).join('')}</div>`:(vide?`<h2>${VS[k]}</h2><div class="list"><div class="empty">${vide}</div></div>`:'')};
  return `<h1>Veille</h1><p class="sub">Appels d’offres (BOAMP, Maximilien), aides, événements, médias. Chaque signal se rattache à une piste.</p>${chips()}<div class="bar"><button class="btn p" data-new="veille" type="button">Nouveau signal</button></div>${sec('a-traiter','Rien à traiter.')}${sec('retenu')}${sec('ecarte')}`},

reunions(){const l=arr('reunions').sort((a,b)=>a.date<b.date?-1:1);const a=l.filter(x=>x.date>=TODAY),p=l.filter(x=>x.date<TODAY).reverse();
  const one=r=>`<div class="row" data-o="reunions/${h(r.id)}" style="grid-template-columns:92px minmax(0,1fr) auto"><div class="when">${h(rel(r.date))}<small>${h(r.heure||'heure à fixer')}</small></div><div><div class="t">${h(r.titre)}</div><div class="meta">${h(r.lieu||'')}${r.duree?' · '+h(r.duree)+' min':''}</div>${r.ordre?`<div class="meta" style="white-space:pre-line;margin-top:6px">${h(r.ordre)}</div>`:''}${r.compte_rendu?`<div class="meta" style="white-space:pre-line;margin-top:6px"><b>Compte rendu :</b> ${h(r.compte_rendu)}</div>`:''}<div class="bar" style="margin:10px 0 0">${r.heure?`<a class="btn s" href="${gcal(r)}" target="_blank" rel="noopener noreferrer">Google Agenda</a><button class="btn s" data-ics="${h(r.id)}" type="button">Copier pour Apple / Outlook</button>`:''}<a class="btn s" href="#notes" data-newnote="${h(r.id)}">Déposer les notes</a></div></div><span></span></div>`;
  return `<h1>Réunions</h1><p class="sub">Le point du soir se fait d’habitude sur Google Meet à 21 h. Après la réunion, déposez les notes : l’agent en tire les tâches à valider.</p><div class="bar"><button class="btn p" data-new="reunions" type="button">Nouvelle réunion</button></div>${a.length?`<div class="list">${a.map(one).join('')}</div>`:'<div class="list"><div class="empty">Aucune réunion prévue.</div></div>'}${p.length?'<h2>Passées</h2><div class="list">'+p.map(one).join('')+'</div>':''}`},

notes(){const l=arr('notes').sort((a,b)=>(b.date||'')<(a.date||'')?-1:1);const props=arr('propositions');
  return `<h1>Notes de réunion</h1><p class="sub">Collez ici les notes, la transcription Meet ou le compte rendu. L’agent les lit, puis propose les changements dans « À valider » : rien n’est modifié sans vous.</p>
  <form class="list" id="nform" style="padding:16px;display:grid;gap:10px"><div style="display:grid;grid-template-columns:180px minmax(0,1fr);gap:10px"><label>Date<input name="date" type="date" value="${TODAY}"></label><label>Titre<input name="titre" placeholder="Point du soir"></label></div><label>Notes<textarea name="texte" class="lg" placeholder="Ce qui a été dit, décidé, qui fait quoi et pour quand…" required></textarea></label><div class="acts"><button class="btn p">Déposer pour l’agent</button></div></form>
  <h2>Déposées</h2><div class="list">${l.map(n=>{const k=props.filter(p=>p.source&&p.source.note===n.id);return `<div class="row" data-o="notes/${h(n.id)}" style="grid-template-columns:92px minmax(0,1fr) auto"><div class="when">${h(fd(n.date))}</div><div><div class="t">${h(n.titre||'Notes')}</div><div class="meta">${h(String(n.texte||'').slice(0,180))}${String(n.texte||'').length>180?'…':''}</div>${n.resume?`<div class="meta" style="margin-top:6px"><b>L’agent :</b> ${h(n.resume)}</div>`:''}${k.length?`<div class="meta">${k.length} proposition${k.length>1?'s':''} · ${k.filter(p=>p.statut==='a-valider').length} à valider</div>`:''}</div><span class="tag ${n.statut==='traitee'?'g':'w'}">${n.statut==='traitee'?'Traitée':'À traiter'}</span></div>`}).join('')||'<div class="empty">Aucune note pour l’instant.</div>'}</div>`},

pitch(){const l=arr('pitch').sort((a,b)=>a.ordre-b.ordre);const tot=l.reduce((s,x)=>s+(+x.duree||0),0);
  return `<h1>Le pitch</h1><p class="sub">Qui dit quoi, dans quel ordre. Les blancs <span class="blank">___</span> sont à remplir par chacun. Durée totale : ${Math.floor(tot/60)} min ${pad(tot%60)}.</p><div class="bar"><button class="btn p" data-new="pitch" type="button">Ajouter une partie</button><button class="btn" data-cppitch type="button">Copier tout le pitch</button></div>
  <div class="list">${l.map(x=>`<div class="pit" data-o="pitch/${h(x.id)}"><div><div class="q">${h(P[x.qui]||'')}</div><div class="meta">${h(x.duree||'')} s</div></div><div><div class="t">${h(x.ordre)}. ${h(x.partie)}</div><p>${h(x.texte).replace(/_{3,}/g,'<span class="blank">___</span>')}</p></div></div>`).join('')||'<div class="empty">Aucune partie.</div>'}</div>`},

contacts(){const tous=arr('contacts').sort((a,b)=>(a.org||a.nom||'').localeCompare(b.org||b.nom||'','fr')||(a.nom||'').localeCompare(b.nom||'','fr'));
  const nM=tous.filter(estMairie).length,l=tous.filter(c=>!catC||(catC==='mairie')===estMairie(c));
  const carte=c=>`<div class="card" data-o="contacts/${h(c.id)}"><h3>${h(c.nom)}</h3><div class="meta">${h(c.org)}${c.role?' · '+h(c.role):''}</div>${!catC&&estMairie(c)?'<div><span class="tag">Mairie</span></div>':''}${c.mail?`<p style="overflow-wrap:anywhere">${h(c.mail)}</p><div><button class="btn s" data-cp="${h(c.mail)}" type="button">Copier le mail</button></div>`:''}${c.tel?`<p>${h(c.tel)}</p>`:''}${c.note?`<p class="meta">${h(c.note)}</p>`:''}</div>`;
  let corps;if(catC==='mairie'){const g={};l.forEach(c=>(g[c.org||'Commune à préciser']||=[]).push(c));
    corps=Object.keys(g).length?Object.entries(g).map(([v,cs])=>`<h2>${h(v)} <span class="meta">${cs.length}</span></h2><div class="cards">${cs.map(carte).join('')}</div>`).join(''):'<p class="meta">Aucun contact de mairie pour l’instant.</p>'}
  else corps=`<div class="cards">${l.map(carte).join('')}</div>`;
  const chC=[['','Tous',tous.length],['mairie','Mairies',nM],['autre','Autres',tous.length-nM]].map(([k,n,x])=>`<button class="chip ${catC===k?'on':''}" data-cc="${k}" type="button">${n} (${x})</button>`).join('');
  return `<h1>Contacts</h1><p class="sub">${tous.length} personnes et structures${nM?`, dont ${nM} en mairie (${(n=>n+(n>1?' communes':' commune'))(new Set(tous.filter(estMairie).map(c=>c.org||'')).size)})`:''}.</p><div class="bar">${chC}</div><div class="bar"><button class="btn p" data-new="contacts" type="button">${catC==='mairie'?'Nouveau contact de mairie':'Nouveau contact'}</button></div>
  ${corps}`},

journal(){const l=arr('journal').sort((a,b)=>a.date<b.date?1:-1);const d=arr('documents');
  return `<h1>Journal</h1><p class="sub">Ce qui s’est passé et ce qui a été décidé, pour que personne ne refasse le chemin.</p><div class="bar"><button class="btn p" data-new="journal" type="button">Ajouter au journal</button></div>
  <div class="list">${l.map(j=>`<div class="row" data-o="journal/${h(j.id)}" style="grid-template-columns:92px minmax(0,1fr) auto"><div class="when">${h(fd(j.date))}</div><div>${h(j.texte)}</div>${qui(j.qui)}</div>`).join('')||'<div class="empty">Rien pour l’instant.</div>'}</div>
  <h2>Documents</h2><div class="bar"><button class="btn s" data-new="documents" type="button">Ajouter un document</button></div><div class="cards">${d.map(x=>`<div class="card" data-o="documents/${h(x.id)}"><h3>${h(x.titre)}</h3>${x.ou?`<p class="meta">${h(x.ou)}</p>`:''}${lien(x.lien)?`<p><a href="${h(x.lien)}" target="_blank" rel="noopener noreferrer" style="color:var(--acc);overflow-wrap:anywhere">${h(x.lien)}</a></p>`:''}${x.note?`<p>${h(x.note)}</p>`:''}</div>`).join('')}</div>
  <h2>Dernières modifications</h2><div id="histo" class="list hist"><div class="empty">${mode==='db'?'Chargement…':'Disponible dans la version en ligne.'}</div></div>
  <h2>Corbeille</h2><div id="corb" class="list hist"><div class="empty">${mode==='db'?'Chargement…':'Disponible dans la version en ligne.'}</div></div>`},

stats(){const t=arr('taches');const sem=addD(-7),mois=addD(-30);
  const faites=t.filter(x=>x.statut==='fait'&&(x.fait_le||'')>=sem);
  const retard=t.filter(x=>x.statut!=='fait'&&x.echeance&&x.echeance<TODAY);
  const aK=(x,k)=>quis(x.qui).includes(k);
  const parQ=k=>({faites:faites.filter(x=>aK(x,k)).length,ouvertes:t.filter(x=>x.statut!=='fait'&&aK(x,k)).length,retard:retard.filter(x=>aK(x,k)).length});
  const pi=arr('pistes');const mx=Math.max(1,...Object.keys(ET).map(k=>pi.filter(x=>x.etape===k).length));
  const mails=arr('mails').filter(x=>x.statut==='envoye'&&(x.envoye_le||'')>=mois).length;
  const posts=arr('contenus').filter(x=>x.statut==='publie'&&(x.date_pub||'')>=mois).length;
  const pr=arr('propositions');const dec=pr.filter(x=>x.statut==='validee'||x.statut==='ecartee');
  const bars=(rows,max)=>`<div class="bars">${rows.map(([l,n])=>`<div class="b"><span>${h(l)}</span><i style="width:${Math.round(n/max*100)}%"></i><em>${n}</em></div>`).join('')}</div>`;
  const qs=Object.keys(P).filter(k=>k!=='tous'&&k!=='');
  return `<h1>Statistiques</h1><p class="sub">Où en est l’équipe, sans se raconter d’histoires.</p>
  <div class="big"><div><b>${faites.length}</b><span>tâches faites en 7 jours</span></div><div class="r"><b>${retard.length}</b><span>tâches en retard</span></div><div><b>${mails}</b><span>mails partis en 30 jours</span></div><div><b>${posts}</b><span>posts publiés en 30 jours</span></div></div>
  <h2>Pipeline</h2><div class="list" style="padding:16px">${bars(Object.keys(ET).map(k=>[ET[k],pi.filter(x=>x.etape===k).length]),mx)}</div>
  <h2>Par personne</h2><div class="list">${qs.map(k=>{const s=parQ(k);return `<div class="row" style="grid-template-columns:120px repeat(3,minmax(0,1fr));cursor:default"><div class="t">${h(P[k])}</div><div><b>${s.faites}</b> <span class="meta">faites (7 j)</span></div><div><b>${s.ouvertes}</b> <span class="meta">ouvertes</span></div><div><b style="color:${s.retard?'var(--acc)':'inherit'}">${s.retard}</b> <span class="meta">en retard</span></div></div>`}).join('')}<div class="row" style="grid-template-columns:120px repeat(3,minmax(0,1fr));cursor:default"><div class="t">Les trois</div><div><b>${faites.filter(x=>x.qui==='tous').length}</b> <span class="meta">faites (7 j)</span></div><div><b>${t.filter(x=>x.statut!=='fait'&&x.qui==='tous').length}</b> <span class="meta">ouvertes</span></div><div><b>${retard.filter(x=>x.qui==='tous').length}</b> <span class="meta">en retard</span></div></div></div>
  <h2>Agent de suivi</h2><div class="list" style="padding:16px">${pr.length?`${pr.length} propositions depuis le début · ${dec.filter(x=>x.statut==='validee').length} validées · ${dec.filter(x=>x.statut==='ecartee').length} écartées · ${aValider().length} en attente`:'Pas encore de propositions.'}</div>`}};

function pcard(x){const nt=arr('taches').filter(t=>t.piste===x.id&&t.statut!=='fait').length;
  return `<div class="card" draggable="true" data-drag="pistes/${h(x.id)}" data-o="pistes/${h(x.id)}" tabindex="0"><h3><span class="prio ${h(x.priorite||'')}"></span>${h(x.nom)}</h3><div>${x.type?`<span class="tag n">${h(x.type)}</span> `:''}${qui(x.qui)}</div>${x.prochaine?`<p><b>Ensuite :</b> ${h(x.prochaine)}</p>`:''}${x.relance?`<p class="meta" style="${x.relance<TODAY?'color:var(--acc)':''}">Relance ${h(rel(x.relance).toLowerCase())}</p>`:''}${nt?`<p class="meta">${nt} tâche${nt>1?'s':''} ouverte${nt>1?'s':''}</p>`:''}</div>`}
function angles(c,o){const v=o.variantes||[];if(!v.length)return'';
  return `<div class="meta" style="margin-top:8px"><b>Quel angle ?</b> L’agent en a écrit ${v.length}. Choisissez, puis retouchez.</div><div class="angles">${v.map((a,i)=>`<div class="angle"><b><span class="n">${i+1}</span>${h(a.angle||'Angle '+(i+1))}</b><p>${h(a.texte||a.corps||'')}</p><div><button class="btn s" data-angle="${c}/${h(o.id)}/${i}" type="button">Prendre cet angle</button></div></div>`).join('')}</div>`}
let vueSel='';

/* ---------- À valider (file de l'agent) ---------- */
let pi=0,faitesSession=0,derniere=null;
const TYPE={creer:'Nouvel élément',modifier:'Modification'};
function libelle(p){return (p.action==='modifier'?'Modifier : ':'Ajouter : ')+(NOM[p.cible]||p.cible)}
function champs(c){return Object.fromEntries((F[c]||[]).map(([k,l,t])=>[k,[l,t]]))}
function val(c,k,v){const f=champs(c)[k];if(v==null||v==='')return'—';const t=f&&f[1];
  if(t==='qui')return P[v]||v;if(t==='piste')return(S.pistes[v]||{}).nom||v;if(t==='date')return fd(v);if(t&&typeof t==='object')return t[v]||v;
  if(k==='variantes')return(v||[]).map((a,i)=>(i+1)+'. '+(a.angle||'')).join('\n');return String(v)}
function rValider(){const l=aValider().sort((a,b)=>(a.cree||'')<(b.cree||'')?-1:1);const tard=arr('propositions').filter(p=>p.statut==='plus-tard');
  const tot=l.length+faitesSession;if(pi>=l.length)pi=Math.max(0,l.length-1);
  const head=`<h1>À valider</h1><p class="sub">Ce que l’agent a tiré de vos notes. Rien n’est appliqué sans vous : validez, corrigez ou écartez.</p>`;
  if(!l.length)return head+`<div class="list"><div class="empty">Tout est traité. ${tard.length?`<button class="btn s" data-retard type="button">Remettre ${tard.length} proposition${tard.length>1?'s':''} « plus tard » dans la file</button>`:''}</div></div>${derniere?'<div class="nav2"><button class="btn s" data-undo type="button">Annuler la dernière décision (Z)</button></div>':''}`;
  const p=l[pi];const cur=p.action==='modifier'?(S[p.cible]||{})[p.cible_id]:null;const keys=Object.keys(p.valeurs||{});
  const manque=p.action==='modifier'&&!cur;const src=p.source||{};const n=src.note&&S.notes[src.note];
  return head+`<div class="prog"><div class="tr"><i style="width:${tot?Math.round(faitesSession/tot*100):0}%"></i></div><span>${faitesSession} sur ${tot} traitée${tot>1?'s':''}</span><span class="meta">${pi+1} / ${l.length}</span></div>
  <div class="val"><div class="pcard"><div class="bar" style="margin:0"><span class="tag">${h(libelle(p))}</span>${p.qui?qui(p.qui):''}${p.cible==='pistes'||p.valeurs&&p.valeurs.piste?`<span class="tag n">${h(((S.pistes[p.cible==='pistes'?p.cible_id:p.valeurs.piste])||{}).nom||'')}</span>`:''}</div>
  <h3>${h(p.titre||'Proposition')}</h3>
  ${manque?'<p class="tag w">L’élément à modifier n’existe plus : écartez cette proposition.</p>':''}
  ${cur?`<p class="meta" style="margin:-6px 0 8px">Élément concerné : <b>${h(titreDe(cur))}</b></p>`:''}
  <table>${p.action==='modifier'?'<tr><th></th><td class="meta">Actuel</td><td class="meta">Proposé</td></tr>':''}${keys.map(k=>{const f=champs(p.cible)[k];const lb=f?f[0]:k;
    return p.action==='modifier'?`<tr><th>${h(lb)}</th><td class="old">${h(val(p.cible,k,cur&&cur[k]))}</td><td class="new">${h(val(p.cible,k,p.valeurs[k]))}</td></tr>`:`<tr><th>${h(lb)}</th><td class="new" colspan="2">${h(val(p.cible,k,p.valeurs[k]))}</td></tr>`}).join('')}</table>
  <div class="why">${p.raison?`<h4>Pourquoi l’agent le propose</h4><p>${h(p.raison)}</p>`:''}${p.question?`<h4>Question</h4><p>${h(p.question)}</p>`:''}${src.extrait?`<h4>Source${n?' : '+h(n.titre||'notes')+' du '+h(fd(n.date)):src.date?' : '+h(fd(src.date)):''}</h4><blockquote>${h(src.extrait)}</blockquote>`:''}</div></div>
  <div><div class="keys"><button class="go" data-dec="valider" type="button" ${manque?'disabled':''}>Valider <kbd>V</kbd></button><button data-dec="modifier" type="button" ${manque?'disabled':''}>Corriger puis valider <kbd>M</kbd></button><button data-dec="plus-tard" type="button">Plus tard <kbd>L</kbd></button><button data-dec="ecarter" type="button">Pas pertinent <kbd>X</kbd></button><button class="small" data-undo type="button" ${derniere?'':'disabled'}>Annuler la dernière décision <kbd>Z</kbd></button></div>
  <div class="nav2"><button class="btn s" data-pi="-1" type="button" ${pi?'':'disabled'}>← Précédente</button><button class="btn s" data-pi="1" type="button" ${pi<l.length-1?'':'disabled'}>Suivante →</button></div>${tard.length?`<p class="meta">${tard.length} mise${tard.length>1?'s':''} de côté. <button class="btn s" data-retard type="button">Les remettre</button></p>`:''}</div></div>`}
async function decider(dec,corrige){const l=aValider().sort((a,b)=>(a.cree||'')<(b.cree||'')?-1:1);const p=l[pi];if(!p)return;
  const avantP={...S.propositions[p.id]};let app=null;
  if(dec==='valider'||dec==='modifier'){
    let id=p.action==='modifier'?p.cible_id:(p.cible_id&&!(S[p.cible]||{})[p.cible_id]?p.cible_id:nid(p.cible));
    const prev=(S[p.cible]||{})[id]||null;
    const base=p.action==='modifier'?{...prev}:{...(DEF()[p.cible]||{})};
    const nv=corrige||{...base,...p.valeurs};
    if(p.cible==='taches'&&nv.statut==='fait'&&!nv.fait_le)nv.fait_le=TODAY;
    app={c:p.cible,id,prev};S[p.cible]=S[p.cible]||{};await save(p.cible,id,nv);
    await save('propositions',p.id,{...avantP,statut:'validee',decide_par:moi,decide_le:TODAY,applique:{c:p.cible,id}});toast('Validé et appliqué.',1)}
  else{await save('propositions',p.id,{...avantP,statut:dec==='plus-tard'?'plus-tard':'ecartee',decide_par:moi,decide_le:TODAY});toast(dec==='plus-tard'?'Mis de côté.':'Écarté.',1)}
  derniere={pid:p.id,avantP,app};faitesSession++;render()}
async function annulerDerniere(){if(!derniere)return;const d=derniere;derniere=null;
  if(d.app){if(d.app.prev)await save(d.app.c,d.app.id,d.app.prev);else await del(d.app.c,d.app.id)}
  await save('propositions',d.pid,d.avantP);faitesSession=Math.max(0,faitesSession-1);toast('Décision annulée.',1);render()}

/* ---------- agenda ---------- */
function stamp(r){const[a,b]=(r.heure||'00:00').split(':').map(Number);const s=pd(r.date);s.setHours(a,b);const e=new Date(s.getTime()+(+r.duree||60)*6e4);const f=d=>d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+'T'+pad(d.getHours())+pad(d.getMinutes())+'00';return[f(s),f(e)]}
function gcal(r){const[s,e]=stamp(r);return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(r.titre)+'&dates='+s+'/'+e+'&ctz=Europe/Paris&details='+encodeURIComponent(r.ordre||'')+'&location='+encodeURIComponent(r.lieu||'')}
function ics(r){const[s,e]=stamp(r);const x=t=>String(t||'').replace(/[\\,;]/g,m=>'\\'+m).replace(/\n/g,'\\n');return['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Scansa//Equipe//FR','BEGIN:VEVENT','UID:'+r.id+'@scansa','DTSTART;TZID=Europe/Paris:'+s,'DTEND;TZID=Europe/Paris:'+e,'SUMMARY:'+x(r.titre),'LOCATION:'+x(r.lieu),'DESCRIPTION:'+x(r.ordre),'BEGIN:VALARM','TRIGGER:-PT30M','ACTION:DISPLAY','DESCRIPTION:Rappel','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n')}

/* ---------- historique et corbeille ---------- */
const ACT={creation:'a créé',modification:'a modifié',suppression:'a mis à la corbeille',restauration:'a restauré'};
const titreDe=d=>d&&(d.titre||d.nom||d.partie||d.objet||String(d.texte||'').slice(0,80))||'';
async function histo(){if(mode!=='db')return;
  const nomPar=m=>{if(m==='agent')return'L’agent';return m===monMail?'Vous':(m||'').split('@')[0]};
  const{data:hi}=await sb.from('historique').select('collection,id,action,apres,avant,par,le').order('le',{ascending:false}).limit(40);
  const el=$('#histo');if(el&&hi)el.innerHTML=hi.map(x=>`<div class="row"><div class="when">${h(fd(x.le.slice(0,10)))}<small>${h(x.le.slice(11,16))}</small></div><div>${h(nomPar(x.par))} ${ACT[x.action]||x.action} ${h(NOM[x.collection]||x.collection)} : <b>${h(titreDe(x.apres||x.avant))}</b></div><span></span></div>`).join('')||'<div class="empty">Rien.</div>';
  const{data:co}=await sb.from('elements').select('collection,id,data,modifie_le').eq('supprime',true).order('modifie_le',{ascending:false}).limit(40);
  const c=$('#corb');if(c&&co){c.innerHTML=co.map(x=>`<div class="row"><div class="when">${h(fd(x.modifie_le.slice(0,10)))}</div><div>${h(NOM[x.collection]||x.collection)} : <b>${h(titreDe(x.data))}</b></div><button class="btn s" data-rest="${h(x.collection)}/${h(x.id)}" type="button">Restaurer</button></div>`).join('')||'<div class="empty">Corbeille vide.</div>';
    c.querySelectorAll('[data-rest]').forEach(b=>b.onclick=async()=>{const[cc,id]=b.dataset.rest.split('/');await restore(cc,id,null);toast('Restauré.',1)})}}

/* ---------- actions ---------- */
async function cp(t){try{await navigator.clipboard.writeText(t);toast('Copié.',1)}catch(e){toast('Copie refusée par le navigateur : sélectionnez le texte à la main.',1)}}
function toast(m,noUndo){$('#tmsg').textContent=m;$('#tundo').style.display=noUndo?'none':'';const t=$('#toast');t.classList.add('on');clearTimeout(toast.k);toast.k=setTimeout(()=>t.classList.remove('on'),5000)}
$('#tundo').onclick=()=>{if(undo){undo();undo=null}$('#toast').classList.remove('on')};
function bind(){
  const all=(s,f)=>document.querySelectorAll(s).forEach(f);
  all('[data-f]',b=>b.onclick=()=>{filtre=b.dataset.f;try{localStorage.setItem('scansa-filtre',filtre)}catch(e){}render()});
  all('[data-tick]',b=>b.onclick=e=>{e.stopPropagation();const id=b.dataset.tick,av={...S.taches[id]},o={...av};o.statut=o.statut==='fait'?'a-faire':'fait';o.fait_le=o.statut==='fait'?TODAY:'';save('taches',id,o);if(o.statut==='fait'){undo=()=>save('taches',id,av);toast('Fait.')}});
  all('[data-o]',b=>b.onclick=e=>{const k=e.target.closest('a,button');if(k&&k!==b)return;if(b.dataset.sel)return;const[c,id]=b.dataset.o.split('/');edit(c,id)});
  all('[data-sel]',b=>{b.onclick=()=>{vueSel=b.dataset.sel;render()};b.ondblclick=()=>edit('contenus',b.dataset.sel)});
  all('[data-new]',b=>b.onclick=()=>edit(b.dataset.new,null));
  all('[data-cc]',b=>b.onclick=()=>{catC=b.dataset.cc;try{localStorage.setItem('scansa-cat-contacts',catC)}catch(e){}render()});
  all('[data-vt]',b=>b.onclick=()=>{vueT=b.dataset.vt;try{localStorage.setItem('scansa-vue-taches',vueT)}catch(e){}render()});
  all('[data-cm]',b=>b.onclick=()=>{const k=+b.dataset.cm;if(!k)calMois=TODAY.slice(0,7);else{const[y,m]=calMois.split('-').map(Number);const d=new Date(y,m-1+k,1);calMois=d.getFullYear()+'-'+pad(d.getMonth()+1)}render()});
  all('[data-tel]',b=>b.onclick=()=>calTel());
  all('[data-cday]',b=>b.onclick=e=>{if(e.target.closest('[data-o]'))return;edit('taches',null,{preset:{...DEF().taches,echeance:b.dataset.cday}})});
  all('[data-cp]',b=>b.onclick=e=>{e.stopPropagation();cp(b.dataset.cp)});
  all('[data-ics]',b=>b.onclick=e=>{e.stopPropagation();cp(ics({id:b.dataset.ics,...S.reunions[b.dataset.ics]}))});
  all('[data-newnote]',b=>b.onclick=()=>{const r=S.reunions[b.dataset.newnote];setTimeout(()=>{const f=$('#nform');if(f&&r){f.elements.date.value=r.date||TODAY;f.elements.titre.value=r.titre||'';f.elements.texte.focus()}},50)});
  all('[data-sent]',b=>b.onclick=()=>{const id=b.dataset.sent;save('mails',id,{...S.mails[id],statut:'envoye',envoye_le:TODAY})});
  all('[data-vs]',b=>b.onclick=e=>{e.stopPropagation();const[id,st]=b.dataset.vs.split('/');const av={...S.veille[id]};save('veille',id,{...av,statut:st});undo=()=>save('veille',id,av);toast(st==='retenu'?'Retenu.':'Écarté.')});
  all('[data-angle]',b=>b.onclick=e=>{e.stopPropagation();const[c,id,i]=b.dataset.angle.split('/');const o={...S[c][id]};const a=(o.variantes||[])[+i];if(!a)return;const av={...S[c][id]};
    if(c==='mails'){o.corps=a.texte||a.corps||o.corps;if(a.objet)o.objet=a.objet}else{o.texte=a.texte||o.texte;if(o.statut==='idee')o.statut='brouillon'}o.angle_choisi=a.angle||'';save(c,id,o);undo=()=>save(c,id,av);toast('Angle repris : retouchez le texte si besoin.')});
  all('[data-dec]',b=>b.onclick=()=>action(b.dataset.dec));
  all('[data-undo]',b=>b.onclick=()=>annulerDerniere());
  all('[data-pi]',b=>b.onclick=()=>{pi+=+b.dataset.pi;render()});
  all('[data-retard]',b=>b.onclick=async()=>{for(const p of arr('propositions').filter(x=>x.statut==='plus-tard')){const{id,...o}=p;await save('propositions',id,{...o,statut:'a-valider'})}});
  const nf=$('#nform');if(nf)nf.onsubmit=e=>{e.preventDefault();const t=nf.elements.texte.value.trim();if(!t)return;save('notes',nid('notes'),{date:nf.elements.date.value||TODAY,titre:nf.elements.titre.value.trim()||'Point du soir',qui:moi,texte:t,statut:'a-traiter',resume:''});toast('Déposé. L’agent passera dessus : ses propositions arriveront dans « À valider ».',1)};
  const pp=$('[data-cppitch]');if(pp)pp.onclick=()=>cp(arr('pitch').sort((a,b)=>a.ordre-b.ordre).map(x=>x.ordre+'. '+x.partie+' ('+(P[x.qui]||'')+', '+x.duree+' s)\n'+x.texte).join('\n\n'));
  // glisser-déposer (pipeline et contenu)
  all('[data-drag]',c=>{c.ondragstart=e=>{e.dataTransfer.setData('text/plain',c.dataset.drag);c.classList.add('dragging')};c.ondragend=()=>c.classList.remove('dragging')});
  all('[data-lane],[data-clane]',z=>{z.ondragover=e=>{e.preventDefault();z.classList.add('over')};z.ondragleave=()=>z.classList.remove('over');
    z.ondrop=e=>{e.preventDefault();z.classList.remove('over');const[c,id]=(e.dataTransfer.getData('text/plain')||'').split('/');if(!S[c]||!S[c][id])return;const av={...S[c][id]};
      if(z.dataset.lane&&c==='pistes'&&av.etape!==z.dataset.lane){save(c,id,{...av,etape:z.dataset.lane});undo=()=>save(c,id,av);toast(av.nom+' → '+ET[z.dataset.lane]+'.')}
      if(z.dataset.clane&&c==='contenus'&&av.statut!==z.dataset.clane){save(c,id,{...av,statut:z.dataset.clane});undo=()=>save(c,id,av);toast(av.titre+' → '+CS[z.dataset.clane]+'.')}}});
}
function action(dec){const l=aValider().sort((a,b)=>(a.cree||'')<(b.cree||'')?-1:1);const p=l[pi];if(!p)return;
  if(dec==='modifier'){const cur=p.action==='modifier'?(S[p.cible]||{})[p.cible_id]:{...(DEF()[p.cible]||{})};if(p.action==='modifier'&&!cur)return;
    edit(p.cible,p.action==='modifier'?p.cible_id:null,{preset:{...cur,...p.valeurs},onSave:n=>decider('modifier',n)});return}
  decider(dec==='ecarter'?'ecarter':dec)}

function field([k,l,t],o){const v=o[k]??'';
  if(t==='quis'){const sel=v==='tous'?Object.keys(P).filter(x=>x!=='tous'):quis(v);
    return `<fieldset class="quis"><legend>${l}</legend>${Object.entries(P).filter(([x])=>x!=='tous').map(([x,n])=>`<label><input type="checkbox" name="${k}" value="${h(x)}" ${sel.includes(x)?'checked':''}> ${h(n)}</label>`).join('')}</fieldset>`}
  if(t==='qui')t=Object.fromEntries([['','—'],...Object.entries(P)]);
  if(t==='piste'){t={'':'Aucune'};arr('pistes').sort((a,b)=>(a.nom||'').localeCompare(b.nom||'','fr')).forEach(p=>t[p.id]=p.nom)}
  if(t&&typeof t==='object')return `<label>${l}<select name="${k}">${Object.entries(t).map(([a,b])=>`<option value="${h(a)}" ${String(v)===a?'selected':''}>${h(b)}</option>`).join('')}</select></label>`;
  if(t==='area'||t==='lg')return `<label>${l}<textarea name="${k}" class="${t==='lg'?'lg':''}">${h(v)}</textarea></label>`;
  return `<label>${l}<input name="${k}" type="${t||'text'}" value="${h(v)}"></label>`}
function lies(c,id){if(!id||c!=='pistes')return'';const t=arr('taches').filter(x=>x.piste===id).sort(tri),m=arr('mails').filter(x=>x.piste===id),v=arr('veille').filter(x=>x.piste===id),ct=arr('contacts').filter(x=>x.piste===id);
  if(!t.length&&!m.length&&!v.length&&!ct.length)return'';
  return `<div class="linked">${t.length?`<h4>Tâches</h4>${t.map(x=>`<div>${x.statut==='fait'?'✓':'○'} ${h(x.titre)} <span class="meta">· ${h(rel(x.echeance))} · ${h(nomQui(x.qui))}</span></div>`).join('')}`:''}${m.length?`<h4>Mails</h4>${m.map(x=>`<div>${h(x.titre)} <span class="meta">· ${h(MS[x.statut]||'')}</span></div>`).join('')}`:''}${ct.length?`<h4>Contacts</h4>${ct.map(x=>`<div>${h(x.nom)} <span class="meta">· ${h(x.role||'')}</span></div>`).join('')}`:''}${v.length?`<h4>Veille</h4>${v.map(x=>`<div>${h(x.titre)}</div>`).join('')}`:''}</div>`}
function edit(c,id,opt={}){if(!F[c])return;const o=opt.preset||(id?S[c][id]:{...(DEF()[c]||{})});if(c==='pitch'&&!id&&!opt.preset)o.ordre=arr('pitch').length+1;const f=$('#frm');
  f.innerHTML=`<h3>${opt.onSave?'Corriger puis valider':id?'Modifier':'Ajouter'} : ${h(NOM[c]||c)}</h3>${F[c].map(x=>field(x,o)).join('')}${lies(c,id)}<div class="acts">${id&&!opt.onSave?'<button class="btn del" type="button" id="fdel">Mettre à la corbeille</button>':''}<button class="btn" type="button" id="fno">Fermer</button><button class="btn p" id="fok">${opt.onSave?'Valider':'Enregistrer'}</button></div>`;
  $('#fno').onclick=()=>$('#dlg').close();if(id&&!opt.onSave)$('#fdel').onclick=()=>{$('#dlg').close();del(c,id)};
  f.onsubmit=e=>{e.preventDefault();const n={...o};F[c].forEach(([k,,t])=>{if(t==='quis'){const c2=[...f.querySelectorAll(`input[name="${k}"]:checked`)].map(x=>x.value),tout=Object.keys(P).filter(x=>x!=='tous');n[k]=c2.length&&c2.length===tout.length?'tous':c2.join(',');return}const v=f.elements[k].value.trim();n[k]=t==='number'&&k==='ordre'?Number(v)||0:v});delete n.id;
    if(c==='taches'&&n.statut==='fait'&&!n.fait_le)n.fait_le=TODAY;$('#dlg').close();
    if(opt.onSave)opt.onSave(n);else{save(c,id||nid(c),n);toast('Enregistré.',1)}};
  $('#dlg').showModal();setTimeout(()=>f.querySelector('input,textarea')?.focus(),30)}
$('#dlg').addEventListener('close',()=>render());
// Calendrier par abonnement : lien privé du membre connecté (fonction Supabase « calendrier »).
async function calTel(nouveau){const f=$('#frm');
  const fermer=`<div class="acts"><button class="btn" type="button" id="fno">Fermer</button></div>`;
  if(mode!=='db'){f.innerHTML=`<h3>Calendrier sur mon téléphone</h3><p>Disponible sur la vraie version, après connexion : equipe.scansa.fr.</p>${fermer}`;$('#fno').onclick=()=>$('#dlg').close();if(!$('#dlg').open)$('#dlg').showModal();return}
  f.innerHTML=`<h3>Calendrier sur mon téléphone</h3><p class="meta">Préparation du lien…</p>`;if(!$('#dlg').open)$('#dlg').showModal();
  const{data:j,error}=await sb.rpc('mon_lien_calendrier',{nouveau:!!nouveau});
  if(error||!j){f.innerHTML=`<h3>Calendrier sur mon téléphone</h3><p>Le lien n’a pas pu être préparé (${h(error?.message||'erreur')}).</p>${fermer}`;$('#fno').onclick=()=>$('#dlg').close();return}
  const url=CFG.url+'/functions/v1/calendrier?cle='+j,web=url.replace(/^https:/,'webcal:');
  f.innerHTML=`<h3>Calendrier sur mon téléphone</h3>
  <p>Vos tâches (et celles des trois), les relances de vos pistes, les réunions et les clôtures de concours s’affichent dans le calendrier de votre téléphone, sous le nom « Scansa · ${h(P[moi]||'')} ». Il se met à jour tout seul ; on modifie toujours dans le suivi.</p>
  <p><a class="btn p" href="${h(web)}">Ajouter sur ce téléphone</a> <span class="meta">sur iPhone : touchez, puis « S’abonner »</span></p>
  <label>Mon lien privé<input id="calu" readonly value="${h(url)}"></label>
  <div><button class="btn s" type="button" id="calc">Copier le lien</button></div>
  <details><summary>Ajouter à la main</summary><p><b>iPhone :</b> Réglages › Calendrier › Comptes › Ajouter un compte › Autre › Ajouter un calendrier avec abonnement, puis collez le lien.</p><p><b>Android :</b> sur un ordinateur, ouvrez Google Agenda › « Autres agendas » › + › « À partir de l’URL », collez le lien. L’agenda apparaît ensuite sur le téléphone (Google peut mettre quelques heures à le rafraîchir).</p><p><b>Outlook :</b> Ajouter un calendrier › S’abonner à partir du web.</p></details>
  <p class="meta">Ce lien est personnel : ne le partagez pas. S’il a circulé, changez-le : l’ancien cessera de marcher et il faudra ajouter le nouveau.</p>
  <div class="acts"><button class="btn del" type="button" id="caln">Changer de lien</button><button class="btn" type="button" id="fno">Fermer</button></div>`;
  $('#fno').onclick=()=>$('#dlg').close();
  $('#calc').onclick=async()=>{try{await navigator.clipboard.writeText(url);$('#calc').textContent='Lien copié'}catch(e){$('#calu').select()}};
  $('#caln').onclick=()=>{if(confirm('Changer de lien ? L’ancien cessera de marcher sur vos appareils.'))calTel(true)}}

/* ---------- en une ligne ---------- */
function parse(s){let t=' '+s.trim()+' ',o={qui:'',echeance:'',heure:''};
  // plusieurs prénoms possibles : « tâche Br. et Nesrine appeler l'ADIL lundi »
  const vus=[];for(const[r,k]of ALIAS){while(r.test(t)){if(!vus.includes(k))vus.push(k);t=t.replace(r,' ')}}
  t=t.replace(/^\s*(et|,)\s+/i,' ');o.qui=vus.includes('tous')?'tous':vus.join(',');
  const hm=t.match(/\s(?:à\s)?(\d{1,2})\s?h\s?(\d{2})?\s/i);if(hm){o.heure=pad(+hm[1])+':'+(hm[2]||'00');t=t.replace(hm[0],' ')}
  const lc=t.toLowerCase();let m;
  if(m=lc.match(/\s(aujourd'hui|aujourd’hui|ce soir)\s/)){o.echeance=TODAY;if(m[1]==='ce soir'&&!o.heure)o.heure='21:00'}
  else if(m=lc.match(/\s(après-demain|apres-demain)\s/))o.echeance=addD(2);
  else if(m=lc.match(/\s(demain)\s/))o.echeance=addD(1);
  else if(m=lc.match(/\s(?:dans\s)?(\d+)\s?(jours?|j)\s/))o.echeance=addD(+m[1]);
  else if(m=lc.match(/\s(\d{1,2})\/(\d{1,2})\s/)){const d=new Date();d.setMonth(+m[2]-1,+m[1]);if(ymd(d)<TODAY)d.setFullYear(d.getFullYear()+1);o.echeance=ymd(d)}
  else if(m=lc.match(/\s(?:le\s)?(\d{1,2})\s(janv|févr|fevr|mars|avr|mai|juin|juil|août|aout|sept|oct|nov|déc|dec)[a-zéû.]*\s/)){const mi=['janv','févr','mars','avr','mai','juin','juil','août','sept','oct','nov','déc'].findIndex(x=>x.normalize('NFD').replace(/[\u0300-\u036f]/g,'')===m[2].normalize('NFD').replace(/[\u0300-\u036f]/g,''));const d=new Date();d.setMonth(mi,+m[1]);if(ymd(d)<TODAY)d.setFullYear(d.getFullYear()+1);o.echeance=ymd(d)}
  else if(m=lc.match(/\s(lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche)\s/)){let k=(JOURS.indexOf(m[1])-new Date().getDay()+7)%7||7;o.echeance=addD(k)}
  if(m)t=t.slice(0,m.index)+' '+t.slice(m.index+m[0].length);
  o.titre=t.replace(/\s(le|à|pour)\s*$/i,' ').replace(/\s+/g,' ').trim();o.titre=o.titre.charAt(0).toUpperCase()+o.titre.slice(1);return o}
// « tâche … » : tâche créée tout de suite. Tout le reste part à l'agent (note « Ajout rapide »), traité le soir, à valider.
const HINT='« Tâche … » ajoute une tâche tout de suite. Tout le reste part à l’agent, qui le range ce soir (à valider).';
const TACHE=/^t[âa]ches?\b\s*[:.,-]?\s*/i;
$('#q').oninput=()=>{const v=$('#q').value.trim();if(!v){$('#hint').textContent=HINT;return}
  if(!TACHE.test(v)){$('#hint').textContent='Pour l’agent : il le range ce soir à 23 h (tâche, piste, mail, veille, contenu…), puis vous validez.';return}
  const o=parse(v.replace(TACHE,''));$('#hint').textContent='Tâche tout de suite : '+(o.titre||'…')+' · '+(o.qui?nomQui(o.qui):P[moi]||'Les trois')+' · '+(o.echeance?rel(o.echeance)+(rel(o.echeance)!==fd(o.echeance)?' '+fd(o.echeance):''):'aujourd’hui')+(o.heure?' à '+o.heure:'')};
$('#qf').onsubmit=e=>{e.preventDefault();const v=$('#q').value.trim();if(!v)return;
  if(TACHE.test(v)){const o=parse(v.replace(TACHE,''));if(!o.titre)return;save('taches',nid('taches'),{titre:o.titre,qui:o.qui||moi||'tous',echeance:o.echeance||TODAY,heure:o.heure,piste:'',statut:'a-faire',note:''});toast('Tâche ajoutée.',1)}
  else{save('notes',nid('notes'),{date:TODAY,titre:'Ajout rapide',qui:moi,texte:v,statut:'a-traiter',resume:'',origine:'barre'});toast('Envoyé à l’agent : il le range ce soir, à valider dans « À valider ».',1)}
  $('#q').value='';$('#q').oninput()};
document.addEventListener('keydown',e=>{
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#q').focus();return}
  if(vue()!=='valider'||$('#dlg').open||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'')||e.metaKey||e.ctrlKey||e.altKey)return;
  const k=e.key.toLowerCase();const map={v:'valider',m:'modifier',l:'plus-tard',x:'ecarter'};
  if(map[k]){e.preventDefault();action(map[k])}else if(k==='z'){e.preventDefault();annulerDerniere()}
  else if(e.key==='ArrowRight'){pi++;render()}else if(e.key==='ArrowLeft'&&pi>0){pi--;render()}});
addEventListener('hashchange',()=>{render();scrollTo(0,0)});
boot();
}
