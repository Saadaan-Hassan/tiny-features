# Tiny Futures: The Reality Engine

**Project design baseline · First playable design · Playtest targets are provisional**

Tiny Futures is a browser-first game about watching a small world live under its own rules, changing one of those rules, and finding out who benefits. A first visit should deliver a living scene in five seconds, an understandable intervention in thirty seconds, and a complete outcome within three minutes of ordinary unpaused play. The player can send someone the actual experiment and meet them in a different version of its history.

The first playable, **The Two Arrivals**, takes place in a shallow, translucent basin. Two colonies of bell-shaped looms grow shelter. Sailbacks cross the basin in search of it. The player can turn the current inside a small patch of the basin. The same current carries what the looms grow with and what tears them apart.

The prototype tests whether changing a local law feels like an experiment worth repeating. Advance the design if players can explain an unexpected outcome and want to try a different decision. The mechanics, timings, and UI below are design specifications for the first build. The timing and engagement targets require playtesting.

## 1. Central gameplay loop

1. **Observe.** Follow something moving through the basin and notice what it is about to reach.
2. **Hypothesize.** See the next few packets and the condition of both banks. Decide what one change could make possible.
3. **Intervene.** Turn the current at the seam, or let the existing direction stand.
4. **Read the consequences.** See the physical change immediately, the loom respond on contact, and a Sailback choose a route later.
5. **Compare.** Inspect a pivotal event, branch from before it, and see what crosses over from the original outcome.

A single playthrough includes observation and making a decision under incomplete understanding. The first replay is where the player puts a causal explanation to work. Doing nothing is a valid experiment and has a reproducible outcome.

## 2. Most distinctive mechanic

**Turn a local law and let the world live with it.** A seam in the basin has one editable property, the direction of drift inside it. Parts of the basin beyond the seam have their own fixed channels. Touch either exit arrow to turn every subsequent loose packet passing through the seam toward that exit. The law persists across pulses and applies to both cargo types. Anchored looms stay in place and Sailbacks swim under their own power along their arrival routes.

A turn can feel right for the loose amber fibre on screen and become costly when the dark grit behind it enters the same water. The player changes the conditions under which organisms act. Each organism still follows its own simple rules.

The visible arrow and moving particles answer what changed. A loom unfurling or retracting answers what arrived. A Sailback changing course answers what the loom's condition meant. Those three cues are the payoff of the mechanic. If players consistently see the seam as a switch between two counters, improve the spatial behaviour and presentation before adding editable laws.

## 3. The first thirty seconds

| Time from opening | What the player sees and does |
| --- | --- |
| 0–5 seconds | The entire basin fits on screen. The looms pulse, a Sailback passes along the outer rim, and water moves through the fork. The start state and world render without a sign-in or a loading interstitial. |
| 5–12 seconds | One amber fibre approaches the seam. A short line reads “Turn the current.” Both exits are tappable, with the default pointing to Bellbank. The immediate goal appears near the rim as “Help both Sailbacks find shelter.” |
| By 25 seconds | The first tap sets the opening direction and sends the first packet through. If the player watches, the first pulse launches in the default direction 20 seconds after the basin becomes visible. |
| By 30 seconds | The fibre has landed and a strand has grown at its destination. Bellbank opens a visible arch if it receives the fibre. The Hollow grows its first strand if it receives it. The next pulse icon is visible, and the player can turn or hold the seam for that pulse. |

Use a miniature stage with a close, slightly elevated view, tactile looms, and a silhouette unique to each bank. Amber fibres are curved and grit is angular, with readable differences in colour, shape, and motion. The two exits are usable by touch and keyboard with visible focus. The scene is silent by default. Reduced motion retains state transitions and an optional short event caption. Motion that precedes the first pulse can animate life in the basin without committing a gameplay event.

## 4. A complete three-minute scenario

### The Two Arrivals

**Goal** · Give both Sailbacks safe passage. The first approaches Bellbank. The second approaches the Hollow.

**Setup** · Bellbank begins with one strand and the Hollow with zero. Both are unsilted. The seam points to Bellbank until the player chooses otherwise. The initial choice is free. After the first launch, the player has two effective reversals for the rest of the run. The level is a fixed experiment with a visible sequence of incoming material.

**Rules**

- Each pulse launches one packet into the seam and the committed direction sends it to one bank. An amber fibre adds a strand to an unsilted loom, to a maximum of three. At capacity, the extra fibre visibly washes out.
- Grit removes one strand from an unsilted bank that has at least one. Grit arriving at an already empty bank silts it for the remainder of the run. A bank that loses its last strand remains unsilted until another grit packet reaches it. In a silted bank, later material visibly passes over the buried bed and has no effect.
- A bank with two or three strands is woven and offers shelter. On an arrival pulse, the loom responds first. The Sailback takes shelter at its nearer bank if woven, crosses to the other bank if only that bank is woven, or drifts past the basin if neither is woven. Sheltering mends its sail and it departs, so a later silt event affects the habitat and future arrivals.
- After the first launch, a new direction is queued for the next pulse and can be cancelled until that pulse launches. A queued change takes effect and spends one reversal at launch. Holding direction is free. Queued input and reversals remaining are visible at the seam. Pause holds the pulse clock and allows inspection and planning.

| Pulse | Time since first launch | Packet | Arrival |
| --- | --- | --- | --- |
| 1 | 0 s | Fibre | |
| 2 | 12 s | Fibre | |
| 3 | 24 s | Fibre | |
| 4 | 36 s | Grit | |
| 5 | 48 s | Grit | First Sailback approaches Bellbank |
| 6 | 60 s | Fibre | |
| 7 | 72 s | Fibre | |
| 8 | 84 s | Grit | Second Sailback approaches the Hollow |
| 9 | 96 s | Fibre | |
| 10 | 108 s | Fibre | |

Show the next three packets near the intake and upcoming arrivals as rim markers. The full ten-pulse strip and its arrival markers are available from the intake for planning while paused. On a chosen arrival pulse, the loom changes before the Sailback moves. Both beats resolve visually within two seconds. Silt, if any, stays visible as a patch of opaque sediment.

At normal speed the last pulse resolves within 135 seconds of opening if the scene appears within five seconds and the first pulse launches automatically. Leave the rest of the three-minute window for reading the outcome and starting a branch. After the second Sailback departs, use the last two pulses to show whether the habitat recovers. Once the reversal budget is spent, a player may reveal through the next arrival or ending without waiting, with the decisive events still shown in order.

### Reference routes

Each letter is the destination of the corresponding pulse. **B** means Bellbank and **H** means the Hollow. These routes are for implementation and playtest setup. Keep them out of onboarding.

| Approach | Pulses 1–10 | First and second Sailbacks | Final habitat |
| --- | --- | --- | --- |
| Hold the default | `BBBBBBBBBB` | First drifts past. Second crosses to Bellbank. | Bellbank has three strands. The Hollow is empty and unsilted. |
| Send the first grit to the empty Hollow, then return to Bellbank | `BBB H BBBBBB` | Both shelter at Bellbank. | Bellbank has three strands. The Hollow is silted. |
| Give the first two fibres to the Hollow, then route to Bellbank | `HH BBBBBBBB` | Both shelter at the Hollow. | Bellbank has three strands. The Hollow has two. |
| Send pulse 1 to Bellbank, pulses 2–7 to the Hollow, then return to Bellbank | `B HHHHHH BBB` | First shelters at Bellbank. Second shelters at the Hollow. | Bellbank has three strands. The Hollow has two. |

In the last route, by pulse 3 both banks have two strands. The grit at pulses 4 and 5 strips the Hollow without silting it. Bellbank shelters the first Sailback. Fibres at pulses 6 and 7 restore the Hollow. Turning before pulse 8 sends the last grit to Bellbank and leaves the Hollow woven for the second Sailback. The final fibres restore Bellbank.

Enumerating the 92 legal direction sequences under these rules yields 49 that shelter both Sailbacks. One shelters each at its nearer bank and finishes with both banks woven. Treat that as an optional discovery. Both getting through is the first-play goal. Enumeration checks the availability of outcomes. It gives no evidence about which decisions players will find while watching the world.

## 5. Five additional scenario concepts

These are candidate scenarios for after the first playable earns another build. Each should inherit a readable interaction and add one consequence to investigate.

| Scenario | Experiment | Emergent consequence |
| --- | --- | --- |
| **The Ridge That Floats** | Move one boundary between rising and falling drift. Loose shell plates float on one side and settle on the other. | Plates caught by an anchored colony become a bridge. A new bridge lets travellers cross, but shades the colony that supports it. Which crossings survive depends on plate order and where the boundary lies. |
| **The Cold Bell** | Move a cold patch through a settlement of mobile looms. Warmth speeds weaving and depletes the stored fibres that maintain their bodies. | A cluster that takes longer to complete its first arch can still be the only one ready when grit arrives. The slow cluster grows into an alternative settlement through the looms' repeated decisions to stop at intact arches. |
| **The Water Next Door** | Open a shared channel between two basins during one pulse. Each basin follows its own drift rules. | Silt that clogs a nursery in one basin can serve as the bed for looms in the other. Exporting it saves one bank and can divert the receiving basin's travellers toward a new settlement. Use explicit one-way transfers per pulse. |
| **The Late Crossing** | Put one island inside a slower patch. Its looms update once every two global pulses while packets and travellers outside keep their original rhythm. | A fibre and then a grit packet may reach the island before its loom updates. Their arrival order survives in a visible queue. A Sailback can miss an arch that forms one global pulse later. |
| **A Note Across the Fork** | Branch a basin and let one timeline send a single crossing signal into a later pulse of its sibling. | A Sailback uses the signal to change which route it tries first. Wet or blocked banks still decide whether it finds shelter, so past success elsewhere can mislead it. Signals move only forward in global pulse order. |

## 6. Meaningful player interventions

- **Choose the opening direction.** Start building a shelter at the nearer bank, or invest early in the empty one.
- **Turn the seam for a future pulse.** Choose which habitat absorbs a hazard and which gets the next stretch of useful material. The next packet matters, and so does what follows while the rule stays committed.
- **Hold the current.** Let an intact loom take a hit to protect the other bank, or let an empty bank silt to spare a nearer refuge. An unused reversal preserves a later option.
- **Branch from a decision.** Revisit the same world state and change the upcoming action. Pause, inspect, and reveal are observation controls and leave the simulated world state intact.

Reserve further interventions for later scenarios. A movable law boundary is a candidate because the player can watch materials behave differently on opposite sides. Spawning organisms, directly moving travellers, or feeding individual looms would make this scenario's indirect decisions less meaningful.

## 7. Interacting simulation systems

| System | Reads | Produces |
| --- | --- | --- |
| Source and drift | Authored pulse schedule and active direction | A packet delivered to a bank |
| Loom and sediment | Delivered packet, strand count, silt state | Growth, fraying, burial, and shelter availability |
| Sailback behaviour | Arrival phase, nearest bank, current shelter availability | Near shelter, a detour, or a missed crossing |
| Observation | Committed decisions and resolved events | Highlights and plain-language explanations on the basin |

The useful chain is **direction → delivery → habitat → behaviour**. Fibre and grit compete through the same physical law. Habitat capacity makes a delivered fibre worth less at a full bank. Silt can permanently remove a possible destination. A Sailback changes route because of the shelter it can use at arrival. These interactions generate all the scenario's outcomes. The authored schedule supplies the conditions and arrival deadlines.

The prototype runs without random gameplay outcomes. Future seeded worlds may vary geography and initial conditions. Every playable result must still be traceable through committed rules and state changes. LLM output plays no part in resolving a pulse.

## 8. Progression and experimentation incentives

The first reward is a legible ending and a question about a specific choice. The ending shows where the two Sailbacks stopped, the final state of the banks, and one observed cause to revisit. For example, highlight the buried Hollow and offer to return to before the first grit arrived. Keep the final basin visible while the player reads the record.

Later, an optional field journal can record phenomena the player has actually produced, such as a detour, a burial, or regrowth before an arrival. A journal entry may include the playable world that demonstrated it. Later scenarios should introduce a new decision or relationship, with basic observation and branching available from the first link. Progress depends on what a player notices or tries, with no need for experience levels, currencies, or repeated runs to earn another rule.

## 9. Failure and success conditions

- **Both sheltered.** The first-play goal is met whether the Sailbacks share a bank or use different ones. Record final habitat independently so the player can see the costs and alternatives.
- **One sheltered.** Show the missed crossing and the loom condition when it happened. The rest of the scenario runs, including the second arrival if the first one missed.
- **Neither sheltered.** Both Sailbacks drift onward and the final basin remains available to inspect. Replay can start from the same conditions.

The run ends after the tenth pulse. Detours, silt, and strands that regrow too late are outcomes with explanations. Avoid grades that make sacrificing a bank seem like an incorrect way to learn. Also avoid hiding a clear missed goal behind flavour text. Ask “Can both take the nearer bank?” only as an optional challenge after the ordinary objective is clear.

## 10. Timeline branching and replay

A timeline is an initial world, an ordered log of effective direction choices, and the last resolved pulse. A replay applies that log on the same schedule. A branch keeps the source snapshot and its decision history, then takes new inputs for the remaining pulses. The reversal budget and spent turns travel with that history. Branching spends no extra turns and restores no spent turns.

For the first playable, offer replay from the opening, continuation from a shared unfinished run, and a fork just before the first grit once a run reaches the end of pulse 3. When a branch ends, show its result beside the parent record as a compact comparison of Sailback routes and final banks. If the parent is unfinished, show the recorded outcome through its last pulse. Start-over uses an empty decision log. Keep the parent intact through repeated replays. Show the fork point and highlight the first different event so players can relate the changed action to the outcome.

Arbitrary rewind and worlds that send signals across branches can follow once players understand the simpler history model. Camera motion, ambient movement, and wall-clock delays are presentation state. A world at a pulse boundary is exactly reproducible from its log.

## 11. Organic social sharing

At an ending or during a paused run, **Copy world link** produces a URL for the actual state and its recorded path. If a pulse is landing, capture the newly resolved boundary after the landing. Opening the link loads the basin at that boundary and pauses there. An incoming viewer can inspect it, replay its history, continue if pulses remain, or fork at the same landmark available to the original player.

The object worth sending is an invitation such as “I buried the Hollow to get both through. What would you do before the grit?” The sender can add a question in their normal messaging app. A recipient who finds a different result can send back their branch as another playable link. A link and its visible state carry the context for someone coming in cold. The same replay and branching affordances work for players who never share.

Use a small, versioned URL fragment for the prototype. Encode the scenario revision, resolved pulse, and effective direction changes through that pulse, including the opening choice. Keep name, identity, and free text out of the payload. A returned link needs only its own path to reconstruct its world. In-run comparisons can retain the source path locally for that session.

## 12. Minimal first prototype

Build one browser entry point with one basin, one seam, one repeatable scenario, and one loop from the ending back to the first grit. Treat the world as the main interface. A small pulse strip, two exit controls, pause, and an ending card supply the feedback the world cannot convey alone. Use original layered shapes, translucent water, directional flow, and distinct silhouettes for looms, grit, fibres, and Sailbacks. The game needs a readable scene before it needs a large art pipeline.

- **Playable core.** Ship all ten pulses, both arrival decisions, the two-reversal limit, and all three shelter counts. Include the default run as a useful control.
- **Observation.** Let a player inspect each bank and the next three packets, access the full schedule, and inspect a consequential event such as a detour or silting. Show that the event resulted from the current world state.
- **Replay and sharing.** Include restart, replay, the pulse-3 fork, and an account-free share link that works in a fresh browser session. Preserve the original route during a comparison.
- **Input and pacing.** Make the core flow usable on a phone and by keyboard. A hidden tab suspends the local clock. Resuming a visible tab continues from the same pulse without a burst of overdue pulses.

Use a small pure simulation module with integer state and a function that resolves one pulse. The pulse order is commit direction, deliver packet, update bank and shelter, resolve a scheduled Sailback, then emit ordered events. Launch latches the command for that pulse. The scene animates the result while changes to the next pulse may be queued. The renderer reads events and never determines gameplay outcomes. A TypeScript browser module with SVG or Canvas for the basin and ordinary HTML controls is sufficient. Choose the renderer in a readability spike.

Derive snapshots by stepping from the immutable initial state. The ten-pulse run can keep every snapshot in memory. Use the URL's scenario revision to choose the matching archived rule and schedule data. Validate decoded input size, schema and revision, direction values, unique increasing pulse indices, cut boundary, and reversal count before replay. An invalid or unavailable revision opens a clear fallback with an option to start a fresh world. A pending direction preview becomes shareable history only once a pulse uses it. No server simulation or sign-in is needed.

## 13. Explicit exclusions from the first prototype

- Procedural world generation, scenario editors, and LLM-generated game content.
- A second playable world, emergent politics, evolution, or a general-purpose physics engine.
- Editable time rates, cross-world transfers, and communication between timelines.
- Full timeline browsing, collaborative editing, live multiplayer, accounts, feeds, and leaderboards.
- A progression economy, inventory, construction mode, tutorial campaign, and native apps.

## 14. Technical and gameplay risks

| Risk | What would reveal it | Response |
| --- | --- | --- |
| The player watches a timer between two obvious clicks. | Players commit both turns early, wait for the end, and show little interest in the second arrival. | Shorten or compress quiet stretches. Test whether the habitat recovery still earns its screen time. |
| The interaction feels like sorting two packet types. | Players describe permanent “good” and “bad” destinations and ignore the loom or Sailback when explaining decisions. | Show why taking a hit can keep a bank usable and why overflow is wasteful. If the chains are still uninteresting, redesign this mechanic before introducing a second law. |
| Silting an empty bank is a universal strategy. | Players discover the dumping route once and use it whenever offered a branch. | Keep the consequence legible and test whether the alternative habitat or nearer arrivals matter to them. If the sacrifice is always acceptable, change the stakes in a follow-up scenario. |
| The two-reversal limit turns the world into a brittle puzzle. | Players feel they must memorise the optional split-shelter route, or learn nothing when they miss it. | Keep the base objective broad. Compare with an unrestricted condition. Remove the cap if it only produces retries for input timing. |
| Failure appears authored or arbitrary. | Players predict a Sailback's choice using a previous state or blame a cutscene for the detour. | Animate loom state changes before travel and expose the event rule at that spot. Replay the same history while paused. |
| The scenario is an engaging one-off with no reason to replay. | Players can explain everything after one run and make the same choice on restart. | Use a second configuration of the same rules as a later test. Continue only if the decision and discoveries transfer across configurations. |
| Shared worlds drift across builds or devices. | The same link yields a different bank state, animation timing changes recorded input, or a patch silently remaps outcomes. | Replay against immutable scenario revisions, keep input keyed to pulses, and compare full state and event sequences across browser sessions. |
| The stage looks alive but hides the mechanics on phones. | Players miss the fork, mistake grit for fibre, or cannot see a traveller's change of route at a glance. | Simplify visual layers and test with touch, sound off, and reduced motion before polishing animation. |

## 15. How to test whether it is entertaining

1. **Check the rules before recruiting.** Enumerate the 92 legal routes against the scenario fixture, verify the four reference routes, and retain counts of missed and sheltered arrivals and final habitats. Compare a full replay with a run resumed from a pulse-3 snapshot. Use ties and edge cases where grit removes the last strand, grit hits an empty bank, and an arrival follows a change to shelter on the same pulse.
2. **Run a cold-link test.** Give 8–12 new players the URL without instructions, with a mix of phones and desktops. Track first visible world, first deliberate turn, actual initial outcome, and when players identify the ending. Design gates are a usable basin in five seconds on the chosen test devices and connection, at least three quarters making a deliberate turn by thirty seconds, and at least three quarters reaching and recognising an ending within three minutes without prompting. Record time spent voluntarily paused separately.
3. **Test causal understanding after play.** Before opening the event explanation, ask each player to point at what changed a Sailback's route and predict one different choice. Count an explanation that connects routed material, current loom state, and travel. Target at least two thirds without giving them the vocabulary. Capture surprises in the player's own words.
4. **Measure voluntary experiments.** Offer restart and branch as ordinary ending controls and watch whether players choose either without being asked. A promising first signal is at least half starting a second path and at least a third changing a decision for a reason they can describe. Measure the action and the reason. A high replay count driven by confusion or input mistakes fails this check.
5. **Compare the pressure from the cap.** In a follow-up, randomly assign the two-reversal version and an unrestricted version with the same schedule and presentation. Compare time spent waiting, causal predictions, range of approaches, and voluntary branches. Keep the cap only if it creates decisions players can describe and prefer to revisit.
6. **Test sharing across pairs.** Ask at least four senders to share from the game, including one unfinished run. Open the links in fresh sessions. Verify every world matches the source at the cut. At least three recipients should be able to explain the situation and deliberately continue or branch with no live coaching. Record who wants to send a response after that.

These thresholds are early product gates for small qualitative samples. If players see the changes, can explain them, and still prefer to stop after one run, the core experiment needs redesign before the project expands.
