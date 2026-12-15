# Higher halfpipe air

The Pantanal standing-start line now rises **4.00 m above the coping** on a normal approach and **7.13 m above it** with a charged ollie. Holding Up carries Spike back onto the flat. Hold Left or Right during the flight to pick a landing point along the wall. Use A or D to spin independently.

## Matched 60 Hz passes

I recorded the starting build `f7ff037` (v0.3.9) before changing the controller or rebuilding the stages. Each pass starts from rest at the named `spawn_halfpipe` marker, facing the positive X wall, with Up held throughout. Both builds use the same charge window on a given row. A release at tick 148 means holding S on zero-based ticks 124–147. Clearance is peak board height minus the local coping height. Air counts simulation ticks in vert mode. Exit speed is the first flat tick of the return.

| Stage and input | Entry m/s | Old clearance m | P8 clearance m | Old air ticks | P8 air ticks | P8 exit m/s |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Pantanal, Up | 7.608 | 1.000 | 4.000 | 57 | 90 | 7.259 |
| Pantanal, release 148 | 7.608 | 2.336 | 7.125 | 74 | 115 | 7.259 |
| Pantanal, release 172 | 7.608 | 2.336 | 7.125 | 74 | 115 | 7.259 |
| Morro, Up | 6.234 | −0.972 | 3.294 | 14 | 84 | 5.863 |
| Itaipu, Up | 6.210 | −1.246 | 3.123 | 0 | 83 | 5.945 |
| Itaipu, release 148 | 6.210 | 0.340 | 6.248 | 50 | 109 | 5.945 |

The rebuilt Morro wall launches earlier. Release S at tick 136 for 6.419 m above the lip and 110 air ticks. At 148 the board is already airborne. At Itaipu the marker moved from (−14, 0, −14) to (−4, 0, −20.8). A second comparison starts upright exactly at each wall's toe with no input. This isolates the launch from changes to the run-in.

| Stage | Lip height m | 7 m/s old → P8 clearance m | 8 m/s old → P8 clearance m |
| --- | ---: | ---: | ---: |
| Pantanal | 3.0 | 0.824 → 3.824 | 1.241 → 4.241 |
| Morro | 3.2 | 0.622 → 3.622 | 1.039 → 4.038 |
| Itaipu | 3.4 | 0.420 → 3.419 | 0.836 → 3.836 |

## Steering, landing and recovery

- At full pump the extra vertical work is 54 J/kg. Gravity stays at 18 m/s². A well-timed ollie contributes a single additional pop, even at the rolling speed cap. The return restores the speed on the curve before lift and sheds the rolling assist on the way down.
- At 7 m/s a held direction moves Spike 3.05 m along the coping. Steering eases up to 2.3 m/s and the board banks up to 9° near the apex. The wall limits travel at either end. A 75-tick spin lands a 900 in either direction of travel.
- A standing Pantanal run alternates 11 landings in 2,833 ticks without accumulating speed. Walking-speed passes roll back. The retimed Pantanal and Test Park replays retain the same end positions, scores, tricks and recovery phases, including missed spins. Test Park remounts on tick 537 and Pantanal on 649, using one-based elapsed ticks.
- From Morro's `spawn_transfer`, keep Up held, charge on ticks 124–147, then tap S at 158. The board crosses the spine, lands at 264 and rolls up the far exit. All 56 descending ticks show the far coping in each view. Without charging, tap S at 161 for a landing at 241. Both passes continued straight to tick 430 without a bail.

## Camera checks

The camera widens with actual height above the coping, then eases around the inside of the bowl on rollback. At a 10.29 m Pantanal apex the original chase camera placed the lip below the frame in all views. Using the same flight, the lip now projects to −0.52, −0.55 and −0.56 on a vertical scale from −1 to +1. The simulation checks an 8 m/s charged launch at centre and 10 cm inside both edges on all 28 numbered-stage halfpipe walls. All 84 landings keep Spike's head and board in frame with a clear deck ray in Default, Medium and Close-up.

| Route | Pass | Result |
| --- | --- | --- |
| 07 Customs Check | 229 Up, 1 Up + W, 195 ticks of balance, 100 Up | Signature at 425, zero bails, nearest Close-up 1.95 m |
| 07 wing flight | 178 Up from `spawn_wing_flight` | Grounded, clear sightline in every preset |
| 11 Saucer Drop-In | 371 Up, 1 Up + S, 143 Up | Signature at 378, zero bails, nearest Close-up 1.89 m. The earlier camera closed to 0.52 m and lost framing on the rollback. |

Reproduce the physics and visibility checks locally with `npx vitest run tests/physics/{halfpipe,air-camera,escape,rail-assist,landing,pantanal}.test.ts tests/unit/chase.test.ts`. These measurements use the exported collision geometry and projected view at each simulation step. They do not measure device frame rates.
