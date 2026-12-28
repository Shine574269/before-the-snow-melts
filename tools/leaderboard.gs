// Shared leaderboard for the GitHub Pages build. Bound to the "Before the Snow Melts - leaderboard" sheet.
// GET ?a=list                      -> {ok, rows:[{id,name,diff,score,mins,mem,fails,at}]}
// GET ?a=submit&id&name&diff&score&mins&mem&fails -> keeps each player's best score per difficulty
// GET ?a=homes                     -> {ok, homes:[{id,name,city,lat,lon,msg,wish,tree,at,major,school}]}   (second sheet "homes")
// GET ?a=home&id&name&city&lat&lon&msg&wish&tree&major&school -> saves this player's home pin, wish, major and school, one row per player
//   (major and school are shown on the ending's tree of majors and school map, without the name)
// GET ?a=load&key                  -> {ok, g, at}   a player's saved progress (third sheet "saves")
// POST {a:'save', key, ch, g}      -> stores it. key is a hash of name + gender + major made in the game;
//                                     the progress JSON has the name, gender and major taken out before it is sent
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.a === 'home' || p.a === 'homes') return homes(p);
  if (p.a === 'load') return loadSave(p);
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sh.getLastRow() === 0) sh.appendRow(['id', 'name', 'diff', 'score', 'mins', 'mem', 'fails', 'at']);
  if (p.a === 'submit') {
    var lock = LockService.getScriptLock(); lock.waitLock(10000);
    try {
      var id = String(p.id || '').slice(0, 40), diff = ['story', 'normal', 'hard'].indexOf(p.diff) >= 0 ? p.diff : 'normal';
      var name = String(p.name || '').replace(/[<>]/g, '').slice(0, 20) || '?';
      var score = Math.max(0, Math.min(99999, Math.floor(+p.score || 0)));
      var row = [id, name, diff, score, Math.floor(+p.mins || 0), Math.floor(+p.mem || 0), Math.floor(+p.fails || 0), new Date()];
      var data = sh.getDataRange().getValues(), found = -1;
      for (var i = 1; i < data.length; i++) if (data[i][0] === id && data[i][2] === diff) { found = i; break; }
      if (!id) {}
      else if (found < 0) sh.appendRow(row);
      else if (score > data[found][3] || name !== data[found][1]) { if (score < data[found][3]) { row[3] = data[found][3]; row[4] = data[found][4]; } sh.getRange(found + 1, 1, 1, 8).setValues([row]); }
    } finally { lock.releaseLock(); }
  }
  var v = sh.getDataRange().getValues(), rows = [];
  for (var j = 1; j < v.length; j++) rows.push({ id: v[j][0], name: v[j][1], diff: v[j][2], score: v[j][3], mins: v[j][4], mem: v[j][5], fails: v[j][6], at: v[j][7] ? new Date(v[j][7]).getTime() : 0 });
  rows.sort(function (a, b) { return b.score - a.score; });
  return ContentService.createTextOutput(JSON.stringify({ ok: true, rows: rows.slice(0, 300) })).setMimeType(ContentService.MimeType.JSON);
}

function homes(p) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName('homes') || ss.insertSheet('homes');
  if (sh.getLastRow() === 0) sh.appendRow(['id', 'name', 'city', 'lat', 'lon', 'msg', 'wish', 'tree', 'at', 'major', 'school']);
  else if (sh.getLastColumn() < 11) sh.getRange(1, 10, 1, 2).setValues([['major', 'school']]);
  var clean = function (v, n) { return String(v || '').replace(/[<>]/g, '').slice(0, n); };
  if (p.a === 'home') {
    var lock = LockService.getScriptLock(); lock.waitLock(10000);
    try {
      var id = clean(p.id, 40);
      if (id) {
        var row = [id, clean(p.name, 20), clean(p.city, 30), Math.max(-90, Math.min(90, +p.lat || 0)), Math.max(-180, Math.min(180, +p.lon || 0)), clean(p.msg, 120), clean(p.wish, 120), Math.max(0, Math.min(2, Math.floor(+p.tree || 0))), new Date(), clean(p.major, 40), clean(p.school, 60)];
        var data = sh.getDataRange().getValues(), found = -1;
        for (var i = 1; i < data.length; i++) if (data[i][0] === id) { found = i; break; }
        if (found < 0) sh.appendRow(row); else sh.getRange(found + 1, 1, 1, 11).setValues([row]);
      }
    } finally { lock.releaseLock(); }
  }
  var v = sh.getDataRange().getValues(), out = [];
  for (var j = 1; j < v.length; j++) out.push({ id: v[j][0], name: v[j][1], city: v[j][2], lat: v[j][3], lon: v[j][4], msg: v[j][5], wish: v[j][6], tree: v[j][7], at: v[j][8] ? new Date(v[j][8]).getTime() : 0, major: v[j][9] || '', school: v[j][10] || '' });
  return ContentService.createTextOutput(JSON.stringify({ ok: true, homes: out.slice(-300) })).setMimeType(ContentService.MimeType.JSON);
}

function savesSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName('saves') || ss.insertSheet('saves');
  if (sh.getLastRow() === 0) sh.appendRow(['key', 'chapter', 'progress', 'at']);
  return sh;
}
function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function loadSave(p) {
  var key = String(p.key || '').replace(/[^a-z0-9]/g, '').slice(0, 40); if (!key) return json({ ok: false });
  var sh = savesSheet(), v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) if (v[i][0] === key) return json({ ok: true, g: v[i][2], at: v[i][3] ? new Date(v[i][3]).getTime() : 0 });
  return json({ ok: true, g: null });
}
function doPost(e) {
  var d = {}; try { d = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { return json({ ok: false }); }
  if (d.a !== 'save') return json({ ok: false });
  var key = String(d.key || '').replace(/[^a-z0-9]/g, '').slice(0, 40), g = String(d.g || '');
  if (!key || g.length > 45000) return json({ ok: false });
  try { JSON.parse(g); } catch (err) { return json({ ok: false }); }
  var lock = LockService.getScriptLock(); lock.waitLock(10000);
  try {
    var sh = savesSheet(), v = sh.getDataRange().getValues(), row = [key, Math.max(0, Math.min(12, Math.floor(+d.ch || 0))), g, new Date()];
    for (var i = 1; i < v.length; i++) if (v[i][0] === key) { sh.getRange(i + 1, 1, 1, 4).setValues([row]); return json({ ok: true }); }
    sh.appendRow(row); return json({ ok: true });
  } finally { lock.releaseLock(); }
}
