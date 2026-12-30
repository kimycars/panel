package com.kimycars.panel;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.text.InputType;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;

/**
 * Opens the panel full screen and keeps the screen on. The panel address (with its access code)
 * arrives once through a panel://abrir?u=... link from the browser, or is pasted by hand,
 * and is kept in the app's private storage.
 */
public class Principal extends Activity {
  private static final String PREFS = "panel", DIR = "dir";
  private WebView web;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    if (!leerEnlace(getIntent())) arrancar(null);
  }

  @Override protected void onNewIntent(Intent i) {
    super.onNewIntent(i);
    leerEnlace(i);
  }

  @Override public void onWindowFocusChanged(boolean foco) {
    super.onWindowFocusChanged(foco);
    if (foco) pantallaCompleta();
  }

  @Override public void onBackPressed() {
    if (web != null && web.canGoBack()) web.goBack();
    else moveTaskToBack(true);
  }

  /** panel://abrir?u=<address>: saves the address and opens it. */
  private boolean leerEnlace(Intent i) {
    Uri u = i == null ? null : i.getData();
    if (u == null || !"panel".equals(u.getScheme())) return false;
    String dir = u.getQueryParameter("u");
    if (!valida(dir)) { arrancar(getString(R.string.mala)); return true; }
    prefs().edit().putString(DIR, dir).apply();
    abrir(dir);
    return true;
  }

  private void arrancar(String error) {
    String dir = prefs().getString(DIR, null);
    if (error == null && valida(dir)) abrir(dir); else configurar(error);
  }

  private static boolean valida(String dir) {
    if (dir == null) return false;
    Uri u = Uri.parse(dir.trim());
    return ("http".equals(u.getScheme()) || "https".equals(u.getScheme())) && u.getHost() != null;
  }

  private void abrir(final String dir) {
    final String host = Uri.parse(dir).getHost();
    if (web == null) {
      web = new WebView(this);
      web.setBackgroundColor(Color.BLACK);
      WebSettings s = web.getSettings();
      s.setJavaScriptEnabled(true);
      s.setDomStorageEnabled(true);
      s.setMediaPlaybackRequiresUserGesture(false);
      s.setUserAgentString(s.getUserAgentString() + " PanelApp");
      CookieManager.getInstance().setAcceptCookie(true);
      web.setWebViewClient(new WebViewClient() {
        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
          Uri u = r.getUrl();
          if (host != null && host.equals(u.getHost())) return false;
          try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception e) { /* nothing can open it */ }
          return true;
        }
        @Override public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
          if (r.isForMainFrame()) { web.destroy(); web = null; configurar(getString(R.string.error)); }
        }
      });
    }
    setContentView(web);
    pantallaCompleta();
    web.loadUrl(dir);
  }

  private void configurar(String error) {
    int pad = dp(28);
    LinearLayout col = new LinearLayout(this);
    col.setOrientation(LinearLayout.VERTICAL);
    col.setPadding(pad, pad, pad, pad);
    col.setGravity(Gravity.CENTER_HORIZONTAL);

    TextView t = texto(getString(R.string.titulo), 26, Color.WHITE);
    TextView a = texto(getString(R.string.ayuda), 16, 0xFFB8B8C0);
    a.setPadding(0, dp(12), 0, dp(20));
    col.addView(t); col.addView(a);
    if (error != null) {
      TextView e = texto(error, 15, 0xFFFF8A65);
      e.setPadding(0, 0, 0, dp(16));
      col.addView(e);
    }
    final EditText campo = new EditText(this);
    campo.setHint(R.string.pista);
    campo.setSingleLine(true);
    campo.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_URI);
    campo.setTextColor(Color.WHITE);
    campo.setHintTextColor(0xFF70707A);
    String guardada = prefs().getString(DIR, null);
    if (guardada != null) campo.setText(guardada);
    col.addView(campo, new LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));

    Button b = new Button(this);
    b.setText(R.string.conectar);
    b.setOnClickListener(new View.OnClickListener() {
      @Override public void onClick(View v) {
        String dir = campo.getText().toString().trim();
        if (!valida(dir)) { configurar(getString(R.string.mala)); return; }
        prefs().edit().putString(DIR, dir).apply();
        abrir(dir);
      }
    });
    LinearLayout.LayoutParams lb = new LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, dp(52));
    lb.topMargin = dp(16);
    col.addView(b, lb);

    ScrollView sv = new ScrollView(this);
    sv.setBackgroundColor(0xFF15151A);
    sv.setFillViewport(true);
    sv.addView(col);
    setContentView(sv);
  }

  private TextView texto(String s, int sp, int color) {
    TextView t = new TextView(this);
    t.setText(s);
    t.setTextSize(TypedValue.COMPLEX_UNIT_SP, sp);
    t.setTextColor(color);
    return t;
  }

  @SuppressWarnings("deprecation")
  private void pantallaCompleta() {
    View d = getWindow().getDecorView();
    if (Build.VERSION.SDK_INT >= 30) {
      WindowInsetsController c = d.getWindowInsetsController();
      if (c != null) {
        c.hide(WindowInsets.Type.systemBars());
        c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
      }
    } else {
      d.setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
          | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
          | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }
  }

  private int dp(int v) { return Math.round(v * getResources().getDisplayMetrics().density); }
  private SharedPreferences prefs() { return getSharedPreferences(PREFS, MODE_PRIVATE); }
}
