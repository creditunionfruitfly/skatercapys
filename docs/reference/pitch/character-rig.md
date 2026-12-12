# *Sk8r Capys* — Canonical Skater Capy Character & Animation Rig Spec

## 1. Visual Identity & Silhouette
* **Art Style:** Faceted low-poly 3D model with flat-shaded normals, warm rim-lit materials, and expressive dark kawaii eyes.
* **Signature Hair (`Hair_EmoSwoop_SM`):** Jet-black, asymmetrical sideways-swooped emo bangs covering one eye.
* **Wardrobe:**
  * Black baggy cargo skate shorts anchored around the hips/rear haunches so the geometry deforms cleanly between quadruped and biped states.
  * Hanging metallic silver wallet chain (`Chain_Sim`) attached to the right hip pocket.
  * Chunky black-and-white low-poly skate shoes (worn on the hind feet in biped mode, with optional matching front-paw sneakers during the quadruped push cycle).
  * Optional layered sleeveless dark zip-hoodie over a striped tee (shirtless/shorts-only variant supported via material toggle).

---

## 2. Physics & Shader Behavior
* **Dynamic "Hair Swoop" System:**
  * Separate rigged/vertex-painted hair mesh parented to the `Head` bone, driven by a spring-bone chain or world-space velocity vertex shader.
  * **Velocity & Wind Drift:** Lateral carving, high-speed runs, and aerial spins pull the bangs dynamically across the face.
  * **Impact & Idle Reset:** Heavy landings flop the bangs completely over both eyes, triggering a signature head-flick animation to swoop the hair back into place.
* **Secondary Motion:**
  * Rigid-body/spring-chain simulation on the silver wallet chain (`Chain_Sim`), swinging outward during 360+ spins, vert airs, and hard carves.

---

## 3. Velocity-Driven Animation State Machine

| State | Speed / Trigger Condition | Pose & Mechanical Behavior |
| :--- | :--- | :--- |
| **1. Quadruped Idle & Push** | `0% – 35%` Max Velocity | Starts on all fours like a real capybara—front paws planted near the nose bolts while rear skate-shoed feet push off the ground to build momentum. |
| **2. The Pop-Up Transition** | `> 35%` Max Velocity | Seamless blend-tree animation where the capybara pops upright onto its hind legs into a knees-bent, anthropomorphized skate stance with arms out for balance. |
| **3. Airborne / Grind / Manual** | Trick Input (`W` / `S`) | Full bipedal articulation for flip tricks, grabs, rail-balance arm adjustments, and Special Trick poses. |
| **4. Wipeout / Bail** | Failed Landing / Collision | Immediately snaps/ragdolls back onto all fours into a flat, splayed-out belly-flop beside the overturned skateboard, hair draped over the snout before shaking off and remounting. |
