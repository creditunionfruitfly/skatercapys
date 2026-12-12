# *Sk8r Capys* — Smart Tricks & Keyboard Control Spec

## 1. Core Control Mapping
Designed for two-handed desktop play: **Arrow Keys** handle movement and balance, while **WASD** handles trick execution and aerial rotation.

| Key | Ground State | Airborne State | Rail / Lip State |
| :--- | :--- | :--- | :--- |
| **↑ (Up)** | Lean forward / Push | Pitch forward (Frontflip if holding `W`) | Balance (Nose/Tail tilt) |
| **↓ (Down)** | Brake / Stop | Pitch back (Backflip if holding `W`) | Balance (Nose/Tail tilt) |
| **← (Left)** | Steer Left | Trick Direction Modifier (Left) | Balance Left |
| **→ (Right)** | Steer Right | Trick Direction Modifier (Right) | Balance Right |
| **W** | **Smart Grind / Lip** (Auto-snaps to nearby rail/coping) | **Smart Trick Trigger** (Context-aware Flip, Grab, or Grind) | **Trick Out / Switch Grind** (Tap `W` + Arrow to flip/change grind) |
| **S** | **Ollie** (Hold to crouch/charge; release to jump) | **Revert / Spine Transfer** (Tap on landing to chain combos) | **Ollie Out** (Jumps off rail/coping) |
| **A** | Switch Stance (Tap) | **Spin Left** (Hold to rotate CCW) | Spin Left on exit |
| **D** | Nollie Stance (Tap) | **Spin Right** (Hold to rotate CW) | Spin Right on exit |

---

## 2. "Smart Trick" (`W`) Context Resolution
Because **`W`** is the sole trick button, the engine resolves the trick dynamically based on player state, height, and directional input (`←` `→` `↑` `↓`):

* **Low-to-Mid Air / Quick Tap `W` → Flip Tricks**
  * `W` (Neutral): Kickflip
  * `W + ←`: Heelflip
  * `W + →`: Varial Kickflip
  * `W + ↑`: Impossible
  * `W + ↓`: Pop Shove-It
  * *Double-tap `W` + Direction:* Double/Triple Flip variations.
* **High Air / Hold `W` (> 0.25s) → Grab Tricks**
  * Holding `W` transitions into a sustained grab for airtime points, modified by Arrow Keys (`W + ←` Melon, `W + →` Indy, `W + ↑` Nosegrab, `W + ↓` Tailgrab).
* **Proximity to Rail / Ledge / Vert Coping → Smart Grind / Lip**
  * Pressing or holding `W` within magnetic snap radius of a grindable edge automatically overrides flips/grabs and locks into a context-appropriate grind (50-50, Boardslide, Smith, etc., determined by approach angle and Arrow direction).
* **Near Vertical Wall (Mid-Air) → Wallride**
  * Holding `W` parallel to a wall triggers a Wallride; tapping `S` pops a Wallie.

---

## 3. Combo & Special System
* **Manuals:** Tap `↑, ↓` (Manual) or `↓, ↑` (Nose Manual) on the Arrow Keys right before landing to keep the combo timer active.
* **Reverts:** Tap `S` the instant wheels touch down on a quarter-pipe ramp, then input `↑, ↓` to chain vert tricks into flatground lines.
* **Smart Specials:** When the Special Meter is full, inputting a two-arrow sequence + `W` (e.g., `←, → + W` or `↑, ↓ + W`) executes signature capybara specials (e.g., *Yuzu 900*, *Hot Spring Darkslide*).
