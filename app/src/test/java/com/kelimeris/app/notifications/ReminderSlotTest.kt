package com.kelimeris.app.notifications

import java.util.Calendar
import java.util.GregorianCalendar
import java.util.TimeZone
import org.junit.Assert.assertEquals
import org.junit.Test

class ReminderSlotTest {

    private fun istanbul(day: Int, hour: Int, minute: Int, second: Int = 0): Calendar =
        GregorianCalendar(TimeZone.getTimeZone("Europe/Istanbul")).apply {
            clear()
            set(2026, Calendar.DECEMBER, day, hour, minute, second)
        }

    @Test
    fun laterTodayWhenTimeHasNotPassed() {
        val now = istanbul(28, 11, 32)
        assertEquals(istanbul(28, 12, 0).timeInMillis, ReminderSlot.NOON.nextTriggerMillis(now))
        assertEquals(istanbul(28, 20, 0).timeInMillis, ReminderSlot.EVENING.nextTriggerMillis(now))
    }

    @Test
    fun tomorrowWhenTimeHasPassed() {
        val now = istanbul(28, 12, 25)
        assertEquals(istanbul(29, 12, 0).timeInMillis, ReminderSlot.NOON.nextTriggerMillis(now))
    }

    @Test
    fun tomorrowWhenAlarmFiresExactlyOnTime() {
        val now = istanbul(28, 20, 0)
        assertEquals(istanbul(29, 20, 0).timeInMillis, ReminderSlot.EVENING.nextTriggerMillis(now))
    }

    @Test
    fun rollsOverToNextYear() {
        val now = istanbul(31, 21, 0, 5)
        val expected = istanbul(31, 20, 0).apply { add(Calendar.DAY_OF_YEAR, 1) }
        assertEquals(expected.timeInMillis, ReminderSlot.EVENING.nextTriggerMillis(now))
    }
}
