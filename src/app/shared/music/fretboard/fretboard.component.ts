import { Component, input } from '@angular/core';
import { Mark } from '../../../core/music/music.service';

@Component({
  selector: 'app-fretboard',
  template: `
    <div class="sc">
      <svg viewBox="0 0 944 190" class="fb" role="img" aria-label="Braço da guitarra">
        <rect x="44" y="12" width="884" height="164" rx="6" fill="#2a1d16" />
        @for (fret of frets; track fret) {
          <line
            [attr.x1]="44 + fret * 52"
            [attr.x2]="44 + fret * 52"
            y1="12"
            y2="164"
            [attr.stroke]="fret ? '#9a8a7a' : '#e8dccb'"
            [attr.stroke-width]="fret ? 2 : 5"
          />
          @if (fret) {
            <text [attr.x]="44 + (fret - 0.5) * 52" y="184" text-anchor="middle" class="fn">{{ fret }}</text>
          }
        }
        @for (string of strings; track $index) {
          <line
            x1="44"
            x2="928"
            [attr.y1]="24 + (5 - string) * 28"
            [attr.y2]="24 + (5 - string) * 28"
            [attr.stroke]="string < 3 ? '#d9b25f' : '#cfc8c0'"
            [attr.stroke-width]="1 + (5 - string) * 0.3"
          />
        }
        @for (marker of markers(); track $index) {
          <g [attr.opacity]="marker.d ? 0.28 : 1">
            <circle
              [attr.cx]="marker.f ? 44 + (marker.f - 0.5) * 52 : 24"
              [attr.cy]="24 + (5 - marker.s) * 28"
              r="11.5"
              [attr.fill]="marker.t === 'r' ? '#ff6a00' : marker.c ?? '#f6ede2'"
              [attr.stroke]="marker.c ? '#fff' : null"
              [attr.stroke-width]="marker.c ? 1.5 : null"
            />
            <text
              [attr.x]="marker.f ? 44 + (marker.f - 0.5) * 52 : 24"
              [attr.y]="28 + (5 - marker.s) * 28"
              text-anchor="middle"
              font-size="11"
              font-weight="700"
              [attr.fill]="marker.t === 'r' || marker.c ? '#fff' : '#1c1714'"
            >{{ marker.l }}</text>
          </g>
        }
      </svg>
    </div>
  `,
  styles: `:host { display: block; }`,
})
export class FretboardComponent {
  readonly markers = input<Mark[]>([]);
  readonly frets = Array.from({ length: 18 }, (_, i) => i);
  readonly strings = Array.from({ length: 6 }, (_, i) => i);
}
