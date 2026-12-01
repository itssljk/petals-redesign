(function () {
  'use strict';

  function formatTime(seconds) {
    if (!seconds || isNaN(seconds)) return '0:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function createPlayer(media) {
    if (media.dataset.ppInitialized) return;
    media.dataset.ppInitialized = 'true';

    media.removeAttribute('controls');
    const isVideo = media.tagName === 'VIDEO';
    const isAudio = media.tagName === 'AUDIO';

    const wrap = document.createElement('div');
    wrap.className = 'pp-wrap' + (isVideo ? ' pp-video' : ' pp-audio');

    media.parentNode.insertBefore(wrap, media);
    wrap.appendChild(media);

    const controls = document.createElement('div');
    controls.className = 'pp-controls';

    const playBtn = document.createElement('button');
    playBtn.className = 'pp-btn pp-play-btn';
    playBtn.setAttribute('aria-label', 'Play/Pause');
    playBtn.innerHTML =
      '<svg class="pp-play-icon" width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>' +
      '<svg class="pp-pause-icon" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" style="display:none"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';

    const progressWrap = document.createElement('div');
    progressWrap.className = 'pp-progress';

    const progressTrack = document.createElement('div');
    progressTrack.className = 'pp-track';

    const progressFill = document.createElement('div');
    progressFill.className = 'pp-fill';

    const progressThumb = document.createElement('div');
    progressThumb.className = 'pp-thumb';

    progressTrack.appendChild(progressFill);
    progressTrack.appendChild(progressThumb);
    progressWrap.appendChild(progressTrack);

    const timeEl = document.createElement('span');
    timeEl.className = 'pp-time';
    timeEl.textContent = '0:00 / 0:00';

    const volBtn = document.createElement('button');
    volBtn.className = 'pp-btn pp-vol-btn';
    volBtn.setAttribute('aria-label', 'Mute/Unmute');
    volBtn.innerHTML =
      '<svg class="pp-vol-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/></svg>' +
      '<svg class="pp-mute-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:none"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/></svg>';

    const volSlider = document.createElement('input');
    volSlider.type = 'range';
    volSlider.className = 'pp-vol-slider';
    volSlider.min = '0';
    volSlider.max = '1';
    volSlider.step = '0.05';
    volSlider.value = '1';
    volSlider.setAttribute('aria-label', 'Volume');

    controls.appendChild(playBtn);
    controls.appendChild(progressWrap);
    controls.appendChild(timeEl);
    controls.appendChild(volBtn);
    controls.appendChild(volSlider);

    if (isVideo) {
      const fsBtn = document.createElement('button');
      fsBtn.className = 'pp-btn pp-fs-btn';
      fsBtn.setAttribute('aria-label', 'Fullscreen');
      fsBtn.innerHTML =
        '<svg class="pp-fs-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>' +
        '<svg class="pp-fs-exit-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display:none"><polyline points="4 14 10 14 10 20"/><polyline points="20 10 14 10 14 4"/><line x1="14" y1="10" x2="21" y2="3"/><line x1="10" y1="14" x2="3" y2="21"/></svg>';
      controls.appendChild(fsBtn);
    }

    wrap.appendChild(controls);

    let isDragging = false;
    let wasPlayingBeforeSeek = false;

    function updatePlayBtn() {
      const playing = !media.paused;
      playBtn.querySelector('.pp-play-icon').style.display = playing ? 'none' : '';
      playBtn.querySelector('.pp-pause-icon').style.display = playing ? '' : 'none';
    }

    function updateTime() {
      const current = media.currentTime || 0;
      const dur = media.duration || 0;
      timeEl.textContent = formatTime(current) + ' / ' + formatTime(dur);
      const pct = dur > 0 ? (current / dur) * 100 : 0;
      progressFill.style.width = pct + '%';
      progressThumb.style.left = pct + '%';
    }

    function updateVolIcon() {
      const muted = media.muted || media.volume === 0;
      volBtn.querySelector('.pp-vol-icon').style.display = muted ? 'none' : '';
      volBtn.querySelector('.pp-mute-icon').style.display = muted ? '' : 'none';
      volSlider.value = media.muted ? '0' : String(media.volume);
    }

    function setProgress(e) {
      const rect = progressTrack.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const clamped = Math.max(0, Math.min(1, x));
      if (media.duration) {
        media.currentTime = clamped * media.duration;
      }
    }

    playBtn.addEventListener('click', function () {
      if (media.paused) media.play();
      else media.pause();
    });

    progressTrack.addEventListener('mousedown', function (e) {
      wasPlayingBeforeSeek = !media.paused;
      media.pause();
      isDragging = true;
      setProgress(e);
    });

    document.addEventListener('mousemove', function (e) {
      if (!isDragging) return;
      setProgress(e);
    });

    document.addEventListener('mouseup', function () {
      if (!isDragging) return;
      isDragging = false;
      if (wasPlayingBeforeSeek) media.play();
    });

    progressTrack.addEventListener('click', setProgress);

    media.addEventListener('timeupdate', updateTime);
    media.addEventListener('loadedmetadata', updateTime);
    media.addEventListener('play', updatePlayBtn);
    media.addEventListener('pause', updatePlayBtn);
    media.addEventListener('ended', function () {
      updatePlayBtn();
      updateTime();
    });

    volBtn.addEventListener('click', function () {
      media.muted = !media.muted;
      updateVolIcon();
    });

    volSlider.addEventListener('input', function () {
      media.muted = false;
      media.volume = parseFloat(volSlider.value);
      updateVolIcon();
    });

    media.addEventListener('volumechange', updateVolIcon);

    wrap.addEventListener('click', function (e) {
      if (e.target.closest('.pp-controls')) return;
      if (media.paused) media.play();
      else media.pause();
    });

    if (isVideo) {
      const fsBtn = controls.querySelector('.pp-fs-btn');
      fsBtn.addEventListener('click', function () {
        if (!document.fullscreenElement) {
          if (wrap.requestFullscreen) {
            wrap.requestFullscreen();
          } else if (wrap.webkitRequestFullscreen) {
            wrap.webkitRequestFullscreen();
          }
        } else {
          if (document.exitFullscreen) {
            document.exitFullscreen();
          } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
          }
        }
      });

      document.addEventListener('fullscreenchange', function () {
        const isFs = !!document.fullscreenElement;
        fsBtn.querySelector('.pp-fs-icon').style.display = isFs ? 'none' : '';
        fsBtn.querySelector('.pp-fs-exit-icon').style.display = isFs ? '' : 'none';
      });

      wrap.addEventListener('mouseenter', function () {
        controls.classList.add('pp-controls-visible');
      });
      wrap.addEventListener('mouseleave', function () {
        if (!media.paused) controls.classList.remove('pp-controls-visible');
      });
      media.addEventListener('play', function () {
        setTimeout(function () {
          controls.classList.remove('pp-controls-visible');
        }, 2000);
      });
      wrap.addEventListener('mousemove', function () {
        controls.classList.add('pp-controls-visible');
        clearTimeout(wrap._hideTimer);
        if (!media.paused) {
          wrap._hideTimer = setTimeout(function () {
            controls.classList.remove('pp-controls-visible');
          }, 2500);
        }
      });
      media.addEventListener('pause', function () {
        controls.classList.add('pp-controls-visible');
      });
    }

    updatePlayBtn();
    updateTime();
    updateVolIcon();
  }

  function initMediaPlayers(container) {
    if (!container) container = document;
    var list = container.querySelectorAll('video.glance-media, audio.glance-media');
    for (var i = 0; i < list.length; i++) {
      createPlayer(list[i]);
    }
  }

  window.initMediaPlayers = initMediaPlayers;
  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    initMediaPlayers();
  } else {
    document.addEventListener('DOMContentLoaded', function () { initMediaPlayers(); });
  }
})();
