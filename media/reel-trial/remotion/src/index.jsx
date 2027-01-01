import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Composition, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, registerRoot, staticFile, useCurrentFrame } from 'remotion';
import t from '../../timeline.json';
import '../../look.css';

const ramp = (frame, a, b, from = 0, to = 1) => interpolate(frame, [a, b], [from, to], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

const Scene = ({ c, first, last, start, end }) => {
  const frame = useCurrentFrame() + start; // frames of the whole reel
  const shot = c.kind === 'shot';
  const inOpacity = first ? 1 : ramp(frame, start, start + t.crossfade);
  const words = Math.min(first ? 1 : ramp(frame, c.from, c.from + t.textFade), last ? 1 : ramp(frame, c.to - t.textFade, c.to, 1, 0));
  return (
    <div className={`layer ${shot ? 'lagoon' : ''}`} style={{ opacity: inOpacity }}>
      {shot
        ? <div className="phone" style={{ transform: `scale(${ramp(frame, start, end, 1, 1 + t.drift)})` }}><Img src={staticFile(c.src)} /></div>
        : <OffthreadVideo className="clip" muted src={staticFile(c.src)} trimBefore={Math.round(c.clipStart * t.fps)} />}
      <div className={`words ${shot ? 'top' : 'middle'}`} style={{ opacity: words }}>
        {c.lines.map(([cls, text]) => <div key={cls} className={cls}>{text}</div>)}
      </div>
    </div>
  );
};

const Reel = () => {
  const [wait] = useState(() => delayRender('fonts'));
  useEffect(() => {
    Promise.all(['500 50px Inter', '600 50px Inter', '50px "Instrument Serif"'].map((f) => document.fonts.load(f))).then(() => continueRender(wait));
  }, [wait]);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {t.scenes.map((c, i) => {
        const first = i === 0, last = i === t.scenes.length - 1;
        const start = first ? 0 : c.from - t.crossfade / 2, end = last ? t.frames : c.to + t.crossfade / 2;
        return (
          <Sequence key={i} from={start} durationInFrames={end - start} layout="none">
            <Scene c={c} first={first} last={last} start={start} end={end} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};

registerRoot(() => <Composition id="Reel" component={Reel} durationInFrames={t.frames} fps={t.fps} width={t.width} height={t.height} />);
