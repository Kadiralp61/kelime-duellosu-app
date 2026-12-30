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

enum class ConnectionState {
    /** İnternete çıkılabildiği doğrulandı. */
    ONLINE,

    /** Ağ var ama Android internete çıkıldığını (henüz) doğrulamadı; bazı ağlarda hiç doğrulanmaz. */
    UNVERIFIED,

    /** Ağ yok ya da çalışan ağın interneti kesildi. */
    OFFLINE
}

/** Android'in ağ bildirimlerini [ConnectionState] değerine çevirir. */
class ConnectionTracker<N> {
    private var current: N? = null
    private var wasOnline = false

    fun onCapabilities(network: N, internet: Boolean, validated: Boolean): ConnectionState {
        if (network != current) {
            current = network
            wasOnline = false
        }
        return when {
            !internet -> ConnectionState.OFFLINE
            validated -> ConnectionState.ONLINE.also { wasOnline = true }
            wasOnline -> ConnectionState.OFFLINE
            else -> ConnectionState.UNVERIFIED
        }
    }

    fun onLost(): ConnectionState {
        current = null
        wasOnline = false
        return ConnectionState.OFFLINE
    }
}

/**
 * Bağlantıyı izler ve durum değiştikçe [onChange] işlevini ana iş parçacığında çağırır.
 * Dönen işlev izlemeyi durdurur.
 */
fun watchConnection(context: Context, onChange: (ConnectionState) -> Unit): () -> Unit {
    val connectivityManager =
        context.getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
    val handler = Handler(Looper.getMainLooper())
    val tracker = ConnectionTracker<Network>()
    var stopped = false
    fun report(state: ConnectionState) {
        handler.post { if (!stopped) onChange(state) }
    }

    val callback = object : ConnectivityManager.NetworkCallback() {
        override fun onCapabilitiesChanged(network: Network, capabilities: NetworkCapabilities) {
            report(
                tracker.onCapabilities(
                    network,
                    internet = capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET),
                    validated = capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)
                )
            )
        }

        override fun onLost(network: Network) = report(tracker.onLost())
    }
    connectivityManager.registerDefaultNetworkCallback(callback)
    return {
        stopped = true
        connectivityManager.unregisterNetworkCallback(callback)
    }
}
