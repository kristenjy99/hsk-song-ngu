/* import_tools.js — bộ phân tích dữ liệu nhập (txt / docx / dán văn bản / json).
   Không phụ thuộc DOM nên chạy được cả trong trình duyệt lẫn Node. */
(function(root){
'use strict';

var HAN = /[\u3400-\u4dbf\u4e00-\u9fff]/;

function stripDia(s){
  return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D');
}
function normKey(s){ return stripDia(s).toLowerCase().replace(/[^a-z0-9]/g,''); }
function clean(t){
  return String(t == null ? '' : t).replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n').replace(/\u00a0/g,' ');
}
function trim(s){ return String(s).trim(); }
function parseLevel(x){
  var m = /(?:^|\D)([1-9])(?!\d)/.exec(String(x == null ? '' : x));
  if (!m) return 0;
  var n = parseInt(m[1], 10);
  return (n >= 1 && n <= 5) ? n : 0;
}

/* ---------- tách câu ---------- */

var OPEN = '“「『‘', CLOSE = '”」』’»)）';
function isOpen(c){ return OPEN.indexOf(c) !== -1; }
function isClose(c){ return CLOSE.indexOf(c) !== -1; }

function splitSentences(text, lang){
  var cn = (lang === 'cn');
  var isTerm = cn ? function(c){ return '。！？!?…'.indexOf(c) !== -1; }
                  : function(c){ return '.!?…'.indexOf(c) !== -1; };
  var out = [];
  clean(text).split('\n').forEach(function(para){
    var s = cn ? para.replace(/\s+/g,'') : para.replace(/\s+/g,' ').trim();
    if (!s) return;
    var cur = '', depth = 0, startedWithQuote = false;
    for (var i = 0; i < s.length; i++){
      var ch = s[i];
      var open = isOpen(ch), close = isClose(ch) && depth > 0;
      if (ch === '"'){ if (depth > 0) close = true; else open = true; }
      if (open){
        if (depth === 0 && cur.trim() === '') startedWithQuote = true;
        depth++; cur += ch; continue;
      }
      if (close){
        depth--; cur += ch;
        if (depth === 0 && !startedWithQuote && cur.length > 1 && isTerm(cur[cur.length - 2])){
          out.push(cur.trim()); cur = ''; startedWithQuote = false;
        }
        continue;
      }
      cur += ch;
      if (depth === 0 && isTerm(ch)){
        if (!cn && ch === '.' && i + 1 < s.length && !/[\s"”’»)]/.test(s[i + 1])) continue; // 3.5, v.v.
        while (i + 1 < s.length && (isTerm(s[i + 1]) || isClose(s[i + 1]) || s[i + 1] === '"')){ cur += s[++i]; }
        out.push(cur.trim()); cur = ''; startedWithQuote = false;
      }
    }
    if (cur.trim()) out.push(cur.trim());
  });
  return out;
}

/* ---------- từ vựng ---------- */

function csvSplit(line){
  var out = [], cur = '', q = false;
  for (var i = 0; i < line.length; i++){
    var c = line[i];
    if (q){
      if (c === '"'){ if (line[i + 1] === '"'){ cur += '"'; i++; } else q = false; }
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ',' || c === '，'){ out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur);
  return out;
}
function splitFields(line, allowCsv){
  if (line.indexOf('|') >= 0) return line.split('|').map(trim);
  if (line.indexOf('\t') >= 0) return line.split('\t').map(trim);
  if (allowCsv){
    if (/[;；]/.test(line)) return line.split(/[;；]/).map(trim);
    return csvSplit(line).map(trim);
  }
  return [line.trim()];
}
var VOCAB_HEAD = { han:1, hanzi:1, tu:1, tuvung:1, word:1, vocab:1, tuhan:1, hantu:1, '词':1, '汉字':1, '生词':1, '词语':1 };

function parseVocabText(raw, opts){
  opts = opts || {};
  var items = [], warnings = [], seen = {}, skipped = 0;
  clean(raw).split('\n').forEach(function(line, i){
    var t = line.trim();
    if (!t || /^\/\//.test(t)) return;
    var f = splitFields(t, true);
    while (f.length && f[f.length - 1] === '') f.pop();
    if (!f.length) return;
    var k = normKey(f[0]);
    if (VOCAB_HEAD[k] || VOCAB_HEAD[f[0]]) return;           // dòng tiêu đề
    if (!HAN.test(f[0])){ skipped++; if (warnings.length < 8) warnings.push('Dòng ' + (i + 1) + ': cột đầu phải là chữ Hán — "' + t.slice(0, 30) + '"'); return; }
    if (f.length < 2){ skipped++; if (warnings.length < 8) warnings.push('Dòng ' + (i + 1) + ': thiếu nghĩa — "' + t.slice(0, 30) + '"'); return; }
    var w = f[0], py = '', vn, lvl = 0;
    if (f.length === 2){ vn = f[1]; }
    else {
      py = f[1];
      var rest = f.slice(2);
      if (rest.length >= 2 && /^(hsk\s*)?[1-5]$/i.test(rest[rest.length - 1])) lvl = parseLevel(rest.pop());
      vn = rest.join(', ');
    }
    if (!vn){ skipped++; if (warnings.length < 8) warnings.push('Dòng ' + (i + 1) + ': thiếu nghĩa — "' + t.slice(0, 30) + '"'); return; }
    var key = w + '|' + py + '|' + vn;
    if (seen[key]) return;
    seen[key] = 1;
    var it = { w: w, py: py, vn: vn };
    if (lvl) it.lvl = lvl;
    items.push(it);
  });
  if (skipped > 8) warnings.push('… và ' + (skipped - 8) + ' dòng khác bị bỏ qua.');
  return { items: items, warnings: warnings, skipped: skipped };
}

/* ---------- ngữ pháp ---------- */

// Chuyển mẫu viết tay (ví dụ "虽然…但是…", "S + 把 + O + V + 了", "无论/不管…都…")
// thành regex. Mẫu dạng /regex/ được dùng nguyên.
function patternToRegex(pat){
  pat = String(pat || '').trim();
  var raw = /^\/(.+)\/([a-z]*)$/.exec(pat);
  if (raw){
    try{ return { re: new RegExp(raw[1], raw[2].replace(/[gy]/g,'')), src: raw[1] }; }
    catch(e){ return { error: 'Regex lỗi: ' + e.message }; }
  }
  var s = pat.replace(/\s*(\+|…+|\.{2,}|⋯+|～|~)\s*/g, '\u0000');
  var parts = s.split('\u0000');
  var nodes = [];
  parts.forEach(function(p, pi){
    if (pi > 0) nodes.push({ w: 1 });                       // mỗi dấu … hoặc + là một chỗ trống
    p = p.trim();
    if (!p){ nodes.push({ w: 1 }); return; }
    if (/^[（(].+[）)]$/.test(p)) return;                  // phần tuỳ chọn: bỏ qua
    if (!HAN.test(p)){ nodes.push({ w: 1 }); return; }      // S, O, V, Adj...
    var alts = p.split(/\s*\/\s*/).map(function(a){ return a.replace(/\s+/g,'').replace(/[.*+?^${}()|[\]\\]/g,'\\$&'); }).filter(Boolean);
    nodes.push({ l: alts.length > 1 ? '(?:' + alts.join('|') + ')' : alts[0] });
  });
  var seq = [];
  nodes.forEach(function(n){ if (n.w && seq.length && seq[seq.length - 1].w) return; seq.push(n); });
  while (seq.length && seq[0].w) seq.shift();
  while (seq.length && seq[seq.length - 1].w) seq.pop();
  if (!seq.some(function(n){ return n.l; })) return { error: 'Mẫu không chứa chữ Hán để nhận diện.' };
  var src = seq.map(function(n){ return n.w ? '[^。！？!?]*?' : n.l; }).join('');
  try{ return { re: new RegExp(src), src: src }; }
  catch(e){ return { error: 'Không dựng được regex: ' + e.message }; }
}

function parseGrammarText(raw, opts){
  opts = opts || {};
  var def = opts.defaultLevel || 1, items = [], warnings = [], seen = {};
  clean(raw).split('\n').forEach(function(line, i){
    var t = line.trim().replace(/^[-•*]\s+/, '');
    if (!t || /^\/\//.test(t)) return;
    var f = splitFields(t, false);
    if (f.length < 2){ warnings.push('Dòng ' + (i + 1) + ': cần ít nhất "mẫu | giải thích" — "' + t.slice(0, 30) + '"'); return; }
    var k = normKey(f[0]);
    if (k === 'cap' || k === 'level' || k === 'hsk' || k === 'mau' || k === 'ten') return;   // dòng tiêu đề
    var lvl = 0, name, pat, exp;
    var isLvl = function(x){ return /^(hsk\s*)?[1-9]$/i.test(x.trim()); };
    if (f.length >= 4){
      if (!isLvl(f[0])){ warnings.push('Dòng ' + (i + 1) + ': 4 cột thì cột đầu phải là cấp (1–5).'); return; }
      lvl = parseLevel(f[0]); name = f[1]; pat = f[2]; exp = f.slice(3).join(' | ');
      if (!lvl){ warnings.push('Dòng ' + (i + 1) + ': cấp phải từ 1 đến 5.'); return; }
    } else if (f.length === 3){
      if (isLvl(f[0])){
        lvl = parseLevel(f[0]); name = f[1]; pat = f[1]; exp = f[2];
        if (!lvl){ warnings.push('Dòng ' + (i + 1) + ': cấp phải từ 1 đến 5.'); return; }
      } else { name = f[0]; pat = f[1]; exp = f[2]; }
    } else { name = f[0]; pat = f[0]; exp = f[1]; }
    if (!lvl) lvl = def;
    var c = patternToRegex(pat);
    if (c.error){ warnings.push('Dòng ' + (i + 1) + ' (' + name + '): ' + c.error); return; }
    var key = name + '|' + pat;
    if (seen[key]) return;
    seen[key] = 1;
    items.push({ lvl: lvl, name: name, pat: pat, exp: exp, src: c.src });
  });
  return { items: items, warnings: warnings };
}

/* ---------- truyện ---------- */

var DIRECT = { truyen:'story', story:'story', tuvung:'vocab', vocab:'vocab', nguphap:'grammar', grammar:'grammar',
               cau:'sent', sent:'sent', cauvanban:'sent', trung:'cn', cn:'cn', hanngu:'cn', viet:'vn', vn:'vn' };
var META = { cap:'level', level:'level', hsk:'level', capdo:'level', trinhdo:'level',
             tieudecn:'title_cn', titlecn:'title_cn', tentruyencn:'title_cn', tieudetrung:'title_cn', tentrung:'title_cn',
             tieudevn:'title_vn', titlevn:'title_vn', tieudeviet:'title_vn', tenviet:'title_vn',
             tieude:'title', title:'title' };

function directive(line){
  var m = /^\s*[@＠#]\s*([^:：\n]*?)\s*(?:[:：]\s*(.*))?$/.exec(line);
  if (!m) return null;
  var kind = DIRECT[normKey(m[1])];
  return kind ? { kind: kind, rest: m[2] || '' } : null;
}

var SENT_HEAD = { '中文':1, '汉语':1, '原文':1, cn:1, tiengtrung:1, nguyenvan:1, chinese:1, hanngu:1 };

function parseSentLines(lines, warn){
  var out = [], anyVn = false, anyDelim = false;
  lines.forEach(function(line){
    var f = null;
    if (line.indexOf('||') >= 0) f = line.split('||');
    else if (line.indexOf('\t') >= 0) f = line.split('\t');
    else if (line.indexOf('|') >= 0) f = line.split('|');
    if (f){
      f = f.map(trim);
      if (SENT_HEAD[normKey(f[0])] || SENT_HEAD[f[0]]) return;      // dòng tiêu đề bảng
      if (!HAN.test(f[0])){ warn('Bỏ qua dòng không có tiếng Trung ở cột đầu: "' + line.slice(0, 30) + '"'); return; }
      anyDelim = true;
      if (f[1]) anyVn = true;
      out.push({ cn: f[0], vn: f[1] || '', note: f[2] || '' });
      return;
    }
    if (HAN.test(line)){ out.push({ cn: line.trim(), vn: '', note: '' }); return; }
    var last = out[out.length - 1];
    if (!last){ warn('Dòng tiếng Việt đứng trước mọi câu tiếng Trung, đã bỏ qua: "' + line.slice(0, 30) + '"'); return; }
    last.vn = last.vn ? last.vn + ' ' + line.trim() : line.trim();
    anyVn = true;
  });
  if (!anyVn && !anyDelim){                // chỉ có tiếng Trung: tách câu tự động
    var split = [];
    out.forEach(function(o){ splitSentences(o.cn, 'cn').forEach(function(c){ split.push({ cn: c, vn: '', note: '' }); }); });
    out = split;
  }
  return out;
}

var idCounter = 0;
function newId(){ idCounter++; return 'custom-' + Date.now().toString(36) + '-' + idCounter; }

function normalizeStory(o, defLevel, warn){
  var sents = (o.sentences || []).filter(function(s){ return s && s.cn; }).map(function(s){
    var r = { cn: String(s.cn), vn: String(s.vn || '') };
    if (s.note) r.note = String(s.note);
    return r;
  });
  if (!sents.length){ warn('Truyện không có câu nào hợp lệ.'); return null; }
  var vocab = (o.vocab || []).map(function(v){
    if (Array.isArray(v)) return [String(v[0] || ''), String(v[1] || ''), String(v[2] || '')];
    return [String(v.w || ''), String(v.py || ''), String(v.vn || '')];
  }).filter(function(v){ return v[0]; });
  var lvl = parseLevel(o.level) || defLevel;
  var first = sents[0].cn.replace(/[。！？!?，、“”「」『』…\s]/g, '').slice(0, 12);
  return {
    id: newId(), level: lvl,
    title_cn: o.title_cn || first || '自选故事',
    title_vn: o.title_vn || 'Truyện tự thêm',
    vocab: vocab,
    grammar: (o.grammar || []).map(String).filter(Boolean),
    sentences: sents
  };
}

function fromJson(obj, defLevel, warnings){
  if (obj && obj.type === 'hsk-song-ngu-backup'){
    warnings.push('Đây là file sao lưu toàn bộ — hãy nhập ở tab "Kho & sao lưu".');
    return { stories: [], warnings: warnings };
  }
  var arr = Array.isArray(obj) ? obj : (obj && obj.stories ? obj.stories : (obj && obj.sentences ? [obj] : []));
  var stories = [];
  arr.forEach(function(o, i){
    var s = normalizeStory(o, defLevel, function(m){ warnings.push('Truyện ' + (i + 1) + ': ' + m); });
    if (s) stories.push(s);
  });
  if (!stories.length && !warnings.length) warnings.push('JSON không có truyện nào (cần trường "sentences").');
  return { stories: stories, warnings: warnings };
}

function parseStoryText(raw, opts){
  opts = opts || {};
  var defLevel = opts.defaultLevel || 1;
  var text = clean(raw).trim(), warnings = [];
  if (!text) return { stories: [], warnings: ['Nội dung trống.'] };
  if (/^[\[{]/.test(text)){
    try{ return fromJson(JSON.parse(text), defLevel, warnings); }
    catch(e){ warnings.push('JSON không hợp lệ: ' + e.message); return { stories: [], warnings: warnings }; }
  }
  var drafts = [], cur = null, section = 'sent';
  function ensure(){
    if (!cur){ cur = { meta: {}, vocab: [], grammar: [], sent: [], cn: [], vn: [] }; drafts.push(cur); }
    return cur;
  }
  clean(text).split('\n').forEach(function(line){
    if (/^\s*\/\//.test(line)) return;
    var d = directive(line);
    if (d){
      if (d.kind === 'story'){ cur = null; ensure(); section = 'meta'; }
      else { ensure(); section = d.kind; }
      if (d.rest.trim() && section !== 'meta') cur[section].push(d.rest.trim());
      return;
    }
    if (!line.trim()) return;
    ensure();
    if (section === 'meta'){
      var m = /^\s*([^:：|]{1,30}?)\s*[:：]\s*(.+)$/.exec(line);
      var key = m ? META[normKey(m[1])] : null;
      if (!key){ warnings.push('Dòng không nhận dạng được trong @TRUYEN, đã bỏ qua: "' + line.trim().slice(0, 40) + '"'); return; }
      var val = m[2].trim();
      if (key === 'title') key = HAN.test(val) ? 'title_cn' : 'title_vn';
      cur.meta[key] = val;
      return;
    }
    cur[section].push(line.trim());
  });
  var stories = [];
  drafts.forEach(function(d, idx){
    var tag = drafts.length > 1 ? 'Truyện ' + (idx + 1) + ': ' : '';
    var warn = function(m){ warnings.push(tag + m); };
    var level = parseLevel(d.meta.level);
    if (d.meta.level && !level) warn('cấp "' + d.meta.level + '" không hợp lệ (1–5), dùng cấp mặc định HSK ' + defLevel + '.');
    var sents;
    if (d.sent.length){
      sents = parseSentLines(d.sent, warn);
      if (d.cn.length || d.vn.length) warn('đã có @CAU nên bỏ qua @TRUNG/@VIET.');
    } else if (d.cn.length){
      var cs = splitSentences(d.cn.join('\n'), 'cn'), vs = splitSentences(d.vn.join('\n'), 'vn');
      if (!vs.length) warn('chưa có bản dịch tiếng Việt (@VIET), cột bản dịch mẫu sẽ để trống.');
      else if (cs.length !== vs.length) warn('số câu Trung (' + cs.length + ') khác số câu Việt (' + vs.length + '). App ghép theo thứ tự, hãy kiểm tra lại cặp câu hoặc dùng @CAU để ghép tay.');
      sents = cs.map(function(c, i){ return { cn: c, vn: vs[i] || '', note: '' }; });
      for (var j = cs.length; j < vs.length; j++) sents.push({ cn: '', vn: vs[j], note: '' });
      sents = sents.filter(function(s){ return s.cn; });
    } else sents = [];
    var vp = parseVocabText(d.vocab.join('\n'));
    vp.warnings.forEach(function(w){ warn('từ vựng — ' + w); });
    var obj = {
      level: level, title_cn: d.meta.title_cn, title_vn: d.meta.title_vn,
      vocab: vp.items.map(function(v){ return [v.w, v.py, v.vn]; }),
      grammar: d.grammar.map(function(g){ return g.replace(/^[-•*]\s+/, ''); }),
      sentences: sents
    };
    var s = normalizeStory(obj, defLevel, warn);
    if (s){
      if (!d.meta.title_cn || !d.meta.title_vn) warn('thiếu tiêu đề, app tự đặt tạm (nên khai báo tieu_de_cn / tieu_de_vn).');
      var noVn = s.sentences.filter(function(x){ return !x.vn; }).length;
      if (noVn && noVn < s.sentences.length) warn(noVn + ' câu chưa có bản dịch tiếng Việt.');
      stories.push(s);
    }
  });
  if (!stories.length && !warnings.length) warnings.push('Không tìm thấy truyện nào trong nội dung đã nhập.');
  return { stories: stories, warnings: warnings };
}

/* ---------- đọc .docx (không cần thư viện ngoài) ---------- */

function decodeEntities(s){
  return s.replace(/&#x([0-9a-f]+);/gi, function(_, h){ return String.fromCodePoint(parseInt(h, 16)); })
          .replace(/&#(\d+);/g, function(_, d){ return String.fromCodePoint(parseInt(d, 10)); })
          .replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&apos;/g,"'").replace(/&amp;/g,'&');
}

// Mỗi đoạn văn = 1 dòng; mỗi hàng của bảng = 1 dòng, các ô cách nhau bằng tab.
function docxXmlToText(xml){
  var re = /<w:t(?:\s[^>]*)?>([\s\S]*?)<\/w:t>|<w:tab\/>|<w:br\/>|<w:br\s[^>]*\/>|<\/w:p>|<\/w:tc>|<\/w:tr>|<w:tbl>|<\/w:tbl>/g;
  var out = '', depth = 0, m;
  while ((m = re.exec(xml))){
    var tok = m[0];
    if (m[1] !== undefined) out += decodeEntities(m[1]);
    else if (tok === '<w:tab/>') out += '\t';
    else if (tok.indexOf('<w:br') === 0) out += '\n';
    else if (tok === '<w:tbl>') depth++;
    else if (tok === '</w:tbl>') depth = Math.max(0, depth - 1);
    else if (tok === '</w:p>') out += depth ? ' ' : '\n';
    else if (tok === '</w:tc>') out = out.replace(/ +$/, '') + '\t';
    else if (tok === '</w:tr>') out = out.replace(/[\t ]+$/, '') + '\n';
  }
  return out;
}

async function readDocxText(buf){
  var u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  var dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  var eocd = -1;
  for (var i = u8.length - 22; i >= Math.max(0, u8.length - 66000); i--){
    if (dv.getUint32(i, true) === 0x06054b50){ eocd = i; break; }
  }
  if (eocd < 0) throw new Error('Không phải file .docx hợp lệ.');
  var n = dv.getUint16(eocd + 10, true), p = dv.getUint32(eocd + 16, true), entry = null;
  for (var k = 0; k < n; k++){
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    var method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
    var nlen = dv.getUint16(p + 28, true), elen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true);
    var lho = dv.getUint32(p + 42, true);
    var name = new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nlen));
    if (name === 'word/document.xml'){ entry = { method: method, csize: csize, lho: lho }; break; }
    p += 46 + nlen + elen + clen;
  }
  if (!entry) throw new Error('File .docx không có nội dung văn bản (word/document.xml).');
  var lnlen = dv.getUint16(entry.lho + 26, true), lelen = dv.getUint16(entry.lho + 28, true);
  var start = entry.lho + 30 + lnlen + lelen;
  var data = u8.subarray(start, start + entry.csize), bytes;
  if (entry.method === 0) bytes = data;
  else if (entry.method === 8){
    if (typeof DecompressionStream === 'undefined') throw new Error('Trình duyệt này chưa hỗ trợ đọc .docx. Hãy lưu file thành .txt hoặc dán nội dung vào ô nhập.');
    var stream = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    bytes = new Uint8Array(await new Response(stream).arrayBuffer());
  } else throw new Error('Kiểu nén của .docx không được hỗ trợ.');
  return docxXmlToText(new TextDecoder('utf-8').decode(bytes));
}

function decodeTextBuffer(buf){
  var u8 = new Uint8Array(buf);
  if (u8[0] === 0xFF && u8[1] === 0xFE) return new TextDecoder('utf-16le').decode(u8.subarray(2));
  if (u8[0] === 0xFE && u8[1] === 0xFF) return new TextDecoder('utf-16be').decode(u8.subarray(2));
  return new TextDecoder('utf-8').decode(u8);
}

/* ---------- file mẫu ---------- */

var SAMPLES = {};
SAMPLES.story =
'// Dòng bắt đầu bằng // là chú thích, app bỏ qua.\n' +
'// Một file có thể chứa nhiều truyện: mỗi truyện bắt đầu bằng một dòng @TRUYEN.\n' +
'// Có 2 cách khai báo nội dung truyện: @CAU (ghép tay từng câu, chính xác nhất) hoặc @TRUNG + @VIET (app tự tách câu).\n' +
'\n' +
'@TRUYEN\n' +
'cap: 1\n' +
'tieu_de_cn: 我的早上\n' +
'tieu_de_vn: Buổi sáng của tôi\n' +
'\n' +
'@TUVUNG\n' +
'// 词 | pinyin | nghĩa   (không bắt buộc; bỏ trống thì app tự gợi ý từ kho từ vựng)\n' +
'早上 | zǎoshang | buổi sáng\n' +
'起床 | qǐchuáng | thức dậy\n' +
'喝 | hē | uống\n' +
'咖啡 | kāfēi | cà phê\n' +
'\n' +
'@NGUPHAP\n' +
'// mỗi dòng một mẫu (không bắt buộc; bỏ trống thì app tự nhận diện)\n' +
'了 biểu thị hành động hoàn thành\n' +
'想 + động từ: muốn làm gì\n' +
'\n' +
'@CAU\n' +
'// 中文 || Tiếng Việt || ghi chú (cột ghi chú không bắt buộc)\n' +
'我每天早上七点起床。 || Mỗi sáng tôi thức dậy lúc bảy giờ.\n' +
'起床以后，我想喝咖啡。 || Thức dậy xong, tôi muốn uống cà phê. || 想 + động từ = muốn làm gì\n' +
'今天我喝了两杯咖啡。 || Hôm nay tôi đã uống hai ly cà phê. || 了 sau động từ = hoàn thành\n' +
'\n' +
'@TRUYEN\n' +
'cap: 2\n' +
'tieu_de_cn: 下雨了\n' +
'tieu_de_vn: Trời mưa rồi\n' +
'\n' +
'@TRUNG\n' +
'今天下雨了。我没有带伞。同事说：“我的伞很大，我们一起走吧。”\n' +
'\n' +
'@VIET\n' +
'Hôm nay trời mưa rồi. Tôi không mang ô. Đồng nghiệp nói: “Ô của tôi rất to, chúng ta đi cùng nhau nhé.”\n';

SAMPLES.vocab =
'// 词 | pinyin | nghĩa | cấp (cột cấp không bắt buộc)\n' +
'// Có thể dán trực tiếp từ bảng Word / Excel (các cột cách nhau bằng tab) hoặc file .csv.\n' +
'同事 | tóngshì | đồng nghiệp | 1\n' +
'早上 | zǎoshang | buổi sáng | 1\n' +
'经验 | jīngyàn | kinh nghiệm | 3\n' +
'// Chỉ có 2 cột (词 | nghĩa) cũng được, pinyin để trống:\n' +
'应该 | nên, cần phải\n';

SAMPLES.grammar =
'// cấp | mẫu | giải thích      (hoặc 4 cột: cấp | tên | mẫu | giải thích; hoặc 2 cột: mẫu | giải thích)\n' +
'// Trong mẫu: dấu … hoặc + là chỗ có thể chèn từ khác; chữ Latin (S, O, V, A, B) là chỗ trống; dấu / là "hoặc".\n' +
'// Muốn tự viết regex thì đặt giữa hai dấu /, ví dụ /一.{1,3}就/\n' +
'3 | 一…就… | 一 A 就 B: hễ A là B ngay (hai hành động nối tiếp nhau).\n' +
'4 | 不是…而是… | 不是 A 而是 B: không phải A mà là B.\n' +
'3 | S + 把 + O + V + 了 | Câu chữ 把 dạng cơ bản: xử lý tân ngữ O và có kết quả.\n' +
'5 | 无论/不管…都… | Bất kể A thế nào thì B vẫn xảy ra.\n' +
'5 | 宁可…也不 | 宁可…也不 | Thà A chứ không B.\n';

var api = {
  parseStoryText: parseStoryText, parseVocabText: parseVocabText, parseGrammarText: parseGrammarText,
  patternToRegex: patternToRegex, splitSentences: splitSentences,
  readDocxText: readDocxText, docxXmlToText: docxXmlToText, decodeTextBuffer: decodeTextBuffer,
  SAMPLES: SAMPLES, HAN: HAN
};
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.HSK_IMPORT = api;
})(typeof window !== 'undefined' ? window : this);
