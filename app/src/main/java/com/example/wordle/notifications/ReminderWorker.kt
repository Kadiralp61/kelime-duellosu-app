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
                "G?n?n kelimesi seni bekliyor",
                "??le molas?nda bug?n?n kelimesini ??zmeye ne dersin?",
                NOTIF_ID_NOON
            )
            SLOT_EVENING -> Triple(
                "Ak?am d?ellosu zaman?",
                "G?n?n kelimesini ka??rma! Bir tur oynay?p serini koru.",
                NOTIF_ID_EVENING
            )
            else -> return Result.success()
        }

        NotificationHelper.showDailyReminder(applicationContext, title, message, notificationId)

        // Bir sonraki g?n ayn? saat i?in yeniden planla.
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
