/* 한숲GO 앱 설치: 오프라인용 서비스 워커 등록 + 설정 탭의 "📲 앱으로 설치" 상자.
 * 게임 모듈(app.js)과 따로 돌아가므로 이 파일이 실패해도 게임은 그대로 열린다.
 */
(() => {
  'use strict';

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }

  const standalone = () =>
    (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
  const ua = navigator.userAgent || '';
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const inKakao = /KAKAOTALK/i.test(ua);
  const inOtherInApp = /NAVER|Instagram|FBAN|FBAV|Line\//i.test(ua);

  let deferred = null; // 안드로이드 크롬의 설치 요청
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; render(); });
  window.addEventListener('appinstalled', () => { deferred = null; render(true); });

  function render(justInstalled) {
    const box = document.getElementById('install-box');
    if (!box) return;
    const body = box.querySelector('.install-body');
    if (standalone() || justInstalled) {
      body.innerHTML = '<p class="install-done">✅ 앱으로 설치되어 있어요. 홈 화면의 한숲GO 아이콘으로 열면 돼요.</p>';
      return;
    }
    if (inKakao || inOtherInApp) {
      body.innerHTML = `<p>지금은 ${inKakao ? '카카오톡' : '다른 앱'} 안에서 열려 있어서 설치할 수 없어요.</p>
        <p class="muted small">오른쪽 위(또는 아래) 메뉴에서 <b>"다른 브라우저로 열기"</b>를 누른 뒤, ${isIOS ? '사파리' : '크롬'}에서 다시 여기로 오세요.</p>`;
      return;
    }
    if (deferred) {
      body.innerHTML = `<button id="install-btn" class="btn primary" type="button">📲 홈 화면에 설치하기</button>
        <p class="muted small">설치하면 아이콘을 눌러 바로 열고, 주소창 없이 화면을 넓게 써요.</p>`;
      body.querySelector('#install-btn').addEventListener('click', async () => {
        const ev = deferred; deferred = null;
        ev.prompt();
        try { await ev.userChoice; } catch (_) { /* 무시 */ }
        render();
      });
      return;
    }
    if (isIOS) {
      body.innerHTML = `<ol class="install-steps">
          <li><b>사파리</b>로 이 화면을 열어요.</li>
          <li>아래쪽 <b>공유 버튼</b>(네모에 위쪽 화살표 □↑)을 눌러요.</li>
          <li><b>"홈 화면에 추가"</b> → <b>추가</b>를 눌러요.</li>
        </ol>`;
      return;
    }
    body.innerHTML = `<ol class="install-steps">
        <li><b>크롬</b>으로 이 화면을 열어요.</li>
        <li>오른쪽 위 메뉴 <b>⋮</b>를 눌러요.</li>
        <li><b>"앱 설치"</b> 또는 <b>"홈 화면에 추가"</b>를 눌러요.</li>
      </ol>`;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => render());
  else render();
})();
