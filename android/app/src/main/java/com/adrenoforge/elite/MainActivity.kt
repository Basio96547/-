package com.adrenoforge.elite

import android.annotation.SuppressLint
import android.app.Activity
import android.content.ContentValues
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.os.Environment
import android.provider.MediaStore
import android.provider.OpenableColumns
import android.util.Base64
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import androidx.webkit.WebViewAssetLoader
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import java.util.concurrent.ConcurrentLinkedQueue
import java.util.concurrent.TimeUnit

class MainActivity : Activity() {

    private lateinit var webView: WebView
    private var fileChooserCallback: ValueCallback<Array<Uri>>? = null
    private val pendingNsp = ConcurrentLinkedQueue<String>()

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        webView = WebView(this)
        setContentView(webView)

        with(webView.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = false
            useWideViewPort = true
            loadWithOverviewMode = true
        }

        // The web bundle is served from a virtual https origin: module scripts
        // and stylesheets are blocked by CORS when loaded from file://.
        val assetLoader = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(
                view: WebView,
                request: WebResourceRequest
            ): WebResourceResponse? = assetLoader.shouldInterceptRequest(request.url)

            // Only bundled pages may run inside the WebView (they can reach the native bridge).
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                if (request.url.host == WebViewAssetLoader.DEFAULT_DOMAIN) return false
                try {
                    startActivity(Intent(Intent.ACTION_VIEW, request.url))
                } catch (_: Exception) {}
                return true
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(
                view: WebView?,
                callback: ValueCallback<Array<Uri>>?,
                params: FileChooserParams?
            ): Boolean {
                fileChooserCallback?.onReceiveValue(null)
                fileChooserCallback = callback
                val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = "*/*"
                    putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true)
                }
                startActivityForResult(intent, FILE_CHOOSER_REQUEST)
                return true
            }
        }

        webView.addJavascriptInterface(AdrenoNativeBridge(), "AdrenoNative")
        webView.loadUrl("https://${WebViewAssetLoader.DEFAULT_DOMAIN}/assets/www/index.html")

        val fromHistory = intent.flags and Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY != 0
        if (savedInstanceState == null && !fromHistory) handleViewIntent(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        handleViewIntent(intent)
    }

    /** Reads the leading 64 KB of an opened .nsp file and hands it to the web UI. */
    private fun handleViewIntent(intent: Intent?) {
        if (intent?.action != Intent.ACTION_VIEW) return
        val uri = intent.data ?: return
        Thread {
            try {
                var name = uri.lastPathSegment ?: "file"
                var size = 0L
                contentResolver.query(
                    uri, arrayOf(OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE), null, null, null
                )?.use { c ->
                    if (c.moveToFirst()) {
                        if (!c.isNull(0)) name = c.getString(0)
                        if (!c.isNull(1)) size = c.getLong(1)
                    }
                }
                val lower = name.lowercase()
                if (!lower.endsWith(".nsp") && !lower.endsWith(".nsz")) {
                    toast("هذا ليس ملف NSP: $name")
                    return@Thread
                }
                val header = ByteArray(65536)
                var read = 0
                contentResolver.openInputStream(uri)!!.use { input ->
                    while (read < header.size) {
                        val n = input.read(header, read, header.size - read)
                        if (n < 0) break
                        read += n
                    }
                }
                pendingNsp.add(
                    JSONObject()
                        .put("name", name)
                        .put("size", size)
                        .put("headerBase64", Base64.encodeToString(header, 0, read, Base64.NO_WRAP))
                        .toString()
                )
                runOnUiThread {
                    webView.evaluateJavascript("window.dispatchEvent(new Event('adreno-nsp'))", null)
                }
            } catch (_: Exception) {
                toast("تعذرت قراءة ملف NSP")
            }
        }.start()
    }

    private fun toast(message: String) = runOnUiThread {
        Toast.makeText(this, message, Toast.LENGTH_LONG).show()
    }

    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == FILE_CHOOSER_REQUEST) {
            val uris = mutableListOf<Uri>()
            if (resultCode == RESULT_OK && data != null) {
                data.clipData?.let { clip ->
                    for (i in 0 until clip.itemCount) {
                        uris.add(clip.getItemAt(i).uri)
                    }
                } ?: data.data?.let { uris.add(it) }
            }
            fileChooserCallback?.onReceiveValue(if (uris.isEmpty()) null else uris.toTypedArray())
            fileChooserCallback = null
        }
    }

    /**
     * Runs the bundled C11 CLI (shipped as libadrenoforge_cli.so so Android
     * extracts it into nativeLibraryDir, where it is allowed to execute).
     */
    private fun runNativeCli(mode: String, confText: String, appName: String): String {
        val libDir = applicationInfo.nativeLibraryDir
        val out = File.createTempFile("cli", ".out", cacheDir)
        val conf = File.createTempFile("cli", ".conf", cacheDir)
        try {
            conf.writeText(confText)
            val safeApp = appName.takeIf { it.matches(Regex("[a-zA-Z0-9._-]{1,64}")) }
            val args: List<String> = when (mode) {
                "device" -> listOf("--device")
                "probe" -> listOf("--probe")
                "plan" -> listOf("--config", conf.path, "--plan", "--env", "--device") +
                    (safeApp?.let { listOf("--app", it) } ?: emptyList())
                "app" -> listOf("--app", safeApp ?: "generic", "--plan", "--env")
                "tune" -> listOf("--config", conf.path, "--tune-script")
                else -> return result(false, "", "Unknown mode")
            }
            val builder = ProcessBuilder(listOf("$libDir/libadrenoforge_cli.so") + args)
                .redirectErrorStream(true)
                .redirectOutput(out)
            builder.environment()["LD_LIBRARY_PATH"] = libDir
            val process = builder.start()
            if (!process.waitFor(5, TimeUnit.SECONDS)) {
                process.destroyForcibly()
                return result(false, "", "انتهت مهلة أداة adrenoforge_cli")
            }
            val text = out.readText()
            return if (process.exitValue() == 0) result(true, text, "") else result(false, "", text)
        } catch (e: Exception) {
            return result(false, "", e.message ?: "تعذر تشغيل أداة adrenoforge_cli")
        } finally {
            out.delete()
            conf.delete()
        }
    }

    private fun result(ok: Boolean, out: String, error: String): String =
        JSONObject().put("ok", ok).put("out", out).put("error", error).toString()

    inner class AdrenoNativeBridge {
        @JavascriptInterface
        fun runCli(mode: String, confText: String, appName: String): String =
            runNativeCli(mode, confText, appName)

        @JavascriptInterface
        fun listNativeLibs(): String {
            val items = JSONArray()
            File(applicationInfo.nativeLibraryDir).listFiles()?.sortedBy { it.name }?.forEach {
                items.put(JSONObject().put("name", it.name).put("sizeBytes", it.length()))
            }
            return items.toString()
        }

        @JavascriptInterface
        fun takePendingNsp(): String = pendingNsp.poll() ?: ""

        /** Saves a generated file into the public Downloads folder. */
        @JavascriptInterface
        fun saveFile(name: String, base64: String, mime: String): Boolean {
            val values = ContentValues().apply {
                put(MediaStore.Downloads.DISPLAY_NAME, name)
                put(MediaStore.Downloads.MIME_TYPE, mime)
                put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS)
                put(MediaStore.Downloads.IS_PENDING, 1)
            }
            var uri: Uri? = null
            return try {
                uri = contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)!!
                contentResolver.openOutputStream(uri!!)!!.use {
                    it.write(Base64.decode(base64, Base64.DEFAULT))
                }
                values.clear()
                values.put(MediaStore.Downloads.IS_PENDING, 0)
                contentResolver.update(uri!!, values, null, null)
                true
            } catch (_: Exception) {
                uri?.let { contentResolver.delete(it, null, null) }
                false
            }
        }

        @JavascriptInterface
        fun getDeviceSpecsJson(): String {
            val am = getSystemService(ACTIVITY_SERVICE) as android.app.ActivityManager
            val mi = android.app.ActivityManager.MemoryInfo()
            am.getMemoryInfo(mi)
            val totalMb = mi.totalMem / (1024 * 1024)
            val availMb = mi.availMem / (1024 * 1024)
            val hasSve = try {
                File("/proc/cpuinfo").readText().contains(Regex("\\bsve2?\\b"))
            } catch (_: Exception) {
                false
            }
            val specs = JSONObject()
                .put("soc", android.os.Build.SOC_MODEL)
                .put("abis", android.os.Build.SUPPORTED_ABIS.joinToString(","))
                .put("cores", Runtime.getRuntime().availableProcessors())
                .put("totalRamMb", totalMb)
                .put("availRamMb", availMb)
                .put("hasSve", hasSve)
            try {
                specs.put(
                    "governor",
                    File("/sys/devices/system/cpu/cpu0/cpufreq/scaling_governor").readText().trim()
                )
            } catch (_: Exception) {}
            return specs.toString()
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (webView.canGoBack()) webView.goBack() else super.onBackPressed()
    }

    private companion object {
        const val FILE_CHOOSER_REQUEST = 1001
    }
}
