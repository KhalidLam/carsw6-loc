/**
 * CARSW6 : reçoit les demandes de réservation du site et les range dans cette feuille Google.
 *
 * Installation (5 minutes) :
 * 1. Créez une feuille Google vide. Menu Extensions > Apps Script.
 * 2. Remplacez le contenu de Code.gs par ce fichier, puis enregistrez.
 * 3. Déployer > Nouveau déploiement > type « Application Web ».
 *    Exécuter en tant que : Moi. Qui a accès : Tout le monde.
 * 4. Copiez l'URL qui finit par /exec et collez-la dans index.html, dans CFG.sheet.
 *
 * Utilisation :
 * - Chaque demande arrive dans l'onglet « Réservations », statut « En attente ».
 * - Appelez le client (colonne WhatsApp ou Téléphone), puis changez le statut en « Confirmée ».
 * - Les dates « Confirmée » sont lues par le site : la voiture y apparaît « Déjà louée » pour tout le monde.
 *
 * Après chaque modification de ce script : Déployer > Gérer les déploiements > Modifier > Nouvelle version.
 */

const TAB = 'Réservations';
const HEAD = ['Reçue le', 'Statut', 'Voiture', 'ID voiture', 'Du', 'Au', 'Jours', 'Total (DH)', 'Nom', 'Téléphone', 'WhatsApp', 'Langue', 'Notes', 'Canal'];
const STATUS = ['En attente', 'Confirmée', 'Refusée', 'Annulée'];
const TZ = 'Africa/Casablanca';
const NOTIFY_EMAIL = ''; // Votre e-mail pour être prévenu à chaque nouvelle demande. Vide : pas d'e-mail.

function sheet_() {
  const ss = SpreadsheetApp.getActive();
  let s = ss.getSheetByName(TAB);
  if (!s) {
    s = ss.insertSheet(TAB);
    s.appendRow(HEAD);
    s.setFrozenRows(1);
    s.getRange(1, 1, 1, HEAD.length).setFontWeight('bold');
    s.getRange('B2:B').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUS, true).build());
    s.getRange('E2:F').setNumberFormat('@'); // garde les dates en texte AAAA-MM-JJ
  }
  return s;
}

const json_ = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
// Empêche une valeur saisie par un visiteur d'être lue comme une formule.
const safe_ = (v, n = 120) => { v = String(v == null ? '' : v).slice(0, n); return /^[=+\-@]/.test(v) ? "'" + v : v; };
const isDate_ = v => /^\d{4}-\d{2}-\d{2}$/.test(v);
const day_ = v => v instanceof Date ? Utilities.formatDate(v, TZ, 'yyyy-MM-dd') : String(v);

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: 'format' }); }
  if (d.hp) return json_({ ok: true }); // champ piège rempli : robot, on ignore sans le dire
  const tel = String(d.tel || '').trim(), name = String(d.name || '').trim();
  if (!name || !/^\+?[0-9 ]{9,17}$/.test(tel) || !isDate_(d.from) || !isDate_(d.to) || d.to <= d.from) {
    return json_({ ok: false, error: 'invalid' });
  }
  const digits = tel.replace(/\D/g, ''), intl = digits.startsWith('0') ? '212' + digits.slice(1) : digits;
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    sheet_().appendRow([
      new Date(), 'En attente', safe_(d.carName), Number(d.car) || '', d.from, d.to, Number(d.days) || '',
      d.total === '' ? '' : Number(d.total) || '', safe_(name), "'" + tel, 'https://wa.me/' + intl, safe_(d.lang), safe_(d.note, 300), d.via === 'wa' ? 'WhatsApp' : 'Formulaire'
    ]);
  } finally {
    lock.releaseLock();
  }
  if (NOTIFY_EMAIL) {
    MailApp.sendEmail(NOTIFY_EMAIL, 'CARSW6 : nouvelle demande, ' + String(d.carName).slice(0, 60),
      name.slice(0, 80) + ', ' + tel + '\n' + String(d.carName).slice(0, 60) + ', du ' + d.from + ' au ' + d.to + '\n' +
      (d.note ? 'Note : ' + String(d.note).slice(0, 300) + '\n' : '') + 'WhatsApp : https://wa.me/' + intl + '\n\n' + SpreadsheetApp.getActive().getUrl());
  }
  return json_({ ok: true });
}

// Ne renvoie que voiture + dates des réservations confirmées : jamais de nom ni de téléphone.
function doGet() {
  const rows = sheet_().getDataRange().getValues().slice(1);
  const busy = rows
    .filter(r => r[1] === 'Confirmée' && r[3])
    .map(r => ({ car: Number(r[3]), from: day_(r[4]), to: day_(r[5]) }))
    .filter(x => isDate_(x.from) && isDate_(x.to));
  return json_({ busy });
}
