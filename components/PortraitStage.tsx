import { useEffect, useRef } from 'react';
import { useUi } from '../lib/i18n';
import { mountNebula } from '../lib/nebula';

// Clip the original 900px portrait in the layout, keeping the source image intact.
const outline = [
  'M18 900 Q13 841 26 788 Q36 737 55 696 L81 640 Q87 617 104 606',
  'Q139 583 171 571 L196 571 L259 562 L306 545 Q332 545 345 526 L346 488',
  'Q329 469 319 421 Q294 410 292 373 Q289 344 303 329 L316 336',
  'L311 268 Q310 221 347 183 Q371 159 406 143 Q438 129 471 137',
  'Q532 151 568 208 Q595 251 579 325 Q600 312 602 372 Q603 408 577 420',
  'Q569 459 552 481 L550 528 L565 533 L594 562 L627 563 L662 580',
  'L725 581 L735 596 Q777 605 785 627 Q808 676 823 774 Q830 852 804 900Z',
].join(' ');

export function PortraitStage() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { home } = useUi();

  useEffect(() => {
    const scene = mountNebula(canvas.current!);
    return () => scene?.dispose();
  }, []);

  return (
    <div className="portrait-stage">
      <canvas className="nebula" ref={canvas} width="960" height="768" aria-hidden="true" />
      <svg className="portrait-stage__defs" width="0" height="0" aria-hidden="true">
        <defs>
          <clipPath id="daniel-outline" clipPathUnits="objectBoundingBox">
            <path transform="scale(0.001111111111)" d={outline} />
          </clipPath>
        </defs>
      </svg>
      <div className="portrait-stage__subject">
        <img className="portrait-stage__photo" src="/daniel-forero.jpg" width="900" height="900" alt={home.portraitAlt} />
      </div>
      <Filaments />
    </div>
  );
}

// Two banks of strands share a vanishing point in front of the shoulders.
// SVG paths let the browser animate this without running JS on every frame.
const strands = Array.from({ length: 29 }, (_, i) => {
  const fraction = i / 28;
  const y = 18 + 130 * fraction;
  const rise = Math.sin(fraction * Math.PI) * 43;
  return 'M-40 ' + y + 'C 95 ' + (220 - y * .7) + ' 170 ' + (44 + rise)
    + ' 327 ' + (94 + fraction * 19) + ' S 525 ' + (215 - y * 1.4) + ' 690 ' + (y - 48);
});

function Filaments() {
  return (
    <svg className="filaments" viewBox="0 0 640 200" aria-hidden="true" fill="none">
      <defs>
        <linearGradient id="silk" x1="0" x2="1" y1="0" y2="0">
          <stop stopColor="#ff2840" stopOpacity="0" />
          <stop offset=".18" stopColor="#ff5359" stopOpacity=".64" />
          <stop offset=".46" stopColor="#ffe0da" stopOpacity=".22" />
          <stop offset=".8" stopColor="#57ffdd" stopOpacity=".83" />
          <stop offset="1" stopColor="#53f4de" stopOpacity="0" />
        </linearGradient>
        <g id="threads" stroke="url(#silk)" strokeWidth=".72">
          {strands.map((path, i) => <path key={i} d={path} />)}
        </g>
      </defs>
      <use className="filaments__layer" href="#threads" />
      <use className="filaments__layer filaments__layer--back" href="#threads" opacity=".46" />
      <g className="filaments__lights" stroke="#bafff6" strokeLinecap="round">
        <path d={strands[7]} strokeDasharray="1 178 2 293" strokeWidth="2.2" />
        <path d={strands[19]} strokeDasharray="1 95 2 376" strokeWidth="1.6" />
      </g>
    </svg>
  );
}
