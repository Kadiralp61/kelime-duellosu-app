package com.kelimeris.app.notifications

import java.util.Calendar

/** Günlük hatırlatmalar: telefonun yerel saatiyle 12:00 ve 20:00. */
enum class ReminderSlot(
    val hour: Int,
    val minute: Int,
    val notificationId: Int,
    val title: String,
    val message: String,
) {
    NOON(
        hour = 12,
        minute = 0,
        notificationId = 1001,
        title = "Günün kelimesi seni bekliyor",
        message = "Öğle molasında bugünün kelimesini çözmeye ne dersin?",
    ),
    EVENING(
        hour = 20,
        minute = 0,
        notificationId = 1002,
        title = "Akşam düellosu zamanı",
        message = "Günün kelimesini kaçırma! Bir tur oynayıp serini koru.",
    );

    /** [now] anından sonraki ilk hatırlatma zamanı; [now] değişmez. */
    fun nextTriggerMillis(now: Calendar = Calendar.getInstance()): Long {
        val next = (now.clone() as Calendar).apply {
            set(Calendar.HOUR_OF_DAY, hour)
            set(Calendar.MINUTE, minute)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }
        if (next.timeInMillis <= now.timeInMillis) next.add(Calendar.DAY_OF_YEAR, 1)
        return next.timeInMillis
    }
}
