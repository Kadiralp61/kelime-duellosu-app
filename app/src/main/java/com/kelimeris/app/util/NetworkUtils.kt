package com.kelimeris.app.util

import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.os.Handler
import android.os.Looper

fun isNetworkAvailable(context: Context): Boolean {
    val connectivityManager =
        context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
    val network = connectivityManager.activeNetwork ?: return false
    val capabilities = connectivityManager.getNetworkCapabilities(network) ?: return false
    return capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET)
}

/**
 * İnternete gerçekten çıkılabildiğini (yalnızca Wi-Fi'ye bağlı olmayı değil) izler ve
 * [onChange] işlevini ana iş parçacığında çağırır. Dönen işlev izlemeyi durdurur.
 */
fun watchConnection(context: Context, onChange: (Boolean) -> Unit): () -> Unit {
    val connectivityManager =
        context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
    val handler = Handler(Looper.getMainLooper())
    var stopped = false
    var last: Boolean? = null
    fun report(online: Boolean) {
        handler.post {
            if (!stopped && last != online) {
                last = online
                onChange(online)
            }
        }
    }

    val callback = object : ConnectivityManager.NetworkCallback() {
        override fun onCapabilitiesChanged(network: Network, capabilities: NetworkCapabilities) {
            report(capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED))
        }

        override fun onLost(network: Network) = report(false)
    }
    // Bağlantı yoksa geri çağrı hiç gelmez; başlangıç durumu çevrimdışıdır.
    report(false)
    connectivityManager.registerDefaultNetworkCallback(callback)
    return {
        stopped = true
        connectivityManager.unregisterNetworkCallback(callback)
    }
}
