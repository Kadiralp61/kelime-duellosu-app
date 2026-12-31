package com.kelimeris.app.ui

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.net.http.SslError
import android.os.Build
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

@Composable
fun GameWebViewScreen(
    url: String = AppConstants.APP_URL,
    onConnectionProblem: () -> Unit = {},
) {
    val context = LocalContext.current
    var webViewRef by remember { mutableStateOf<WebView?>(null) }
    // WebView işlemi çökerse sayı artar ve yeni bir WebView kurulur; çökme sürerse
    // sonsuz döngü yerine "Tekrar Dene" ekranı gösterilir.
    var generation by remember { mutableIntStateOf(0) }

    BackHandler(enabled = true) {
        val webView = webViewRef
        if (webView?.canGoBack() == true) {
            webView.goBack()
        } else {
            (context as? Activity)?.finish()
        }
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
                    // Sayfanın kendisi her açılışta siteden istenir; site güncellenince eski sürüm açılmaz.
                    it.loadUrl(url, mapOf("Cache-Control" to "no-cache"))
                    webViewRef = it
                }
            },
            onRelease = { it.destroy() }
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
        // Dosyalar sitenin verdiği süre kadar telefonda saklanır; her açılışta yeniden inmez.
        cacheMode = WebSettings.LOAD_DEFAULT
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
