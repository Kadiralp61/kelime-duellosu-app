package com.kelimeris.app.notifications

import android.app.AlarmManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import com.kelimeris.app.util.AppConstants

/**
 * Hatırlatmaları AlarmManager ile kurar. WorkManager işleri telefon uyku modundayken (Doze)
 * çalışmadığı için bildirimler ancak uygulama açılınca geliyordu.
 */
object ReminderScheduler {

    /** Her hatırlatmanın sıradaki alarmını kurar; kurulu alarm varsa yenisiyle değişir. */
    fun scheduleAll(context: Context) {
        val prefs = context.getSharedPreferences(AppConstants.PREFS_NAME, Context.MODE_PRIVATE)
        if (!prefs.getBoolean(AppConstants.KEY_NOTIFICATIONS_ENABLED, true)) {
            cancelAll(context)
            return
        }
        // İzin yoksa da planla; izin sonradan verilirse alarm çalınca bildirim gösterilir.
        ReminderSlot.entries.forEach { slot -> scheduleNext(context, slot) }
        prefs.edit().putBoolean(AppConstants.KEY_NOTIFICATIONS_SCHEDULED, true).apply()
    }

    fun scheduleNext(context: Context, slot: ReminderSlot) {
        // Tam zamanlı alarm özel izin ister; bu tür izinsizdir ve uyku modunda da çalışır,
        // yalnızca biraz gecikebilir.
        alarmManager(context).setAndAllowWhileIdle(
            AlarmManager.RTC_WAKEUP,
            slot.nextTriggerMillis(),
            pendingIntentFor(context, slot)
        )
    }

    fun cancelAll(context: Context) {
        ReminderSlot.entries.forEach { slot ->
            alarmManager(context).cancel(pendingIntentFor(context, slot))
        }
    }

    fun setEnabled(context: Context, enabled: Boolean) {
        val prefs = context.getSharedPreferences(AppConstants.PREFS_NAME, Context.MODE_PRIVATE)
        prefs.edit().putBoolean(AppConstants.KEY_NOTIFICATIONS_ENABLED, enabled).apply()
        if (enabled) scheduleAll(context) else cancelAll(context)
    }

    private fun alarmManager(context: Context) =
        context.getSystemService(Context.ALARM_SERVICE) as AlarmManager

    private fun pendingIntentFor(context: Context, slot: ReminderSlot): PendingIntent =
        PendingIntent.getBroadcast(
            context,
            slot.notificationId,
            Intent(context, ReminderReceiver::class.java)
                .putExtra(ReminderReceiver.EXTRA_SLOT, slot.name),
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
}
