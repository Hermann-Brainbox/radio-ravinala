  const header = document.getElementById('siteHeader');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 10);
  });

  // --- Live player ---
  // 👉 Collez ici l'URL du flux de streaming fournie par votre hébergeur
  //    (Zeno.fm, RadioKing, Icecast...), ex: 'https://stream.zeno.fm/xxxxxxxx'
  const STREAM_URL = '';

  const liveAudio = document.getElementById('liveAudio');
  const livePlayerBtn = document.getElementById('livePlayerBtn');
  const liveIconPlay = livePlayerBtn ? livePlayerBtn.querySelector('.icon-play') : null;
  const liveIconPause = livePlayerBtn ? livePlayerBtn.querySelector('.icon-pause') : null;
  const liveText = livePlayerBtn ? livePlayerBtn.querySelector('.live-player-text') : null;

  function setLiveLabel(text){
    if(liveText) liveText.lastChild.textContent = ' ' + text;
  }

  if(livePlayerBtn){
    livePlayerBtn.addEventListener('click', () => {
      if(!STREAM_URL){
        setLiveLabel('Flux bientôt disponible');
        setTimeout(() => setLiveLabel('Écouter en direct'), 2500);
        return;
      }

      if(liveAudio.paused){
        if(!liveAudio.src){ liveAudio.src = STREAM_URL; }
        livePlayerBtn.classList.add('is-loading');
        setLiveLabel('Connexion...');
        liveAudio.play()
          .then(() => {
            livePlayerBtn.classList.remove('is-loading');
            livePlayerBtn.classList.add('is-playing');
            livePlayerBtn.setAttribute('aria-pressed', 'true');
            liveIconPlay.hidden = true;
            liveIconPause.hidden = false;
            setLiveLabel('En direct');
          })
          .catch(() => {
            livePlayerBtn.classList.remove('is-loading');
            setLiveLabel('Lecture impossible');
            setTimeout(() => setLiveLabel('Écouter en direct'), 2500);
          });
      } else {
        liveAudio.pause();
        livePlayerBtn.classList.remove('is-playing');
        livePlayerBtn.setAttribute('aria-pressed', 'false');
        liveIconPlay.hidden = false;
        liveIconPause.hidden = true;
        setLiveLabel('Écouter en direct');
      }
    });
  }

  const burger = document.getElementById('burgerBtn');
  const navLinks = document.getElementById('navLinks');
  burger.addEventListener('click', () => navLinks.classList.toggle('open'));
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => navLinks.classList.remove('open')));

  const sections = document.querySelectorAll('section[id]');
  const navItems = document.querySelectorAll('.nav-links a[href^="#"]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if(entry.isIntersecting){
        navItems.forEach(a => a.classList.remove('active'));
        const active = document.querySelector('.nav-links a[href="#' + entry.target.id + '"]');
        if(active) active.classList.add('active');
      }
    });
  }, { rootMargin: '-40% 0px -50% 0px' });
  sections.forEach(s => observer.observe(s));

  // --- Scroll reveal animations ---
  const revealEls = document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window && revealEls.length){
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if(entry.isIntersecting){
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(el => revealObserver.observe(el));
  } else {
    // Fallback: no IntersectionObserver support, show everything immediately
    revealEls.forEach(el => el.classList.add('is-visible'));
  }

  // --- Ad request pop-up (modal) ---
  const adModalOverlay = document.getElementById('adModalOverlay');
  const adModalClose = document.getElementById('adModalClose');
  const formatSelect = document.getElementById('fFormat');

  function openAdModal(plan){
    if(plan && formatSelect){
      formatSelect.value = plan;
    }
    adModalOverlay.hidden = false;
    document.body.style.overflow = 'hidden';
    const firstField = document.getElementById('fName');
    if(firstField) firstField.focus({ preventScroll: true });
  }

  function closeAdModal(){
    adModalOverlay.hidden = true;
    document.body.style.overflow = '';
  }

  // Every "Déposer une annonce" / "Choisir ce format" trigger opens the pop-up
  document.querySelectorAll('.open-annonce-modal').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      navLinks.classList.remove('open');
      openAdModal(btn.getAttribute('data-plan'));
    });
  });

  if(adModalClose) adModalClose.addEventListener('click', closeAdModal);

  if(adModalOverlay){
    adModalOverlay.addEventListener('click', (e) => {
      if(e.target === adModalOverlay) closeAdModal();
    });
  }

  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape' && adModalOverlay && !adModalOverlay.hidden){
      closeAdModal();
    }
  });

  // --- Ad request form submission (demo: no backend yet) ---
  const adForm = document.getElementById('adForm');
  const formSuccess = document.getElementById('formSuccess');
  const formSuccessText = document.getElementById('formSuccessText');
  const formResetBtn = document.getElementById('formResetBtn');
  const formatLabels = {
    mention: 'Mention en direct (10 000 Ar)',
    spot: 'Spot audio 30s (15 000 Ar)',
    pack: 'Pack semaine (350 000 Ar)',
    mois: 'Pack mois (1 200 000 Ar)'
  };

  const fDateDebut = document.getElementById('fDateDebut');
  const fDateFin = document.getElementById('fDateFin');
  const fFichier = document.getElementById('fFichier');

  // La date de fin ne peut pas précéder la date de début
  if(fDateDebut && fDateFin){
    fDateDebut.addEventListener('change', () => {
      fDateFin.min = fDateDebut.value;
      if(fDateFin.value && fDateFin.value < fDateDebut.value){
        fDateFin.value = fDateDebut.value;
      }
    });
  }

  if(adForm){
    adForm.addEventListener('submit', (e) => {
      e.preventDefault();

      if(fDateFin.value < fDateDebut.value){
        fDateFin.setCustomValidity('La date de fin doit être après la date de début.');
        fDateFin.reportValidity();
        return;
      }
      fDateFin.setCustomValidity('');

      const antenne = document.getElementById('fAntenne').value;
      const format = formatLabels[document.getElementById('fFormat').value] || '';
      const phone = document.getElementById('fPhone').value;
      const debut = fDateDebut.value;
      const fin = fDateFin.value;
      const periode = debut === fin
        ? `le ${debut}`
        : `du ${debut} au ${fin}`;
      const fichier = fFichier && fFichier.files.length
        ? ` Fichier joint : ${fFichier.files[0].name}.`
        : '';

      formSuccessText.textContent =
        `Votre demande pour "${format}" sur ${antenne} a bien été reçue, diffusion ${periode}. ` +
        `Nous vous envoyons un SMS au ${phone} pour finaliser le paiement Mobile Money.${fichier}`;

      adForm.hidden = true;
      formSuccess.hidden = false;
    });
  }

  if(formResetBtn){
    formResetBtn.addEventListener('click', (e) => {
      e.preventDefault();
      adForm.reset();
      adForm.hidden = false;
      formSuccess.hidden = true;
    });
  }
