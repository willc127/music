import { Component, inject, signal } from '@angular/core';
import { AudioService } from '../../core/music/audio.service';
import { MusicService } from '../../core/music/music.service';
import { FretboardComponent } from '../../shared/music/fretboard/fretboard.component';
import { ChordDiagramComponent } from '../../shared/music/chord-diagram/chord-diagram.component';

@Component({
  selector: 'app-harmony',
  imports: [FretboardComponent, ChordDiagramComponent],
  templateUrl: './harmony.html',
  styleUrl: './harmony.css',
})
export class Harmony {
  protected readonly music = inject(MusicService);
  protected readonly audio = inject(AudioService);
  protected readonly key = signal(0);
  protected readonly mode = signal<'maj' | 'min'>('maj');
  protected readonly seventh = signal(false);
  protected readonly selected = signal(0);
  protected readonly degrees = signal(false);

  protected field() {
    return this.music.field(this.key(), this.mode(), this.seventh());
  }

  protected current() {
    return this.field()[this.selected()] ?? this.field()[0];
  }

  protected setKey(key: number): void {
    this.key.set(key);
    this.selected.set(0);
  }

  protected setMode(mode: 'maj' | 'min'): void {
    this.mode.set(mode);
    this.selected.set(0);
  }

  protected setChord(index: number): void {
    this.selected.set(index);
    const chord = this.field()[index];
    this.audio.chord(this.music.voicings(chord.pc, chord.t).best);
  }

  protected playField(): void {
    this.field().forEach((chord, index) => {
      this.audio.chord(this.music.voicings(chord.pc, chord.t).best, index * 0.8);
    });
  }

  protected voicings() {
    const chord = this.current();
    return this.music.voicings(chord.pc, chord.t);
  }

  protected fretMarks() {
    const chord = this.current();
    return this.music.marksOf(
      this.music.Q[chord.t][2].map((interval) => (chord.pc + interval) % 12),
      chord.pc,
      this.degrees(),
    );
  }

  protected ringItems() {
    return Array.from({ length: 12 }, (_, index) => {
      const pc = (index * 7) % 12;
      const minorPc = (pc + 9) % 12;
      const dimPc = (pc + 11) % 12;
      const angle = index * 30 - 90;
      return {
        pc,
        minorPc,
        dimPc,
        label: this.music.D[pc],
        minorLabel: this.music.MN[minorPc],
        dimLabel: this.music.D[dimPc] + '°',
        angle,
        middleAngle: angle,
      };
    });
  }

  protected ringSectors(item: {
    pc: number;
    minorPc: number;
    dimPc: number;
    label: string;
    minorLabel: string;
    dimLabel: string;
  }) {
    return [
      {
        type: 'major' as const,
        pc: item.pc,
        label: item.label,
        inner: 112,
        outer: 165,
        fontSize: 17,
        selectionPc: item.pc,
        mode: 'maj' as const,
      },
      {
        type: 'minor' as const,
        pc: item.minorPc,
        label: item.minorLabel,
        inner: 76,
        outer: 110,
        fontSize: 12,
        selectionPc: item.minorPc,
        mode: 'min' as const,
      },
      {
        type: 'dim' as const,
        pc: item.dimPc,
        label: item.dimLabel,
        inner: 44,
        outer: 74,
        fontSize: 10,
        selectionPc: item.pc,
        mode: 'maj' as const,
      },
    ];
  }

  protected ringPath(innerRadius: number, outerRadius: number, angle: number) {
    const start = (angle - 15) * Math.PI / 180;
    const end = (angle + 15) * Math.PI / 180;
    const point = (radius: number, radians: number) => [
      170 + radius * Math.cos(radians),
      170 + radius * Math.sin(radians),
    ];
    const [x1, y1] = point(outerRadius, start);
    const [x2, y2] = point(outerRadius, end);
    const [x3, y3] = point(innerRadius, end);
    const [x4, y4] = point(innerRadius, start);
    return `M${x1} ${y1}A${outerRadius} ${outerRadius} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${innerRadius} ${innerRadius} 0 0 0 ${x4} ${y4}Z`;
  }

  protected ringLabelPosition(radius: number, middleAngle: number) {
    const radians = middleAngle * Math.PI / 180;
    return { x: 170 + radius * Math.cos(radians), y: 170 + radius * Math.sin(radians) };
  }

  protected cycleDegree(type: 'major' | 'minor' | 'dim', pc: number): number | null {
    const index = this.field().findIndex((chord) => {
      const chordType =
        chord.t === 'm' || chord.t === 'm7'
          ? 'minor'
          : chord.t === 'dim' || chord.t === 'm7b5'
            ? 'dim'
            : 'major';
      return chordType === type && chord.pc === pc;
    });
    return index >= 0 ? index : null;
  }

  protected cycleFill(degree: number | null): string {
    if (degree === 0) return '#ff6a00';
    return degree === null ? 'var(--rgb)' : '#ffd9bf';
  }

  protected cycleTextColor(degree: number | null): string {
    if (degree === 0) return '#fff';
    return degree === null ? 'var(--ink)' : '#1c1714';
  }

  protected selectRingKey(pc: number, mode: 'maj' | 'min'): void {
    this.setKey(pc);
    this.setMode(mode);
  }
}
