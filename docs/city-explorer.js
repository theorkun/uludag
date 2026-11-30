(() => {
  'use strict';
  const explorer = document.querySelector('.city-explorer');
  if (!explorer) return;
  const info = {
    saat: { title: 'Büyük Saat', date: '1882', text: 'Yapımına 1881 yılında başlanan saat kulesi, 1882 yılında tamamlandı.', source: 'https://www.kulturportali.gov.tr/portal/tarihin-taniklari--saat-kuleleri', x: 76 },
    kopru: { title: 'Taşköprü', date: 'Roma dönemi', text: 'Seyhan Nehri üzerindeki tarihi köprünün ilk yapımını Hadrianus’a bağlayan kayıtlar vardır. Kesin yapım yılı bilinmiyor.', source: 'https://www.kulturportali.gov.tr/turkiye/adana/gezilecekyer/tas-kopru', x: 55 },
    nehir: { title: 'Seyhan Nehri', date: 'Çukurova’nın suları', text: 'Adana’dan geçerek Akdeniz’e ulaşır. Seyhan ve Yüreğir arasından akan nehrin üzerinde Taşköprü yer alır.', source: 'https://www.seyhan.gov.tr/iklim-ve-bitki-ortusu', x: 55 },
    cami: { title: 'Sabancı Merkez Camii', date: '1998', text: 'Seyhan Nehri kıyısındaki cami, 1998 yılında hizmete açıldı. Altı minaresiyle çizimde yer alıyor.', source: 'https://kulturportali.gov.tr/turkiye/adana/gezilecekyer/sabanci-merkez-cami', x: 31 },
    pamuk: { title: 'Çukurova’nın beyazı', date: 'Pamuk', text: 'Çizimdeki pamuk kozaları, Çukurova’nın tarımsal kimliğini ve üretim kültürünü simgeliyor.', x: 12 },
    portakal: { title: 'Çukurova’nın renkleri', date: 'Portakal', text: 'Portakal dalları, bölgenin narenciye bahçelerini sıcak turuncu tonlarla çizime taşıyor.', x: 90 }
  };
  const buttons = [...explorer.querySelectorAll('[data-city]')];
  const panel = explorer.querySelector('.city-info');
  const date = panel.querySelector('.city-info-date');
  const title = panel.querySelector('.city-info-title');
  const description = panel.querySelector('.city-info-text');
  const source = panel.querySelector('.city-info-source');
  const closeButton = panel.querySelector('.city-info-close');
  const riverButton = buttons.find(button => button.dataset.city === 'nehir');
  const riverControl = panel.querySelector('.city-info-river-control');
  const riverStatus = explorer.querySelector('.city-river-status');
  const hint = explorer.querySelector('.city-hint');
  let active = null, pinned = null, timer = null, suppressFocus = false;
  let riverRunning = false, inView = true;
  function updateMotion() {
    explorer.classList.toggle('is-river-paused', document.hidden || !inView);
  }
  function setRiver(running) {
    riverRunning = running;
    explorer.classList.toggle('is-river-running', running);
    riverButton.setAttribute('aria-pressed', String(running));
    riverControl.setAttribute('aria-pressed', String(running));
    riverControl.textContent = running ? 'Su akışını durdur' : 'Su akışını başlat';
    riverStatus.textContent = running ? 'Su akışı animasyonu açık. Nehre tekrar dokunarak veya Escape tuşuyla durdurabilirsiniz.' : 'Su akışı animasyonu durduruldu.';
    hint.textContent = running ? 'Su akışını durdurmak için nehre tekrar dokunun.' : 'Objelerin üzerine gelin veya dokunun.';
    updateMotion();
  }
  const cancelClose = () => { clearTimeout(timer); timer = null; };
  function open(button) {
    const item = info[button.dataset.city];
    if (!item) return;
    cancelClose();
    active = button;
    for (const candidate of buttons) {
      candidate.classList.toggle('is-active', candidate === button);
      candidate.setAttribute('aria-expanded', String(candidate === button));
    }
    explorer.dataset.active = button.dataset.city;
    explorer.style.setProperty('--tip-x', item.x + '%');
    date.textContent = item.date;
    title.textContent = item.title;
    description.textContent = item.text;
    riverControl.hidden = button !== riverButton;
    source.hidden = !item.source;
    if (item.source) source.href = item.source;
    else source.removeAttribute('href');
    panel.hidden = false;
  }
  function close(restoreFocus = false) {
    const previous = active;
    cancelClose();
    active = null;
    pinned = null;
    delete explorer.dataset.active;
    panel.hidden = true;
    for (const button of buttons) {
      button.classList.remove('is-active');
      button.setAttribute('aria-expanded', 'false');
    }
    if (restoreFocus && previous) {
      suppressFocus = true;
      previous.focus({ preventScroll: true });
      suppressFocus = false;
    }
  }
  function scheduleClose() {
    cancelClose();
    if (pinned || explorer.contains(document.activeElement)) return;
    timer = setTimeout(() => close(), 180);
  }
  for (const button of buttons) {
    button.addEventListener('pointerenter', event => {
      if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
      pinned = null;
      open(button);
    });
    button.addEventListener('pointerleave', scheduleClose);
    button.addEventListener('focus', () => { if (!suppressFocus) open(button); });
    button.addEventListener('click', () => {
      if (button === riverButton) {
        setRiver(!riverRunning);
        pinned = button;
        open(button);
        return;
      }
      if (pinned === button) close();
      else { pinned = button; open(button); }
    });
  }
  panel.addEventListener('pointerenter', cancelClose);
  panel.addEventListener('pointerleave', scheduleClose);
  explorer.addEventListener('focusout', event => {
    if (!explorer.contains(event.relatedTarget)) {
      pinned = null;
      cancelClose();
      timer = setTimeout(() => close(), 180);
    }
  });
  closeButton.addEventListener('click', () => close(true));
  riverControl.addEventListener('click', () => setRiver(!riverRunning));
  document.addEventListener('pointerdown', event => {
    if (active && !explorer.contains(event.target)) close();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && (active || riverRunning)) {
      event.preventDefault();
      if (riverRunning) setRiver(false);
      if (active) close(panel.contains(document.activeElement));
    }
  });
  document.addEventListener('visibilitychange', updateMotion);
  if (typeof IntersectionObserver !== 'undefined') {
    const observer = new IntersectionObserver(entries => {
      inView = entries[0].isIntersecting;
      updateMotion();
    });
    observer.observe(explorer);
  }
  updateMotion();
  explorer.classList.add('is-ready');
})();
