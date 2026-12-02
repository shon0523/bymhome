(function () {
  'use strict';
  var mq = window.matchMedia('(max-width: 767px)');
  var isSP = mq.matches;
  var page = document.body.getAttribute('data-page');
  // 表示しないほうのレイアウトを削除（ID重複防止）
  Array.prototype.forEach.call(document.querySelectorAll('[data-view]'), function (v) {
    if ((v.getAttribute('data-view') === 'sp') !== isSP) v.parentNode.removeChild(v); else v.style.display = 'block';
  });
  var root = document.querySelector('[data-view]');
  var frame = root.firstElementChild;
  function fit() { if (!isSP) frame.style.zoom = Math.min(1, window.innerWidth / 1440); }
  fit();
  window.addEventListener('resize', function () { if (mq.matches !== isSP) location.reload(); else fit(); });
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function show(el, on, disp) { if (el) el.style.display = on ? (disp || '') : 'none'; }
  var params = new URLSearchParams(location.search);

  // ボタン要素の遷移
  $$('[data-href]').forEach(function (el) { el.addEventListener('click', function () { location.href = el.getAttribute('data-href'); }); });

  // ページトップ
  $$('[data-totop]').forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); }); });

  // PCドロップダウン「家づくり」
  $$('[data-dd]').forEach(function (dd) {
    var panel = dd.querySelector('[data-dd-panel]'); if (!panel) return;
    show(panel, false);
    dd.addEventListener('mouseenter', function () { show(panel, true); });
    dd.addEventListener('mouseleave', function () { show(panel, false); });
    var btn = dd.querySelector('button');
    if (btn) btn.addEventListener('click', function () { show(panel, panel.style.display === 'none'); });
  });

  // SPハンバーガーメニュー
  var menu = document.querySelector('[data-menu]'), menuBtn = document.querySelector('[data-menu-btn]'), menuLabel = document.querySelector('[data-menu-label]');
  function setMenu(open) { show(menu, open); if (menuLabel) menuLabel.textContent = open ? 'CLOSE' : 'MENU'; document.body.style.overflow = open ? 'hidden' : ''; }
  if (menu && menuBtn) {
    setMenu(false);
    menuBtn.addEventListener('click', function () { setMenu(menu.style.display === 'none'); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  }

  // FAQアコーディオン（初期表示は1項目目のみ展開）
  var faqs = $$('[data-faq]');
  function setFaq(f, open) {
    show(f.querySelector('[data-faq-a]'), open, 'flex');
    var s = f.querySelector('[data-faq-sign]'); if (s) s.textContent = open ? '−' : '+';
    f.setAttribute('data-open', open ? '1' : '');
  }
  faqs.forEach(function (f, i) {
    setFaq(f, i === 0);
    f.querySelector('[data-faq-btn]').addEventListener('click', function () {
      var willOpen = !f.getAttribute('data-open');
      faqs.forEach(function (x) { setFaq(x, false); });
      setFaq(f, willOpen);
    });
  });

  // 一覧のカテゴリーフィルター（共通一覧テンプレートA）
  var list = document.querySelector('[data-list]');
  if (list) {
    var items = Array.prototype.filter.call(list.children, function (c) { return c.tagName === 'LI'; });
    var filters = $$('[data-filter]');
    var empty = document.querySelector('[data-empty]'), count = document.querySelector('[data-count]');
    var apply = function (label) {
      var n = 0;
      items.forEach(function (li) {
        var cat = li.getAttribute('data-cat'), up = li.getAttribute('data-up'), st = li.getAttribute('data-st');
        var ok = !label || label === 'すべて' || (label === '開催予定' ? up === 'true' : label === '開催終了' ? st === '開催終了' : cat === label);
        show(li, ok); if (ok) n++;
      });
      show(empty, n === 0, 'flex');
      if (count) count.textContent = n + '件を表示';
      filters.forEach(function (b) {
        var on = b.getAttribute('data-filter') === label;
        b.style.background = on ? '#222222' : '#FFFFFF'; b.style.color = on ? '#FFFFFF' : '#222222'; b.style.borderColor = on ? '#222222' : '#DDDDDD';
      });
    };
    filters.forEach(function (b) { b.addEventListener('click', function () { apply(b.getAttribute('data-filter')); }); });
    apply(filters.length ? filters[0].getAttribute('data-filter') : '');
  }

  // 施工事例写真の拡大表示
  var ov = document.querySelector('[data-lb-overlay]');
  if (ov) {
    var meta = $$('[data-cap]').map(function (f) { return { r: f.getAttribute('data-r'), cap: f.getAttribute('data-cap') }; });
    var img = ov.querySelector('[data-lb-img]'), cap = ov.querySelector('[data-lb-cap]'), cur = 0;
    var open = function (i) {
      cur = (i + meta.length) % meta.length;
      img.style.aspectRatio = meta[cur].r;
      cap.textContent = meta[cur].cap + '（' + (cur + 1) + ' / ' + meta.length + '）';
      show(ov, true, 'flex');
    };
    show(ov, false);
    if (isSP) ov.style.padding = '24px 16px';
    $$('[data-lb]').forEach(function (el) { el.addEventListener('click', function (e) { e.preventDefault(); open(parseInt(el.getAttribute('data-lb'), 10) || 0); }); });
    ov.addEventListener('click', function () { show(ov, false); });
    ov.querySelector('[data-lb-prev]').addEventListener('click', function (e) { e.stopPropagation(); open(cur - 1); });
    ov.querySelector('[data-lb-next]').addEventListener('click', function (e) { e.stopPropagation(); open(cur + 1); });
    ov.querySelector('[data-lb-close]').addEventListener('click', function (e) { e.stopPropagation(); show(ov, false); });
    document.addEventListener('keydown', function (e) {
      if (ov.style.display === 'none') return;
      if (e.key === 'Escape') show(ov, false);
      if (e.key === 'ArrowLeft') open(cur - 1);
      if (e.key === 'ArrowRight') open(cur + 1);
    });
  }

  // フォーム（P15／P16）：条件分岐・入力チェック・確認画面・完了画面
  var inwrap = document.querySelector('[data-inwrap]');
  if (inwrap) {
    var confirmSec = document.querySelector('[data-confirm]'), doneSec = document.querySelector('[data-done]');
    var banner = document.querySelector('[data-errbanner]');
    var rowsBox = document.querySelector('[data-rows]');
    var rowTpl = rowsBox && rowsBox.firstElementChild ? rowsBox.firstElementChild.cloneNode(true) : null;
    show(confirmSec, false); show(doneSec, false); show(banner, false);
    var fields = $$('[data-k]', inwrap), vals = {}, tried = false;
    fields.forEach(function (f) {
      var k = f.getAttribute('data-k'), t = f.getAttribute('data-type');
      vals[k] = t === 'check' ? [] : '';
      if (t === 'radio' && (k === 'kind' || k === 'type')) { var first = f.querySelector('[data-opt]'); if (first) vals[k] = first.getAttribute('data-opt'); }
    });
    if (page === 'p16' && params.get('type')) vals.type = params.get('type');
    if (page === 'p15' && params.get('kind') === 'event') { vals.kind = 'イベント・完成見学会'; vals.event = params.get('event') || ''; }
    var isReq = function (f) { var r = f.getAttribute('data-req'); return r === '1' || (r === 'unless' && vals.type !== '資料請求'); };
    var visible = function (f) { var sk = f.getAttribute('data-show-k'); return !sk || vals[sk] === f.getAttribute('data-show-v'); };
    var isEmpty = function (f) { var v = vals[f.getAttribute('data-k')]; return Array.isArray(v) ? !v.length : (!v || v === '選択してください'); };
    var render = function () {
      var anyErr = false;
      fields.forEach(function (f) {
        var k = f.getAttribute('data-k'), t = f.getAttribute('data-type'), req = isReq(f), vis = visible(f);
        show(f, vis, 'flex');
        var tag = f.querySelector('[data-tag]');
        if (tag) { tag.textContent = req ? '必須' : '任意'; tag.style.background = req ? '#9E2426' : '#FFFFFF'; tag.style.color = req ? '#FFFFFF' : '#666666'; tag.style.borderColor = req ? '#9E2426' : '#BBBBBB'; }
        $$('[data-opt]', f).forEach(function (b) {
          var v = b.getAttribute('data-opt'), on = t === 'check' ? vals[k].indexOf(v) >= 0 : vals[k] === v;
          var dot = b.querySelector('[data-dot]'); if (dot) dot.style.background = on ? '#9E2426' : 'transparent';
          b.style.borderColor = on ? '#9E2426' : '#CCCCCC';
        });
        var err = tried && vis && req && isEmpty(f);
        if (err) anyErr = true;
        var input = f.querySelector('[data-input]'); if (input) input.style.borderColor = err ? '#9E2426' : '#CCCCCC';
        var ep = f.querySelector('[data-err]');
        if (err && !ep) {
          ep = document.createElement('p'); ep.setAttribute('data-err', '1');
          ep.style.cssText = 'font-size:13px;font-weight:500;color:#9E2426;';
          ep.textContent = f.getAttribute('data-label') + 'を' + (t === 'text' || t === 'area' ? '入力' : '選択') + 'してください。';
          f.appendChild(ep);
        }
        if (!err && ep) ep.parentNode.removeChild(ep);
      });
      show(banner, tried && anyErr);
      return anyErr;
    };
    fields.forEach(function (f) {
      var k = f.getAttribute('data-k'), t = f.getAttribute('data-type');
      var input = f.querySelector('[data-input]');
      if (input) {
        if (input.tagName === 'SELECT') {
          var matched = false;
          for (var i = 0; i < input.options.length; i++) if (input.options[i].value === vals[k]) { input.selectedIndex = i; matched = true; }
          if (!matched) { input.selectedIndex = 0; vals[k] = input.value; }
        } else { input.value = vals[k] || ''; }
        var h = function () { vals[k] = input.value; if (tried) render(); };
        input.addEventListener('input', h); input.addEventListener('change', h);
      }
      $$('[data-opt]', f).forEach(function (b) {
        b.addEventListener('click', function (e) {
          e.preventDefault();
          var v = b.getAttribute('data-opt');
          if (t === 'check') { var i = vals[k].indexOf(v); if (i >= 0) vals[k].splice(i, 1); else vals[k].push(v); } else vals[k] = v;
          render();
        });
      });
    });
    render();
    var top = function () { window.scrollTo(0, 0); };
    document.querySelector('[data-submit]').addEventListener('click', function () {
      tried = true;
      if (render()) {
        var firstErr = inwrap.querySelector('[data-err]');
        if (firstErr) window.scrollTo(0, firstErr.getBoundingClientRect().top + window.scrollY - 200);
        return;
      }
      rowsBox.innerHTML = '';
      fields.forEach(function (f) {
        if (!visible(f) || f.getAttribute('data-k') === 'agree') return;
        var v = vals[f.getAttribute('data-k')]; v = Array.isArray(v) ? v.join('、') : v;
        var row = rowTpl.cloneNode(true);
        row.children[0].textContent = f.getAttribute('data-label');
        row.children[1].textContent = v && v !== '選択してください' ? v : '（未入力）';
        rowsBox.appendChild(row);
      });
      show(inwrap, false); show(confirmSec, true); top();
    });
    document.querySelector('[data-back]').addEventListener('click', function () { show(confirmSec, false); show(inwrap, true); top(); });
    document.querySelector('[data-send]').addEventListener('click', function () {
      var t = document.querySelector('[data-done-title]'), b = document.querySelector('[data-done-body]');
      if (page === 'p15') {
        t.textContent = 'ご予約を受け付けました。';
        b.textContent = '担当者よりご希望の日程について確認のご連絡をいたします。ご予約は、担当者からの日程確認のご連絡をもって確定となります。';
        doneSec.setAttribute('data-conversion', 'reservation');
      } else if (vals.type === '資料請求') {
        t.textContent = '資料請求を受け付けました。';
        b.textContent = '家づくりストーリー資料を、ご入力いただいたご住所へお送りします。到着まで今しばらくお待ちください。';
        doneSec.setAttribute('data-conversion', 'booklet');
      } else {
        t.textContent = 'お問い合わせを受け付けました。';
        b.textContent = '内容を確認のうえ、担当者よりご連絡いたします。';
        doneSec.setAttribute('data-conversion', 'inquiry');
      }
      show(confirmSec, false); show(doneSec, true); top();
    });
  }
})();
