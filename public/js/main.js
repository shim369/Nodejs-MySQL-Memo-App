(() => {
  'use strict';

  const DATA = window.MEMO_LOTTIE;
  const list = document.querySelector('.memos');
  const section = document.querySelector('.list');
  const ropes = document.querySelector('.ropes');
  const birds = document.querySelector('.birds');
  const form = document.querySelector('.memo-form');
  const input = form?.elements.itemName;
  const memos = () => [...list.querySelectorAll('.memo')];

  /* ---------- 動きのオン・オフ ---------- */
  const toggle = document.querySelector('.motion-toggle');
  const store = {
    get() { try { return localStorage.getItem('memo-motion'); } catch { return null; } },
    set(v) { try { localStorage.setItem('memo-motion', v); } catch { /* 保存できなくても動作に影響なし */ } },
  };
  const saved = store.get();
  let still = saved ? saved === 'off' : matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Lottie ---------- */
  const players = new Map(); // 要素 → { anim, visible }
  const sync = (p) => (p.visible && !still ? p.anim.play() : p.anim.pause());
  const seen = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      const p = players.get(e.target);
      if (p) { p.visible = e.isIntersecting; sync(p); }
    });
  }, { rootMargin: '80px' });

  const load = (el, name, options) => lottie.loadAnimation({
    container: el,
    renderer: 'svg',
    animationData: JSON.parse(JSON.stringify(DATA[name])), // lottie がデータを書き換えるため複製する
    ...options,
  });

  // 画面に入っている間だけ再生する
  function mount(el, offset = 0) {
    if (players.has(el)) return;
    const anim = load(el, el.dataset.lottie, {
      loop: true,
      autoplay: false,
      rendererSettings: { preserveAspectRatio: el.dataset.fit || 'xMidYMid meet' },
    });
    anim.goToAndStop(offset % anim.totalFrames, true);
    players.set(el, { anim, visible: false });
    seen.observe(el);
  }

  // 1回だけ再生して、終わったら片付ける
  function playOnce(el, name) {
    if (still) return Promise.resolve();
    return new Promise((resolve) => {
      const anim = load(el, name, { loop: false, autoplay: true });
      const done = () => { clearTimeout(timer); anim.destroy(); resolve(); };
      const timer = setTimeout(done, 3000); // タブが裏に回ったときの保険
      anim.addEventListener('complete', () => setTimeout(done));
    });
  }

  function applyMotion() {
    document.body.classList.toggle('is-still', still);
    toggle.textContent = still ? '動きを再開する' : '動きを止める';
    toggle.setAttribute('aria-pressed', String(still));
    players.forEach(sync);
  }
  toggle.addEventListener('click', () => {
    still = !still;
    store.set(still ? 'off' : 'on');
    applyMotion();
  });

  /* ---------- ロープ・傾き・小鳥の配置 ---------- */
  const TILT = [-2.4, 1.6, -1.2, 2.6, 2, -1.8, 1.2, -2.2];
  const BIRDS = ['bird-pink', 'bird-yellow', 'bird-violet', 'bird-white'];

  function layout() {
    if (!list) return;
    const width = section.clientWidth;
    const sag = Math.max(14, Math.min(64, width * 0.032));
    const ropeY = (top, x) => top + sag * (1 - ((x - width / 2) / (width / 2)) ** 2);
    const base = list.offsetTop;
    const rows = new Map();

    [...list.children].forEach((li, i) => {
      const top = base + li.offsetTop;
      const x = list.offsetLeft + li.offsetLeft + li.offsetWidth / 2;
      if (!rows.has(top)) rows.set(top, []);
      rows.get(top).push(li);
      li.style.setProperty('--drop', `${ropeY(0, x).toFixed(1)}px`);
      li.style.setProperty('--tilt', `${TILT[i % TILT.length]}deg`);
      li.style.setProperty('--delay', `${-(i * 1.7) % 9.2}s`);
    });

    ropes.innerHTML = [...rows.keys()]
      .map((t) => `<path d="M0 ${t}Q${width / 2} ${t + sag * 2} ${width} ${t}"/>`).join('');

    // 小鳥はメモとメモの間、またはロープの端にとまる
    const tops = [...rows.keys()];
    const first = rows.get(tops[0]);
    const mid = (a, b) => list.offsetLeft + (a.offsetLeft + a.offsetWidth + b.offsetLeft) / 2;
    const spots = tops.slice(0, BIRDS.length).map((t, i) => {
      if (!memos().length) return { t, x: width / 2, left: false };
      if (first.length < 2) return { t, x: i % 2 ? width - 46 : 46, left: i % 2 === 1 };
      const k = [1, 0, first.length - 2, 0][i];
      const j = Math.min(Math.max(k, 0), first.length - 2);
      return { t, x: mid(first[j], first[j + 1]), left: i % 2 === 1 };
    });
    BIRDS.forEach((name, i) => {
      let el = birds.children[i];
      if (!el) {
        el = document.createElement('div');
        el.dataset.lottie = name;
        birds.append(el);
        mount(el, i * 41);
      }
      const s = spots[i];
      el.hidden = !s;
      if (!s) return;
      el.className = `bird${s.left ? ' is-left' : ''}`;
      el.style.left = `${s.x}px`;
      el.style.top = `${ropeY(s.t, s.x)}px`;
    });

    const count = memos().length;
    document.querySelector('.list-count span').textContent = count;
    document.querySelector('.list-empty').hidden = count > 0;
  }

  /* ---------- 作成 ---------- */
  document.querySelectorAll('[data-focus-form]').forEach((a) => a.addEventListener('click', (e) => {
    if (!form) return;
    e.preventDefault();
    input.focus({ preventScroll: true });
    form.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
  }));

  let busy = false;
  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = input.value.trim();
    if (busy || !title) return;
    busy = true;
    input.value = title;
    await playOnce(form.querySelector('.launch'), 'launch');
    form.submit();
  });

  /* ---------- 削除 ---------- */
  list?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const li = e.target.closest('.memo');
    if (li.classList.contains('is-crumpling')) return;
    li.classList.add('is-crumpling');
    const stage = document.createElement('div');
    stage.className = 'crumple';
    li.append(stage);
    await playOnce(stage, 'crumple');
    e.target.submit();
  });

  /* ---------- 開始 ---------- */
  document.querySelectorAll('[data-lottie]').forEach((el, i) => mount(el, i * 23));
  applyMotion();
  layout();
  if (list) new ResizeObserver(layout).observe(list);
  document.fonts?.ready.then(layout);
})();
