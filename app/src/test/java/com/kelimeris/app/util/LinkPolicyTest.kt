package com.kelimeris.app.util

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class LinkPolicyTest {

    @Test
    fun gamePagesOpenInsideApp() {
        assertTrue(opensInsideApp("https://kelimeris.com/"))
        assertTrue(opensInsideApp("https://www.kelimeris.com/room/AB12"))
        assertTrue(opensInsideApp("https://KELIMERIS.com/gizlilik#kvkk"))
    }

    @Test
    fun otherLinksLeaveTheApp() {
        assertFalse(opensInsideApp("https://github.com/"))
        assertFalse(opensInsideApp("mailto:destek@example.org"))
        assertFalse(opensInsideApp("http://kelimeris.com/"))
    }

    @Test
    fun lookalikeHostsLeaveTheApp() {
        assertFalse(opensInsideApp("https://sahtekelimeris.com/"))
        assertFalse(opensInsideApp("https://kelimeris.com.ornek.org/"))
        assertFalse(opensInsideApp("https://kelimeris.com@ornek.org/"))
        assertFalse(opensInsideApp("bozuk adres"))
    }
}
