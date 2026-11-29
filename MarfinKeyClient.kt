// Contoh integrasi Android Kotlin. Tambahkan INTERNET permission di AndroidManifest.xml.
// Panggil validate() sebelum membuka fitur yang dilindungi.
package your.package.name

import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

object MarfinKeyClient {
    private const val API = "https://YOUR-DOMAIN.vercel.app/api/activate"

    fun validate(appId: String, licenseKey: String, deviceId: String): Boolean {
        val connection = (URL(API).openConnection() as HttpURLConnection).apply {
            requestMethod = "POST"
            connectTimeout = 12000
            readTimeout = 12000
            doOutput = true
            setRequestProperty("Content-Type", "application/json")
        }
        return try {
            val payload = JSONObject().put("appId", appId)
                .put("key", licenseKey).put("deviceId", deviceId)
            connection.outputStream.use { it.write(payload.toString().toByteArray(Charsets.UTF_8)) }
            val stream = if (connection.responseCode in 200..299) connection.inputStream else connection.errorStream
            val response = stream.bufferedReader().use { it.readText() }
            connection.responseCode in 200..299 && JSONObject(response).optBoolean("valid", false)
        } finally { connection.disconnect() }
    }
}
