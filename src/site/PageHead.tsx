import React from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { Br, GiantWord } from './fx/parts';
import { reducedMotion } from './fx/engine';

/** Inner pages open the same way: a giant word, then the H1 and its lead on a hairline. */
export function PageHead({
  word,
  kicker,
  title,
  lead,
  children,
  aside,
}: {
  word: string;
  kicker: string;
  title: string;
  lead: string;
  children?: React.ReactNode;
  aside?: React.ReactNode;
}) {
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, -90]);
  const still = reducedMotion();
  return (
    <header className="phead">
      <div className="wrap">
        <motion.div style={still ? undefined : { y }}>
          <GiantWord word={word} />
        </motion.div>
        <div className="phead__row">
          <div className="phead__main">
            <p className="phead__kicker enter" style={{ ['--e' as string]: 4 }}>
              <Br plus>{kicker}</Br>
            </p>
            <h1 className="phead__h1 enter" style={{ ['--e' as string]: 5 }}>
              {title}
            </h1>
          </div>
          <div className="phead__side">
            <p className="lead enter" style={{ ['--e' as string]: 6 }}>
              {lead}
            </p>
            {children && (
              <div className="phead__acts enter" style={{ ['--e' as string]: 7 }}>
                {children}
              </div>
            )}
            {aside}
          </div>
        </div>
      </div>
    </header>
  );
}
