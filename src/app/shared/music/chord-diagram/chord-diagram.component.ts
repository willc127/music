import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-chord-diagram',
  template: `
    <svg viewBox="0 0 110 136" class="dg" role="img" aria-label="Diagrama de acorde">
      @for (row of rows; track row) {
        <line x1="18" x2="93" [attr.y1]="30 + row * 20" [attr.y2]="30 + row * 20" stroke="#8a7869"
          [attr.stroke-width]="row === 0 && base() === 1 ? 4 : 1" />
      }
      @for (string of strings; track $index) {
        <line [attr.x1]="18 + string * 15" [attr.x2]="18 + string * 15" y1="30" y2="130" stroke="#8a7869" />
        @if (shape()[string] < 0) {
          <text [attr.x]="18 + string * 15" y="23" text-anchor="middle" font-size="12" fill="#bba998">×</text>
        } @else if (shape()[string] === 0) {
          <circle [attr.cx]="18 + string * 15" cy="19" r="4" fill="none" stroke="#f6ede2" />
        }
      }
      @if (base() > 1) {
        <text x="3" y="46" font-size="11" fill="#bba998">{{ base() }}</text>
      }
      @if (barre(); as position) {
        <rect
          [attr.x]="12 + position.firstString * 15"
          [attr.y]="34 + (position.fret - base()) * 20"
          [attr.width]="12 + (position.lastString - position.firstString) * 15"
          height="12"
          rx="6"
          fill="#f6ede2"
          opacity=".85"
        />
      }
      @for (note of fingers(); track $index) {
        <circle
          [attr.cx]="18 + note.string * 15"
          [attr.cy]="40 + (note.fret - base()) * 20"
          r="7.5"
          [attr.fill]="note.root ? '#ff6a00' : '#f6ede2'"
        />
        <text
          [attr.x]="18 + note.string * 15"
          [attr.y]="43.5 + (note.fret - base()) * 20"
          text-anchor="middle"
          font-size="10"
          font-weight="700"
          [attr.fill]="note.root ? '#fff' : '#1c1714'"
        >{{ note.finger }}</text>
      }
    </svg>
  `,
  styles: `:host { display: block; }`,
})
export class ChordDiagramComponent {
  readonly shape = input<number[]>([-1, -1, -1, -1, -1, -1]);
  readonly root = input(0);
  readonly openStrings = [40, 45, 50, 55, 59, 64];
  readonly rows = [0, 1, 2, 3, 4, 5];
  readonly strings = [0, 1, 2, 3, 4, 5];
  readonly base = computed(() => {
    const frets = this.shape().filter((fret) => fret > 0);
    const max = frets.length ? Math.max(...frets) : 0;
    return max > 4 ? Math.min(...frets) : 1;
  });
  readonly barre = computed(() => {
    const frets = this.shape().filter((fret) => fret > 0);
    if (!frets.length) return null;
    const fret = Math.min(...frets);
    const strings = this.shape()
      .map((value, index) => value === fret ? index : -1)
      .filter((index) => index >= 0);
    if (
      strings.length < 2 ||
      !this.shape()
        .slice(strings[0], strings[strings.length - 1] + 1)
        .every((value) => value >= fret)
    ) {
      return null;
    }
    return { fret, firstString: strings[0], lastString: strings[strings.length - 1] };
  });
  readonly fingers = computed(() => {
    const barre = this.barre();
    const barreFret = barre?.fret;
    let finger = barre ? 2 : 1;
    let hasRootOnBarre = false;
    const fingerMap = this.shape()
      .map((fret, string) => fret > 0 ? { fret, string } : null)
      .filter((note): note is { fret: number; string: number } => !!note)
      .sort((a, b) => a.fret - b.fret || a.string - b.string);
    const notes = fingerMap.flatMap((note) => {
      const root = (this.openStrings[note.string] + note.fret) % 12 === this.root();
      if (barre && note.fret === barreFret) {
        if (!root) return [];
        hasRootOnBarre = true;
        return [{ ...note, finger: 1, root }];
      }
      return [{ ...note, finger: finger++, root }];
    });
    if (barre && !hasRootOnBarre) {
      notes.push({
        fret: barre.fret,
        string: barre.firstString,
        finger: 1,
        root: false,
      });
    }
    return notes;
  });
}
