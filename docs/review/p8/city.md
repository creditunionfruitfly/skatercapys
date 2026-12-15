# P8 city routes

These are local runs on the five exported parks. Start facing down the entry lane. Left and right refer to that first view. Hold ↑ to push, tap W to catch a rail, hold S to charge and release it to ollie. Classic keyboard uses L for grind and Space for ollie. Keep a grind centred with short corrections against the balance indicator.

[The replay tests](../../../tests/physics/p8-city.test.ts) steer through each complete lap from the normal start with both layouts. Each lap must return upright on the ground within 35 cm of the start, facing down the entry lane at over 3 m/s. A bail, splash or respawn fails the lap. Additional short drills begin at authored practice markers. The two tier suites cover signature awards, gags and tasks.

| Park | High route | Floor return | Peak requirement | Grind, ledge and coping lines |
| --- | --- | --- | ---: | ---: |
| 02 São Paulo | Bleachers and two soccer roofs | Lane inside the buses | 2.00 m | 26 |
| 03 Copacabana | Striped canopies | Five parasols | 3.72 m | 28 |
| 06 Capivarão | Home stands and concourse | Touchline by the trophy | 4.25 m | 19 |
| 07 Rio airport | Skybridge and wing | Aisle beside Customs | 3.32 m | 20 |
| 08 Neon Lounge | Jackpot and roof bath | Long felt pad | 3.82 m | 23 |

## 02 São Paulo High School

- For **Gym Roof Transfer**, push up the broad white approach. Keep the board between the yellow sidelines through the launch band. Ride out across the soccer circle and down the far slope. Ease left before the buses for the striped lower return. Short launches meet an inclined catch.
- For the vertical loop, cut slightly left before the court to climb the steps along its fence. Follow the narrow blue sideline down, up the next bank and back onto the floor. Brake before turning left inside the parked buses. Return between the halfpipe and the bus island. Take the open gate on the second court for the higher press-box ramp and stair handrail.
- On the other side of the courtyard, ride the little entry bank to the first lunch table. Start charging around the middle of each tabletop and release about a metre before the edge. The replay begins at `lunch` and holds ↑ throughout, with 24-tick charges after 165, 62 and 59 ticks of plain pushing respectively. All three jumps land on granite. The last table slopes down toward the assembly quarter pipe.

## 03 Copacabana Boardwalk

- Turn left and loop back toward the near end of the black-and-white promenade. Enter the wooden ramp by the perimeter, ride over all three striped counters, then brake at the far end. Turn right twice and sweep through the parasols toward the start. This lap opens the tower gate.
- For **Lifeguard Tower Spine**, the other direction also works. Hit all five parasols, turn around the last one toward the tower lane, follow the orange sidelines and release an ollie over the seam. Keep rolling out on the far side. With the bars down, approach from the parasol lane first.
- On the beach side, follow the mosaic pads past the terracotta planters. Turn out through the opening toward the gold circle in the sand bowl. Take a tide ledge, the low sand bar or the short dune rail toward the shore quarter on the way back.

## 06 Capivarão Bowl

- For **Goalie Lip-Stall**, follow the white pitch markings toward the red-and-white posts. Catch the crossbar as the board reaches the lip, balance for five seconds, then ollie back onto the grass. The wide pitch leaves room to land and turn back. Rolling through without catching the lip returns the rider down the same wall.
- Turn hard left from the start for the two-tone stands. Take the steps or the parallel bank. Follow the gold edge past the screen and drop down the visitors’ bank. Turn around the corner quarter, brake before the goal and return along the low lane between trophy and pitch.
- The Jumbotron spine lies one lane inside the stands. Approach between the arrows and ollie across. Across the field, the broad podium and companion stair rail meet the top of the trophy. Roll in to launch off the opposite wall. The `trophy` drill clears 6.5 m above the pitch and returns to the flat.

## 07 Rio International Airport

- For **Customs Check**, use the centre arrows, catch the conveyor lip just before the first roller and balance through the open scanner. Stay on the rail until the exit band, then ride clear of the marked apron. Missing the rail lets you roll through and retry in either direction.
- Turn left at the start. Pass between the large orange case and the technical spine, then turn onto the glass boarding ramp. Brake as the bridge levels out at wing height. Turn right onto the wing and left across the highlighted strip for **Final Call**. Land on the downslope and circle back on the flat aisle between the scanner and the halfpipe.
- The escalator and the adjacent service belt offer a second approach. Stay on the inner strip to roll down without launching. The bypass drill finishes past X = 37 m with no gap award. The opposite side of the terminal links the moving walkway, luggage boxes, boarding seats and circular baggage grind.

## 08 Capy Neon Lounge

- For **High-Roller Jackpot**, tap grind at the near gold ring. Keep the board centred through the illuminated reels and land beyond the second ring. Leave a little room to turn right into the aisle before the velvet ropes. A miss can be retried from either end. The reels and citrus stacks are decorative.
- Double back in that aisle and turn left toward the far wall to climb the stairs. Cross the spring or grind its brass rim. Turn right at the far end and descend the bank, braking over the green box. Return along the middle of the long felt pad.
- Two curved velvet lines wrap the separate felt islands beside the pad. Build speed before locking on so the board carries through the hairpin. The `queue` drill uses 137 ticks of ↑, one tick of ↑ plus grind and 252 ticks of balance corrections. It exits facing the opposite direction.

## Controlled checks

Compared the v0.3.9 and P8 GLBs with the same P8 controller, first push at tick 1, no ollie and 60 simulation ticks per second. This isolates course geometry from changes to halfpipe air.

| Input | v0.3.9 geometry | P8 geometry |
| --- | --- | --- |
| 02 centre, 518 ticks of ↑ | Signature on 362 | Signature on 362 |
| 02 hold ↑, steer 24 ticks after 147 straight, countersteer 24 ticks, continue straight to 518 | Both approaches reached ±2.53 m at tick 298, then hit the far face on 364 | Both landed on 366 and reached X = 27.44 m without a bail |
| 07 straight, 513 ticks of ↑ without grind | Bails on 232 and 460, finished at X = −5.56 m | Cleared at X = 24.04 m, no bail or signature |

The lower Customs lip brings the balanced dismount forward to tick 425. Three scans still trigger the reward on tick 1459. The Jumbotron transfer fires on tick 189 with hill assistance and the five-second goalie dismount still scores on 887.

All five parks passed geometry inspection with six gap pairs apiece. The scoped physics run passed 88 cases, including 22 in the new city suite. The checks cover continuous laps, signatures, selected alternate lines, pickups and competition replays. A complete earn-by-earn sweep of every secondary gap was outside this sample.
