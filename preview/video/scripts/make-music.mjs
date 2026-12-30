// Writes the film's soundtrack, public/audio/music.wav. Every sound is
// synthesised here: no samples, no downloads, so it carries no licence of its
// own.
//
// Warm, mid-tempo and in D major. It follows src/timeline.json bar by bar: a
// muffled intro, everything in on the wordmark, a rest for the letter and for
// "Your days. Your words. Yours.", and home to D for the closing. Nothing
// marks a cut: a cut is on the beat, and that is enough.
//
//   node scripts/make-music.mjs

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const VIDEO = join(import.meta.dirname, "..");
const OUT = join(VIDEO, "public", "audio", "music.wav");
const timeline = JSON.parse(
  readFileSync(join(VIDEO, "src", "timeline.json"), "utf8")
);

const RATE = 44_100;
const BEAT = timeline.framesPerBeat / 30;
const BAR = 4 * BEAT;
const TAU = 2 * Math.PI;

/** First bar of every scene. */
const at = {};
let bars = 0;
for (const [id, length] of Object.entries(timeline.bars)) {
  at[id] = bars;
  bars += length;
}

const LENGTH = Math.ceil((bars * BAR + 2) * RATE);
const stereo = () => [new Float32Array(LENGTH), new Float32Array(LENGTH)];
/** Ducks under the kick; `dry` does not. Both feed the reverb and the echo. */
const wet = stereo();
const dry = stereo();
const room = stereo();
const echo = stereo();

let seed = 20_261;
const noise = () => {
  seed = (seed * 16_807) % 2_147_483_647;
  return (seed / 2_147_483_647) * 2 - 1;
};
const pitch = (note) => 440 * 2 ** ((note - 69) / 12);

/** One-pole low-pass. Twice over is as steep as anything here needs. */
const lowPass = () => {
  let first = 0;
  let second = 0;
  return (x, cutoff) => {
    const k = 1 - Math.exp((-TAU * cutoff) / RATE);
    first += k * (x - first);
    second += k * (first - second);
    return second;
  };
};

/**
 * Adds a sound: `voice` is asked for every sample of it, by its time in seconds.
 * `pan` goes from -1 to 1; `send` and `delay` are how much reaches the effects.
 */
const play = (
  bus,
  { delay = 0, gain, length, pan = 0, send = 0, start },
  voice
) => {
  const from = Math.round(start * RATE);
  const count = Math.round(length * RATE);
  const sides = [Math.min(1, 1 - pan), Math.min(1, 1 + pan)];
  for (let i = 0; i < count && from + i < LENGTH; i += 1) {
    if (from + i >= 0) {
      const sample = voice(i / RATE) * gain;
      for (const side of [0, 1]) {
        const value = sample * sides[side];
        bus[side][from + i] += value;
        room[side][from + i] += value * send;
        echo[side][from + i] += value * delay;
      }
    }
  }
};

// --- Arrangement -----------------------------------------------------------

const between = (bar, from, to) => bar >= from && bar < to;
const isResting = (bar) =>
  between(bar, at.letters, at.sparks) || between(bar, at.yours, at.closing);
const isEnding = (bar) => bar >= at.closing + 1;
const isIntro = (bar) => bar < at.logo;
const hasDrums = (bar) => !(isIntro(bar) || isResting(bar) || isEnding(bar));

/** Gmaj7, F♯m7, Bm7, Aadd9: never quite home, until the closing. */
const LOOP = [
  { notes: [55, 59, 62, 66], root: 31 },
  { notes: [54, 57, 61, 64], root: 30 },
  { notes: [54, 59, 62, 69], root: 35 },
  { notes: [57, 61, 64, 71], root: 33 },
];
const HOME = { notes: [54, 57, 62, 64, 69], root: 38 };
const chordOf = (bar) => {
  if (bar >= at.closing) {
    return HOME;
  }
  return bar === at.closing - 1 ? LOOP[3] : LOOP[bar % LOOP.length];
};

/** The tune, a bar per chord: [beat, note]. */
const TUNE = [
  [
    [0, 74],
    [1, 78],
    [1.5, 81],
    [3, 78],
  ],
  [
    [0, 76],
    [1.5, 73],
    [2.5, 76],
  ],
  [
    [0, 74],
    [0.5, 78],
    [1.5, 81],
    [2.5, 83],
    [3.5, 81],
  ],
  [
    [0, 76],
    [1, 81],
    [2.5, 78],
    [3, 76],
  ],
];

// --- Instruments -----------------------------------------------------------

const kicks = [];
const kick = (start, gain = 0.8) => {
  kicks.push(start);
  let phase = 0;
  play(dry, { gain, length: 0.4, start }, (t) => {
    phase += (46 + 95 * Math.exp(-t * 34)) / RATE;
    return Math.sin(TAU * phase) * Math.exp(-t * 8.5) * Math.min(1, t / 0.0015);
  });
};

/** Finger-snap soft: three quick bursts, then the hand. */
const clap = (start) => {
  const top = lowPass();
  const bottom = lowPass();
  play(dry, { gain: 0.42, length: 0.24, send: 0.5, start }, (t) => {
    const burst = t < 0.024 ? Math.exp(-(t % 0.008) * 260) : 0;
    const tail = t < 0.024 ? 0 : Math.exp(-(t - 0.024) * 24);
    const hiss = noise();
    return (top(hiss, 3200) - bottom(hiss, 750)) * (burst + tail);
  });
};

const shaker = (start, gain, pan) => {
  const low = lowPass();
  play(dry, { gain, length: 0.09, pan, start }, (t) => {
    const hiss = noise();
    return (
      (hiss - low(hiss, 6500)) * Math.min(1, t / 0.012) * Math.exp(-t * 48)
    );
  });
};

/** An electric piano, struck softly. */
const keys = (note, options) => {
  const f = pitch(note);
  play(wet, { length: 1.5, send: 0.35, ...options }, (t) => {
    const tine = Math.sin(TAU * f * 2 * t) * 1.1 * Math.exp(-t * 7);
    return (
      Math.sin(TAU * f * t + tine) * Math.min(1, t / 0.005) * Math.exp(-t * 3.4)
    );
  });
};

/** A wooden bar with a soft mallet. */
const mallet = (note, options) => {
  const f = pitch(note);
  play(
    dry,
    { delay: 0.4, length: 1.1, send: 0.4, ...options },
    (t) =>
      Math.min(1, t / 0.002) *
      (Math.sin(TAU * f * t) * Math.exp(-t * 5) +
        0.22 * Math.sin(TAU * f * 3.93 * t) * Math.exp(-t * 20))
  );
};

const bass = (note, start, length, gain = 0.36) => {
  const f = pitch(note);
  play(wet, { gain, length, start }, (t) => {
    const shape = Math.min(1, t / 0.006, (length - t) / 0.03);
    return (
      Math.tanh(
        1.5 * Math.sin(TAU * f * t) + 0.45 * Math.sin(TAU * 2 * f * t)
      ) * shape
    );
  });
};

/** Held chords. They open up as the scene they are under does. */
const pad = (notes, bar) => {
  const cutoff = isIntro(bar) ? 500 + 260 * bar : 1500;
  const gain = isResting(bar) || isIntro(bar) ? 0.075 : 0.05;
  for (const [index, note] of notes.entries()) {
    for (const detune of [-1, 1]) {
      const f = pitch(note) * 2 ** ((detune * 7) / 1200);
      const filter = lowPass();
      const length = BAR + 0.5;
      play(
        wet,
        {
          gain,
          length,
          pan: detune * (0.3 + 0.12 * index),
          send: 0.5,
          start: bar * BAR,
        },
        (t) => {
          const edge = Math.min(1, t / 0.25, (length - t) / 0.5);
          return filter(2 * ((f * t) % 1) - 1, cutoff) * edge;
        }
      );
    }
  }
};

// --- Playing it ------------------------------------------------------------

/** Where the chords are struck, in sixteenths. */
const STRUM = [0, 3, 6, 10, 13];
/** The bass: [sixteenth, how many it lasts, semitones above the root]. */
const BASS_LINE = [
  [0, 3, 0],
  [3, 2, 0],
  [6, 3, 12],
  [10, 2, 0],
  [12, 2, 0],
  [14, 2, 7],
];

for (let bar = 0; bar < bars; bar += 1) {
  const start = bar * BAR;
  const step = BEAT / 4;
  const { notes, root } = chordOf(bar);
  const drums = hasDrums(bar);
  pad(notes, bar);

  if (isEnding(bar)) {
    // One last chord, left to ring.
    if (bar === at.closing + 1) {
      for (const [index, note] of [...notes, 74].entries()) {
        keys(note, {
          gain: 0.13,
          length: 3,
          start: start + index * 0.035,
        });
      }
      bass(root - 12, start, BAR);
    }
  } else {
    for (const [index, sixteenth] of STRUM.entries()) {
      const quiet = isIntro(bar) || isResting(bar);
      if (!(quiet && index % 2 === 1)) {
        for (const [voice, note] of notes.entries()) {
          keys(note, {
            gain: (quiet ? 0.075 : 0.09) * (index === 0 ? 1.15 : 0.9),
            pan: (voice - 1.5) * 0.18,
            start: start + sixteenth * step,
          });
        }
      }
    }
  }

  if (drums) {
    for (const beat of [0, 1, 2, 3]) {
      kick(start + beat * BEAT);
    }
    clap(start + BEAT);
    clap(start + 3 * BEAT);
    for (const [sixteenth, length, above] of BASS_LINE) {
      bass(root + above, start + sixteenth * step, length * step * 0.92);
    }
  } else if (isResting(bar)) {
    bass(root, start, BAR * 0.9, 0.17);
  }
  if (drums || (isIntro(bar) && bar > 0) || isResting(bar)) {
    for (let sixteenth = 0; sixteenth < 16; sixteenth += 1) {
      const accent = sixteenth % 4 === 2 ? 0.2 : 0.09;
      shaker(
        start + sixteenth * step,
        drums ? accent : accent * 0.5,
        sixteenth % 2 === 0 ? 0.3 : -0.3
      );
    }
  }

  // The tune comes in with the application, and stays through the rests.
  if (bar >= at.home && bar < at.closing) {
    for (const [beat, note] of TUNE[LOOP.indexOf(chordOf(bar))]) {
      mallet(note, {
        gain: isResting(bar) ? 0.17 : 0.2,
        pan: 0.15,
        start: start + beat * BEAT,
      });
    }
  }
}

// The two arrivals: a run up the chord, onto the downbeat.
for (const arrival of [at.logo, at.closing]) {
  for (const [index, note] of [69, 74, 76, 78, 81, 86].entries()) {
    mallet(note, {
      gain: 0.1 + index * 0.02,
      pan: -0.3 + index * 0.12,
      start: arrival * BAR - (5 - index) * (BEAT / 4),
    });
  }
}

// --- Mixing ----------------------------------------------------------------

/** Everything held gives way to the kick, and comes back in a fifth of a second. */
const DUCK_SECONDS = 0.2;
const duck = new Float32Array(LENGTH).fill(1);
for (const start of kicks) {
  const from = Math.round(start * RATE);
  const count = DUCK_SECONDS * RATE;
  for (let i = 0; i < count && from + i < LENGTH; i += 1) {
    duck[from + i] = Math.min(duck[from + i], 0.45 + 0.55 * (i / count) ** 1.5);
  }
}

/** A dotted eighth, from one side to the other. */
const DELAY = Math.round(0.75 * BEAT * RATE);
for (let i = DELAY; i < LENGTH; i += 1) {
  const [left, right] = echo;
  const crossed = left[i - DELAY] * 0.38;
  left[i] += right[i - DELAY] * 0.38;
  right[i] += crossed;
}

/** Schroeder's: parallel combs, then all-passes. */
const reverb = (input, offset) => {
  const out = new Float32Array(LENGTH);
  for (const size of [1557, 1617, 1491, 1422, 1277, 1116]) {
    const line = new Float32Array(size + offset);
    let damped = 0;
    for (let i = 0; i < LENGTH; i += 1) {
      const slot = i % line.length;
      const heard = line[slot];
      damped = heard * 0.62 + damped * 0.38;
      line[slot] = input[i] + damped * 0.83;
      out[i] += heard / 6;
    }
  }
  for (const size of [225, 556, 441]) {
    const line = new Float32Array(size + offset);
    for (let i = 0; i < LENGTH; i += 1) {
      const slot = i % line.length;
      const heard = line[slot];
      const x = out[i];
      out[i] = heard - x;
      line[slot] = x + heard * 0.5;
    }
  }
  return out;
};

const FADE_IN = 0.4 * RATE;
const FADE_OUT = 2.5 * RATE;
let peak = 0;
const mixed = [0, 1].map((side) => {
  const tail = reverb(room[side], side * 23);
  return Float32Array.from({ length: LENGTH }, (_, i) => {
    const sum =
      dry[side][i] +
      wet[side][i] * duck[i] +
      echo[side][i] * 0.5 +
      tail[i] * 0.5;
    const edge = Math.min(1, i / FADE_IN, (LENGTH - i) / FADE_OUT);
    const sample = Math.tanh(sum * 1.1) * edge;
    peak = Math.max(peak, Math.abs(sample));
    return sample;
  });
});

const HEADER = 44;
const wav = Buffer.alloc(HEADER + LENGTH * 4);
wav.write("RIFF", 0);
wav.writeUInt32LE(HEADER - 8 + LENGTH * 4, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(RATE, 24);
wav.writeUInt32LE(RATE * 4, 28);
wav.writeUInt16LE(4, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(LENGTH * 4, 40);
const level = (0.89 * 32_767) / peak;
for (let i = 0; i < LENGTH; i += 1) {
  for (const side of [0, 1]) {
    wav.writeInt16LE(
      Math.round(mixed[side][i] * level),
      HEADER + i * 4 + side * 2
    );
  }
}
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, wav);

// How loud each scene came out, to keep the mix honest when it changes.
for (const [id, length] of Object.entries(timeline.bars)) {
  const from = Math.round(at[id] * BAR * RATE);
  const count = Math.round(length * BAR * RATE);
  let power = 0;
  for (let i = from; i < from + count; i += 1) {
    power += ((mixed[0][i] * level) / 32_767) ** 2;
  }
  process.stdout.write(
    `${id.padEnd(10)} ${(10 * Math.log10(power / count)).toFixed(1)} dB\n`
  );
}
