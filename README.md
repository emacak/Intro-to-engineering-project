# Hero Academy

Hero Academy is a superhero game for practicing coloring, two-finger movement, tracing, and typing.

## Open the app

Open `index.html` in a browser. The project includes p5.js, so the app can run without
an internet connection. For development, you can also use **Open with Live Server**
from VS Code.
Phone layouts include larger menu, typing, and coloring controls. The activities
support touch or mouse, and typing, tracing, and the patrol also support a keyboard.

## Live demo

1. Choose **Full screen**, then **Start Training**. Choose **Easy** for a shorter demo.
2. In **Color in the Lines**, paint inside the hero, then make a small mark outside the
   outline. Erase that mark to show how the accuracy score recovers.
3. In **Crush the Villain**, drag the gloves to the moving dots. The first glove stays attached.
   The drone pops as soon as the second glove reaches its dot.
4. In **Superhero Typing**, try a wrong letter, correct it with **DEL**, then finish the
   phrase to hear the success bell and move to the next star.

## Exercises

Hero Academy is designed for children practicing fine motor skills, with adult help
as needed. For a three-exercise demonstration, use these activities.

| Exercise | Skill practiced | Feedback |
| --- | --- | --- |
| Color in the Lines | Controlled strokes, hand–eye coordination, and adjusting movement to a boundary | Coverage and accuracy update as the player paints. A pixel mask identifies paint inside the outline. |
| Crush the Villain | Coordinating two fingers, or placing one at a time, on moving targets | A glove attaches when it reaches its dot. The second glove pops the drone and advances the capture count. |
| Trace the Signal | Guiding a finger or pointer through straight lines, curves, and direction changes | Ordered checkpoints update the path and percentage. Players can resume at the last highlighted point. |

Each exercise uses the same difficulty control and elapsed-time display. The clock
stops on completion, pauses while the tab is hidden, and starts over on a new attempt.
Time does not affect scores. The activities provide practice and in-game feedback.

Choose **Superhero Typing** to complete eight missions using the on-screen keys or a
physical keyboard. On Easy and Normal the next key lights up. Stars show mission progress. Correct
taps turn green, and incorrect taps turn red and play a sound.
The original Hero Academy theme starts after the first click, tap, or key press.
Each exercise has its own theme. The original theme plays in the menus.
Select **Test sound** below the game to play a chime and restore sound effects.
In **Settings**, turn theme music and sound effects on or off independently and
adjust the shared volume. Supported devices can also vibrate briefly for typing feedback.

Select **‹ Games** to return to the exercise picker.

Each exercise has Easy, Normal, and Hard variations. Coloring and typing use
passing accuracy of 70% on Easy, 85% on Normal, and 95% on Hard. Accuracy measures
paint that remains inside the lines or correct typing taps for each phrase.
Select the difficulty badge at the top left of a game to choose a level. Changing it starts a fresh attempt and
saves the choice for other exercises. Color enough of
each picture and meet the accuracy goal to turn the page. Each page has a distinct
subject. Easy starts with a large badge, Normal adds a signal lantern and Rocket Pup,
and Hard includes a rescue jet and a detailed owl drone.

The rooftop patrol has three targets on Easy, five on Normal, and seven on Hard.
Drones keep moving during a capture attempt. Higher difficulties increase speed and
reduce the grip tolerance. The patrol respects the device's reduced-motion setting.
Drag with one or two fingers or a mouse. With a keyboard, use **1** or **2** to select
a glove, arrows to move, and **Shift** with an arrow for smaller steps. The patrol has
its own theme and a victory fanfare.

**Trace the Signal** starts with a line and a circle. Normal introduces corners and
waves. Hard has narrower paths, switchbacks, and a spiral. Drag from the bright dot
or use the arrow keys. If you leave the path, resume from the last highlighted dot.

Typing starts with single letters and short words on Easy. Normal uses guided
sentences, and Hard uses longer rescue messages without glowing key hints.

Choose **Character** from the main menu to customize a superhero. Use the arrows to
change the outfit, hair, and any unlocked cape, back bling, mask, or hat. The detailed
character preview updates immediately, and equipped gear is saved in the browser.
The female and male heroes have distinct silhouettes, hair, and suit details; equipped
capes ripple in the front-facing preview. The artwork uses an original, kid-friendly
superhero design.

Finishing any exercise earns 25 coins.
Coins, settings, outfit choices, and unlocked gear are saved in the browser. Choose
**Hero Gear Shop** from the main menu to spend 50 coins on a guaranteed new cape,
back bling, mask, or hat, then equip
unlocked gear in **Character**. The main menu and game cards feature detailed original
hero and villain artwork, over a cinematic night sky and city skyline that scrolls
sideways in parallax layers. The colorful **Hero Academy** title uses a playful,
child-friendly display style.

In **Color in the Lines**, drag the **Thickness** slider beneath the accuracy display
to change the brush and eraser width from 4 to 50 pixels. The cursor circle previews
the selected thickness, which stays the same when switching tools or clearing the canvas.
