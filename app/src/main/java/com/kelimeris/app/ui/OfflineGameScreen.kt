package com.kelimeris.app.ui

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Color
import android.os.Build
import android.view.ViewGroup
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader
import com.kelimeris.app.util.AppConstants
import com.kelimeris.app.util.opensInsideApp
import com.kelimeris.app.util.watchConnection
import java.io.ByteArrayInputStream

private const val OFFLINE_ROOT = "https://${WebViewAssetLoader.DEFAULT_DOMAIN}/"
private const val OFFLINE_URL = "${OFFLINE_ROOT}index.html"

/**
 * Uygulamayla gelen internetsiz oyun (kaynağı `offline-game/`, çıktısı `assets/offline/`).
 * Hiçbir ağ isteği yapmaz. [onLeave] oyuncu çevrimiçine dönmek ya da çıkmak isteyince çağrılır.
 */
@Composable
fun OfflineGameScreen(onLeave: () -> Unit) {
    val context = LocalContext.current
    var webViewRef by remember { mutableStateOf<WebView?>(null) }

    BackHandler {
        val webView = webViewRef
        if (webView?.canGoBack() == true) webView.goBack() else onLeave()
    }

    // Sayfa bağlantı durumunu navigator.onLine ile öğrenir ve "Çevrimiçine dön" düğmesini gösterir.
    webViewRef?.let { webView ->
        DisposableEffect(webView) {
            val stopWatching = watchConnection(context) { webView.setNetworkAvailable(it) }
            onDispose { stopWatching() }
        }
    }

    AndroidView(
        modifier = Modifier
            .fillMaxSize()
            .background(androidx.compose.ui.graphics.Color(Color.parseColor(AppConstants.DARK_BG)))
            .windowInsetsPadding(WindowInsets.safeDrawing),
        factory = { ctx ->
            createOfflineWebView(ctx, onLeave).also {
                it.loadUrl(OFFLINE_URL)
                webViewRef = it
            }
        },
        onRelease = {
            webViewRef = null
            it.destroy()
        }
    )
}

@SuppressLint("SetJavaScriptEnabled")
private fun createOfflineWebView(context: Context, onLeave: () -> Unit): WebView {
    val assets = WebViewAssetLoader.AssetsPathHandler(context)
    val loader = WebViewAssetLoader.Builder()
        .addPathHandler("/") { path -> assets.handle("offline/$path") }
        .build()

    return WebView(context).apply {
        layoutParams = ViewGroup.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT
        )
        setBackgroundColor(Color.parseColor(AppConstants.DARK_BG))
        overScrollMode = WebView.OVER_SCROLL_NEVER
        ViewCompat.setOnApplyWindowInsetsListener(this) { _, _ -> WindowInsetsCompat.CONSUMED }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            @Suppress("DEPRECATION")
            isForceDarkAllowed = false
        }

        settings.apply {
            javaScriptEnabled = true
            // Rekor ve ses tercihi bu cihazda saklanır.
            domStorageEnabled = true
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                isAlgorithmicDarkeningAllowed = false
            }
            useWideViewPort = true
            loadWithOverviewMode = true
            allowFileAccess = false
            allowContentAccess = false
        }

        webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView,
                request: WebResourceRequest
            ): WebResourceResponse =
                // Paketin dışına giden istek olmamalı; olursa ağa çıkmadan boş yanıt alır.
                loader.shouldInterceptRequest(request.url) ?: emptyResponse()

            override fun shouldOverrideUrlLoading(
                view: WebView,
                request: WebResourceRequest
            ): Boolean {
                val url = request.url.toString()
                if (url.startsWith(OFFLINE_ROOT)) return false
                if (opensInsideApp(url)) onLeave()
                return true
            }

            override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
                onLeave()
                return true
            }
        }
    }
}

private fun emptyResponse() =
    WebResourceResponse("text/plain", "utf-8", 404, "Not Found", emptyMap(), ByteArrayInputStream(ByteArray(0)))
