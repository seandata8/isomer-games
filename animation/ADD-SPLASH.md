# Add the Isomer Games splash screen to a game

For a Claude Code session working in one of the Android game projects. It adds two things:

1. **The splash screen** ("A Morse enigma" turns into "An Isomer Game"), over the game's first screen, the first time
   the game is ever opened and never again by itself. It lasts about 11 seconds.
2. **A "Watch the intro" button** on the settings screen, which plays it again.

A tap or Back skips it. With animations turned off on the phone, it shows a still picture for about 2 seconds.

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

**4. Add the button.** It goes near the bottom of the settings screen, with the other small or "about" items (privacy
policy, version), above any Close or Done button. Label it exactly **Watch the intro**. Make it match the buttons already
on that screen, and keep it a secondary button, not the main one. It runs:

```java
IsomerSplash.show(this);        // "this" is the activity on screen
```

It plays over the settings screen, which is still there afterwards. If the game has no settings screen, use the bottom
of How to Play, and tell the user.

**5. Check Back.** In most games there is nothing to do. The exception is a game that catches the Back key in its
`Window.Callback` or in `dispatchKeyEvent`, before its views see it. There, on Android 12 and older, Back would close the
settings screen instead of the intro. In that screen's own Back handler, write:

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
- [ ] Watch the intro: plays in full and returns to the settings screen. A tap skips it. Back skips it and stays on the
      settings screen. A second Back leaves settings as usual.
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

**Rum-Runner** (`rum-runner-app`): has the first-launch splash, with an older `IsomerSplash.java` that has no replay.
Replace that file (step 2) and add the button; step 3 is done. The button goes in `MainActivity.openSettings()`, after
"Privacy policy":

```java
s.button(ChunkyButton.NAVY, "Watch the intro", () -> IsomerSplash.show(this));
```

`tools/sync-splash.sh` only copies the page, so make it copy the Java file as well. Update the `IsomerSplash` line in its
`CLAUDE.md`. These steps haven't been tried in this game yet.

**WordX** (`HangX`, package `com.blogspot.monktues.hangx`): these steps were tried on a scratch copy, on Android 10 and
17, and worked. There is no `assets` folder yet.
- Step 3: the end of `MainActivity.onCreate`, after `animateMenuIn()`. There is an early `return` before that.
- Step 4: in `activity_settings.xml`, above the `Space` over the Close button, styled like "Clear all" (`names_clear`).
- Step 5 **is needed**, because `ScreenHelper` catches the Back key. In `SettingsActivity.onCreate`:

```java
ScreenHelper.onBack(this, () -> {
    if (!IsomerSplash.skip(this)) saveAndExit();
});
```

**Amazing Mammal Quiz** (`AmazingMammalQuiz`): done and tested, though it may not be committed yet. It has no settings
screen, so the button is at the bottom of How to Play. Its `IsomerSplash.java` is slightly older than the one here and
works fine there, so there's no need to replace it.

**Acey-Deucy** (`AceyDeucey`): **it doesn't build at the moment**, with or without the splash, so that comes first. The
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
browser: click to replay it, or add `#still` to the address for the final picture. Two rules:
- **No sound.** The user doesn't want sound in their games.
- It has to run in the old WebView on Android 10 (about Chrome 91), so no newer JavaScript or canvas features.
