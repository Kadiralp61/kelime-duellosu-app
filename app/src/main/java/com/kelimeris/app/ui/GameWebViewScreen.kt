package com.kelimeris.app.ui

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.net.http.SslError
import android.os.Build
import android.view.View
import android.view.ViewGroup
import android.webkit.RenderProcessGoneDetail
import android.webkit.SslErrorHandler
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import com.kelimeris.app.util.AppConstants
import com.kelimeris.app.util.opensInsideApp

private const val USER_AGENT_SUFFIX = " KelimerisApp/1.3"
private const val MAX_RELOADS_AFTER_CRASH = 1

/** Bağlantı yokken yüklenemeyen görselleri, sayfayı yenilemeden (oyunu bozmadan) yeniden ister. */
private const val RELOAD_BROKEN_IMAGES = """
document.querySelectorAll('img').forEach(function (img) {
  if (img.complete && !img.naturalWidth && img.src) { var src = img.src; img.src = ''; img.src = src; }
});
"""

/**
 * @param covered Üstünde başka ekran var; sayfa kapatılmadan gizlenir ve kaldığı yerden sürer.
 * @param connected Bağlantı durumu; geri gelince kesintide yüklenemeyen görseller tamamlanır.
 */
@Composable
fun GameWebViewScreen(
    url: String = AppConstants.APP_URL,
    covered: Boolean = false,
    connected: Boolean = true,
    onConnectionProblem: () -> Unit = {},
) {
    val context = LocalContext.current
    var webViewRef by remember { mutableStateOf<WebView?>(null) }
    // WebView işlemi çökerse sayı artar ve yeni bir WebView kurulur; çökme sürerse
    // sonsuz döngü yerine "Tekrar Dene" ekranı gösterilir.
    var generation by remember { mutableIntStateOf(0) }

    BackHandler(enabled = !covered) {
        val webView = webViewRef
        if (webView?.canGoBack() == true) {
            webView.goBack()
        } else {
            (context as? Activity)?.finish()
        }
    }

    LaunchedEffect(webViewRef, covered) {
        webViewRef?.run {
            // Gizli WebView dokunma almaz; onPause sayfaya görünmediğini bildirir.
            visibility = if (covered) View.INVISIBLE else View.VISIBLE
            if (covered) onPause() else onResume()
        }
    }
    LaunchedEffect(webViewRef, connected) {
        if (connected) webViewRef?.evaluateJavascript(RELOAD_BROKEN_IMAGES, null)
    }

    key(generation) {
        AndroidView(
            // Android 15+ içeriği sistem çubuklarının altına çizer; oyun alanı çubuk ve klavye dışında kalır.
            modifier = Modifier
                .fillMaxSize()
                .background(androidx.compose.ui.graphics.Color(Color.parseColor(AppConstants.DARK_BG)))
                .windowInsetsPadding(WindowInsets.safeDrawing),
            factory = { ctx ->
                createGameWebView(
                    context = ctx,
                    onConnectionProblem = onConnectionProblem,
                    onRendererGone = {
                        webViewRef = null
                        if (generation < MAX_RELOADS_AFTER_CRASH) generation++ else onConnectionProblem()
                    }
                ).also {
                    it.loadUrl(url)
                    webViewRef = it
                }
            },
            onRelease = {
                if (webViewRef === it) webViewRef = null
                it.destroy()
            }
        )
    }
}

@SuppressLint("SetJavaScriptEnabled")
private fun createGameWebView(
    context: Context,
    onConnectionProblem: () -> Unit,
    onRendererGone: () -> Unit,
): WebView = WebView(context).apply {
    layoutParams = ViewGroup.LayoutParams(
        ViewGroup.LayoutParams.MATCH_PARENT,
        ViewGroup.LayoutParams.MATCH_PARENT
    )

    setBackgroundColor(Color.parseColor(AppConstants.DARK_BG))
    overScrollMode = WebView.OVER_SCROLL_NEVER

    // Boşluklar Compose tarafında verildi; WebView aynı boşluğu ikinci kez eklemesin.
    ViewCompat.setOnApplyWindowInsetsListener(this) { _, _ -> WindowInsetsCompat.CONSUMED }

    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
        @Suppress("DEPRECATION")
        isForceDarkAllowed = false
    }

    settings.apply {
        javaScriptEnabled = true
        domStorageEnabled = true
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            isAlgorithmicDarkeningAllowed = false
        }
        cacheMode = WebSettings.LOAD_NO_CACHE
        useWideViewPort = true
        loadWithOverviewMode = true
        allowFileAccess = false
        allowContentAccess = false
        userAgentString = userAgentString + USER_AGENT_SUFFIX
    }

    webViewClient = object : WebViewClient() {
        override fun shouldOverrideUrlLoading(
            view: WebView,
            request: WebResourceRequest
        ): Boolean {
            // Sayfa içi çerçeveler (iframe) kendi adreslerini yükleyebilir.
            if (!request.isForMainFrame || opensInsideApp(request.url.toString())) return false
            openOutside(view.context, request.url)
            return true
        }

        override fun onReceivedError(
            view: WebView,
            request: WebResourceRequest,
            error: WebResourceError
        ) {
            super.onReceivedError(view, request, error)
            // Sadece ana sayfa yüklemesi başarısız olursa offline ekranına düş.
            if (request.isForMainFrame) {
                onConnectionProblem()
            }
        }

        @SuppressLint("WebViewClientOnReceivedSslError")
        override fun onReceivedSslError(view: WebView, handler: SslErrorHandler, error: SslError) {
            // Güvensiz bağlantı asla kabul edilmez; boş ekran yerine tekrar deneme ekranı açılır.
            handler.cancel()
            if (opensInsideApp(error.url)) {
                onConnectionProblem()
            }
        }

        override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
            // true dönmezse Android uygulamanın tamamını kapatır.
            onRendererGone()
            return true
        }
    }
}

private fun openOutside(context: Context, uri: Uri) {
    val action = if (uri.scheme == "mailto") Intent.ACTION_SENDTO else Intent.ACTION_VIEW
    try {
        context.startActivity(Intent(action, uri))
    } catch (_: Exception) {
        // Bağlantıyı açabilecek uygulama yoksa yoksay.
    }
}
