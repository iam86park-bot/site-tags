/* 요리코: 로그인 화면에 "최근 사용" 표시 (2026-12-17 대표 지시)
   고객이 쓴 방식(카카오·네이버·쇼핑패스포트·아이디·비회원 구매)을 이 기기 브라우저에 기억했다가
   다음에 로그인 화면이 열리면 그 버튼에 표시한다. 개인정보는 저장하지 않고 방식 이름만 저장. */
(function () {
  var KEY = 'yrk_last_login';
  var NAME = { kakao: '카카오', naver: '네이버', passport: '쇼핑패스포트', id: '아이디', guest: '비회원 구매' };
  function save(m) { try { localStorage.setItem(KEY, JSON.stringify({ m: m, t: Date.now() })); } catch (e) {} }
  function load() { try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && NAME[v.m] ? v.m : null; } catch (e) { return null; } }
  var path = location.pathname;

  // 1) 어떤 방식을 눌렀는지 기억
  document.addEventListener('click', function (ev) {
    var el = ev.target && ev.target.closest ? ev.target.closest('a,button') : null;
    if (!el) return;
    var sns = el.getAttribute('data-ecpp-sns') || '';
    var oc = el.getAttribute('onclick') || '';
    var tx = (el.textContent || '').replace(/\s+/g, '');
    if (sns === 'kakao' || /kakaosyncLogin|snsLogin\(\s*'kakao/.test(oc)) save('kakao');
    else if (sns === 'naver' || /snsLogin\(\s*'naver/.test(oc)) save('naver');
    else if (sns === 'passport' || tx.indexOf('쇼핑패스포트로') === 0) save('passport');
    else if (/MemberAction\.login\(/.test(oc) || (el.className + '').indexOf('btnSubmit') > -1 && /login/.test(path)) save('id');
    else if ((el.className + '').indexOf('btnNomember') > -1 || tx === '비회원구매') save('guest');
  }, true);
  // 엔터로 아이디 로그인, 일반 회원가입 완료
  document.addEventListener('submit', function (ev) {
    var f = ev.target; if (!f || !f.querySelector) return;
    if (f.querySelector('input[type=password]') && (/login/.test(path) || /join/.test(path))) save('id');
  }, true);
  if (/\/member\/join_result|\/member\/join_complete/.test(path)) save('id');

  // 2) 로그인 화면이면 표시
  if (!/login|member_passport/.test(path)) return;
  var m = load(); if (!m) return;
  var st = document.createElement('style');
  st.textContent = '.yrk-last{position:absolute;top:-9px;right:12px;background:#111;color:#fff;font-size:11px;line-height:1;padding:5px 8px;border-radius:999px;font-weight:600;z-index:5;pointer-events:none;border:1.5px solid #fff;white-space:nowrap}'
    + '.yrk-last.yrk-in{position:static;display:inline-block;margin-left:6px;vertical-align:middle;padding:3px 7px;font-size:10px}'
    + '.yrk-last-host{position:relative!important;overflow:visible!important}'
    + '.yrk-last-note{margin:0 0 14px;padding:10px 12px;border-radius:10px;background:#f4f4f2;color:#222;font-size:13px;line-height:1.5;text-align:center}';
  (document.head || document.documentElement).appendChild(st);

  function vis(e) { return e && e.offsetParent !== null; }
  function find() {
    var all = [].slice.call(document.querySelectorAll('a,button'));
    var pick = all.filter(function (el) {
      var sns = el.getAttribute('data-ecpp-sns') || '', oc = el.getAttribute('onclick') || '', tx = (el.textContent || '').replace(/\s+/g, '');
      if (m === 'kakao') return sns === 'kakao' || /kakaosyncLogin|snsLogin\(\s*'kakao/.test(oc);
      if (m === 'naver') return sns === 'naver' || /snsLogin\(\s*'naver/.test(oc);
      if (m === 'passport') return sns === 'passport' || tx.indexOf('쇼핑패스포트로') === 0;
      if (m === 'id') return /MemberAction\.login\(/.test(oc);
      if (m === 'guest') return el.id === 'ecpp_guest' || tx === '비회원주문조회' || (el.className + '').indexOf('btnNomember') > -1;
    }).filter(vis);
    return pick;
  }
  var done = false;
  function run() {
    if (done) return;
    var els = find(); if (!els.length) return;
    done = true;
    els.slice(0, 2).forEach(function (el) {
      if (el.querySelector('.yrk-last')) return;
      el.classList.add('yrk-last-host');
      var b = document.createElement('span'); b.className = 'yrk-last' + (el.offsetHeight < 32 ? ' yrk-in' : ''); b.textContent = '최근 사용';
      el.appendChild(b);
    });
    // 맨 위 안내 문구
    var first = document.querySelector('[data-ecpp-sns]');
    var anchor = vis(first) ? first.parentNode : null;
    var note = document.createElement('p'); note.className = 'yrk-last-note';
    note.textContent = m === 'guest'
      ? '지난번에 비회원으로 주문하셨어요. 주문 확인은 아래 「비회원 주문조회」에서 하실 수 있어요.'
      : '지난번에 ' + NAME[m] + '로 로그인하셨어요. 같은 방법으로 로그인하셔야 주문 내역이 보여요.';
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(note, anchor);
  }
  run();
  if (!done) {
    var mo = new MutationObserver(function () { run(); if (done) mo.disconnect(); });
    mo.observe(document.documentElement, { childList: true, subtree: true });
    setTimeout(function () { mo.disconnect(); }, 8000);
  }
})();
