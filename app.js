(function () {
  "use strict";

  const Sequencer = window.SesBahcesiSequencer;
  const STORAGE_KEY = "ses-bahcesi-state-v1";
  const DEFAULT_TEMPO = 96;
  const DEFAULT_VOLUME = 45;
  const grid = document.getElementById("sequencer-grid");
  const playButton = document.getElementById("play-button");
  const tempoSlider = document.getElementById("tempo");
  const volumeSlider = document.getElementById("volume");
  const tempoValue = document.getElementById("tempo-value");
  const volumeValue = document.getElementById("volume-value");
  const status = document.getElementById("status");

  let pattern = Sequencer.createEmptyPattern();
  let currentStep = null;
  let isPlaying = false;
  let timerId = null;
  let audioContext = null;
  let masterGain = null;
  const stepHeaders = [];
  const stepCells = Array.from({ length: Sequencer.STEPS }, () => []);

  function setStatus(message) {
    status.textContent = message;
  }

  function setPattern(nextPattern) {
    pattern = nextPattern;
    updatePatternButtons();
    saveState();
  }

  function updatePatternButtons() {
    for (let step = 0; step < Sequencer.STEPS; step += 1) {
      for (let note = 0; note < Sequencer.NOTES.length; note += 1) {
        const button = stepCells[step][note];
        const active = pattern[step][note];
        button.setAttribute("aria-pressed", String(active));
        button.setAttribute(
          "aria-label",
          `${step + 1}. adım, ${Sequencer.NOTES[note].label} — ${active ? "açık" : "kapalı"}`
        );
        button.firstElementChild.textContent = active ? "•" : "";
      }
    }
  }

  function setCurrentStep(step) {
    currentStep = step;
    stepHeaders.forEach((header, index) => {
      if (index === step) header.setAttribute("aria-current", "step");
      else header.removeAttribute("aria-current");
    });
    for (let index = 0; index < Sequencer.STEPS; index += 1) {
      stepCells[index].forEach((button) => {
        button.closest("td").classList.toggle("is-current", index === step);
      });
    }
  }

  function renderGrid() {
    const head = document.createElement("thead");
    const headerRow = document.createElement("tr");
    const noteHeading = document.createElement("th");
    noteHeading.scope = "col";
    noteHeading.className = "note-name";
    noteHeading.textContent = "Nota";
    headerRow.append(noteHeading);

    for (let step = 0; step < Sequencer.STEPS; step += 1) {
      const heading = document.createElement("th");
      heading.scope = "col";
      heading.textContent = String(step + 1);
      stepHeaders.push(heading);
      headerRow.append(heading);
    }
    head.append(headerRow);

    const body = document.createElement("tbody");
    Sequencer.NOTES.forEach((note, noteIndex) => {
      const row = document.createElement("tr");
      const label = document.createElement("th");
      label.scope = "row";
      label.className = "note-name";
      label.textContent = note.label;
      row.append(label);

      for (let step = 0; step < Sequencer.STEPS; step += 1) {
        const cell = document.createElement("td");
        const button = document.createElement("button");
        button.type = "button";
        button.className = "note-cell";
        button.setAttribute("aria-pressed", "false");
        button.setAttribute("aria-label", `${step + 1}. adım, ${note.label} — kapalı`);
        const marker = document.createElement("span");
        marker.setAttribute("aria-hidden", "true");
        button.append(marker);
        button.addEventListener("click", () => {
          setPattern(Sequencer.toggleNote(pattern, step, noteIndex));
        });
        stepCells[step][noteIndex] = button;
        cell.append(button);
        row.append(cell);
      }
      body.append(row);
    });

    grid.append(head, body);
  }

  function loadState() {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (!stored) return;
      const saved = JSON.parse(stored);
      if (saved && Sequencer.isValidPattern(saved.pattern)) {
        pattern = saved.pattern.map((step) => step.slice());
      }
      if (saved && Number.isInteger(saved.tempo)) {
        tempoSlider.value = String(Math.min(180, Math.max(60, saved.tempo)));
      }
      if (saved && Number.isInteger(saved.volume)) {
        volumeSlider.value = String(Math.min(100, Math.max(0, saved.volume)));
      }
    } catch (error) {
      setStatus("Kaydedilmiş ayarlar okunamadı; yeni bir diziyle devam edebilirsin.");
    }
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        pattern,
        tempo: Number(tempoSlider.value),
        volume: Number(volumeSlider.value)
      }));
    } catch (error) {
      setStatus("Bu tarayıcı ayarları saklayamadı; bu oturumda kullanmaya devam edebilirsin.");
    }
  }

  function updateSliderLabels() {
    tempoValue.value = `${tempoSlider.value} BPM`;
    tempoValue.textContent = tempoValue.value;
    volumeValue.value = `% ${volumeSlider.value}`;
    volumeValue.textContent = volumeValue.value;
    if (masterGain && audioContext) {
      masterGain.gain.setTargetAtTime(Number(volumeSlider.value) / 100, audioContext.currentTime, 0.02);
    }
  }

  function updatePlayButton() {
    const label = playButton.querySelector("span:last-child");
    const icon = playButton.querySelector(".play-icon");
    label.textContent = isPlaying ? "Durdur" : "Başlat";
    icon.textContent = isPlaying ? "■" : "▶";
    playButton.setAttribute("aria-pressed", String(isPlaying));
  }

  function playNotes(step) {
    const notes = Sequencer.getNotesForStep(pattern, step);
    if (!audioContext || !masterGain || notes.length === 0) return;
    const startAt = audioContext.currentTime;
    notes.forEach((noteIndex, index) => {
      const oscillator = audioContext.createOscillator();
      const envelope = audioContext.createGain();
      const startsAt = startAt + index * 0.012;
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(Sequencer.NOTES[noteIndex].frequency, startsAt);
      envelope.gain.setValueAtTime(0.0001, startsAt);
      envelope.gain.exponentialRampToValueAtTime(0.16, startsAt + 0.025);
      envelope.gain.exponentialRampToValueAtTime(0.0001, startsAt + 0.32);
      oscillator.connect(envelope);
      envelope.connect(masterGain);
      oscillator.start(startsAt);
      oscillator.stop(startsAt + 0.34);
    });
  }

  function advanceStep() {
    if (!isPlaying) return;
    const nextStep = currentStep === null ? 0 : (currentStep + 1) % Sequencer.STEPS;
    setCurrentStep(nextStep);
    playNotes(nextStep);
    timerId = window.setTimeout(advanceStep, 60000 / Number(tempoSlider.value));
  }

  async function startPlayback() {
    if (isPlaying) {
      isPlaying = false;
      window.clearTimeout(timerId);
      timerId = null;
      setCurrentStep(null);
      updatePlayButton();
      setStatus("Çalma durduruldu.");
      return;
    }

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      setStatus("Bu tarayıcı Web Audio’yu desteklemiyor. Başka bir güncel tarayıcı deneyebilirsin.");
      return;
    }

    try {
      if (!audioContext || audioContext.state === "closed") {
        audioContext = new AudioContextClass();
        masterGain = audioContext.createGain();
        masterGain.gain.value = Number(volumeSlider.value) / 100;
        masterGain.connect(audioContext.destination);
      }
      await audioContext.resume();
      isPlaying = true;
      currentStep = null;
      updatePlayButton();
      setStatus("Melodin çalıyor.");
      advanceStep();
    } catch (error) {
      isPlaying = false;
      updatePlayButton();
      setStatus("Ses başlatılamadı. Tarayıcı ses iznini veya ses aygıtını kontrol et.");
    }
  }

  renderGrid();
  loadState();
  updatePatternButtons();
  updateSliderLabels();

  playButton.addEventListener("click", startPlayback);
  tempoSlider.addEventListener("input", () => {
    updateSliderLabels();
    saveState();
  });
  volumeSlider.addEventListener("input", () => {
    updateSliderLabels();
    saveState();
  });
  document.getElementById("randomize-button").addEventListener("click", () => {
    setPattern(Sequencer.randomizePattern());
    setStatus("Yeni bir dizi hazır. Beğendiğin notaları değiştirebilirsin.");
  });
  document.getElementById("clear-button").addEventListener("click", () => {
    setPattern(Sequencer.createEmptyPattern());
    setStatus("Dizi temizlendi.");
  });
})();
