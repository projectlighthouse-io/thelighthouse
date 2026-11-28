<script setup lang="ts">
/**
 * 1% of every purchase to carbon removal, through Stripe Climate.
 *
 * Laid out as ledger cells — a label strip, then the claim beside a receipt
 * that shows where the 1% goes. The receipt carries no amounts, on purpose:
 * prices vary by country (purchasing-power pricing), so any figure here would
 * be wrong for someone, and a cents-sized share undersells the commitment.
 * The globe is a still field of dots.
 *
 * Green is this section's marker and nothing else's: the label and the 1%
 * line. Everything else is the house ink and greys.
 */
const climateUrl = 'https://climate.stripe.com/O4dzrx'

/**
 * A sphere of dots, seen from slightly above: latitude rings every 12°,
 * longitudes spaced so the dots stay even, and only the near half drawn.
 * Nearer dots are darker. Computed once.
 *
 * About a quarter of them take a turn going green, each already partway
 * through its cycle (a negative delay), so some are green from the first paint.
 * The pick and the delays come from a seeded sequence, not Math.random, so
 * the server and the browser draw the same dots and hydration agrees.
 */
let seed = 7
function next(): number {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}

const TILT = (18 * Math.PI) / 180
const dots = (() => {
  const out: { x: number, y: number, o: number, leaf: boolean, delay: string }[] = []
  for (let lat = -84; lat <= 84; lat += 12) {
    const phi = (lat * Math.PI) / 180
    const count = Math.max(1, Math.round(30 * Math.cos(phi)))
    for (let i = 0; i < count; i++) {
      const lambda = (i / count) * 2 * Math.PI
      const x = Math.cos(phi) * Math.sin(lambda)
      const y0 = Math.sin(phi)
      const z0 = Math.cos(phi) * Math.cos(lambda)
      const y = y0 * Math.cos(TILT) - z0 * Math.sin(TILT)
      const z = y0 * Math.sin(TILT) + z0 * Math.cos(TILT)
      if (z <= 0.02) continue
      out.push({
        x: 100 + x * 92,
        y: 100 - y * 92,
        o: Number((0.15 + z * 0.55).toFixed(2)),
        leaf: next() < 0.3,
        delay: `-${(next() * 9).toFixed(2)}s`,
      })
    }
  }
  return out
})()
</script>

<template>
  <section id="climate" class="climate lh-wide" aria-labelledby="climate-title">
    <div class="ledger">
      <p class="strip">For the planet</p>

      <div class="cells">
        <div class="cell claim">
          <h2 id="climate-title" class="title">1% goes to carbon removal.</h2>
          <p class="lede">
            Every purchase, through Stripe Climate, the program Stripe runs to fund carbon removal.
          </p>
          <a class="link" :href="climateUrl" target="_blank" rel="noopener">
            <span class="link-text">See our Stripe Climate page</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>

        <div class="cell figure">
          <!-- Where one purchase goes, as shares, never amounts. -->
          <dl class="receipt" aria-label="Where 1% of a purchase goes">
            <div class="row">
              <dt>your purchase</dt>
              <dd />
            </div>
            <div class="row row--share">
              <dt>→ carbon removal</dt>
              <dd>1%</dd>
            </div>
            <div class="row row--via">
              <dt>via Stripe Climate</dt>
              <dd />
            </div>
          </dl>

          <svg class="globe" viewBox="0 0 200 200" width="320" height="320" aria-hidden="true" focusable="false">
            <circle
              v-for="(d, i) in dots"
              :key="i"
              :cx="d.x.toFixed(1)"
              :cy="d.y.toFixed(1)"
              r="1.3"
              :fill-opacity="d.o"
              :class="{ leaf: d.leaf }"
              :style="d.leaf ? { animationDelay: d.delay } : undefined"
            />
          </svg>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* This section's exception to the house palette: a few greens, local to this
   file. Deep for text, mid for the dots, and a soft glow behind the globe.
   The strip and the hairlines stay the house greys: green as light, not as
   flat fills. */
.climate {
  --leaf: #2f6b3a;
  --leaf-mid: #3f9a4a;
  --leaf-soft: rgba(47, 107, 58, 0.08);
  --line: #ececea;
  --muted: #5f635f;

  padding-top: 128px;
}

/* the ledger: hairlines on the cells, no gaps, no card */

.ledger {
  border: 1px solid var(--line);
  background: #fff;
}

.strip {
  margin: 0;
  padding: 18px clamp(20px, 5vw, 64px);
  border-bottom: 1px solid var(--line);
  background: #fafaf9;
  font: 500 12px/16px var(--font-mono);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--leaf);
}

.cells {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
}

.cell { min-width: 0; }

.claim {
  display: grid;
  align-content: center;
  justify-items: start;
  gap: 16px;
  padding: 64px clamp(20px, 5vw, 64px);
}

.title {
  margin: 0;
  font: 500 32px/1.2 var(--font-sans);
  letter-spacing: -0.02em;
  color: var(--ink);
  text-wrap: balance;
}

.lede {
  max-width: 44ch;
  margin: 0;
  font: 400 16px/1.6 var(--font-sans);
  color: var(--muted);
  text-wrap: pretty;
}

/* the one action: a plain link, so Get Pro stays the only button. The
   underline is on the words only; the arrow stays bare. */
.link {
  display: inline-flex;
  align-items: baseline;
  gap: 6px;
  margin-top: 4px;
  padding: 4px 0;
  font: 500 15px/20px var(--font-sans);
  color: var(--leaf);
  text-decoration: none;
  border-radius: 4px;
}

.link:hover,
.link:active { color: var(--leaf); }

.link:hover .link-text {
  text-decoration: underline;
  text-underline-offset: 4px;
  text-decoration-thickness: 1px;
}

.link:active .link-text { text-decoration-thickness: 2px; }

.link:focus-visible {
  outline: 2px solid var(--leaf);
  outline-offset: 2px;
}

/* the figure: a receipt over a dotted globe that runs off the cell */

.figure {
  position: relative;
  display: grid;
  align-items: center;
  min-height: 320px;
  padding: 48px clamp(20px, 5vw, 64px);
  border-left: 1px solid var(--line);
  background:
    radial-gradient(ellipse 70% 60% at 82% 78%, rgba(150, 205, 140, 0.45), rgba(150, 205, 140, 0) 70%),
    radial-gradient(ellipse 50% 45% at 30% 30%, rgba(190, 225, 180, 0.3), rgba(190, 225, 180, 0) 70%),
    #fff;
  overflow: hidden;
}

.globe {
  position: absolute;
  right: -72px;
  bottom: -96px;
  width: 320px;
  height: 320px;
  fill: var(--ink);
}

/* A dot's turn: green for a moment, then back. Each leaf dot runs the same
   9s cycle from its own delay, so a few are green at any time. */
.globe .leaf { animation: leaf 9s var(--ease-out) infinite; }

/* Colour only: the dot keeps its depth shading, so nothing flashes dark on
   the way to green. */
@keyframes leaf {
  0%, 55%, 100% { fill: var(--ink); }
  65%, 90% { fill: var(--leaf-mid); }
}

.receipt {
  position: relative;
  z-index: 1;
  max-width: 320px;
  margin: 0;
  padding: 8px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: #fff;
  font: 400 13px/20px var(--font-mono);
}

.row {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  padding: 10px 12px;
  border-radius: 6px;
}

.row dt { color: var(--ink); }
.row dd { margin: 0; color: var(--ink); font-variant-numeric: tabular-nums; }

.row--share {
  box-shadow: 0 0 0 1.5px var(--leaf);
  background: var(--leaf-soft);
}

.row--share dt,
.row--share dd { color: var(--leaf); }

.row--via dt { color: var(--muted); }

@media (max-width: 760px) {
  .climate { padding-top: 72px; }
  .cells { grid-template-columns: minmax(0, 1fr); }
  .claim { padding-block: 48px; }
  .figure { border-left: 0; border-top: 1px solid var(--line); min-height: 280px; }
  .title { font-size: 26px; }
}

/* Still: the same dots, simply green. */
@media (prefers-reduced-motion: reduce) {
  .globe .leaf { animation: none; fill: var(--leaf-mid); }
}
</style>
