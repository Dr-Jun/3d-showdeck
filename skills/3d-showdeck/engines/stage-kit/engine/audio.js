// Bridge between the deck and the procedural score in ../audio. Each scene picks a mood bed with `sound: '<bed>'`
// (see audio/audio.js for the list); transitions and cue names are mapped to the score's own effect names.
// Sound starts on the first click or key press (browser rule); M mutes.
import { createAudio } from '../audio/audio.js';

// deck transition -> score transition sound
const TRN = { fade: 'fade', iris: 'portal', helix: 'thread', glitch: 'shatter', page: 'page', liquid: 'cloud', wells: 'portal', flip: 'shatter', split: 'portal', burn: 'thread', warp: 'cloud', dawn: 'dawn', blackout: 'dip' };
const HIT = { sparkle: 'shimmer' };

export function makeAudio(scenes = []) {
  const map = Object.fromEntries(scenes.map(s => [s.id, s.sound || 'opening']));
  const bed = id => map[id] || 'opening';
  const beats = {};
  for (const s of scenes) beats[bed(s.id)] = Math.max(beats[bed(s.id)] || 0, s.beats.length);
  const a = createAudio({ beats });
  return {
    get on() { return a.running() && !a.muted; },
    get muted() { return a.muted; },
    get running() { return a.running(); },
    set quiet(v) { a.quiet = v; },
    unlock() { a.unlock(); },
    mute(v) { return a.mute(v); },
    hit(name, o) { a.hit(HIT[name] || name, o); },
    emit(ev, d = {}) {
      if (ev === 'beat') a.emit('beat', { scene: bed(d.scene), beat: d.beat });
      else if (ev === 'transition') a.emit('transition', { name: TRN[d.name] || 'fade', to: bed(d.to), dur: d.dur, reverse: d.reverse });
      else if (ev === 'back') a.emit('back', {});
    },
    update(dt, info = {}) { a.update(dt, { scene: info.scene ? bed(info.scene) : '', beat: info.beat || 0 }); },
    stats: () => a.stats(),
  };
}
