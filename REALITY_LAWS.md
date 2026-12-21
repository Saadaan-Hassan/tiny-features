# Tiny Futures · Ten possible laws of reality

**All ten laws are playable in [Worlds](worlds.html).** These are independent experiments for the [existing engine](ARCHITECTURE.md). The river scenario remains the reference for controls, previews and history. A candidate earns a place when a player can see a rule, exploit it, and then recognise an unplanned consequence of that same rule.

**First choice · The Meadow That Flinches.** A traveller alters the route available to the next traveller. **Second choice · Borrowed Noon.** A player can hurry one place only by making another wait. Both can be understood from a single animated decision. Each has a complete small fixture and reproducible test vectors below.

## Common play and simulation contract

Each vignette is a separate three-minute session. Allow 20 seconds to watch an uncommitted demonstration, 120 seconds for the listed turns, and 40 seconds to inspect a consequence and try a branch. Six turns get about 20 seconds each, eight get 15. These are pacing targets. Only a committed choice advances time. A player can always wait. The three named interventions per law are the alternatives to waiting. Use at most one per turn, with the additional limits stated below.

Show one immediate consequence as a ghost overlay. Leave downstream outcomes for discovery. The ending should show both the goal and the world left behind. A failed crossing, a strange migration or an unexpected surplus is a useful place to offer a fork.

Use immutable integer snapshots, bounded arrays and stable entity IDs. Unless specified, positions are zero-based, graph edges are undirected, neighbours on a grid share an edge, walls block movement, counters begin at zero and records begin empty. Opposing changes in one phase read the same pre-phase state. A rejected command consumes no turn. Scripted arrivals, diagrams and deadlines are known from the beginning. No probabilistic tie breaks, external inference or live sibling reads are needed.

Complexity estimates are relative. **Low** means a local reducer and a new visual cue. **Medium** adds simultaneous movement, distinct time scales or a new spatial interaction. **High** requires new replay data or coordinated world snapshots. Pairings describe later experiments and are excluded from each standalone fixture.

## 1 · The Meadow That Flinches

**Law.** A living fork that has sent two consecutive seeds down the same arm sends the next seed the other way, even against the wind.

**Rules.** One seed enters the root per beat. A fork remembers its last two actual exits, oldest first. With memory 00 choose 1, with 11 choose 0, otherwise follow the wind bit. Append the exit and retain the newest two bits. Only visited forks learn. The root chooses a child, that child chooses a pond, and the seed settles there permanently. Pond number equals twice the root exit plus the child exit. The two levels resolve in order, once each. At the start of beat 6 the prevailing wind reverses, before any command.

**State.** Wind bit, three ordered memories of length 0–2, four pond counts, beat and remaining edits. The root and its two children are fixed.

**Three interventions.** Reverse the prevailing wind until its next change. Exchange the two child memories intact. Clear only the root's memory. Allow three edits in eight beats, including edits that happen to have no effect.

**What players see.** Two seed-shaped marks sit on each fork. Identical marks tighten one arm like a spring. A pennant shows the wind. Follow the seed past both decisions and hear the receiving pond chime.

**Surprise.** Exchanging the children's memories can leave the next landing identical. The visited fork then acquires a different pair of marks and snaps the following seed into a hungry pond.

**Boredom risk.** Constant wind permits a single well-timed reversal to solve the symmetric fixture. The announced beat-6 reversal breaks that shortcut. **Stability risk.** A cyclic graph could keep processing the same seed indefinitely. Restrict version one to a depth-two tree.

**Pairings.** Borrowed Noon could change how quickly a fork forgets. The Last Map could make an exit mark transferable knowledge.

**Three minutes · Four sleeping ponds.** Start with wind 0 and bare forks. Each pond opens at two seeds. Watch the root recoil on the third arrival, then decide which child's experience to preserve through the gust. The untouched meadow wakes three ponds. Wake all four for a complete restoration. Show excess seeds lying in already open ponds. Offer a return to just before the gust.

**Complexity · Low.** Three tiny queues and a two-leg path animation.

## 2 · Borrowed Noon

**Law.** One place can live through two moments in a beat only if a neighbour gives up its own moment.

**Rules.** Three flowers A–B–C have local phases 0 bud, 1 swelling, 2 open, 3 dispersing. Each normally advances one phase modulo four. A loan moves one tick from a donor to an adjacent recipient before growth. Apply all tick counts simultaneously. Only the final phase matters to the moth arriving after growth. It tries the first flower in its itinerary pair, then the second. It visits at most one open flower and otherwise leaves. A visit adds one fruit without resetting phase.

**State.** Three phases, three fruit counts, remaining loans, beat, ordered itinerary and missed visits.

**Three interventions.** Lend either outer flower's tick to the centre. Lend the centre's tick to either outer flower. Reverse the visiting order of this beat's pair. Each costs one edit, including a reversal that changes no outcome. Waiting leaves normal clocks and visiting order intact.

**What players see.** Each stem carries a four-position sun dial. A bright tick travels between plants, one shadow stops and another races. A skipped bloom flashes briefly under the passing moth.

**Surprise.** A plant can be held open for consecutive moths by donating its tick. Pushing it faster can make it flower and close before a moth arrives.

**Boredom risk.** Repeated visits to one lane reward permanently freezing one flower. Rotate the visiting pairs. **Stability risk.** Reprocessing a recipient's extra tick could create a chain of loans. Compute the vector once and cap it at two ticks per site.

**Pairings.** The Meadow That Flinches could learn on local beats. The Second Skin could inherit the phase in which its parent last found shelter.

**Three minutes · The short orchard.** Start at phases 1,0,3. Six moths try AB, BC, CA, AB, BC, CA in order. Spend up to three edits. Get fruit on every plant and feed at least five moths. The optional perfect garden has two fruits on each stem. At the end, return to the first missed moth and try slowing the plant that opened too early.

**Complexity · Low.** Three phase wheels, integer tick transfers and an ordered visitor choice.

## 3 · The Weight of Witnesses

**Law.** A stone falls up or down according to the parity of the eyes watching its colour.

**Rules.** Each of three vertical shafts has cells 0–4 from floor to ceiling and one sealed stone. An eye watches every stone of its current colour within one shaft of its own position, including its own shaft. Even watcher count moves a stone down one cell, odd moves it up one. Clamp at the ends. A stone resting at either end is free to leave next beat. All eyes sample before any movement. At the end of beats 3 and 6, occupied sockets ring once and record colour and end.

**State.** Shaft colours, heights, eye positions, tuned colours, open flags and ring log.

**Three interventions.** Shift one eye one shaft. Retune an eye between amber and blue. Open or close one eye. Eyes may overlap.

**What players see.** Thin light cones meet coloured facets. Two overlapping cones extinguish the lift glyph. Stones ease toward the ceiling or floor with a short trail.

**Surprise.** Adding a second observer drops exactly the stones the first eye raised. Two amber stones can travel in opposite directions while one eye covers both.

**Boredom risk.** With one colour and one eye, the optimum is often to leave it centred. **Stability risk.** Moving eyes with the stones could cause gravity to chatter within one beat. Lock visibility through movement.

**Pairings.** The Last Map could spend sightings to activate eyes. The Fold Orchard could cast lifted stones into holes in the other plane.

**Three minutes · Bells under the sky.** Place amber, blue, amber at heights 2,2,2. Open amber eyes on the outer shafts. First ring both amber ceiling bells and the blue floor bell on beat 3. On beat 6 try to ring the left floor and right ceiling together. The left stone cannot cross four cells in the three beats between rings, so at least one of its two bells must be sacrificed. Show both deadlines before play. Score distinct requested bells out of five. The performance succeeds with four requested bells, including both final bells.

**Complexity · Low.** Parity, three bounded heights and readable sight lines.

## 4 · The Last Map

**Law.** Knowing a route is a physical possession that leaves its owner when used.

**Rules.** Three docks A, B and C form a triangle. Each edge has one unique chart. A traveller can cross only from the dock holding that chart. After crossing, the chart stays at the destination and the traveller departs. Each beat one visitor requests a direct crossing. An impossible request waits at its origin until the end of the following beat, then expires. Resolve requests oldest first with at most one crossing per edge per beat. Promised charts move together after reservations.

**State.** Owner endpoint per chart, up to two pending request records with arrival beats, sealed edge for this beat and completed journeys.

**Three interventions.** Courier one chart to its opposite endpoint. Seal one edge for this beat to reserve its chart. Exchange the destinations of two waiting requests, including the new arrival, if both resulting journeys still join distinct docks. Keep original deadlines.

**What players see.** A single glowing scroll sails with a traveller. Empty docks have a hollow chart slot. A waiting traveller's lantern loses one of two flames.

**Surprise.** Turning away a traveller this beat can let two others exchange destinations next beat. A successful crossing can strand a queue of people on the side it just served.

**Boredom risk.** Unlimited couriers remove scarcity. Allow two interventions total. **Stability risk.** Processing a returned chart in the same beat permits unlimited back-and-forth crossings. Reserve from one snapshot.

**Pairings.** Parliament of Feet could route votes with charts. The Hinge Between Worlds could exchange ownership between two harbours.

**Three minutes · The departure library.** AB and AC start at A, BC at B. Requests are A→B, C→B, C→A, B→C, C→B, B→A. On beat 6 close the port after service. Rescue five visitors. Check where the three charts ended up before trying a branch that leaves A able to sail again.

**Complexity · Medium.** Request expiry, atomic reservations and the ownership animation.

## 5 · Parliament of Feet

**Law.** A crowd thinks by moving, and its footprints become the next crowd's voting rights.

**Rules.** Five settlements form a clockwise ring numbered 0–4. Each walker contributes one vote to its current settlement. Each settlement also counts one echo per walker that departed it last beat. Every walker simultaneously chooses the highest vote total among its own settlement and the two adjoining ones. A tie favours staying, then clockwise. Replace all echoes with this beat's departure counts. A closed link removes that neighbour from both endpoints' choices. Track distinct occupied sites after movement.

**State.** Five population counts, five echo counts, optional closed link, reversible tie direction, beat and visit masks.

**Three interventions.** Close one link for a beat. Silence one site's echo before voting. Reverse the tie direction across the ring for a beat. Three edits total.

**What players see.** Footprints remain glowing for one beat. A ring of tiny lanterns shows the total at each settlement. Walkers pause together and then move.

**Surprise.** An empty settlement can win an election through the footprints of people who just left. A player who silences a deserted site can prevent a return migration.

**Boredom risk.** Once all walkers meet, they can become immovable. End early on unanimous occupation with no stronger neighbouring echo, or offer a rewind. **Stability risk.** Cumulative echoes could inflate votes indefinitely. Replace the whole echo vector each beat. Its sum never exceeds population.

**Pairings.** The Last Map could restrict legal candidates. The Weight of Witnesses could use walkers as mobile observers.

**Three minutes · A city with no centre.** Start with populations 1,1,1,3,4 and no echoes. On beats 2, 4 and 6 light every occupied settlement's beacon. Keep at least three beacons lit at each census. Closing the link between 2 and 3 twice preserves settlements 1, 2 and 4. The untouched crowd loses the third beacon. Test whether the player feels finished too early once the crowd stabilises.

**Complexity · Low.** Two five-element vectors with parallel decisions. The harder task is showing simultaneous votes clearly.

## 6 · The Hinge Between Worlds

**Law.** Two separate universes can exchange a piece of their geography by swapping where roads lead.

**Rules.** Two four-site directed rings A and B normally send site i to i+1 modulo four in the same ring. One hinge at index h swaps the outgoing endpoints of Ah and Bh. If engaged, both travellers cross to the opposite ring. Each beat, every courier takes exactly one edge. A courier reaching its assigned destination is removed immediately. Sites have unlimited capacity. A parked courier skips one move and remains eligible for delivery at its current site.

**State.** Two fixed graphs, hinge index and engagement, courier IDs, locations, destinations and deliveries by beat.

**Three interventions.** Move the hinge one index either way, wrapping around. Toggle the hinge. Park one courier for one beat. Three edits total.

**What players see.** Two miniature orbiting islands share a stitched stretch of road. The threads physically cross when the hinge engages. Destination flags stay attached to couriers.

**Surprise.** Moving the hinge ahead of a courier can send it back into its original universe one beat after it escaped. An empty counterpart road still changes the other world's connectivity.

**Boredom risk.** Identical source and destination pairs turn the hinge into a single switch. **Stability risk.** Recursively resolving an arrival as a new departure can loop forever. Route all movement from a frozen pair of worlds.

**Pairings.** Borrowed Noon could delay departures on one side. The Fold Orchard could turn a missing destination into an opening on the other island.

**Three minutes · Two post offices.** Hinge 1 starts engaged. Launch A0→B3, B0→B2 and B2→A1. Deliver all three by beat 6. The first two approach the same hinge with opposite needs. Let the player watch the two routes cross and branch at the first unwanted crossing.

**Complexity · Medium.** Store both rings in one composite snapshot. No network clock or live second player is needed.

## 7 · The Unchosen Footpath

**Law.** A route abandoned by branching becomes solid ground in the new future only at the moment someone once used it.

**Rules.** A trail consists of six recorded end positions from one completed parent. At a fork after beat k, pin the parent's remaining positions as an immutable echo tape. On each subsequent beat t, only the echo cell for t is temporarily walkable over water. A walker may move one edge or wait, then sinks back to the last permanent landing if its final cell is water without that beat's echo. Leaving a fading echo is legal. Record the child's final post-rescue positions. A later branch inherits only its immediate parent's tape of actual positions.

**State.** Permanent landing mask, walker cell, last dry cell, six-position tape, fork boundary, phase offset initially zero and rescue count.

**Three interventions.** Step to a neighbour. Hold the echo by decrementing its offset by one. Skip ahead by incrementing the offset by one. Holding or skipping leaves the walker still. Use the adjusted index t+offset for this beat and later beats. Out-of-range indices yield no echo. Allow each offset edit once.

**What players see.** A translucent walker moves two beats ahead in a faint preview. Its current footprint crystallises beneath the live traveller. Return lines show the last dry landing.

**Surprise.** A failed journey can build a successful crossing for its successor. The abandoned position of a rescued walker contributes its actual landing, preventing phantom bridges through impossible moves.

**Boredom risk.** A single linear crossing rewards copying the parent. Give the child a different destination and a shortcut off the echo. **Stability risk.** Recursively following every ancestor makes replay depend on mutable saves. Pin a six-cell tape and version it with the replay inputs.

**Pairings.** The Meadow That Flinches could remember a ghost passage. Parliament of Feet could grant an abandoned path a brief voting echo.

**Three minutes · The road you left.** Five columns, three rows. Start at (0,1). Permanent land is the start, (1,1), (3,1), (4,1), (2,0) and (3,0). The authored tutorial tape comes from a founding journey over a temporary causeway (only that founding journey had it), ending beats 1–6 at (1,1), (2,1), (3,1), (4,1), (4,1), (4,1). Fork at the start. Reach the upper shrine at (2,0), then the eastern gate at (4,1) by beat 6. The echo at (2,1) lasts just long enough to step north. Returning by the same route fails. The dry eastern ledge at (3,0) makes a different return possible.

**Complexity · High.** Branch payloads must include the disclosed echo tape. Today's fork shares deliberately omit future actions. An explicit player opt-in is essential before revealing any part of a discarded future.

## 8 · The Fold Orchard

**Law.** Lifting a row of fruit into the third dimension turns its occupied length into the height of a single climbable tree.

**Rules.** Five ground cells in a row each hold either one flat fruit, one trunk of positive integer height, or nothing. Folding a maximal contiguous run of flat fruit consumes the run and makes a trunk of that length at the chosen endpoint. Unfolding a trunk of height h replaces it with h flat fruit, starting at its own cell and extending in the chosen direction. All other destination cells must be empty and in bounds. After the command a glider at a trunk can land on any other trunk whose horizontal distance is at most the departure height. The glider follows the nearest reachable trunk strictly to its right, if any. On flat or bare ground it waits.

**State.** Five typed cells, glider position, visited trunks and total material units. Flat fruit count plus sum of heights stays constant.

**Three interventions.** Fold a run toward either end. Unfold a trunk left or right. Slide one flat fruit one cell into an empty neighbour. A glider stays at its coordinate through construction.

**What players see.** A strip of fruit hinges upright, individual segments still visible. The tree's shadow marks the exact glide range.

**Surprise.** Raising a short tree can intercept a long glide and strand the animal on the new intermediate perch. Flattening that tree restores the route.

**Boredom risk.** If only the tallest tree matters, always fold the whole row. Require at least one intermediate landing. **Stability risk.** Overlapping unfolds can duplicate material. Validate the whole destination interval before committing it.

**Pairings.** The Weight of Witnesses could change which end counts as up. The Hinge Between Worlds could send a glide through a seam.

**Three minutes · A ladder made of lunch.** Start with flat fruit at 0 and 1, an empty cell at 2, a height-two trunk at 3 and a height-one trunk at 4. The glider starts at 0. Land at 2 and then 4 by beat 6. Fold 0–1 toward 0, unfold 3 to the left, then fold 2–3 toward 2. The glider reaches the middle trunk on beat 3 and the gate on beat 4. A single fruit may fold into a one-high trunk. Try unfolding before folding the first pair and inspect the merged run.

**Complexity · Medium.** A small reversible interval transform, validation and a projected height animation.

## 9 · The Second Skin

**Law.** A newborn inherits a defence against the last obstacle its parent failed to cross, and loses the defence that got its parent there.

**Rules.** A corridor has five coloured membranes numbered 1–5. A creature at position i attempts membrane i+1 once each beat. A matching skin passes. On mismatch it stays and is replaced at the end of the beat by one offspring with the blocked colour. The old skin vanishes. Reaching 5 ends that lineage's journey. A resting lineage skips both movement and replacement. A borrowed skin exchange occurs before attempts.

**State.** Membrane colours, two lineage positions, one of three skin colours per lineage, generation numbers and blocked-colour records. Two lineages may share a cell.

**Three interventions.** Exchange the two live skins. Rest one lineage for one beat. Swap two adjacent membranes, including ones already crossed. Three edits total.

**What players see.** Transparent discarded skins collect beside a barrier. A smaller successor climbs out wearing the colour of that barrier. A thread connects each successor to the prior generation.

**Surprise.** Rearranging a barrier that the leader has already crossed can change the leader's fate. It changes which skin the follower can lend back on the next beat.

**Boredom risk.** With identical starts the lineages synchronise and never need each other. **Stability risk.** Immediate offspring attempts remove every obstacle in a single beat. Each lineage receives exactly one attempt, with replacement at commit only.

**Pairings.** Borrowed Noon could separate generational rates. The Unchosen Footpath could preserve shed skins as temporary bridges.

**Three minutes · The moulting procession.** Membranes are red, blue, red, green, green. Start one red creature at 0 and one green at 1. Both must reach 5 by beat 8 with fewer than six replacements. Watch the first failed crossing produce a replacement. Preserve the lineage trails at the end.

**Complexity · Low.** Two finite-state lineages and a visual inheritance trail.

## 10 · The Guest Crown

**Law.** Sleeping in a house makes you its owner at dawn, and owners are forbidden to sleep under their own roofs.

**Rules.** Four houses A–D form a clockwise ring. Each has one bed and one owner. A family may own several houses. Each night every family applies to the first house it does not own, scanning clockwise from its current location inclusive. If it owns everything it stays outdoors. Resolve simultaneous applications by admitting the family with the most consecutive outdoor nights, then lowest ID. Rejected families stay at their old location outdoors. Admit winners, reset their outdoor streaks, and transfer ownership of occupied houses to the winners simultaneously. Other titles persist.

**State.** House owners, three family locations, outdoor streaks, total outdoor nights and a one-night exclusion mask.

**Three interventions.** Close one house before applications, so all applicants skip it. Reverse the scan direction for one family. Ferry one family to a chosen house before applications. Allow three interventions across six nights. Closures expire at dawn.

**What players see.** Roof pennants change to the guest's pattern at sunrise. A family sleeping outside lights a campfire. The oldest fire wins a disputed bed.

**Surprise.** A family that accumulates titles can become effectively homeless. Losing a house to a rival opens a place to sleep on the following night.

**Boredom risk.** Perfectly spaced families can circulate forever. Start with competing claims. **Stability risk.** Searching endlessly for an eligible bed when a family owns every open roof. Scan each roof at most once and show the rejected claim.

**Pairings.** Parliament of Feet could elect the direction of the nightly scan. The Last Map could turn a title into a transferable travel permit.

**Three minutes · The roofless king.** Begin with owners 1,1,1,2 at A–D. Families 1,2,3 start at A,D,A respectively. Without a command, families 2 and 3 both request A. Ferrying 3 to B separates those claims. Keep all 18 family-nights sheltered. Then try to end with at least one title per family. Show the pennants alongside the number of dry nights so players can see why more property is sometimes harmful.

**Complexity · Medium.** At most four roof checks per applicant, simultaneous conflict resolution and distinguishable ownership patterns.

## Selection

Scores are design judgements from 1 to 5, equally weighted. Simplicity measures the number of rules a player must carry. Comprehension measures whether the next effect is visible before a full explanation. Novelty is relative to this project's current mechanics. Replay measures alternate decisions worth trying. Emergence rewards situations where a later decision changes the value of an earlier one. These estimates need human playtests.

| Law | Simplicity | Novelty | Comprehension | Replay | Emergence | Total / 25 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| The Meadow That Flinches | 5 | 5 | 5 | 4 | 5 | 24 |
| Borrowed Noon | 5 | 4 | 4 | 5 | 5 | 23 |
| The Weight of Witnesses | 5 | 4 | 4 | 3 | 3 | 19 |
| The Last Map | 4 | 4 | 4 | 4 | 4 | 20 |
| Parliament of Feet | 4 | 4 | 3 | 3 | 5 | 19 |
| The Hinge Between Worlds | 4 | 4 | 4 | 4 | 4 | 20 |
| The Unchosen Footpath | 3 | 5 | 3 | 5 | 5 | 21 |
| The Fold Orchard | 4 | 5 | 4 | 3 | 3 | 19 |
| The Second Skin | 5 | 4 | 4 | 3 | 4 | 20 |
| The Guest Crown | 3 | 5 | 3 | 4 | 5 | 20 |

The meadow gets the first slot because the player can read its memory directly on the plant and see one decision propagate through two living things. Its main threat is becoming a predictable switch puzzle. Borrowed Noon is the stronger test of whether players enjoy changing a natural law. Its risk is that players may read a skipped bloom as a missed animation. The Unchosen Footpath has the most direct connection to existing timelines, but sharing it would change the promise that recipients learn nothing about the sender's later decisions.

## Original implementation plans for the two finalists

Build one isolated fixture first. Keep the existing river adapter, IDs, links and saves intact. Use the five law phases in [engine.ts](src/engine.ts), followed by event finalisation, objective evaluation and commit. Keep one event envelope per active law and put multiple affected sites in a typed, ordered payload. Keep cause IDs with the state changes they explain. Never use frame count, elapsed seconds or a model response to resolve a turn.

The river timeline and sharing adapters currently assume six turns and four river actions. Give the selected scenario its own revision, maximum turn count, strict command decoder and seed-plus-prefix replay fixture before exposing it in history. Reject unknown IDs, action fields, illegal edges, out-of-range indices, excess edits and mismatched versions. An optional content proposal must resolve to a known fixture with bounded numeric data. Ship authored fixtures only for the first test.

### Plan A · The Meadow That Flinches

1. **Model.** Define three fork IDs, two legal exits, four counters, a beat-6 gust and at most three edits. Carry the last two exit event IDs alongside each memory. A swap moves provenance with the marks. A clear removes both marks and records the clearing event.
2. **Resolve.** Intervention latches the edit. Environment computes old wind XOR scheduled gust XOR player reversal. Resources swaps or clears memory. Behaviour computes the root exit. Consequences reads that exit, resolves the selected child, appends both marks to a single new memory vector and increments one pond. Include root and child causes, the chosen side, the rule used and the old/new marks. An unvisited child retains its state.
3. **Present.** Put three hinged seedpods above four pools on one island. Tap the pennant to reverse, drag between child pods to swap, or brush the root to clear. Only illuminate the first path segment during preview. On landing let players trace a forced turn back to the two marks that made it happen.
4. **Verify.** Run the vectors below first. Branch at beat 5, reload without the parent, replay both continuations and compare state and ordered events. Test whether a fresh player can predict the third seed and later explain why the trade mattered. If most solve it by flipping wind until lucky, first improve the two-mark cue.

**Test notation.** Each character is a beat. A dash waits, W reverses, S swaps, E clears the root. Pond order is 0,1,2,3. Memories are root, left, right. The gust always happens on beat 6.

| Case | Input | Expected |
| --- | --- | --- |
| Cold start | Three waits | Landings 0,0,2. Root remembers 01. Left retains 00. Right remembers a single 0. |
| Forced exit | Memory 11, wind 1 | Exit 0 and retain 10. With memory 10 and wind 1 the exit is 1. |
| Untouched | Eight waits | Landings 0,0,2,1,0,3,3,1. Counts 3,2,1,2. Three open ponds. |
| Shared prefix | `-W---` | Landings 0,3,3,1,2. Memories 01,01,10. Wind 1. Two edits remain. |
| Delayed effect | `-W------` versus `-W---S--` | Both reach pond 0 on beat 6. On beat 7 the original reaches 0 and the swap reaches 1. Final counts 3,1,2,2 versus 2,2,2,2. |
| Independent solution | `---WW---` | Landings 0,0,2,3,1,3,2,1. All four open. |
| Invalid edit | A fourth non-wait command | Reject before consuming a seed or touching the snapshot. |
| Exhaustive | Every eight-beat string with at most three edits | 1,789 logs, 36 distinct final pond-count vectors, 31 logs open all four. Sum of pond counts equals beat at every cut. |

**Tuning decision.** Waiting already opens three ponds. Treat that as an observation outcome. Ask the player to wake the fourth after their first run. Give one free return to beat 5 and measure frustration. Keep the gust visible.

### Plan B · Borrowed Noon

1. **Model.** Define A, B, C, integer phases, fruit counts, the six ordered pairs, loan direction or order reversal, and edit count. The fixed graph has four legal directed edges. Represent waiting explicitly.
2. **Resolve.** Intervention validates a single command. Environment builds the tick vector and itinerary. Resources advances all three clocks from the same snapshot. Behaviour chooses the first eligible flower, checking only final phases. Consequences adds one fruit or one missed visit. Link the visit to the effective queue order and phase changes, including a donor that stayed open.
3. **Present.** Drag a sun bead from donor to neighbour. Tap the moth's approach arc to reverse priority. A stopped dial shows a held petal. A two-step arc leaves a trace through any skipped phase. Pause at the final phase before the moth chooses. In reduced motion, show tick counts and a crossed bloom symbol instead of the sweep.
4. **Verify.** Compare every prefix with a replay under a different animation cadence. Ask new players to keep one bloom open for two visits and explain why speeding up can miss a visit. If they consistently miss the sampling rule, slow the pause before choosing. If reversing priority is rarely useful, remove it and retune the fixture before shipping.

**Test notation.** AB sends one tick from A to B. R reverses the current itinerary. A dash waits. Triples are in ABC order. A dash in a visit sequence is a miss.

| Case | Input | Expected |
| --- | --- | --- |
| Untouched | Six waits | Phases 210, 321, 032, 103, 210, 321. Visits A,B,C,–,–,–. Fruit 1,1,1 and three misses. |
| Hold open | Phases 2,0,0. Pair AB. Command AB | Ticks 0,2,1. Final phases 2,2,1. A is still open and wins the tie. |
| Skip bloom | Phases 0,1,3. Pair AB. Command AB | Final phases 0,3,0. The moth leaves despite B passing through phase 2. |
| Priority | Phases 1,1,0. Pair AB. Wait versus R | Both reach 2,2,1. Wait awards A, reversal awards B. Next beat uses its authored pair. |
| Balanced orchard | Wait, wait, AB, CB, CB, wait | Phases 210, 321, 302, 022, 102, 213. Visits A,B,C,B,C,A. Fruit 2,2,2. |
| Branch | After two waits, use BA, BC, BA, wait | Same fruit 2,2,2 via a different phase history. Parent retains its own original turn records. |
| Invalid transfer | AC, AA, two edits together or a fourth edit | Reject atomically. No clocks advance. |
| Exhaustive | Every six-beat string over wait, AB, BA, BC, CB, R with at most three edits | 2,906 logs, 39 distinct fruit vectors, 1,372 fruit all plants, 218 also feed five or more moths, two finish 2,2,2. Every beat allocates exactly three ticks. Fruit plus misses equals elapsed beats. |

**Tuning decision.** A perfect orchard is a poor opening goal. Feeding all three plants is approachable, including by waiting. Use five fed moths with all three plants bearing fruit as the first deliberate challenge. Let players discover the balanced orchard themselves.

## Build and verification

Open [Worlds](worlds.html) after building the project. Each experiment has a manual preview, committed beats and an inspectable timeline. The pairings above remain future design ideas. The art and pacing notes are playtest targets.

The shipped trials adjust four targets or starting conditions. The second Last Map request uses C→B so an exchange can change an outcome. The Guest Crown requires every family to sleep indoors each night. The Weight of Witnesses requires both final targets among its four rings. The Second Skin requires fewer than six moults. Waiting through every turn now misses the objective in all ten worlds.

[Chronicle tests](test/chronicle.test.js) exercise every winning path, no-intervention controls, forks at each playable boundary, malformed history imports and all three sharing modes. The exhaustive meadow and [orchard tests](test/garden.test.js) count command histories, including redundant edits. Human comprehension, replay interest and pacing still need player testing.
