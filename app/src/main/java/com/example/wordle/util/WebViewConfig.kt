package com.example.wordle.util

object WebViewConfig {
    const val USER_AGENT_SUFFIX = " KelimeDuellosuApp/1.1"

    // Sadece Lovable rozetlerini/footer gizler; site CSS'ine mudahale etmez.
    val CLEANUP_JS: String = """
        (function() {
            try {
                var elements = document.querySelectorAll('[class*="lovable"], [id*="lovable"], .lovable-badge');
                elements.forEach(function(el) {
                    el.style.setProperty('display', 'none', 'important');
                });

                var footers = document.querySelectorAll('footer');
                footers.forEach(function(f) {
                    f.style.setProperty('display', 'none', 'important');
                });
            } catch (e) { /* no-op */ }
        })();
    """.trimIndent()
}
