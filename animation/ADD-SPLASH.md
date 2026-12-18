# Add the Isomer Games splash screen to a game

For a Claude Code session working in one of the Android game projects. It adds two things:

1. **The splash screen** ("A Morse enigma" turns into "An Isomer Game"), over the game's first screen, the first time
   the game is ever opened and never again by itself. It lasts about 11 seconds.
2. **A "Watch the intro" link** at the end of How to Play, which plays it again.

The first time, it closes by itself, and a tap or Back skips it. "Watch the intro" doesn't close by itself: at the end it
waits, with "Tap anywhere to close" at the bottom, and a tap or Back closes it. There a tap on the logo plays an easter
egg: the molecule goes through all four of its isomers and back, with "Here are all four isomers" at the bottom. With
animations turned off on the phone, it shows a still picture (for about 2 seconds the first time).

**A game that already has the splash** needs only step 2 below, to copy both files again (the Java too, or the logo
egg doesn't work), then the test. Nothing else in the game changes.

## The files

Both are in this folder, `~/PyCharmProjects/isomer-games/animation/`. They are the originals: copy them, and don't
edit anything here from a game project.

| File | Goes to |
|---|---|
| `isomer-splash.html` | `app/src/main/assets/splash.html` |
| `IsomerSplash.java` | the folder of the game's main Java package |

The page is self-contained (no internet, no permissions, no libraries, no sound). The Java needs minSdk 24 and
compileSdk 33 or newer, and works with Java 8.

## Steps

**1. Look first.** Run `git status`. If the game already has an `IsomerSplash.java`, replace it with this one and check
which of the steps below are already done. See the notes for each game at the end.

**2. Copy the files.** Run this from the game's project folder, with its own package and Java folder:

```sh
PKG=io.github.seandata8.example                        # the package the first activity is in
DIR=app/src/main/java/io/github/seandata8/example      # that package's folder
SRC=~/PyCharmProjects/isomer-games/animation

mkdir -p app/src/main/assets
cp "$SRC/isomer-splash.html" app/src/main/assets/splash.html
sed "s/^package CHANGE.ME;.*/package $PKG;/" "$SRC/IsomerSplash.java" > "$DIR/IsomerSplash.java"
```

The package line is the only thing to change in it.

**3. Show it on first launch.** Put this at the very end of `onCreate` in the launcher activity, after `setContentView`
and after anything that colours the status bar. If `onCreate` can return early, it goes after that:

```java
IsomerSplash.showOnce(this);    // the studio's splash screen, the first time only
```

**4. Add the button.** It goes at the very end of the How to Play screen, after any credits, privacy policy or other
small links, where Rum-Runner, WordX and Mammal Quiz have it (the user moved it there from Settings in the first two). Label it exactly **Watch the intro**. Make
it match the small links or secondary buttons already on that screen, not the main button. It runs:

```java
IsomerSplash.show(this);        // "this" is the activity on screen
```

It plays over How to Play, which is still there afterwards. If the game has no How to Play screen, put it near the
bottom of the settings screen instead, with the other small or "about" items, above any Close or Done button, and tell
the user.

**5. Check Back.** In most games there is nothing to do. The exception is a game that catches the Back key in its
`Window.Callback` or in `dispatchKeyEvent`, before its views see it. There, on Android 12 and older, Back would close the
screen instead of the intro. In that screen's own Back handler, write:

```java
if (!IsomerSplash.skip(this)) goBack();     // goBack(): whatever Back did before
```

**6. Test it** (below). Then tell the user what changed, and wait to be asked before you commit or push.

## Test

Use an emulator you started yourself, and shut it down afterwards. Leave any that are already running alone. Test the
newest Android version, and the oldest one there is an emulator for that the game supports.

- [ ] First launch after a fresh install or `adb shell pm clear <applicationId>` (**emulator only: it erases the
      player's progress**): the splash plays to the end, then the game is there and works.
- [ ] Second launch: no splash.
- [ ] First launch again, then Back during the splash: it skips to the game, and the app stays open.
- [ ] Watch the intro: plays in full, then stays, with "Tap anywhere to close" at the bottom. A tap on the logo plays
      the easter egg (about 19 seconds, "Here are all four isomers" at the bottom), and it's still there afterwards.
      A tap anywhere else closes it and returns to the screen it was started from. Back closes it too, also during
      the egg, and stays on that screen. A second Back leaves the screen as usual.
- [ ] It covers the whole screen, including any title bar, and the status bar icons go back to how they were.
- [ ] The button looks right in the game's other colour schemes or dark mode.
- [ ] If release builds use `minifyEnabled true`, test a release build too.
- [ ] No `FATAL EXCEPTION` in logcat.

To see the first launch again on a debug build without losing any progress:

```sh
adb -s <serial> shell am force-stop <applicationId>
adb -s <serial> shell run-as <applicationId> rm -f shared_prefs/isomer_splash.xml
```

Ask the user before installing anything on their phone.

## Notes for each game

Checked on Dec 17 2026. Look at the code before relying on them.

**Rum-Runner** (`rum-runner-app`): done and committed. The button is at the end of How to play, after "Privacy
policy": the user moved both there from Settings on Dec 17 2026.

**WordX** (`HangX`, package `com.blogspot.monktues.hangx`): done, tested on Android 10 and 17, and committed; it
shipped in 2.15.0 (Dec 18 2026). The splash plays at the end of `MainActivity.onCreate`, after `animateMenuIn()`.
"Watch the intro" is the last thing on How to Play, an underlined link under "Read the full notices": the user moved
it there from Settings. How to Play doesn't catch the Back key, so step 5 wasn't needed.

**Amazing Mammal Quiz** (`AmazingMammalQuiz`): done, tested and committed. It has no settings screen, so
the button is at the bottom of How to Play. Its `IsomerSplash.java` is older than the one here: replace it too when
updating, or the logo egg in Watch the intro won't work.

**Acey-Deucy** (`AceyDeucey`): it has no How to Play screen, so the button goes on Settings. **The notes below are from
Dec 17 2026 and may be out of date:** since then the project was put in git and renamed to `io.github.seandata8.aceydeucy`
(Android 10 and newer), so check whether it builds now. Earlier notes: **it doesn't build at the moment**, with or without the splash, so that comes first. The
Java files are in `com.example.aceydeucy`, but the `namespace` in `app/build.gradle` is `com.monktues.blogspot.aceydeucy`,
so `R` isn't found. The activity names in the manifest (`com.example.com.monktues...`) match neither. Discuss the fix with
the user, and don't change the `applicationId`: Google Play identifies the game by it.
- It isn't in git. Make a backup copy before changing anything.
- Its Gradle version (7.5) needs Java 17, not the newer one in Android Studio.
- Launcher activity: `Menus/MenuActivity`. Settings: `Menus/SettingsActivity`, a dark, sideways, full-screen layout with
  little spare height, so check that the button fits on a small phone.
- The game is locked sideways. The splash has a wide layout for that, tested in a small sideways test app.

## Changing the splash itself

Change the originals here, then copy them into each game again. To look at the page, open `isomer-splash.html` in a
browser: click to replay it, or add `#still` to the address for the final picture, or `#replay` for Watch the intro
(then click the logo for the egg). The logo and its egg are copies of `fluorobullvalene-spin.js` and
`fluorobullvalene-egg.js`. Two rules:
- **No sound.** The user doesn't want sound in their games.
- It has to run in the old WebView on Android 10 (about Chrome 91), so no newer JavaScript or canvas features.
