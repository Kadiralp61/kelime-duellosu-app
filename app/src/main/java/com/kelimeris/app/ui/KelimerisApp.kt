package com.kelimeris.app.ui

import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import com.kelimeris.app.util.AppConstants
import com.kelimeris.app.util.isNetworkAvailable
import kotlinx.coroutines.delay

@Composable
fun KelimerisApp() {
    val context = LocalContext.current
    var showSplash by remember { mutableStateOf(true) }
    var hasInternet by remember { mutableStateOf(true) }
    var playingOffline by remember { mutableStateOf(false) }

    LaunchedEffect(Unit) {
        hasInternet = isNetworkAvailable(context)
        delay(SPLASH_DURATION_MS.toLong())
        showSplash = false
    }

    when {
        showSplash -> SplashScreen()
        playingOffline -> OfflineGameScreen(
            onLeave = {
                hasInternet = isNetworkAvailable(context)
                playingOffline = false
            }
        )
        hasInternet -> GameWebViewScreen(
            url = AppConstants.APP_URL,
            onConnectionProblem = { hasInternet = false }
        )
        else -> NoInternetScreen(
            onRetry = { hasInternet = isNetworkAvailable(context) },
            onPlayOffline = { playingOffline = true }
        )
    }
}
