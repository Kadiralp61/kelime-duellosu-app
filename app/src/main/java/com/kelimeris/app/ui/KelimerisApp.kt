package com.kelimeris.app.ui

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import com.kelimeris.app.util.AppConstants
import com.kelimeris.app.util.ConnectionState
import com.kelimeris.app.util.isNetworkAvailable
import com.kelimeris.app.util.watchConnection
import kotlinx.coroutines.delay

/** Wi-Fi'den mobil veriye geçiş gibi kısa kesintilerde oyunun önüne ekran açılmaz. */
const val CONNECTION_LOST_DELAY_MS = 3000L

@Composable
fun KelimerisApp() {
    val context = LocalContext.current
    var showSplash by remember { mutableStateOf(true) }
    /** Site yüklenebildi mi; yüklenemediyse sayfa kapatılır ve tekrar denenince baştan açılır. */
    var siteOpen by remember { mutableStateOf(true) }
    /** Site açıkken bağlantı koptu: sayfa altta yaşar, üstüne "internet yok" ekranı gelir. */
    var connectionLost by remember { mutableStateOf(false) }
    var playingOffline by remember { mutableStateOf(false) }
    var connection by remember {
        mutableStateOf(
            if (isNetworkAvailable(context)) ConnectionState.UNVERIFIED else ConnectionState.OFFLINE
        )
    }

    DisposableEffect(Unit) {
        val stopWatching = watchConnection(context) { connection = it }
        onDispose { stopWatching() }
    }

    LaunchedEffect(Unit) {
        siteOpen = isNetworkAvailable(context)
        delay(SPLASH_DURATION_MS.toLong())
        showSplash = false
    }

    LaunchedEffect(connection) {
        if (connection == ConnectionState.OFFLINE) delay(CONNECTION_LOST_DELAY_MS)
        connectionLost = connection == ConnectionState.OFFLINE
    }

    if (showSplash) {
        SplashScreen()
        return
    }

    Box(Modifier.fillMaxSize()) {
        if (siteOpen) {
            GameWebViewScreen(
                url = AppConstants.APP_URL,
                covered = connectionLost || playingOffline,
                connected = connection != ConnectionState.OFFLINE,
                onConnectionProblem = { siteOpen = false }
            )
        }
        when {
            playingOffline -> OfflineGameScreen(
                online = connection == ConnectionState.ONLINE,
                onLeave = {
                    val available = isNetworkAvailable(context)
                    if (available) siteOpen = true
                    connectionLost = !available
                    playingOffline = false
                }
            )
            !siteOpen || connectionLost -> NoInternetScreen(
                onRetry = {
                    if (isNetworkAvailable(context)) {
                        siteOpen = true
                        connectionLost = false
                    }
                },
                onPlayOffline = { playingOffline = true }
            )
        }
    }
}
