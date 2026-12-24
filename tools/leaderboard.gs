// Shared leaderboard for the GitHub Pages build. Bound to the "Before the Snow Melts - leaderboard" sheet.
// GET ?a=list                      -> {ok, rows:[{id,name,diff,score,mins,mem,fails,at}]}
// GET ?a=submit&id&name&diff&score&mins&mem&fails -> keeps each player's best score per difficulty
function doGet(e) {
  var p = (e && e.parameter) || {};
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sh.getLastRow() === 0) sh.appendRow(['id', 'name', 'diff', 'score', 'mins', 'mem', 'fails', 'at']);
  if (p.a === 'submit') {
    var lock = LockService.getScriptLock(); lock.waitLock(10000);
    try {
      var id = String(p.id || '').slice(0, 40), diff = ['story', 'normal', 'hard'].indexOf(p.diff) >= 0 ? p.diff : 'normal';
      var name = String(p.name || '').replace(/[<>]/g, '').slice(0, 12) || '?';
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
