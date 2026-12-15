package com.example.wordle.util

object WebViewConfig {
    const val USER_AGENT_SUFFIX = " KelimeDuellosuApp/1.1"

    // Lovable rozetlerini/footer'? gizler ve koyu arka plan? korur.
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

                if (!document.getElementById('kd-app-style')) {
                    var style = document.createElement('style');
                    style.id = 'kd-app-style';
                    style.type = 'text/css';
                    style.innerHTML = `
                        body, html, #root, main, #app, .min-h-screen {
                            background-color: #121212 !important;
                        }
                        h1, h2, h3, h4, h5, h6, .text-foreground, [class*="title"] {
                            color: #f3f4f6 !important;
                        }
                        p, span, .text-muted-foreground {
                            color: #9ca3af !important;
                        }
                    `;
                    document.head.appendChild(style);
                }
            } catch (e) { /* no-op */ }
        })();
    """.trimIndent()
}
