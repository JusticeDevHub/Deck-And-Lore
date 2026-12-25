# Deck & Lore Playtest Table

A full-screen tabletop card playtester with multiple game options. Use the **Game** selector to switch between **Deck & Lore** (the main 12-deck game), **Prototype 1** (the previous enabled deck pool), and **Tarot & Poker**. Each game has its own saved table and draw piles. Draw cards face down onto the board, then drag, flip, or remove them. Face-down cards show only the card back design. Drag empty board space with the mouse or one finger on touchscreens to pan, and use the mouse wheel or a two-finger pinch to zoom. Clicking **Add character** enters character placement mode: a ghost token and instruction banner appear, clicking/tapping the board spawns the token at that point (respecting grid snap), and dragging empty space pans the board. Cancel character placement with the banner's Cancel button, Esc, right-click, or the dock's Cancel spawn button.

The main **Deck & Lore** game has 12 decks and 265 cards: five Story Sentence decks (**Task, Mythic, Source, Purpose, Price**, 20 each), **Road Scenario** (40, combining the 20 existing Road Scenes with 20 matching scenarios), **Attribute** (5), **Attribute Talents** (20), **Weapons** (30), **Abilities** (30), and two Oracle decks (**Event** and **Focus**, 20 each). **Prototype 1** keeps its previous enabled decks in `data/decks.json`.

The **Dice** control rolls 1–12 dice with d4, d6, d8, d10, d12, d20, or d100 sides. It defaults to 2d6 and shows an animated roll, individual results, the total, the possible minimum and maximum, and the total's percentage of that range. Click **Shake again** repeatedly to reshuffle only the dice still moving; after a pause, the remaining dice settle from left to right.

The **Draw set** control draws linked decks together and places their cards on the board in reading order. Presets appear when their decks are enabled in the current game and include **Character Attributes** (random +2, +1, and −1 from three distinct Attribute Talents attributes, consuming those cards), **Complete Story Sentence** (Task + Mythic + Source + Purpose + Price), **Apparent Quest** (Task + Mythic + Source + Purpose), **Story Opening** (Task + Mythic + Source), **Character Bond** (Relationship + History), and Story Oracle options such as **Event + Focus**. Story and Character Attributes presets draw one set. The custom set builder can draw from any two or more decks in a chosen order. **Sets per draw** applies to multi-set presets and custom sets, allowing up to four complete sets at once; every selected deck must have enough cards remaining.

The **Find card** control searches every remaining card in the active game by name or description and offers live suggestions. Selecting a suggestion starts the board-placement interaction; placing the card puts it face up on the field and removes it from its draw pile. Cancelling placement leaves the card in its deck.

The **Story Sentence** system uses five 20-card decks of literal sentence fragments. Read them from left to right:

> **Task + Mythic + Source + Purpose + Price**

A Task begins “The group must destroy the,” “The group must recover the,” or another action. Mythic supplies the target, such as “Rune,” “Song,” or “Talisman.” Source continues “of the Dying God,” “of the Grand Wizard,” or another legendary figure. Purpose supplies an apparent outcome beginning “to” and ending with a comma. Price supplies an independent cost beginning “but” and ending the sentence.

For example:

> **The group must destroy the** + **Rune** + **of the Dying God** + **to restore the balance,** + **but someone must confess a buried truth.**

Read together:

> The group must destroy the Rune of the Dying God to restore the balance, but someone must confess a buried truth.

Source can identify the Mythic's creator, guardian, master, subject, or origin rather than its literal owner. Purpose states what the group currently believes the Task will accomplish; it is not guaranteed truth. Price cards work independently of every other deck and avoid required roles such as “the rightful heir” or “its bearer.” Play establishes whose truth, which enemy, what sacrifice, or why the Price matters.

**Complete Story Sentence** draws all five fragments at once. **Apparent Quest** omits Price so it can be discovered later. **Story Opening** draws only Task + Mythic + Source, leaving Purpose and Price to emerge during play. The group can also generate any missing fragment upfront.

The generated sentence is the apparent quest, not the ending. Players still discover the Mythic's nature, the Source's relationship to it, whether the Purpose is possible or desirable, how the Price applies, and whether to complete or change the Task. The optional **Location** deck supplies a place connected to the quest. **Opposition** introduces current resistance during Stages 3–5, and **Complication** changes the meaning of established facts at Stage 7 without prescribing the ending.

The five-card **Story Attributes** deck draws Strength, Dexterity, Intelligence, Perception, or Charisma as a narrative lens for the current scene, quest, or character dilemma. Each card supplies story concerns and a question without prescribing a solution or adding a roll modifier.

The Story Oracle decides what happens in the story rather than whether an action succeeds: Event describes what happens, Focus describes what is involved or affected, and Twist describes how or under what circumstances it happens. Interpret the cards as related ideas rather than necessarily as a literal sentence.

Deck & Lore decks are loaded from CSV files in `data/decks/` by the app; nothing is uploaded through the browser. Tarot & Poker loads `data/tarot-and-poker/tarot.csv` and `data/tarot-and-poker/poker.csv`: a standard 78-card Tarot deck (22 Major Arcana and 56 Minor Arcana) and a standard 52-card poker deck. Select either deck independently to draw or shuffle it.

The **Board settings** control opens a grid panel. Show or hide the grid, adjust its cell size from 20 to 200 pixels, and optionally snap cards and character tokens to grid intersections. Snapping is enabled by default and applies when cards are placed, when character placement points are chosen, and when items are dragged, including while the grid is hidden. The grid pans and zooms with the board. Grid settings are saved locally per game and are retained when resetting the table.

The starter library contains 39 decks and 635 cards: 10 cards in each of the twelve Stage decks; 10 **Road Challenge** cards; 20 **Road Scene** cards; 10 **Environment: Setting** cards and 10 **Environment: Feature** cards; 20 **Character Motives**; 20 cards in each hand-card tier: **Common**, **Rare**, and **Mythical**; 20 cards in each of the three Oracle decks; 20 cards in each of the eight Story Sentence and Story Support decks; 20 cards in each Character Bond, Weapons, and Physical Damage deck; 20 **Attribute Talents** cards; 30 cards each in the **Attribute Weapons** and **Abilities** decks; and 5 **Story Attributes** cards. Each attribute—Strength, Dexterity, Intelligence, Perception, and Charisma—has one −2, −1, +1, and +2 card with a plain description, ordinary usage examples, and a roll modifier. Every +1 card presents an ordered list of six abilities, while every +2 card presents an ordered list of six weapons. The dedicated Attribute Weapons and Abilities decks provide flavour descriptions without stats.

Every Stage card prints **Easy Challenge**, **Medium Challenge**, or **Hard Challenge**, followed by explicit success, reward, and failure instructions. The wave distribution is **Easy, Easy, Medium → Easy, Medium, Hard → Medium, Medium, Hard → Easy, Medium, Hard**. Any success earns one Rare card, subject to the limit of one Rare per stage.

During Stage 2, read the local's scene, acknowledgement, suspicion, and request first. Then **Generate a Destination**: use the landmark on the Stage 2 card, draw one card from each Environment deck, and keep the three destination cards together. The Setting supplies the broader location, and the Feature supplies a local detail. After generating the destination, each player reads their Motive's Call script aloud, then the party resolves the printed Easy Challenge.

During Stage 3, travel toward that same destination. Read the Stage card from top to bottom: draw and resolve one **Road Challenge** as a Medium Challenge, continue regardless of its outcome, then Generate the Mentor and follow the guidance and Mythical gift instructions. The Mentor offers guidance about the existing destination and departs after the gift. Move the Mentor's piece to **Home / Left Behind**, retaining its Identity and Motive for possible later use. Road Challenge cards are independent and do not instruct future draws.

The 20-card **Road Scenes** deck provides narrative sandbox spaces tied to the heroes. Each card presents a short story passage involving a hero's past, relationships, choices, or obligations, then ends with a question. Read the passage aloud and let the players decide which hero it concerns, how it connects to their story, and what happens next. Use these cards as narrative prompts alongside the story decks rather than as Medium Challenges.

**Generate a Character** references the Identity component currently being designed. Character Motives are included, but the app's **Add character** control only tracks a character's position on the board; it does not generate an Identity or attach a Motive automatically.

Players start with two Common hand cards. A successful challenge allows a Rare draw; a failed challenge costs the committed card. Mythical cards are exceptional milestone rewards.

Every deck is shuffled when a new game starts. **Reset** asks for confirmation, clears the current game's board and character tokens, selects its first deck, and shuffles all of its decks. Reloading the page restores each game's saved table and draw-pile order.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The current table and draw-pile state are saved in this browser.

## Add a deck

Add a UTF-8 CSV file to `data/decks/`. Its file name becomes the default deck name; for example, `17-my-new-deck.csv` appears as **My New Deck**. Deck files are read by the app on the server when it starts/builds. Deck names, groups, enabled state, and display order are defined in `data/decks.json`. Decks without a configuration entry are enabled by default and appear alphabetically in **Other Decks** after the configured groups.

Each deck CSV must have `name` and `front` columns. Optional `typeLabel`, `symbol`, `brandLabel`, and `accent` columns control card presentation; `red` is the supported accent value.

```csv
name,front
"The old road","Take the path everyone else avoids."
```

Fields may contain commas, quotes, and line breaks when quoted. A flipped card only shows the shared decorative back, not front text or card-specific information.
