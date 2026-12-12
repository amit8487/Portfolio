import { useMemo } from 'react';

const NARROW_GLYPHS = 'IJLT17';
const STANDARD_GLYPHS = 'ABCDEFGHKNOPQRSUVXYZ2345689';

function buildCharStrip(targetChar, charIndex, minRows, maxRows) {
  const upper = targetChar.toUpperCase();
  const isNarrow = NARROW_GLYPHS.includes(upper);
  const pool = isNarrow ? NARROW_GLYPHS : STANDARD_GLYPHS;
  const code = upper.charCodeAt(0) || 65;
  const span = Math.max(1, maxRows - minRows + 1);
  const rows = minRows + ((code + charIndex * 3) % span);
  const strip = [];

  for (let i = 0; i < rows - 1; i++) {
    let idx = (code * 7 + charIndex * 11 + i * 5) % pool.length;
    let candidate = pool[idx];
    if (candidate === upper) {
      candidate = pool[(idx + 1) % pool.length];
    }
    strip.push(candidate);
  }

  strip.push(upper);
  return strip;
}

function buildDigitStrip(targetDigit, digitIndex) {
  const targetNum = Number(targetDigit) || 0;
  // Build ascending modulo-10 odometer sequence (5 to 10 steps) ending cleanly on targetNum
  const steps = Math.min(10, 5 + digitIndex * 2 + (targetNum % 2));
  const start = (targetNum - (steps - 1) + 20) % 10;
  const strip = [];

  for (let i = 0; i < steps; i++) {
    strip.push(String((start + i) % 10));
  }

  return strip;
}

export function SlotReelText({
  text = '',
  className = '',
  charClassName = '',
  stripClassName = 'slot-strip',
  minRows = 4,
  maxRows = 6,
  staticOnly = false,
  spaceWidthClass = 'w-[0.34em]',
}) {
  const tokens = useMemo(() => {
    const chars = Array.from(String(text));
    return chars.map((ch, index) => {
      if (ch === ' ') {
        return { key: `sp-${index}`, isSpace: true };
      }
      const strip = staticOnly
        ? [ch]
        : buildCharStrip(ch, index, minRows, maxRows);
      const targetY = -(((strip.length - 1) / strip.length) * 100);
      return {
        key: `${ch}-${index}`,
        isSpace: false,
        char: ch,
        strip,
        targetY,
      };
    });
  }, [text, minRows, maxRows, staticOnly]);

  return (
    <span className={`inline-flex items-center ${className}`}>
      <span className="sr-only">{text}</span>
      {tokens.map(token => {
        if (token.isSpace) {
          return (
            <span
              key={token.key}
              aria-hidden="true"
              className={`inline-block shrink-0 ${spaceWidthClass}`}
            >
              &nbsp;
            </span>
          );
        }

        if (staticOnly) {
          return (
            <span
              key={token.key}
              aria-hidden="true"
              className={`inline-flex h-[1.08em] items-center justify-center px-[0.03em] -mx-[0.03em] leading-[1.08] ${charClassName}`}
            >
              {token.char}
            </span>
          );
        }

        return (
          <span
            key={token.key}
            aria-hidden="true"
            className="relative inline-flex h-[1.08em] items-start justify-center px-[0.03em] -mx-[0.03em] overflow-hidden align-top leading-[1.08]"
          >
            <span
              className={`invisible inline-flex h-[1.08em] items-center justify-center leading-[1.08] ${charClassName}`}
            >
              {token.char}
            </span>
            <span
              data-slot-strip
              data-target-y={token.targetY}
              className={`${stripClassName} absolute inset-x-0 top-0 flex flex-col items-center whitespace-nowrap will-change-transform`}
            >
              {token.strip.map((glyph, glyphIdx) => (
                <span
                  key={`${token.key}-g-${glyphIdx}`}
                  className={`flex h-[1.08em] shrink-0 items-center justify-center leading-[1.08] ${charClassName}`}
                >
                  {glyph}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}

export function SlotReelNumber({
  value,
  suffix = '',
  className = '',
  stripClassName = 'hero-digit-strip',
}) {
  const valueStr = String(Number(value) || 0);

  const digitTokens = useMemo(() => {
    return Array.from(valueStr).map((digit, index) => {
      const strip = buildDigitStrip(digit, index);
      const targetY = -(((strip.length - 1) / strip.length) * 100);
      return {
        key: `d-${index}-${digit}`,
        strip,
        targetY,
      };
    });
  }, [valueStr]);

  return (
    <span className={`inline-flex items-baseline tabular-nums ${className}`}>
      <span className="sr-only">
        {valueStr}
        {suffix}
      </span>

      {digitTokens.map(token => (
        <span
          key={token.key}
          aria-hidden="true"
          className="inline-flex h-[1.08em] items-start overflow-hidden align-top leading-[1.08]"
        >
          <span
            data-slot-strip
            data-target-y={token.targetY}
            className={`${stripClassName} flex flex-col shrink-0 will-change-transform`}
          >
            {token.strip.map((glyph, glyphIdx) => (
              <span
                key={`${token.key}-n-${glyphIdx}`}
                className="flex h-[1.08em] shrink-0 items-center justify-center leading-[1.08]"
              >
                {glyph}
              </span>
            ))}
          </span>
        </span>
      ))}

      {suffix ? (
        <span
          aria-hidden="true"
          className="inline-flex h-[1.08em] items-start overflow-hidden align-top leading-[1.08]"
        >
          <span
            data-slot-suffix
            className="inline-flex h-[1.08em] shrink-0 items-center justify-center leading-[1.08] will-change-transform"
          >
            {suffix}
          </span>
        </span>
      ) : null}
    </span>
  );
}
