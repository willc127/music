import { Injectable } from '@angular/core';

export interface Mark {
  s: number;
  f: number;
  t?: 'r' | 'n';
  c?: string;
  l: string;
  d?: number;
}

export interface Voicing {
  best: number[];
  list: number[][];
}

@Injectable({ providedIn: 'root' })
export class MusicService {
  readonly D = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
  readonly SH = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  readonly FLT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  readonly MN = ['Cm', 'C#m', 'Dm', 'Ebm', 'Em', 'Fm', 'F#m', 'Gm', 'G#m', 'Am', 'Bbm', 'Bm'];
  readonly OPEN = [40, 45, 50, 55, 59, 64];
  readonly IV = ['1', 'b2', '2', 'b3', '3', '4', 'b5', '5', '#5', '6', 'b7', '7'];
  readonly FN = ['Repouso', 'Preparação', 'Tensão'];
  readonly FC = ['var(--gr)', 'var(--bl)', 'var(--or)'];

  readonly Q: Record<string, [string, string, number[]]> = {
    maj: ['', 'Maior', [0, 4, 7]],
    m: ['m', 'Menor', [0, 3, 7]],
    7: ['7', 'Dominante', [0, 4, 7, 10]],
    maj7: ['maj7', 'Maior com 7ª maior', [0, 4, 7, 11]],
    m7: ['m7', 'Menor com 7ª', [0, 3, 7, 10]],
    dim: ['dim', 'Diminuto', [0, 3, 6]],
    m7b5: ['m7(b5)', 'Meio-diminuto', [0, 3, 6, 10]],
    sus2: ['sus2', 'Suspenso 2', [0, 2, 7]],
    sus4: ['sus4', 'Suspenso 4', [0, 5, 7]],
    6: ['6', 'Maior com 6ª', [0, 4, 7, 9]],
    add9: ['add9', 'Maior com 9ª', [0, 4, 7, 2]],
    aug: ['aug', 'Aumentado', [0, 4, 8]],
  };

  readonly FM = {
    maj: {
      iv: [0, 2, 4, 5, 7, 9, 11],
      t: ['maj', 'm', 'm', 'maj', 'maj', 'm', 'dim'],
      s: ['maj7', 'm7', 'm7', 'maj7', '7', 'm7', 'm7b5'],
      r: ['I', 'ii', 'iii', 'IV', 'V', 'vi', 'vii°'],
    },
    min: {
      iv: [0, 2, 3, 5, 7, 8, 10],
      t: ['m', 'dim', 'maj', 'm', 'm', 'maj', 'maj'],
      s: ['m7', 'm7b5', 'maj7', 'm7', 'm7', 'maj7', '7'],
      r: ['i', 'ii°', 'III', 'iv', 'v', 'VI', 'VII'],
    },
  };

  readonly FF = [0, 1, 0, 1, 2, 0, 2];
  readonly SC: Record<string, [string, number[]]> = {
    pm: ['Pentatônica menor', [0, 3, 5, 7, 10]],
    pM: ['Pentatônica maior', [0, 2, 4, 7, 9]],
    bl: ['Blues', [0, 3, 5, 6, 7, 10]],
    mj: ['Maior', [0, 2, 4, 5, 7, 9, 11]],
    mn: ['Menor natural', [0, 2, 3, 5, 7, 8, 10]],
    dor: ['Dórico', [0, 2, 3, 5, 7, 9, 10]],
    mix: ['Mixolídio', [0, 2, 4, 5, 7, 9, 10]],
    fri: ['Frígio', [0, 1, 3, 5, 7, 8, 10]],
    lid: ['Lídio', [0, 2, 4, 6, 7, 9, 11]],
    mh: ['Menor harmônica', [0, 2, 3, 5, 7, 8, 11]],
    mm: ['Menor melódica', [0, 2, 3, 5, 7, 9, 11]],
  };

  readonly CG: Record<string, [number[], number]> = {
    C: [[-1, 3, 2, 0, 1, 0], 0],
    A: [[-1, 0, 2, 2, 2, 0], 9],
    G: [[3, 2, 0, 0, 0, 3], 7],
    E: [[0, 2, 2, 1, 0, 0], 4],
    D: [[-1, -1, 0, 2, 3, 2], 2],
  };

  private voicingCache = new Map<string, Voicing>();
  private readonly canonicalVoicings: Record<string, number[]> = {
    '0maj': [-1, 3, 2, 0, 1, 0],
    '9maj': [-1, 0, 2, 2, 2, 0],
    '7maj': [3, 2, 0, 0, 0, 3],
    '4maj': [0, 2, 2, 1, 0, 0],
    '2maj': [-1, -1, 0, 2, 3, 2],
    '9m': [-1, 0, 2, 2, 1, 0],
    '4m': [0, 2, 2, 0, 0, 0],
    '2m': [-1, -1, 0, 2, 3, 1],
    '47': [0, 2, 0, 1, 0, 0],
    '97': [-1, 0, 2, 0, 2, 0],
    '27': [-1, -1, 0, 2, 1, 2],
    '77': [3, 2, 0, 0, 0, 1],
    '07': [-1, 3, 2, 3, 1, 0],
    '117': [-1, 2, 1, 2, 0, 2],
    '0maj7': [-1, 3, 2, 0, 0, 0],
    '9maj7': [-1, 0, 2, 1, 2, 0],
    '2maj7': [-1, -1, 0, 2, 2, 2],
    '5maj7': [-1, -1, 3, 2, 1, 0],
    '7maj7': [3, 2, 0, 0, 0, 2],
    '4m7': [0, 2, 0, 0, 0, 0],
    '9m7': [-1, 0, 2, 0, 1, 0],
    '2m7': [-1, -1, 0, 2, 1, 1],
    '9sus2': [-1, 0, 2, 2, 0, 0],
    '9sus4': [-1, 0, 2, 2, 3, 0],
    '2sus2': [-1, -1, 0, 2, 3, 0],
    '2sus4': [-1, -1, 0, 2, 3, 3],
    '4sus4': [0, 2, 2, 2, 0, 0],
  };

  field(key: number, mode: 'maj' | 'min', seventh = false, spelling?: 'b' | '#') {
    const m = this.FM[mode];
    const flat = spelling
      ? spelling === 'b'
      : [1, 3, 5, 8, 10].includes(mode === 'maj' ? key : (key + 3) % 12);
    const names = flat ? this.FLT : this.SH;
    return m.iv.map((interval, degree) => {
      const pc = (key + interval) % 12;
      const type = seventh ? m.s[degree] : m.t[degree];
      return {
        pc,
        t: type,
        n: names[pc] + this.Q[type][0],
        r: m.r[degree].replace('°', seventh && type === 'm7b5' ? 'ø' : '°') +
          (seventh && type !== 'm7b5' ? (type === 'maj7' ? 'maj7' : '7') : ''),
        f: this.FF[degree],
      };
    });
  }

  voicings(root: number, chordType: string, intervals?: number[]): Voicing {
    if (!Number.isInteger(root)) {
      throw new RangeError(`A tônica do acorde deve ser um semitom inteiro: ${root}`);
    }
    if (intervals?.some((interval) => !Number.isInteger(interval))) {
      throw new RangeError('Os intervalos do acorde devem ser semitons inteiros.');
    }
    if (intervals === undefined && !this.Q[chordType]) {
      throw new RangeError(`Tipo de acorde desconhecido: ${chordType}`);
    }

    const normalizedRoot = ((root % 12) + 12) % 12;
    const chordIntervals = [...new Set(
      [0, ...(intervals ?? this.Q[chordType]?.[2] ?? [0, 4, 7])]
        .map((interval) => ((interval % 12) + 12) % 12),
    )].sort((a, b) => a - b);
    const cacheKey = `${normalizedRoot}:${chordType}:${chordIntervals.join(',')}`;
    const cached = this.voicingCache.get(cacheKey);
    if (cached) return cached;

    const pitches = chordIntervals.map((interval) => (normalizedRoot + interval) % 12);
    if (pitches.length < 2 || pitches.length > this.OPEN.length) {
      const empty = { best: [-1, -1, -1, -1, -1, -1], list: [] };
      this.voicingCache.set(cacheKey, empty);
      return empty;
    }
    type Candidate = { shape: number[]; score: number; lowestFret: number; bass: number };
    const candidates = new Map<string, Candidate>();
    const noteThresholds = pitches.length < 4 ? [5, 4] : [4];

    for (const minimumStrings of noteThresholds) {
      for (let position = 1; position <= 12; position++) {
        const frets = [position, position + 1, position + 2, position + 3];
        const shape = Array<number>(this.OPEN.length).fill(-1);
        const noteCounts = new Map<number, number>();

        const visit = (string: number, hasPlayed: boolean, stopped: boolean): void => {
          if (string === this.OPEN.length) {
            const soundingStrings = shape.filter((fret) => fret >= 0).length;
            if (soundingStrings < minimumStrings) return;

            const bass = shape.findIndex((fret) => fret >= 0);
            if (bass < 0) return;
            const notes = shape.map((fret, index) =>
              fret >= 0 ? (this.OPEN[index] + fret) % 12 : -1,
            );
            if (notes[bass] !== normalizedRoot) return;
            if (pitches.some((pitch) => !noteCounts.has(pitch))) return;
            if (notes.some((pitch) => pitch >= 0 && !pitches.includes(pitch))) return;

            const fretted = shape.filter((fret) => fret > 0);
            if (fretted.length && Math.max(...fretted) - Math.min(...fretted) > 3) return;
            const lowestFret = fretted.length ? Math.min(...fretted) : 0;
            const fingerCount = this.fingerCount(shape);
            if (fingerCount > 4) return;

            const score = fingerCount * 1.5 + (6 - soundingStrings) + position * 1.2;
            const candidateKey = shape.join(',');
            const current = candidates.get(candidateKey);
            if (!current || score < current.score) {
              candidates.set(candidateKey, { shape: [...shape], score, lowestFret, bass });
            }
            return;
          }

          for (const fret of [-1, ...frets]) {
            if (fret < 0) {
              // Legacy rule: a mute after fretted notes ends the shape.
              visit(string + 1, hasPlayed, hasPlayed);
              continue;
            }
            if (stopped) continue;

            const pitch = (this.OPEN[string] + fret) % 12;
            shape[string] = fret;
            noteCounts.set(pitch, (noteCounts.get(pitch) ?? 0) + 1);
            visit(string + 1, true, false);
            const count = noteCounts.get(pitch)! - 1;
            if (count) noteCounts.set(pitch, count);
            else noteCounts.delete(pitch);
            shape[string] = -1;
          }
        };

        visit(0, false, false);
      }

      if (candidates.size) break;
    }

    const ordered = [...candidates.values()].sort((a, b) => a.score - b.score);
    const byPositionAndBass = new Map<string, Candidate>();
    for (const candidate of ordered) {
      const group = `${candidate.lowestFret}-${candidate.bass}`;
      if (!byPositionAndBass.has(group)) byPositionAndBass.set(group, candidate);
    }

    let list = [...byPositionAndBass.values()]
      .sort((a, b) => a.lowestFret - b.lowestFret || a.bass - b.bass)
      .slice(0, 10)
      .map(({ shape }) => shape);
    const canonical = intervals === undefined
      ? this.canonicalVoicings[`${normalizedRoot}${chordType}`]
      : undefined;
    const preferred = canonical && this.isPlayableVoicing(canonical, pitches, normalizedRoot, false)
      ? canonical
      : ordered[0]?.shape;
    if (preferred && !list.some((shape) => shape.join(',') === preferred.join(','))) {
      list = [preferred, ...list].slice(0, 10);
    } else if (canonical && preferred === canonical) {
      list = [canonical, ...list.filter((shape) => shape.join(',') !== canonical.join(','))];
    }
    const result = {
      best: preferred ?? [-1, -1, -1, -1, -1, -1],
      list,
    };
    this.voicingCache.set(cacheKey, result);
    return result;
  }

  private isPlayableVoicing(
    shape: number[],
    pitches: number[],
    root: number,
    requireEveryPitch = true,
  ): boolean {
    if (
      shape.length !== this.OPEN.length ||
      shape.some((fret) => !Number.isInteger(fret) || fret < -1 || fret > 17)
    ) {
      return false;
    }

    const notes = shape.map((fret, string) =>
      fret >= 0 ? (this.OPEN[string] + fret) % 12 : -1,
    );
    if (notes.some((pitch) => pitch >= 0 && !pitches.includes(pitch))) return false;
    if (requireEveryPitch && pitches.some((pitch) => !notes.includes(pitch))) return false;

    const bassString = shape.findIndex((fret) => fret >= 0);
    if (bassString < 0 || notes[bassString] !== root) return false;

    const fretted = shape.filter((fret) => fret > 0);
    if (fretted.length && Math.max(...fretted) - Math.min(...fretted) > 3) return false;
    return this.fingerCount(shape) <= 4;
  }

  private fingerCount(shape: number[]): number {
    const fretted = shape.filter((fret) => fret > 0);
    if (!fretted.length) return 0;
    const lowestFret = Math.min(...fretted);
    const barreStrings = shape
      .map((fret, string) => fret === lowestFret ? string : -1)
      .filter((string) => string >= 0);
    const hasBarre = lowestFret > 0 &&
      barreStrings.length > 1 &&
      shape
        .slice(barreStrings[0], barreStrings[barreStrings.length - 1] + 1)
        .every((fret) => fret >= lowestFret);
    return hasBarre
      ? 1 + fretted.filter((fret) => fret > lowestFret).length
      : fretted.length;
  }

  marksOf(pcs: number[], root: number, degrees = false): Mark[] {
    const marks: Mark[] = [];
    for (let s = 0; s < 6; s++) {
      for (let f = 0; f <= 17; f++) {
        const pc = (this.OPEN[s] + f) % 12;
        if (pcs.includes(pc)) {
          marks.push({
            s,
            f,
            t: pc === root ? 'r' : 'n',
            l: degrees ? this.IV[(pc - root + 12) % 12] : this.D[pc],
          });
        }
      }
    }
    return marks;
  }

  shapes(root: number) {
    return Object.entries(this.CG).map(([name, [shape, rootPitch]]) => {
      const shift = (root - rootPitch + 12) % 12;
      const adjusted = shape.map((fret) => fret < 0 ? fret : fret + shift);
      const frets = adjusted.filter((fret) => fret >= 0);
      return { name, shape: adjusted, lo: Math.min(...frets), hi: Math.max(...frets) };
    }).sort((a, b) => a.lo - b.lo);
  }

  scaleBoxes(root: number, pcs: number[]) {
    const seen = new Set<string>();
    const boxes: { lo: number; cells: Set<string>; degree: number }[] = [];
    for (let lo = 0; lo < 12; lo++) {
      const strings: number[][] = [];
      for (let string = 0; string < 6; string++) {
        const frets: number[] = [];
        for (let fret = lo; fret <= lo + 4; fret++) {
          if (pcs.includes((this.OPEN[string] + fret) % 12)) frets.push(fret);
        }
        strings.push(frets);
      }
      if (!strings.every((frets) => frets.length === 2)) continue;
      const key = strings.map((frets) => frets.map((f) => f % 12).join(',')).join('|');
      if (seen.has(key)) continue;
      seen.add(key);
      const cells = new Set<string>();
      strings.forEach((frets, string) => frets.forEach((fret) => {
        cells.add(`${string},${fret}`);
        if (fret + 12 <= 17) cells.add(`${string},${fret + 12}`);
      }));
      boxes.push({
        lo,
        cells,
        degree: pcs.indexOf((this.OPEN[0] + strings[0][0]) % 12),
      });
    }
    return boxes.sort((a, b) => a.degree - b.degree);
  }
}
