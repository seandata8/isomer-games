package CHANGE.ME;      // the game's own package

import android.animation.ValueAnimator;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.content.SharedPreferences;
import android.os.Build;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowInsetsController;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedCallback;
import android.window.OnBackInvokedDispatcher;

/**
 * The Isomer Games splash screen, "A Morse enigma" (assets/splash.html), over the game the first time
 * the game is ever opened, and again whenever someone asks for it ("Watch the intro"). The first time,
 * it closes by itself, and a tap or Back skips it. "Watch the intro" waits for a tap or Back at the end
 * instead, and a tap on the logo there plays an easter egg: the molecule goes through all four isomers. It can't get in the game's way: if the page doesn't load, it closes by itself, and it counts
 * as seen from the moment it appears.
 *
 * The same file works in every Isomer Games app (Android 7 and newer); only the package line differs.
 * The original, and how to add it to a game, are in the isomer-games repo: animation/ADD-SPLASH.md.
 */
@SuppressLint("ViewConstructor")
public final class IsomerSplash extends FrameLayout {

    private static final String PAGE = "file:///android_asset/splash.html";
    private static final String PREFS = "isomer_splash", KEY_SEEN = "seen";
    private static final int PLUM = 0xFF4A2545;
    private static final long LOAD_LIMIT = 6000;      // milliseconds for the page to start, or we give up

    private final Window window;
    private final Runnable giveUp = this::close;
    private final boolean replay;                     // "Watch the intro"
    private WebView web;
    private boolean closing;
    private float tapX = -1, tapY = -1;               // where the last touch went down
    private int oldBars;                              // how the game had the status and navigation bar icons
    private Object backCallback;

    /** The first time the game is opened; after that this does nothing. */
    public static void showOnce(Activity activity) {
        SharedPreferences sp = activity.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        if (sp.getBoolean(KEY_SEEN, false)) return;
        sp.edit().putBoolean(KEY_SEEN, true).apply();
        open(activity, false);
    }

    /** "Watch the intro": over whatever screen is showing, which is still there afterwards. */
    public static void show(Activity activity) {
        open(activity, true);
    }

    private static void open(Activity activity, boolean replay) {
        if (showing(activity) != null) return;
        // on the window itself, so it covers a title bar too
        ((ViewGroup) activity.getWindow().getDecorView()).addView(new IsomerSplash(activity, replay), new LayoutParams(-1, -1));
    }

    /**
     * Skips the splash if it's showing, and says whether it was. Only for a screen that catches the Back
     * key before its views see it: if (!IsomerSplash.skip(this)) goBack();
     */
    public static boolean skip(Activity activity) {
        IsomerSplash splash = showing(activity);
        if (splash == null) return false;
        splash.close();
        return true;
    }

    private static IsomerSplash showing(Activity activity) {
        ViewGroup window = (ViewGroup) activity.getWindow().getDecorView();
        for (int i = window.getChildCount() - 1; i >= 0; i--) {
            if (!(window.getChildAt(i) instanceof IsomerSplash)) continue;
            IsomerSplash splash = (IsomerSplash) window.getChildAt(i);
            if (!splash.closing) return splash;
        }
        return null;
    }

    @SuppressLint({"SetJavaScriptEnabled", "JavascriptInterface"})
    private IsomerSplash(Activity activity, boolean replay) {
        super(activity);
        window = activity.getWindow();
        this.replay = replay;
        setBackgroundColor(PLUM);
        setContentDescription(replay ? "An Isomer Game. Tap to close." : "An Isomer Game. Tap to skip.");
        setOnClickListener(v -> tapped());

        setFocusableInTouchMode(true);                // to be given the Back key
        if (Build.VERSION.SDK_INT >= 26) setDefaultFocusHighlightEnabled(false);   // (or Android tints it)

        web = new WebView(activity);
        web.setFocusable(false);
        web.setBackgroundColor(PLUM);
        web.getSettings().setJavaScriptEnabled(true);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setImportantForAccessibility(IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS);
        web.addJavascriptInterface(new Page(), "IsomerSplash");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                close();
            }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                close();
                return true;                          // (false would close the whole app)
            }
        });
        addView(web, new LayoutParams(-1, -1));
        // with animations turned off on the phone, the page shows only the finished picture
        boolean moving = Build.VERSION.SDK_INT < 26 || ValueAnimator.areAnimatorsEnabled();
        web.loadUrl(PAGE + (moving ? (replay ? "#replay" : "") : (replay ? "#still,replay" : "#still")));
        postDelayed(giveUp, LOAD_LIMIT);
        lightIcons();
    }

    /** What the page can call (on the WebView's own thread). */
    private final class Page {
        @JavascriptInterface
        public void ready() {
            post(() -> removeCallbacks(giveUp));
        }

        @JavascriptInterface
        public void done() {
            post(IsomerSplash.this::close);
        }
    }

    @Override
    public boolean onInterceptTouchEvent(MotionEvent e) {
        return true;                                  // a tap anywhere is a tap on the splash, not on the page in it
    }

    @SuppressLint("ClickableViewAccessibility")      // (the click itself still goes through performClick)
    @Override
    public boolean onTouchEvent(MotionEvent e) {
        if (e.getActionMasked() == MotionEvent.ACTION_DOWN) { tapX = e.getX(); tapY = e.getY(); }
        return super.onTouchEvent(e);
    }

    /** The first time, any tap skips. In "Watch the intro", the page plays the egg if the tap was on the logo. */
    private void tapped() {
        float x = tapX, y = tapY, d = getResources().getDisplayMetrics().density;
        tapX = tapY = -1;                             // (a click from TalkBack has no place: it closes)
        if (!replay || web == null || x < 0) { close(); return; }
        web.evaluateJavascript("window.tap ? tap(" + x / d + ", " + y / d + ") : false", r -> { if (!"true".equals(r)) close(); });
    }

    private void close() {
        if (closing) return;
        closing = true;
        removeCallbacks(giveUp);
        setClickable(false);                          // the game can be touched while this fades away
        stopWatchingBack();
        restoreIcons();
        animate().alpha(0).setDuration(350).withEndAction(() -> {
            if (getParent() != null) ((ViewGroup) getParent()).removeView(this);
        });
    }

    // ---- Back skips the splash (and does nothing to the screen under it) ---------------------------

    @Override
    protected void onAttachedToWindow() {
        super.onAttachedToWindow();
        requestFocus();
        if (Build.VERSION.SDK_INT >= 33) {            // (ignored where the app hasn't opted in: then it's a key)
            OnBackInvokedDispatcher d = findOnBackInvokedDispatcher();
            if (d == null) return;
            OnBackInvokedCallback c = this::close;
            d.registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_OVERLAY, c);
            backCallback = c;
        }
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        if (e.getKeyCode() != KeyEvent.KEYCODE_BACK || closing) return super.dispatchKeyEvent(e);
        if (e.getAction() == KeyEvent.ACTION_UP) close();
        return true;
    }

    private void stopWatchingBack() {
        if (Build.VERSION.SDK_INT < 33 || backCallback == null) return;
        OnBackInvokedDispatcher d = findOnBackInvokedDispatcher();
        if (d != null) d.unregisterOnBackInvokedCallback((OnBackInvokedCallback) backCallback);
        backCallback = null;
    }

    @Override
    protected void onDetachedFromWindow() {
        stopWatchingBack();
        super.onDetachedFromWindow();
        removeCallbacks(giveUp);
        if (web != null) {
            removeView(web);
            web.destroy();
            web = null;
        }
    }

    // ---- light status and navigation bar icons while the plum is behind them ---------------------

    @SuppressWarnings("deprecation")
    private void lightIcons() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = window.getInsetsController();
            if (c == null) return;
            oldBars = c.getSystemBarsAppearance();
            c.setSystemBarsAppearance(0, BARS);
        } else {
            View d = window.getDecorView();
            oldBars = d.getSystemUiVisibility();
            d.setSystemUiVisibility(oldBars & ~(SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR));
        }
    }

    @SuppressWarnings("deprecation")
    private void restoreIcons() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController c = window.getInsetsController();
            if (c != null) c.setSystemBarsAppearance(oldBars, BARS);
        } else {
            window.getDecorView().setSystemUiVisibility(oldBars);
        }
    }

    private static final int BARS = Build.VERSION.SDK_INT < 30 ? 0
            : WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
}
