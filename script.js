(() => {
  'use strict';

  const launchScreen = document.getElementById('launchScreen');
  const launchButton = document.getElementById('launchButton');
  const mainScreen = document.getElementById('mainScreen');
  const scanPanel = document.getElementById('scanPanel');
  const birthdayPanel = document.getElementById('birthdayPanel');
  const progressWrap = document.getElementById('progressWrap');
  const progressBar = document.getElementById('progressBar');
  const percentText = document.getElementById('percentText');
  const fileText = document.getElementById('fileText');
  const statusText = document.getElementById('statusText');
  const scanLog = document.getElementById('scanLog');
  const replayAudioButton = document.getElementById('replayAudioButton');
  const restartButton = document.getElementById('restartButton');
  const exitFullscreenButton = document.getElementById('exitFullscreenButton');
  const musicIndicator = document.getElementById('musicIndicator');
  const confettiCanvas = document.getElementById('confettiCanvas');
  const confettiContext = confettiCanvas.getContext('2d');
  const voiceHint = document.getElementById('voiceHint');

  const fakeFiles = [
    'Connecting to hidden host...',
    'Scanning private documents...',
    'Reading saved photos...',
    'Checking browser sessions...',
    'Uploading exposed folders...',
    'Compiling breach report...',
    'Preparing final result...'
  ];

  const logLines = [
    ['Remote command channel connected', 'alert'],
    ['Firewall override successful', 'danger-line'],
    ['Personal files detected', ''],
    ['Documents directory marked EXPOSED', 'danger-line'],
    ['Photos directory marked EXPOSED', 'danger-line'],
    ['Secret backup copied to remote server', 'alert'],
    ['Final breach summary ready', '']
  ];

  const hackerSpeechLines = [
    'Security breach detected. Your private folders are now being scanned.',
    'Warning. Remote access has been established. Sensitive files are exposed.',
    'Emergency scan in progress. Do not turn off this device.',
    'Final breach report is almost complete.'
  ];

  let scanTimer = null;
  let progress = 0;
  let logIndex = 0;
  let audioContext = null;
  let confettiAnimation = null;
  let confettiPieces = [];
  let speechEnabled = false;
  let speechFallbackAttached = false;
  let announcedMilestones = new Set();


  function isFullscreenActive() {
    return Boolean(
      document.fullscreenElement
      || document.webkitFullscreenElement
      || document.msFullscreenElement
    );
  }

  async function requestSafeFullscreen() {
    const element = document.documentElement;
    const request = element.requestFullscreen
      || element.webkitRequestFullscreen
      || element.msRequestFullscreen;

    if (!request || isFullscreenActive()) return;

    try {
      const result = request.call(element);
      if (result && typeof result.then === 'function') {
        await result;
      }
    } catch (_error) {
      // Fullscreen can be denied by browser settings. The prank still runs normally.
    }
  }

  async function exitSafeFullscreen() {
    const exit = document.exitFullscreen
      || document.webkitExitFullscreen
      || document.msExitFullscreen;

    if (!exit || !isFullscreenActive()) return;

    try {
      const result = exit.call(document);
      if (result && typeof result.then === 'function') {
        await result;
      }
    } catch (_error) {
      // The browser may already have exited fullscreen.
    }
  }

  function updateFullscreenButton() {
    exitFullscreenButton.textContent = isFullscreenActive()
      ? 'Exit Fullscreen'
      : 'Fullscreen Already Off';
    exitFullscreenButton.disabled = !isFullscreenActive();
  }

  function addLog(message, className = '') {
    const line = document.createElement('p');
    line.textContent = `> ${message}`;
    if (className) line.className = className;
    scanLog.appendChild(line);
    scanLog.scrollTop = scanLog.scrollHeight;
  }

  function prepareAudio() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;

    if (!audioContext) {
      audioContext = new AudioContext();
    }

    if (audioContext.state === 'suspended') {
      audioContext.resume().catch(() => {});
    }
  }

  function pickVoice() {
    const voices = window.speechSynthesis ? window.speechSynthesis.getVoices() : [];
    if (!voices.length) return null;

    return voices.find(v => /english/i.test(v.lang) && /google|microsoft|zira|david|mark/i.test(v.name))
      || voices.find(v => /english/i.test(v.lang))
      || voices[0];
  }

  function speakText(text, options = {}) {
    if (!('speechSynthesis' in window) || !window.SpeechSynthesisUtterance) return false;

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      const voice = pickVoice();
      if (voice) utterance.voice = voice;
      utterance.lang = (voice && voice.lang) || 'en-US';
      utterance.rate = options.rate || 0.93;
      utterance.pitch = options.pitch || 0.72;
      utterance.volume = options.volume || 1;
      window.speechSynthesis.speak(utterance);
      speechEnabled = true;
      voiceHint.classList.add('hidden');
      return true;
    } catch (_err) {
      return false;
    }
  }

  function speakHackerLine(index) {
    if (index < 0 || index >= hackerSpeechLines.length) return;
    speakText(hackerSpeechLines[index], { rate: 0.9, pitch: 0.68 });
  }

  function attachSpeechFallback() {
    if (speechFallbackAttached) return;
    speechFallbackAttached = true;

    const unlockSpeech = () => {
      prepareAudio();
      if (!speechEnabled && !birthdayPanel.classList.contains('hidden')) {
        playBirthdayAudio();
      } else if (!speechEnabled && progress < 100) {
        speakHackerLine(0);
      }
      document.removeEventListener('click', unlockSpeech);
      document.removeEventListener('touchstart', unlockSpeech);
    };

    document.addEventListener('click', unlockSpeech, { once: true });
    document.addEventListener('touchstart', unlockSpeech, { once: true });
  }

  function resetScanUi() {
    progress = 0;
    logIndex = 0;
    announcedMilestones = new Set();
    document.title = 'Critical Security Breach';

    birthdayPanel.classList.add('hidden');
    scanPanel.classList.remove('hidden');

    progressBar.style.width = '0%';
    progressWrap.setAttribute('aria-valuenow', '0');
    percentText.textContent = '0%';
    fileText.textContent = 'Connecting to remote scanner...';
    statusText.textContent = 'Unauthorized access detected. Launching emergency scan...';
    scanLog.innerHTML = '';
    musicIndicator.querySelector('span:last-child').textContent = 'Playing graduation surprise audio...';

    addLog('Unknown remote host detected', 'ok');
    addLog('System breach simulation started', 'alert');
  }

  function startScan() {
    window.clearInterval(scanTimer);
    stopConfetti();
    resetScanUi();

    prepareAudio();
    attachSpeechFallback();

    window.setTimeout(() => {
      speakHackerLine(0);
    }, 450);

    scanTimer = window.setInterval(() => {
      const step = Math.floor(Math.random() * 6) + 2;
      progress = Math.min(100, progress + step);

      progressBar.style.width = `${progress}%`;
      progressWrap.setAttribute('aria-valuenow', String(progress));
      percentText.textContent = `${progress}%`;
      fileText.textContent = fakeFiles[Math.min(
        fakeFiles.length - 1,
        Math.floor(progress / (100 / fakeFiles.length))
      )];

      if (logIndex < logLines.length && progress >= (logIndex + 1) * 12) {
        addLog(logLines[logIndex][0], logLines[logIndex][1]);
        logIndex += 1;
      }

      if (progress >= 20 && progress < 50) {
        statusText.textContent = 'Threat escalating. Multiple personal folders appear to be exposed...';
        if (!announcedMilestones.has(20)) {
          announcedMilestones.add(20);
          speakHackerLine(1);
        }
      } else if (progress >= 50 && progress < 82) {
        statusText.textContent = 'Critical alert: breach still active. Sensitive data under review...';
        if (!announcedMilestones.has(50)) {
          announcedMilestones.add(50);
          speakHackerLine(2);
        }
      } else if (progress >= 82 && progress < 100) {
        statusText.textContent = 'Compiling final breach summary...';
        if (!announcedMilestones.has(82)) {
          announcedMilestones.add(82);
          speakHackerLine(3);
        }
      }

      if (progress >= 100) {
        window.clearInterval(scanTimer);
        addLog('SCAN COMPLETE', 'danger-line');
        statusText.textContent = 'Security scan complete. Opening breach summary...';
        fileText.textContent = 'Final result ready';
        window.setTimeout(showBirthday, 1600);
      }
    }, 330);
  }

  function showBirthday() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    scanPanel.classList.add('hidden');
    birthdayPanel.classList.remove('hidden');
    document.title = 'Congrats Shane! 🎓';
    updateFullscreenButton();
    startConfetti();
    playBirthdayAudio();
  }

  function playTone(frequency, start, duration, type = 'sine', volume = 0.18) {
    if (!audioContext) return;

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration - 0.02);

    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  function playHappyBirthdayMelody(startAt) {
    if (!audioContext) return 0;

    const G4 = 392.00;
    const A4 = 440.00;
    const B4 = 493.88;
    const C5 = 523.25;
    const D5 = 587.33;
    const E5 = 659.25;
    const F5 = 698.46;
    const G5 = 783.99;

    const melody = [
      [G4, .28], [G4, .18], [A4, .48], [G4, .48], [C5, .48], [B4, .86],
      [G4, .28], [G4, .18], [A4, .48], [G4, .48], [D5, .48], [C5, .86],
      [G4, .28], [G4, .18], [G5, .48], [E5, .48], [C5, .48], [B4, .48], [A4, .86],
      [F5, .28], [F5, .18], [E5, .48], [C5, .48], [D5, .48], [C5, 1.05]
    ];

    let cursor = startAt;
    melody.forEach(([frequency, duration], index) => {
      playTone(frequency, cursor, duration, index % 3 === 0 ? 'triangle' : 'sine', 0.19);
      cursor += duration + 0.055;
    });
    return cursor;
  }

  function playBirthdayAudio() {
    prepareAudio();

    const birthdayMessage = 'Congrats, Shane! This is a prank from Wing. You survived puyat, deadlines, recitations, and groupmates na seen lang ang ambag. Welcome to adulting, where the exams are replaced by bills. We are proud of you. Enjoy your graduation!';
    const speechStarted = speakText(birthdayMessage, { rate: 0.96, pitch: 1.08, volume: 1 });

    if (!audioContext) {
      musicIndicator.querySelector('span:last-child').textContent = speechStarted
        ? 'Birthday message is playing.'
        : 'Tap the button to play the birthday audio.';
      return;
    }

    const start = audioContext.currentTime + 1.5;
    const end = playHappyBirthdayMelody(start);

    musicIndicator.querySelector('span:last-child').textContent = 'Playing graduation message and melody...';
    window.setTimeout(() => {
      musicIndicator.querySelector('span:last-child').textContent = 'Graduation audio finished.';
    }, Math.max(0, (end - audioContext.currentTime) * 1000));
  }

  function resizeConfettiCanvas() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    confettiCanvas.width = Math.floor(window.innerWidth * ratio);
    confettiCanvas.height = Math.floor(window.innerHeight * ratio);
    confettiCanvas.style.width = `${window.innerWidth}px`;
    confettiCanvas.style.height = `${window.innerHeight}px`;
    confettiContext.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function makeConfettiPiece(initial = false) {
    const shapes = ['rect', 'circle'];
    const palette = ['#fff36b', '#62f5ff', '#ff70c7', '#8aff92', '#ffffff', '#ff9d3c', '#a98aff'];

    return {
      x: Math.random() * window.innerWidth,
      y: initial ? Math.random() * window.innerHeight : -30,
      width: 6 + Math.random() * 8,
      height: 8 + Math.random() * 12,
      speed: 1.8 + Math.random() * 4.2,
      drift: -1.2 + Math.random() * 2.4,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: -.12 + Math.random() * .24,
      color: palette[Math.floor(Math.random() * palette.length)],
      shape: shapes[Math.floor(Math.random() * shapes.length)]
    };
  }

  function startConfetti() {
    resizeConfettiCanvas();
    confettiPieces = Array.from({ length: 170 }, () => makeConfettiPiece(true));

    function draw() {
      confettiContext.clearRect(0, 0, window.innerWidth, window.innerHeight);

      confettiPieces.forEach((piece, index) => {
        piece.y += piece.speed;
        piece.x += piece.drift + Math.sin(piece.y * .014) * .4;
        piece.rotation += piece.rotationSpeed;

        if (piece.y > window.innerHeight + 30) {
          confettiPieces[index] = makeConfettiPiece(false);
          return;
        }

        confettiContext.save();
        confettiContext.translate(piece.x, piece.y);
        confettiContext.rotate(piece.rotation);
        confettiContext.fillStyle = piece.color;

        if (piece.shape === 'circle') {
          confettiContext.beginPath();
          confettiContext.arc(0, 0, piece.width / 2, 0, Math.PI * 2);
          confettiContext.fill();
        } else {
          confettiContext.fillRect(-piece.width / 2, -piece.height / 2, piece.width, piece.height);
        }

        confettiContext.restore();
      });

      confettiAnimation = window.requestAnimationFrame(draw);
    }

    draw();
  }

  function stopConfetti() {
    if (confettiAnimation) {
      window.cancelAnimationFrame(confettiAnimation);
      confettiAnimation = null;
    }
    confettiContext.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }

  launchButton.addEventListener('click', async () => {
    // Browsers require a direct user action before entering fullscreen.
    await requestSafeFullscreen();
    prepareAudio();
    launchScreen.classList.add('hidden');
    mainScreen.classList.remove('hidden');
    startScan();
  });

  replayAudioButton.addEventListener('click', playBirthdayAudio);

  restartButton.addEventListener('click', async () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    await requestSafeFullscreen();
    startScan();
  });

  exitFullscreenButton.addEventListener('click', exitSafeFullscreen);

  window.addEventListener('resize', () => {
    if (!birthdayPanel.classList.contains('hidden')) {
      resizeConfettiCanvas();
    }
  });

  ['fullscreenchange', 'webkitfullscreenchange', 'MSFullscreenChange'].forEach(eventName => {
    document.addEventListener(eventName, updateFullscreenButton);
  });

  if ('speechSynthesis' in window) {
    if (typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
      window.speechSynthesis.onvoiceschanged = () => {};
    }
  }

  updateFullscreenButton();
})();
