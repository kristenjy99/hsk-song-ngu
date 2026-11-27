/* custom_ui.js — nhập thêm truyện / từ vựng / ngữ pháp, lưu trong trình duyệt (localStorage).
   Phụ thuộc: import_tools.js (HSK_IMPORT), data_*.js (HSK_DATA), grammar_rules.js (HSK_GRAMMAR). */
(function(){
'use strict';
var IT = window.HSK_IMPORT;
var KEYS = { stories: 'hsk-custom-stories', vocab: 'hsk-custom-vocab', grammar: 'hsk-custom-grammar' };

/* ---------- lưu trữ ---------- */
function load(k){
  try{ var v = localStorage.getItem(KEYS[k]); var a = v ? JSON.parse(v) : []; return Array.isArray(a) ? a : []; }
  catch(e){ return []; }
}
function save(k, arr){
  try{ localStorage.setItem(KEYS[k], JSON.stringify(arr)); return true; }
  catch(e){ return false; }
}
function esc(s){
  return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

/* ---------- gộp dữ liệu tự thêm vào app ---------- */
function derive(st, bank){
  var d = {};
  Object.keys(st).forEach(function(k){ d[k] = st[k]; });
  d.custom = true;
  var cnAll = st.sentences.map(function(s){ return s.cn; }).join('');
  if (!d.vocab || !d.vocab.length){
    var seen = {}; d.vocab = [];
    bank.forEach(function(v){
      if (cnAll.indexOf(v.w) >= 0 && !seen[v.w] && d.vocab.length < 60){ seen[v.w] = 1; d.vocab.push([v.w, v.py || '', v.vn]); }
    });
  }
  if (!d.grammar || !d.grammar.length){
    var names = {}, list = [];
    st.sentences.forEach(function(s){
      (window.HSK_GRAMMAR ? window.HSK_GRAMMAR.analyze(s.cn) : []).forEach(function(f){
        if (!names[f.name]){ names[f.name] = 1; list.push({ lvl: f.lvl, text: f.name + ' (HSK ' + f.lvl + ')' }); }
      });
    });
    list.sort(function(a, b){ return b.lvl - a.lvl; });
    d.grammar = list.slice(0, 25).map(function(x){ return x.text; });
  }
  return d;
}

function applyAll(){
  var G = window.HSK_GRAMMAR;
  if (G && G.rules){
    for (var i = G.rules.length - 1; i >= 0; i--) if (G.rules[i][4]) G.rules.splice(i, 1);
    load('grammar').forEach(function(g){
      var c = IT.patternToRegex(g.pat);
      if (c.re) G.rules.push([g.lvl, g.name, c.re, g.exp, true]);
    });
  }
  var bank = load('vocab');
  window.HSK_DATA = window.HSK_DATA || {};
  for (var lvl = 1; lvl <= 5; lvl++){
    var arr = window.HSK_DATA[lvl] = (window.HSK_DATA[lvl] || []).filter(function(s){ return !s.custom; });
    window.HSK_DATA[lvl] = arr;
  }
  load('stories').forEach(function(st){
    if (!st || !st.sentences || !st.sentences.length) return;
    var lv = (st.level >= 1 && st.level <= 5) ? st.level : 1;
    st.level = lv;
    window.HSK_DATA[lv].push(derive(st, bank));
  });
}

function vocabIn(cn){
  if (!cn) return [];
  var seen = {}, out = [];
  load('vocab').forEach(function(v){
    if (cn.indexOf(v.w) >= 0){ var k = v.w + '|' + v.vn; if (!seen[k]){ seen[k] = 1; out.push(v); } }
  });
  out.sort(function(a, b){ return b.w.length - a.w.length; });
  return out.slice(0, 12);
}

function deleteStory(id){
  save('stories', load('stories').filter(function(s){ return s.id !== id; }));
  try{ localStorage.removeItem('hsk-annotations::' + id); localStorage.removeItem('hsk-user-translation::' + id); }catch(e){}
  applyAll();
}

/* ---------- giao diện ---------- */
var css =
'.cm-overlay{position:fixed;inset:0;background:rgba(10,20,15,.5);z-index:100;display:none;align-items:center;justify-content:center;padding:12px;}' +
'.cm-overlay.open{display:flex;}' +
'.cm-modal{background:var(--panel);color:var(--ink);border:1px solid var(--border);border-radius:14px;width:min(920px,100%);max-height:92vh;display:flex;flex-direction:column;font-family:var(--font-ui);box-shadow:0 18px 50px rgba(0,0,0,.3);}' +
'.cm-head{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;border-bottom:1px solid var(--border);}' +
'.cm-head b{font-size:1rem;color:var(--jade-deep);}' +
'.cm-x{background:transparent;border:none;color:var(--ink-soft);font-size:1.2rem;cursor:pointer;padding:2px 8px;}' +
'.cm-tabs{display:flex;gap:6px;padding:10px 18px 0;flex-wrap:wrap;}' +
'.cm-tab{border:1px solid var(--border);background:var(--panel-2);color:var(--ink);padding:7px 14px;border-radius:999px;font-family:var(--font-ui);font-weight:600;font-size:.82rem;cursor:pointer;}' +
'.cm-tab.active{background:var(--jade);border-color:var(--jade);color:#fff;}' +
'.cm-body{padding:14px 18px 18px;overflow-y:auto;flex:1 1 auto;}' +
'.cm-lead{margin:0 0 10px;font-size:.88rem;color:var(--ink-soft);line-height:1.6;}' +
'.cm-guide{margin:0 0 12px;font-size:.84rem;}' +
'.cm-guide summary{cursor:pointer;font-weight:600;color:var(--jade-deep);}' +
'.cm-guide pre{background:var(--chip-bg);border-radius:8px;padding:10px 12px;overflow:auto;max-height:260px;font-size:.78rem;line-height:1.55;white-space:pre-wrap;margin:8px 0;font-family:var(--font-display),var(--font-ui),monospace;}' +
'.cm-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:0 0 10px;}' +
'.cm-row label{font-size:.82rem;color:var(--ink-soft);display:flex;align-items:center;gap:6px;}' +
'.cm-row select{border:1px solid var(--border);border-radius:8px;padding:6px 8px;background:var(--bg);color:var(--ink);font-family:var(--font-ui);}' +
'.cm-text{width:100%;min-height:170px;border:1px solid var(--border);border-radius:8px;padding:10px 12px;font-family:var(--font-ui);font-size:.9rem;line-height:1.6;background:var(--bg);color:var(--ink);resize:vertical;}' +
'.cm-text:focus,.cm-input:focus{outline:2px solid var(--jade);outline-offset:1px;}' +
'.cm-input{border:1px solid var(--border);border-radius:8px;padding:8px 10px;font-family:var(--font-ui);font-size:.88rem;background:var(--bg);color:var(--ink);min-width:220px;}' +
'.cm-preview{margin-top:12px;border-top:1px dashed var(--border);padding-top:12px;}' +
'.cm-item{background:var(--chip-bg);border-radius:8px;padding:8px 12px;margin-bottom:8px;font-size:.86rem;line-height:1.6;}' +
'.cm-item small{color:var(--ink-soft);display:block;}' +
'.cm-warn{color:var(--vermillion);font-size:.8rem;margin:0 0 4px;}' +
'.cm-ok{color:var(--jade-deep);font-size:.86rem;font-weight:600;margin:6px 0;}' +
'.cm-sec{margin:0 0 18px;}' +
'.cm-sec h4{margin:0 0 8px;font-size:.78rem;text-transform:uppercase;letter-spacing:.06em;color:var(--jade-deep);}' +
'.cm-list-row{display:flex;gap:10px;align-items:baseline;justify-content:space-between;border-bottom:1px solid var(--border);padding:6px 2px;font-size:.86rem;}' +
'.cm-list-row .t{flex:1 1 auto;min-width:0;overflow-wrap:anywhere;}' +
'.cm-list-row .t small{color:var(--ink-soft);margin-left:6px;}' +
'.cm-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:var(--jade-deep);color:#fff;padding:10px 18px;border-radius:999px;font-family:var(--font-ui);font-size:.86rem;z-index:120;box-shadow:0 8px 24px rgba(0,0,0,.25);}' +
'.cm-filebtn{position:relative;overflow:hidden;display:inline-block;}' +
'.cm-filebtn input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;}';

var STATE = {
  tab: 'story', defLevel: 1, armed: null,
  story: { text: '', parsed: null, err: '' },
  vocab: { text: '', parsed: null, err: '' },
  grammar: { text: '', parsed: null, err: '', test: '' },
  msg: ''
};
var overlay, body, armTimer = null, toastTimer = null;

function toast(msg){
  var t = document.querySelector('.cm-toast');
  if (t) t.remove();
  t = document.createElement('div'); t.className = 'cm-toast'; t.textContent = msg;
  document.body.appendChild(t);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ t.remove(); }, 3500);
}
function refreshApp(){ if (window.HSK_APP) window.HSK_APP.refresh(); }

function levelSelect(){
  var h = '<label>Cấp mặc định <select id="cmLvl">';
  for (var i = 1; i <= 5; i++) h += '<option value="' + i + '"' + (i === STATE.defLevel ? ' selected' : '') + '>HSK ' + i + '</option>';
  return h + '</select></label>';
}

var CFG = {
  story: {
    accept: '.txt,.docx,.json,.md',
    lead: 'Thêm truyện từ file .txt / .docx / .json hoặc dán trực tiếp. Truyện đã phân tích sẵn (có từ vựng, ngữ pháp, câu song ngữ) dùng định dạng thẻ @ bên dưới. Nếu chỉ có tiếng Trung, app tự tách câu. Nếu để trống từ vựng / ngữ pháp, app tự gợi ý từ kho từ vựng và bộ nhận diện ngữ pháp.',
    ph: 'Dán nội dung truyện vào đây (xem định dạng ở mục "Định dạng nhập")…',
    save: 'Lưu truyện vào kho'
  },
  vocab: {
    accept: '.txt,.docx,.csv,.tsv',
    lead: 'Thêm từ vựng vào kho riêng. Mỗi dòng: 词 | pinyin | nghĩa | cấp (cấp không bắt buộc). Có thể dán trực tiếp từ bảng Word hoặc Excel. Từ trong kho sẽ hiện ở menu giải thích của mọi câu có chứa từ đó, và được dùng để tự gợi ý từ vựng cho truyện không khai báo từ vựng.',
    ph: '同事 | tóngshì | đồng nghiệp | 1',
    save: 'Lưu từ vựng vào kho'
  },
  grammar: {
    accept: '.txt,.docx,.tsv',
    lead: 'Thêm cấu trúc ngữ pháp. Mỗi dòng: cấp | mẫu | giải thích. Mẫu được nhận diện tự động trong từng câu tiếng Trung, hiện ở menu "Xem giải thích ngữ pháp" và cảnh báo khi vượt cấp của bài.',
    ph: '3 | 一…就… | 一 A 就 B: hễ A là B ngay.',
    save: 'Lưu ngữ pháp vào kho'
  }
};

function importTab(kind){
  var c = CFG[kind], s = STATE[kind];
  var h = '<p class="cm-lead">' + esc(c.lead) + '</p>';
  h += '<details class="cm-guide"><summary>Định dạng nhập (bấm để xem ví dụ)</summary><pre>' + esc(IT.SAMPLES[kind]) + '</pre>' +
       '<button class="btn small" data-act="dl-sample">Tải file mẫu (.txt)</button></details>';
  h += '<div class="cm-row">' + levelSelect() +
       '<span class="btn cm-filebtn">Chọn file…<input type="file" id="cmFile" accept="' + c.accept + '"></span>' +
       '<span style="font-size:.78rem;color:var(--ink-soft)">Hỗ trợ: ' + c.accept.replace(/,/g, ' ') + '</span></div>';
  h += '<textarea class="cm-text" id="cmText" placeholder="' + esc(c.ph) + '">' + esc(s.text) + '</textarea>';
  h += '<div class="cm-row" style="margin-top:8px"><button class="btn primary" data-act="parse">Phân tích</button>' +
       '<button class="btn ghost" data-act="clear">Xoá ô nhập</button></div>';
  if (s.err) h += '<p class="cm-warn">' + esc(s.err) + '</p>';
  if (s.parsed) h += '<div class="cm-preview">' + previewHtml(kind, s.parsed) + '</div>';
  return h;
}

function warnHtml(list){
  return list.map(function(w){ return '<p class="cm-warn">⚠ ' + esc(w) + '</p>'; }).join('');
}

function previewHtml(kind, p){
  var h = '';
  if (kind === 'story'){
    if (!p.stories.length) return warnHtml(p.warnings) || '<p class="cm-warn">Không tìm thấy truyện nào.</p>';
    p.stories.forEach(function(s){
      var first = s.sentences[0];
      h += '<div class="cm-item"><b>' + esc(s.title_cn) + '</b> · ' + esc(s.title_vn) +
        '<small>HSK ' + s.level + ' · ' + s.sentences.length + ' câu · ' +
        (s.vocab.length ? s.vocab.length + ' từ vựng' : 'từ vựng: tự gợi ý từ kho') + ' · ' +
        (s.grammar.length ? s.grammar.length + ' mẫu ngữ pháp' : 'ngữ pháp: tự nhận diện') + '</small>' +
        '<small>' + esc(first.cn) + (first.vn ? ' — ' + esc(first.vn) : '') + '</small></div>';
    });
    h += warnHtml(p.warnings);
    h += '<button class="btn primary" data-act="save">' + CFG.story.save + ' (' + p.stories.length + ')</button>';
  } else if (kind === 'vocab'){
    if (!p.items.length) return warnHtml(p.warnings) || '<p class="cm-warn">Không có dòng từ vựng hợp lệ.</p>';
    var bank = load('vocab'), have = {};
    bank.forEach(function(v){ have[v.w + '|' + v.py + '|' + v.vn] = 1; });
    var fresh = p.items.filter(function(v){ return !have[v.w + '|' + v.py + '|' + v.vn]; }).length;
    h += '<div class="cm-item"><b>' + p.items.length + ' từ hợp lệ</b> (' + fresh + ' từ mới, ' + (p.items.length - fresh) + ' trùng với kho)' +
      '<small>' + p.items.slice(0, 8).map(function(v){ return esc(v.w) + (v.py ? ' ' + esc(v.py) : '') + ' — ' + esc(v.vn); }).join('<br>') +
      (p.items.length > 8 ? '<br>…' : '') + '</small></div>';
    h += warnHtml(p.warnings);
    h += '<button class="btn primary" data-act="save">' + CFG.vocab.save + ' (' + fresh + ')</button>';
  } else {
    if (!p.items.length) return warnHtml(p.warnings) || '<p class="cm-warn">Không có mẫu ngữ pháp hợp lệ.</p>';
    p.items.forEach(function(g){
      h += '<div class="cm-item"><b>' + esc(g.name) + '</b> <span class="lvl">HSK ' + g.lvl + '</span>' +
        '<small>' + esc(g.exp) + '</small><small>Nhận diện bằng: ' + esc(g.src) + '</small></div>';
    });
    h += '<div class="cm-row"><input class="cm-input" id="cmGTest" placeholder="Gõ thử một câu tiếng Trung để kiểm tra nhận diện" value="' + esc(STATE.grammar.test) + '">' +
      '<button class="btn small" data-act="gtest">Thử</button></div><div id="cmGTestOut"></div>';
    h += warnHtml(p.warnings);
    h += '<button class="btn primary" data-act="save">' + CFG.grammar.save + ' (' + p.items.length + ')</button>';
  }
  return h;
}

function storeTab(){
  var stories = load('stories'), vocab = load('vocab'), gram = load('grammar');
  var h = '<div class="cm-sec"><h4>Truyện của bạn (' + stories.length + ')</h4>';
  if (!stories.length) h += '<p class="cm-lead">Chưa có truyện nào được thêm.</p>';
  stories.forEach(function(s){
    h += '<div class="cm-list-row"><span class="t">' + esc(s.title_cn) + ' · ' + esc(s.title_vn) + '<small>HSK ' + s.level + ' · ' + s.sentences.length + ' câu</small></span>' +
      '<button class="btn small ghost' + (STATE.armed === 'st:' + s.id ? ' danger' : '') + '" data-act="del-story" data-id="' + esc(s.id) + '">' + (STATE.armed === 'st:' + s.id ? 'Bấm lại để xoá' : 'Xoá') + '</button></div>';
  });
  h += '</div>';
  h += '<div class="cm-sec"><h4>Từ vựng trong kho (' + vocab.length + ')</h4>' +
    '<div class="cm-row"><input class="cm-input" id="cmSearch" placeholder="Tìm theo chữ Hán, pinyin hoặc nghĩa"></div><div id="cmVocabList"></div></div>';
  h += '<div class="cm-sec"><h4>Mẫu ngữ pháp thêm (' + gram.length + ')</h4>';
  if (!gram.length) h += '<p class="cm-lead">Chưa có mẫu ngữ pháp nào được thêm.</p>';
  gram.forEach(function(g, i){
    h += '<div class="cm-list-row"><span class="t">' + esc(g.name) + ' <span class="lvl">HSK ' + g.lvl + '</span><small>' + esc(g.exp) + '</small></span>' +
      '<button class="btn small ghost' + (STATE.armed === 'gr:' + i ? ' danger' : '') + '" data-act="del-gram" data-i="' + i + '">' + (STATE.armed === 'gr:' + i ? 'Bấm lại để xoá' : 'Xoá') + '</button></div>';
  });
  h += '</div>';
  h += '<div class="cm-sec"><h4>Sao lưu / khôi phục</h4>' +
    '<p class="cm-lead">Dữ liệu tự thêm được lưu trong trình duyệt đang dùng, nên không tự sang máy khác. File sao lưu gồm toàn bộ truyện, từ vựng, ngữ pháp tự thêm cùng bản dịch nháp và ghi chú / tô vàng của bạn.</p>' +
    '<div class="cm-row"><button class="btn primary" data-act="export">Tải file sao lưu (.json)</button>' +
    '<span class="btn cm-filebtn">Khôi phục từ file sao lưu…<input type="file" id="cmRestore" accept=".json"></span>' +
    '<button class="btn ghost' + (STATE.armed === 'wipe' ? ' danger' : '') + '" data-act="wipe">' + (STATE.armed === 'wipe' ? 'Bấm lại để xoá toàn bộ nội dung tự thêm' : 'Xoá toàn bộ nội dung tự thêm') + '</button></div></div>';
  return h;
}

function renderVocabList(){
  var box = document.getElementById('cmVocabList');
  if (!box) return;
  var q = IT.HAN ? (document.getElementById('cmSearch').value || '').trim().toLowerCase() : '';
  var qn = q.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  var bank = load('vocab'), shown = 0, h = '';
  bank.forEach(function(v, i){
    if (shown >= 120) return;
    if (q){
      var hay = (v.w + ' ' + (v.py || '') + ' ' + v.vn).toLowerCase();
      var hayn = hay.normalize('NFD').replace(/[\u0300-\u036f]/g,'');
      if (hay.indexOf(q) < 0 && hayn.indexOf(qn) < 0) return;
    }
    shown++;
    h += '<div class="cm-list-row"><span class="t"><b>' + esc(v.w) + '</b> ' + esc(v.py || '') + ' — ' + esc(v.vn) + (v.lvl ? '<small>HSK ' + v.lvl + '</small>' : '') + '</span>' +
      '<button class="btn small ghost" data-act="del-vocab" data-i="' + i + '">Xoá</button></div>';
  });
  if (!bank.length) h = '<p class="cm-lead">Kho từ vựng đang trống.</p>';
  else if (!shown) h = '<p class="cm-lead">Không có từ nào khớp.</p>';
  else if (shown >= 120) h += '<p class="cm-lead">Chỉ hiển thị 120 từ đầu, hãy dùng ô tìm kiếm để lọc.</p>';
  box.innerHTML = h;
}

function render(){
  var tabs = [['story', 'Truyện'], ['vocab', 'Từ vựng'], ['grammar', 'Ngữ pháp'], ['store', 'Kho & sao lưu']];
  document.getElementById('cmTabs').innerHTML = tabs.map(function(t){
    return '<button class="cm-tab' + (STATE.tab === t[0] ? ' active' : '') + '" data-tab="' + t[0] + '">' + t[1] + '</button>';
  }).join('');
  body.innerHTML = STATE.tab === 'store' ? storeTab() : importTab(STATE.tab);
  if (STATE.tab === 'store') renderVocabList();
  if (STATE.tab === 'grammar' && STATE.grammar.parsed) runGrammarTest();
}

function runGrammarTest(){
  var out = document.getElementById('cmGTestOut'), inp = document.getElementById('cmGTest');
  if (!out || !inp) return;
  STATE.grammar.test = inp.value;
  var cn = inp.value.replace(/\s+/g, '');
  if (!cn){ out.innerHTML = ''; return; }
  var hit = STATE.grammar.parsed.items.filter(function(g){ return new RegExp(g.src).test(cn); });
  out.innerHTML = hit.length ? '<p class="cm-ok">Nhận diện được: ' + hit.map(function(g){ return esc(g.name); }).join('; ') + '</p>'
                             : '<p class="cm-warn">Không mẫu nào trong danh sách khớp với câu này.</p>';
}

function parseCurrent(){
  var kind = STATE.tab, ta = document.getElementById('cmText'), sel = document.getElementById('cmLvl');
  if (sel) STATE.defLevel = parseInt(sel.value, 10) || 1;
  if (ta) STATE[kind].text = ta.value;
  STATE[kind].err = '';
  var opts = { defaultLevel: STATE.defLevel };
  if (!STATE[kind].text.trim()){ STATE[kind].parsed = null; STATE[kind].err = 'Chưa có nội dung. Hãy chọn file hoặc dán văn bản vào ô nhập.'; return; }
  STATE[kind].parsed = kind === 'story' ? IT.parseStoryText(STATE[kind].text, opts)
                     : kind === 'vocab' ? IT.parseVocabText(STATE[kind].text, opts)
                     : IT.parseGrammarText(STATE[kind].text, opts);
}

async function readFileInto(file, kind){
  try{
    var name = (file.name || '').toLowerCase(), buf = await file.arrayBuffer(), text;
    if (/\.docx$/.test(name)) text = await IT.readDocxText(buf);
    else if (/\.doc$/.test(name)) throw new Error('File .doc cũ không đọc được. Hãy mở trong Word, chọn Lưu thành → .docx (hoặc .txt).');
    else text = IT.decodeTextBuffer(buf);
    STATE[kind].text = text;
    STATE[kind].err = '';
    parseCurrent();
  }catch(e){
    STATE[kind].err = 'Không đọc được file: ' + (e && e.message ? e.message : e);
    STATE[kind].parsed = null;
  }
  render();
}

function download(name, text, mime){
  var blob = new Blob([text], { type: mime || 'text/plain;charset=utf-8' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
}

function arm(key){
  STATE.armed = key;
  clearTimeout(armTimer);
  armTimer = setTimeout(function(){ STATE.armed = null; if (overlay.classList.contains('open')) render(); }, 4000);
  render();
}

function saveParsed(){
  var kind = STATE.tab, p = STATE[kind].parsed;
  if (!p) return;
  if (kind === 'story'){
    var cur = load('stories'), added = [], dup = 0;
    p.stories.forEach(function(s){
      var same = cur.some(function(c){
        return c.title_cn === s.title_cn && c.sentences.length === s.sentences.length && c.sentences[0].cn === s.sentences[0].cn;
      });
      if (same){ dup++; return; }
      cur.push(s); added.push(s);
    });
    if (!added.length){ STATE.story.err = 'Truyện này đã có trong kho (trùng tiêu đề và nội dung).'; render(); return; }
    if (!save('stories', cur)){ STATE.story.err = 'Không lưu được: bộ nhớ trình duyệt đầy hoặc bị chặn. Hãy tải file sao lưu rồi xoá bớt nội dung cũ.'; render(); return; }
    applyAll();
    STATE.story = { text: '', parsed: null, err: '' };
    closeModal();
    if (window.HSK_APP) window.HSK_APP.goTo(added[0].level, added[0].id);
    toast('Đã thêm ' + added.length + ' truyện' + (dup ? ' (' + dup + ' truyện trùng bị bỏ qua)' : '') + '.');
  } else if (kind === 'vocab'){
    var bank = load('vocab'), have = {}, n = 0;
    bank.forEach(function(v){ have[v.w + '|' + v.py + '|' + v.vn] = 1; });
    p.items.forEach(function(v){
      var k = v.w + '|' + v.py + '|' + v.vn;
      if (!have[k]){ have[k] = 1; bank.push(v); n++; }
    });
    if (!save('vocab', bank)){ STATE.vocab.err = 'Không lưu được: bộ nhớ trình duyệt đầy hoặc bị chặn.'; render(); return; }
    applyAll(); refreshApp();
    STATE.vocab = { text: '', parsed: null, err: '' };
    render();
    toast('Đã thêm ' + n + ' từ. Kho hiện có ' + bank.length + ' từ.');
  } else {
    var gr = load('grammar'), gh = {}, m = 0;
    gr.forEach(function(g){ gh[g.name + '|' + g.pat] = 1; });
    p.items.forEach(function(g){
      var k = g.name + '|' + g.pat;
      if (!gh[k]){ gh[k] = 1; gr.push({ lvl: g.lvl, name: g.name, pat: g.pat, exp: g.exp }); m++; }
    });
    if (!save('grammar', gr)){ STATE.grammar.err = 'Không lưu được: bộ nhớ trình duyệt đầy hoặc bị chặn.'; render(); return; }
    applyAll(); refreshApp();
    STATE.grammar = { text: '', parsed: null, err: '', test: '' };
    render();
    toast('Đã thêm ' + m + ' mẫu ngữ pháp.');
  }
}

function exportBackup(){
  var data = {};
  try{
    for (var i = 0; i < localStorage.length; i++){
      var k = localStorage.key(i);
      if (k && k.indexOf('hsk-') === 0) data[k] = localStorage.getItem(k);
    }
  }catch(e){}
  var d = new Date(), pad = function(x){ return (x < 10 ? '0' : '') + x; };
  var stamp = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
  download('hsk_song_ngu_sao_luu_' + stamp + '.json',
    JSON.stringify({ type: 'hsk-song-ngu-backup', version: 1, exported: d.toISOString(), data: data }),
    'application/json;charset=utf-8');
}

function mergeArr(key, incoming, idOf){
  var cur = load(key), have = {};
  cur.forEach(function(x){ have[idOf(x)] = 1; });
  incoming.forEach(function(x){ if (!have[idOf(x)]){ have[idOf(x)] = 1; cur.push(x); } });
  save(key, cur);
}

async function restoreBackup(file){
  try{
    var obj = JSON.parse(IT.decodeTextBuffer(await file.arrayBuffer()));
    if (!obj || obj.type !== 'hsk-song-ngu-backup' || !obj.data) throw new Error('Không phải file sao lưu của app này.');
    Object.keys(obj.data).forEach(function(k){
      if (k.indexOf('hsk-') !== 0) return;
      var val = obj.data[k];
      if (k === KEYS.stories) mergeArr('stories', JSON.parse(val), function(x){ return x.id; });
      else if (k === KEYS.vocab) mergeArr('vocab', JSON.parse(val), function(x){ return x.w + '|' + x.py + '|' + x.vn; });
      else if (k === KEYS.grammar) mergeArr('grammar', JSON.parse(val), function(x){ return x.name + '|' + x.pat; });
      else { try{ localStorage.setItem(k, val); }catch(e){} }
    });
    applyAll(); refreshApp(); render();
    toast('Đã khôi phục từ file sao lưu.');
  }catch(e){
    toast('Khôi phục thất bại: ' + (e && e.message ? e.message : e));
  }
}

function openModal(tab){
  if (tab) STATE.tab = tab;
  overlay.classList.add('open');
  render();
}
function closeModal(){ overlay.classList.remove('open'); STATE.armed = null; }

function build(){
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  overlay = document.createElement('div'); overlay.className = 'cm-overlay';
  overlay.innerHTML = '<div class="cm-modal" role="dialog" aria-modal="true" aria-label="Thêm nội dung">' +
    '<div class="cm-head"><b>Thêm nội dung của bạn</b><button class="cm-x" data-act="close" aria-label="Đóng">✕</button></div>' +
    '<div class="cm-tabs" id="cmTabs"></div><div class="cm-body" id="cmBody"></div></div>';
  document.body.appendChild(overlay);
  body = overlay.querySelector('#cmBody');

  overlay.addEventListener('mousedown', function(e){ if (e.target === overlay) closeModal(); });
  overlay.addEventListener('click', function(e){
    var t = e.target.closest ? e.target.closest('[data-tab],[data-act]') : null;
    if (!t) return;
    if (t.hasAttribute('data-tab')){
      var ta = document.getElementById('cmText');
      if (ta && STATE[STATE.tab]) STATE[STATE.tab].text = ta.value;
      STATE.tab = t.getAttribute('data-tab'); STATE.armed = null; render(); return;
    }
    var act = t.getAttribute('data-act');
    if (act === 'close') closeModal();
    else if (act === 'parse'){ parseCurrent(); render(); }
    else if (act === 'clear'){ STATE[STATE.tab] = { text: '', parsed: null, err: '', test: '' }; render(); }
    else if (act === 'save') saveParsed();
    else if (act === 'gtest') runGrammarTest();
    else if (act === 'dl-sample'){
      var nm = { story: 'mau_truyen.txt', vocab: 'mau_tu_vung.txt', grammar: 'mau_ngu_phap.txt' }[STATE.tab];
      download(nm, '\uFEFF' + IT.SAMPLES[STATE.tab]);
    }
    else if (act === 'export') exportBackup();
    else if (act === 'del-story'){
      var id = t.getAttribute('data-id');
      if (STATE.armed === 'st:' + id){ STATE.armed = null; deleteStory(id); refreshApp(); render(); }
      else arm('st:' + id);
    }
    else if (act === 'del-gram'){
      var gi = parseInt(t.getAttribute('data-i'), 10);
      if (STATE.armed === 'gr:' + gi){
        STATE.armed = null;
        var g = load('grammar'); g.splice(gi, 1); save('grammar', g); applyAll(); refreshApp(); render();
      } else arm('gr:' + gi);
    }
    else if (act === 'del-vocab'){
      var vi = parseInt(t.getAttribute('data-i'), 10);
      var b = load('vocab'); b.splice(vi, 1); save('vocab', b); applyAll(); refreshApp(); renderVocabList();
    }
    else if (act === 'wipe'){
      if (STATE.armed === 'wipe'){
        STATE.armed = null;
        load('stories').forEach(function(s){ try{ localStorage.removeItem('hsk-annotations::' + s.id); localStorage.removeItem('hsk-user-translation::' + s.id); }catch(e){} });
        save('stories', []); save('vocab', []); save('grammar', []);
        applyAll(); refreshApp(); render(); toast('Đã xoá toàn bộ nội dung tự thêm.');
      } else arm('wipe');
    }
  });
  overlay.addEventListener('input', function(e){
    if (e.target.id === 'cmText') STATE[STATE.tab].text = e.target.value;
    else if (e.target.id === 'cmSearch') renderVocabList();
    else if (e.target.id === 'cmGTest') runGrammarTest();
  });
  overlay.addEventListener('change', function(e){
    var f = e.target.files && e.target.files[0];
    if (e.target.id === 'cmLvl') STATE.defLevel = parseInt(e.target.value, 10) || 1;
    else if (e.target.id === 'cmFile' && f){
      var sel = document.getElementById('cmLvl'); if (sel) STATE.defLevel = parseInt(sel.value, 10) || 1;
      readFileInto(f, STATE.tab);
    }
    else if (e.target.id === 'cmRestore' && f) restoreBackup(f);
  });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && overlay.classList.contains('open')) closeModal(); });

  var tb = document.querySelector('.topbar');
  if (tb){
    var btn = document.createElement('button');
    btn.className = 'btn primary'; btn.id = 'openCustomBtn'; btn.textContent = '＋ Thêm nội dung';
    btn.addEventListener('click', function(){ openModal(); });
    tb.appendChild(btn);
  }
}

applyAll();
window.HSK_CUSTOM = { applyAll: applyAll, vocabIn: vocabIn, deleteStory: deleteStory, open: openModal };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
