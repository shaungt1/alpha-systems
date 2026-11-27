Here is the complete **Design System & Color Architecture** for **Alpha Systems (`alphasystems.io` | $\alpha 1$)**, keeping your main obsidian base, electric blue headers, blue-green telemetry, subtle purple/crimson undertones, and adding dedicated **solar flare** variables plus **blurred transparent glassmorphism** across every card.

---

### 1. How the Color System & Design Are Set Up

* **Dark Space & Material Hierarchy:** The foundation stays anchored on a deep obsidian void (`#06080C`) with translucent glass card layers (`rgba(12, 16, 23, 0.52)`) backed by `backdrop-filter: blur(18px) saturate(140%)` and crisp `1px` specular/hairline borders. Instead of heavy drop shadows, elevation comes from glass translucency, subtle inner rim highlights, and ambient light fields.
* **Electric Blue Headers & Telemetry:** Primary section/feature headers and active architectural anchors use crisp electric blue (`#3B82F6` / `#60A5FA`), paired with emerald/cyan status cues (`#10B981` / `#38BDF8`) and pure reflective white (`#FFFFFF` / `#F8FAFC`) for key focal nodes and primary CTAs.
* **Solar Flare & Optical Dispersion Layer:** Dedicated solar flare tokens (`--flare-core`, `--flare-solar`, `--flare-corona`, `--flare-purple`, `--flare-red-whisper`) let you render real solar flares, corona rays, and light arcs in your hero/artwork—blending bright white-gold/solar flare light with blue-green, a subtle purple shift, and a barely-there red edge—without bleeding orange or red onto standard UI buttons or body copy.
* **Glassmorphism Rule Across Cards:** Every capability card, platform block, and engagement tile uses transparent frosted glass (`backdrop-filter: blur(...)`), a `1px` border that brightens slightly on hover, and a subtle top-edge light catch so underlying light waves and solar flares softly refract behind the text while keeping copy high-contrast and readable.

---

### 2. Design System Variables (`tokens.css`)

```css
:root {
  /* ==========================================================================
     1. CORE CANVAS, GLASSMORPHISM SURFACES & BORDERS
     ========================================================================== */
  --bg-void: #06080C;                      /* Deep space base canvas */
  --bg-obsidian-elevated: #0C1017;         /* Solid fallback & modal base */

  /* Blurred Transparent Glassmorphism Card Tokens */
  --glass-surface: rgba(12, 16, 23, 0.52);        /* Standard frosted card fill */
  --glass-surface-hover: rgba(18, 25, 36, 0.68);  /* Hover state glass fill */
  --glass-surface-subtle: rgba(10, 14, 20, 0.36); /* Lightweight inset/pill glass */
  --glass-blur: blur(18px);                       /* Primary backdrop blur */
  --glass-blur-heavy: blur(28px);                 /* Hero / modal frosted blur */
  --glass-saturate: saturate(140%);               /* Keeps background glow rich behind glass */

  --border-glass: rgba(255, 255, 255, 0.11);      /* Crisp 1px glass hairline */
  --border-glass-hover: rgba(96, 165, 250, 0.38); /* Electric blue hover border */
  --border-specular-top: rgba(255, 255, 255, 0.22); /* Top-edge light catch */

  /* ==========================================================================
     2. TYPOGRAPHY & FOREGROUND INK
     ========================================================================== */
  --ink-white: #FFFFFF;                    /* Pure reflective white (nodes, primary CTA, peaks) */
  --ink-primary: #F8FAFC;                  /* High-contrast primary display/UI text */
  --ink-header-blue: #60A5FA;              /* Primary electric blue for headers & accents */
  --ink-header-blue-strong: #3B82F6;       /* Deeper electric blue for active states/links */
  --ink-secondary: #94A3B8;                /* Muted slate body copy */
  --ink-muted: #64748B;                    /* Captions, metadata & monospace tags */

  /* ==========================================================================
     3. TELEMETRY & STATUS ACCENTS
     ========================================================================== */
  --accent-blue: #3B82F6;                  /* Core blue accent */
  --accent-blue-glow: rgba(59, 130, 246, 0.28);
  --accent-green: #10B981;                 /* Status / telemetry green */
  --accent-green-soft: #34D399;            /* Secondary green highlight */
  --accent-green-glow: rgba(16, 185, 129, 0.22);

  /* ==========================================================================
     4. SOLAR FLARE & AMBIENT SPECTRUM TOKENS (FOR FLARES, RAYS & HERO FX)
     ========================================================================== */
  --flare-white-hot: #FFFFFF;              /* Blinding white flare core */
  --flare-solar-gold: #FFD166;             /* Bright solar flare highlight */
  --flare-solar-orange: #FF6B1A;           /* Primary solar flare / ray body */
  --flare-solar-deep: #EA580C;             /* Deep solar flare falloff */
  --flare-cyan-blue: #38BDF8;              /* Cool flare / wave transition */
  --flare-purple-hint: rgba(124, 58, 237, 0.28); /* Subtle purple shift in flare/glow */
  --flare-red-whisper: rgba(220, 38, 38, 0.14);  /* Barely-there red dispersion edge */

  /* Composite Flare & Backdrop Gradients */
  --grad-solar-flare: radial-gradient(
    circle at 50% 50%,
    var(--flare-white-hot) 0%,
    var(--flare-solar-gold) 18%,
    var(--flare-solar-orange) 46%,
    var(--flare-solar-deep) 72%,
    transparent 100%
  );
  --grad-flare-beam: linear-gradient(
    90deg,
    transparent 0%,
    var(--flare-red-whisper) 14%,
    var(--flare-purple-hint) 30%,
    rgba(59, 130, 246, 0.45) 52%,
    var(--flare-solar-orange) 78%,
    var(--flare-white-hot) 100%
  );
  --grad-hero-atmosphere: radial-gradient(
    ellipse 75% 55% at 50% 15%,
    rgba(59, 130, 246, 0.22) 0%,
    rgba(16, 185, 129, 0.10) 35%,
    var(--flare-purple-hint) 62%,
    var(--flare-red-whisper) 78%,
    transparent 100%
  );

  /* ==========================================================================
     5. TYPOGRAPHY SCALE & SPACING RHYTHM
     ========================================================================== */
  --font-display: "Space Grotesk", "Inter", system-ui, sans-serif;
  --font-body: "Inter", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;

  --radius-card: 16px;
  --radius-pill: 9999px;
  --space-section: clamp(4.5rem, 8vw, 7.5rem);
  --space-card: clamp(1.25rem, 2.5vw, 2rem);
}

```

---

### 3. Ready-to-Use Glassmorphism Card & Solar Flare Utility Classes

```css
.alpha-glass-card {
  background: var(--glass-surface);
  backdrop-filter: var(--glass-blur) var(--glass-saturate);
  -webkit-backdrop-filter: var(--glass-blur) var(--glass-saturate);
  border: 1px solid var(--border-glass);
  box-shadow: inset 0 1px 0 var(--border-specular-top);
  border-radius: var(--radius-card);
  transition: background-color 200ms ease, border-color 200ms ease, transform 200ms ease;
}

.alpha-glass-card:hover {
  background: var(--glass-surface-hover);
  border-color: var(--border-glass-hover);
}

.alpha-header-blue {
  color: var(--ink-header-blue);
  font-family: var(--font-display);
  letter-spacing: -0.025em;
}

.alpha-solar-flare {
  background: var(--grad-solar-flare);
  filter: blur(18px);
  pointer-events: none;
}

```

Would you like me to apply these exact variables, blue headers, frosted glass cards, and solar flare layers into the `alphasystems.io` interactive canvas next?