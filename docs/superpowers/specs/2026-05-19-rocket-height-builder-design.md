# Rocket Height Builder Design

## Overview

Build a browser game where the player assembles 2D rockets from purchasable parts, launches them, and tries to clear altitude challenges under budget. The chosen direction is **Budget Height Race** with a **Blueprint Sim** visual style: crisp grid lines, technical readouts, simple illustrated parts, and playful arcade physics.

The game should feel like quick experimental engineering rather than a full orbital simulator. Players should be able to build, launch, read results, and tune a rocket within a short loop.

## Core Loop

1. Choose an altitude challenge with a fixed budget.
2. Buy and place rocket parts on a vertical blueprint assembly grid.
3. Review estimated cost, mass, thrust, drag, stability, and fuel.
4. Launch the rocket into a scrolling altitude scene.
5. Read the final report: max height, total cost, stability, fuel efficiency, and pass/fail.
6. Tune the design and launch again.

## Part System

The first playable version includes a small complete part set:

- Three nose cones with different cost, mass, and drag values.
- Three body or fuel sections with different fuel capacity, mass, and price.
- Three engines with different thrust, fuel burn, mass, and cost.
- Two fin types that improve stability at different mass and cost tradeoffs.
- One optional payload module that increases challenge difficulty and score potential.

Each part has structured stats:

- `cost`
- `mass`
- `drag`
- `thrust` when applicable
- `fuel` when applicable
- `stability` when applicable

The rocket is valid when it has at least one nose cone, one body or fuel section, and one engine. Fins and payloads are optional. The first version can use a vertical stack with left/right fin attachment slots, rather than freeform arbitrary shapes.

## Challenges

Challenges are altitude targets paired with budget limits. Initial examples:

- Reach 500m with $700.
- Reach 900m with $900.
- Reach 1200m with $1100.
- Reach 1500m while carrying the payload with $1400.

A challenge passes when the launched rocket reaches or exceeds the target altitude without exceeding the budget. Failed runs should still give useful telemetry so the player understands what to change.

## Physics Model

The launch simulation is arcade-style and deterministic enough to tune:

- Thrust increases upward velocity while fuel remains.
- Mass reduces acceleration.
- Drag increases with speed and total drag score.
- Fuel burns over time based on engine burn rate.
- Stability reduces lateral drift and tumble.
- Low stability creates wobble, sideways drift, and lost vertical efficiency.

The goal is readable cause and effect, not scientific precision. A player should be able to infer that stronger engines help height, heavier rockets need more thrust, sleeker parts reduce drag, and fins make unstable rockets fly straighter.

## Interface

The game is a single-screen browser app with two main modes.

### Build Mode

- Left panel: challenge selection and part catalog.
- Center: blueprint assembly grid with the rocket stack.
- Right panel: live stats, budget, validity messages, and launch button.

The visual style uses blueprint colors, fine grid lines, outlined parts, and compact telemetry. Controls should be direct and visible: click a part to add it, click a placed part to remove or replace it, and launch when the rocket is valid.

### Launch Mode

- Scrolling sky or altitude backdrop with the rocket centered vertically.
- Telemetry for altitude, speed, fuel, and stability.
- Result overlay when the rocket stops climbing or crashes.
- Tune/reset button to return to Build Mode with the same rocket.

## Data Flow

Part definitions, challenge definitions, and simulation constants should live in plain structured modules. The UI derives rocket totals from the current part list, then passes a launch-ready rocket model to the simulation.

Recommended boundaries:

- Part and challenge data: static configuration.
- Rocket calculations: pure functions for totals, validity, and budget.
- Simulation: update loop that consumes rocket stats and returns flight state over time.
- UI: build controls, launch view, telemetry, and result display.

## Testing

Focused tests should cover:

- Rocket total calculations from selected parts.
- Rocket validity rules.
- Challenge pass/fail logic.
- Simulation basics: thrust increases altitude, heavier rockets climb less, high drag reduces height, and better stability improves vertical efficiency.

Manual browser verification should confirm:

- The game loads.
- A valid rocket can be assembled.
- Budget and stats update as parts change.
- Launch mode runs and shows telemetry.
- Results report max height and pass/fail.

## Scope

In scope for the first implementation:

- New browser game project.
- Blueprint Sim visual direction.
- Part catalog, challenges, build mode, launch mode, and results.
- Focused calculation and simulation tests.
- Local dev server for playtesting.

Out of scope for the first implementation:

- Persistent saves.
- Online leaderboards.
- Complex freeform physics joints.
- Real orbital mechanics.
- Large upgrade trees.
