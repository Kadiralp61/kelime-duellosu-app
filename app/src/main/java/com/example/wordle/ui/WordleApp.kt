package com.example.wordle.ui

import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import com.example.wordle.util.AppConstants
import com.example.wordle.util.isNetworkAvailable
import kotlinx.coroutines.delay

@Composable
fun WordleApp() {
    val context = LocalContext.current
    var showSplash by remember { mutableStateOf(true) }
    var hasInternet by remember { mutableStateOf(true) }

    LaunchedEffect(Unit) {
        hasInternet = isNetworkAvailable(context)
        delay(SPLASH_DURATION_MS.toLong())
        showSplash = false
    }

    when {
        showSplash -> SplashScreen()
        hasInternet -> WordleWebViewScreen(
            url = AppConstants.APP_URL,
            onConnectionProblem = { hasInternet = false }
        )
        else -> NoInternetScreen(
            onRetry = { hasInternet = isNetworkAvailable(context) }
        )
    }
}
