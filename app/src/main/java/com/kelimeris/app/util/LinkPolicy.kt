package com.kelimeris.app.util

import java.net.URI

/**
 * Yalnızca kelimeris.com sayfaları uygulama içinde açılır; diğer her bağlantı
 * (başka siteler, mailto:, tel: ...) cihazdaki ilgili uygulamaya bırakılır.
 */
fun opensInsideApp(url: String): Boolean {
    val uri = runCatching { URI(url) }.getOrNull() ?: return false
    val host = uri.host?.lowercase() ?: return false
    return uri.scheme.equals("https", ignoreCase = true) &&
        (host == AppConstants.APP_HOST || host.endsWith(".${AppConstants.APP_HOST}"))
}
