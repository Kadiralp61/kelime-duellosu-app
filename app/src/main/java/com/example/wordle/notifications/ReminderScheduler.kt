package com.example.wordle.notifications

import android.content.Context
import androidx.work.ExistingWorkPolicy
import androidx.work.OneTimeWorkRequestBuilder
import androidx.work.WorkManager
import androidx.work.workDataOf
import com.example.wordle.util.AppConstants
import java.util.Calendar
import java.util.concurrent.TimeUnit

object ReminderScheduler {

    data class ReminderSlot(val name: String, val hour: Int, val minute: Int)

    // Kullanıcı isteği: sabah 12:00 ve akşam 20:00.
    val SLOTS = listOf(
        ReminderSlot(ReminderWorker.SLOT_NOON, 12, 0),
        ReminderSlot(ReminderWorker.SLOT_EVENING, 20, 0),
    )

    fun scheduleAll(context: Context, replace: Boolean = false) {
        val prefs = context.getSharedPreferences(AppConstants.PREFS_NAME, Context.MODE_PRIVATE)
        if (!prefs.getBoolean(AppConstants.KEY_NOTIFICATIONS_ENABLED, true)) {
            cancelAll(context)
            return
        }
        // İzin yoksa da planla; izin verildiğinde işler çalışınca bildirim gösterilir.
        SLOTS.forEach { slot -> scheduleNextForSlot(context, slot.name, replace) }
        prefs.edit().putBoolean(AppConstants.KEY_NOTIFICATIONS_SCHEDULED, true).apply()
    }

    fun scheduleNextForSlot(context: Context, slotName: String, replace: Boolean = true) {
        val slot = SLOTS.firstOrNull { it.name == slotName } ?: return
        val prefs = context.getSharedPreferences(AppConstants.PREFS_NAME, Context.MODE_PRIVATE)
        if (!prefs.getBoolean(AppConstants.KEY_NOTIFICATIONS_ENABLED, true)) return

        val delayMs = millisUntilNext(slot.hour, slot.minute)

        val request = OneTimeWorkRequestBuilder<ReminderWorker>()
            .setInitialDelay(delayMs, TimeUnit.MILLISECONDS)
            .addTag(tagFor(slot.name))
            .setInputData(workDataOf(ReminderWorker.KEY_SLOT to slot.name))
            .build()

        WorkManager.getInstance(context).enqueueUniqueWork(
            uniqueNameFor(slot.name),
            if (replace) ExistingWorkPolicy.REPLACE else ExistingWorkPolicy.KEEP,
            request
        )
    }

    fun cancelAll(context: Context) {
        SLOTS.forEach { slot ->
            WorkManager.getInstance(context).cancelUniqueWork(uniqueNameFor(slot.name))
        }
    }

    fun setEnabled(context: Context, enabled: Boolean) {
        val prefs = context.getSharedPreferences(AppConstants.PREFS_NAME, Context.MODE_PRIVATE)
        prefs.edit().putBoolean(AppConstants.KEY_NOTIFICATIONS_ENABLED, enabled).apply()
        if (enabled) scheduleAll(context, replace = true) else cancelAll(context)
    }

    private fun millisUntilNext(hour: Int, minute: Int): Long {
        val now = Calendar.getInstance()
        val next = Calendar.getInstance().apply {
            set(Calendar.HOUR_OF_DAY, hour)
            set(Calendar.MINUTE, minute)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
            if (timeInMillis <= now.timeInMillis) {
                add(Calendar.DAY_OF_YEAR, 1)
            }
        }
        return next.timeInMillis - now.timeInMillis
    }

    private fun uniqueNameFor(slot: String): String = "reminder_$slot"
    private fun tagFor(slot: String): String = "daily_reminder_$slot"
}
