package com.example.wordle.ui

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.view.ViewGroup
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.BackHandler
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.viewinterop.AndroidView
import com.example.wordle.util.AppConstants
import com.example.wordle.util.WebViewConfig

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun WordleWebViewScreen(
    url: String = AppConstants.APP_URL,
    onConnectionProblem: () -> Unit = {},
) {
    var webViewRef by remember { mutableStateOf<WebView?>(null) }

    BackHandler(enabled = true) {
        val webView = webViewRef
        if (webView?.canGoBack() == true) {
            webView.goBack()
        } else {
            (webView?.context as? android.app.Activity)?.finish()
        }
    }

    AndroidView(
        factory = { ctx ->
            WebView(ctx).apply {
                layoutParams = ViewGroup.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT
                )

                setBackgroundColor(Color.parseColor(AppConstants.DARK_BG))
                overScrollMode = WebView.OVER_SCROLL_NEVER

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
                    databaseEnabled = true
                    allowFileAccess = true
                    allowContentAccess = true
                    userAgentString = userAgentString + WebViewConfig.USER_AGENT_SUFFIX
                }

                webViewClient = object : WebViewClient() {
                    override fun shouldOverrideUrlLoading(
                        view: WebView?,
                        request: WebResourceRequest?
                    ): Boolean {
                        val currentUrl = request?.url?.toString() ?: return false
                        if (currentUrl.startsWith("mailto:")) {
                            try {
                                val intent = Intent(Intent.ACTION_SENDTO).apply {
                                    data = Uri.parse(currentUrl)
                                }
                                view?.context?.startActivity(intent)
                            } catch (_: Exception) {
                                // Mail uygulaması yoksa yoksay.
                            }
                            return true
                        }
                        return false
                    }

                    override fun onPageFinished(view: WebView?, url: String?) {
                        super.onPageFinished(view, url)
                        view?.evaluateJavascript(WebViewConfig.CLEANUP_JS, null)
                    }

                    override fun onReceivedError(
                        view: WebView?,
                        request: WebResourceRequest?,
                        error: WebResourceError?
                    ) {
                        super.onReceivedError(view, request, error)
                        // Sadece ana sayfa yüklemesi başarısız olursa offline ekranına düş.
                        if (request?.isForMainFrame == true) {
                            onConnectionProblem()
                        }
                    }
                }

                loadUrl(url)
                webViewRef = this
            }
        },
        update = { webViewRef = it }
    )
}
