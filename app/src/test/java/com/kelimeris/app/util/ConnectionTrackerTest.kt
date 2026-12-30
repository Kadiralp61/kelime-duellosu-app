package com.kelimeris.app.util

import com.kelimeris.app.util.ConnectionState.OFFLINE
import com.kelimeris.app.util.ConnectionState.ONLINE
import com.kelimeris.app.util.ConnectionState.UNVERIFIED
import org.junit.Assert.assertEquals
import org.junit.Test

class ConnectionTrackerTest {
    private val tracker = ConnectionTracker<String>()

    @Test
    fun `ag kapaninca cevrimdisi olur`() {
        assertEquals(ONLINE, tracker.onCapabilities("wifi", internet = true, validated = true))
        assertEquals(OFFLINE, tracker.onLost())
    }

    @Test
    fun `bagli kalan wifi'nin interneti kesilince cevrimdisi olur`() {
        tracker.onCapabilities("wifi", internet = true, validated = true)
        assertEquals(OFFLINE, tracker.onCapabilities("wifi", internet = true, validated = false))
        assertEquals(ONLINE, tracker.onCapabilities("wifi", internet = true, validated = true))
    }

    @Test
    fun `hic dogrulanmayan ag cevrimdisi sayilmaz`() {
        assertEquals(UNVERIFIED, tracker.onCapabilities("vpn", internet = true, validated = false))
        assertEquals(UNVERIFIED, tracker.onCapabilities("vpn", internet = true, validated = false))
    }

    @Test
    fun `yeni aga gecis onceki agin durumunu tasimaz`() {
        tracker.onCapabilities("wifi", internet = true, validated = true)
        assertEquals(UNVERIFIED, tracker.onCapabilities("mobil", internet = true, validated = false))
    }
}
