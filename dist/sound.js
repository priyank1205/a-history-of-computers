// Short synthesized cues. No sound or AudioContext before a visitor opts in.
const wave = {
  off: 'M2 11v2m4-4v6m4-8v10m4-8v6m4-5v4m4-3v2',
  on:  'M2 10v4m4-8v12m4-15v18m4-13v8m4-11v14m4-10v6',
};

// Resonance in Hz, decay in seconds, peak gain.
const tones = {
  key: [400, .052, .044],
  phase: [610, .085, .045],
  coin: [980, .11, .043],
  brass: [1360, .16, .039],
  entry: [520, .14, .047],
};

export function setupSound(button) {
  let context, output, enabled = false, last = -Infinity;
  function paint() {
    const label = enabled ? 'Sound on' : 'Sound off';
    const path = enabled ? wave.on : wave.off;
    button.innerHTML = '<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg></i><span>' + label + '</span>';
    button.setAttribute('aria-pressed', enabled);
    button.setAttribute('aria-label', label);
  }

  function cue(name = 'key') {
    if (!enabled || document.hidden || context.state !== 'running') return;
    const now = context.currentTime;
    // A single gesture can change an input, phase and component together.
    if (now - last < .045) return;
    last = now;
    const [pitch, decay, level] = tones[name];
    function tap(hz, duration, volume) {
      const osc = context.createOscillator();
      const envelope = context.createGain();
      osc.frequency.setValueAtTime(hz, now);
      osc.frequency.exponentialRampToValueAtTime(hz * .87, now + duration);
      envelope.gain.setValueAtTime(0, now);
      envelope.gain.linearRampToValueAtTime(volume, now + .002);
      envelope.gain.exponentialRampToValueAtTime(.00001, now + duration);
      osc.connect(envelope).connect(output);
      osc.start(now);
      osc.stop(now + duration);
    }
    tap(pitch, decay, level);
    // A short upper partial adds the initial tick of a physical switch.
    tap(pitch * 2.63, .023, level * .55);
  }

  paint();
  button.onclick = async () => {
    try {
      if (!context) {
        context = new AudioContext();
        output = context.createGain();
        output.connect(context.destination);
      }
      enabled = !enabled;
      output.gain.value = enabled ? 1 : 0;
      paint();
      if (enabled) {
        await context.resume();
        cue('entry');
      }
    } catch {
      enabled = false;
      paint();
      button.title = 'Sound is unavailable in this browser';
    }
  };

  // Use the same live readouts as the visitor. This covers keyboard steps,
  // playback, scrubbing and parts selected directly on a model.
  const phase = document.getElementById('study-phase');
  const component = document.getElementById('component-title');
  const observer = new MutationObserver(changes => {
    cue(changes.some(change => change.target === phase) ? 'phase' : 'key');
  });
  for (const el of [phase, component]) observer.observe(el, {childList: true});

  document.addEventListener('click', event => {
    const b = event.target.closest('button');
    if (!b || b.disabled || b === button) return;
    if (b.matches('#begin-history, #resume-history, [data-history-room], [data-stop], [data-room], #next-room, #previous-room, #thread-link, #thread-back')) cue('entry');
    else if (b.matches('.plate-turn, #study-play, #aux, #reset, #again') ||
             b.closest('.model-tool-buttons, .study-switch, .camera-tools, .figure-foot, #input-options')) cue();
  }, true);
  document.addEventListener('change', event => {
    if (event.target.matches('.advanced select, #study select')) cue();
  });

  return cue;
}
