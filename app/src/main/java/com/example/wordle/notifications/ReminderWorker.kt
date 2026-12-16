package com.example.wordle.notifications

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters

class ReminderWorker(
    appContext: Context,
    params: WorkerParameters
) : CoroutineWorker(appContext, params) {

    override suspend fun doWork(): Result {
        val slot = inputData.getString(KEY_SLOT) ?: return Result.success()
        val (title, message, notificationId) = when (slot) {
            SLOT_NOON -> Triple(
                "Günün kelimesi seni bekliyor",
                "Öğle molasında bugünün kelimesini çözmeye ne dersin?",
                NOTIF_ID_NOON
            )
            SLOT_EVENING -> Triple(
                "Akşam düellosu zamanı",
                "Günün kelimesini kaçırma! Bir tur oynayıp serini koru.",
                NOTIF_ID_EVENING
            )
            else -> return Result.success()
        }

        NotificationHelper.showDailyReminder(applicationContext, title, message, notificationId)

        // Bir sonraki gün aynı saat için yeniden planla.
        ReminderScheduler.scheduleNextForSlot(applicationContext, slot)
        return Result.success()
    }

    companion object {
        const val KEY_SLOT = "slot"
        const val SLOT_NOON = "noon"
        const val SLOT_EVENING = "evening"
        const val NOTIF_ID_NOON = 1001
        const val NOTIF_ID_EVENING = 1002
    }
}
