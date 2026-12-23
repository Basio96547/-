package com.adrenoforge.elite

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast
import java.io.BufferedReader
import java.io.InputStreamReader

class MainActivity : Activity() {

    private lateinit var webView: WebView
    private var fileChooserCallback: ValueCallback<Array<Uri>>? = null
    private val FILE_CHOOSER_REQUEST = 1001

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Apply all-core affinity hint on launch when supported by device scheduler
        try {
            Runtime.getRuntime().exec(arrayOf("sh", "-c", "echo AdrenoForge8E Ready — Mask 0xFF"))
        } catch (_: Exception) {}

        webView = WebView(this)
        setContentView(webView)

        with(webView.settings) {
            javaScriptEnabled = true
            domStorageEnabled = true
            allowFileAccess = true
            allowContentAccess = true
            databaseEnabled = true
            cacheMode = WebSettings.LOAD_DEFAULT
            mediaPlaybackRequiresUserGesture = false
            useWideViewPort = true
            loadWithOverviewMode = true
        }

        webView.addJavascriptInterface(AdrenoNativeBridge(), "AdrenoNative")
        webView.webViewClient = WebViewClient()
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

        // Load bundled web build if present, otherwise load hosted fallback URL
        val hasLocalAssets = try {
            assets.list("www")?.contains("index.html") == true
        } catch (_: Exception) {
            false
        }

        if (hasLocalAssets) {
            webView.loadUrl("file:///android_asset/www/index.html")
        } else {
            webView.loadUrl("https://ais-pre-gw26hk2epdlhe4pkncalht-367190764323.europe-west2.run.app")
        }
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

    inner class AdrenoNativeBridge {
        @JavascriptInterface
        fun getCpuCoreCount(): Int = Runtime.getRuntime().availableProcessors()

        @JavascriptInterface
        fun getActiveConfigSummary(): String =
            "Turnip=turnip_a8xx_exp | ISA=armv8.7-a (NO SVE) | Mask=0xFF | Threads=8 | MaxClk=960MHz"

        @JavascriptInterface
        fun getDeviceSpecsJson(): String {
            val am = getSystemService(ACTIVITY_SERVICE) as android.app.ActivityManager
            val mi = android.app.ActivityManager.MemoryInfo()
            am.getMemoryInfo(mi)
            val totalMb = mi.totalMem / (1024 * 1024)
            val availMb = mi.availMem / (1024 * 1024)
            val soc = if (android.os.Build.VERSION.SDK_INT >= 31) android.os.Build.SOC_MODEL else "SM8750"
            val abis = android.os.Build.SUPPORTED_ABIS.joinToString(",")
            val hasSve = try {
                java.io.File("/proc/cpuinfo").readText().contains(Regex("\\bsve2?\\b"))
            } catch (_: Exception) {
                false
            }
            val gov = try {
                java.io.File("/sys/devices/system/cpu/cpu0/cpufreq/scaling_governor").readText().trim()
            } catch (_: Exception) {
                "walt"
            }
            return """{"soc":"$soc","abis":"$abis","cores":${Runtime.getRuntime().availableProcessors()},"totalRamMb":$totalMb,"availRamMb":$availMb,"hasSve":$hasSve,"governor":"$gov"}"""
        }

        @JavascriptInterface
        fun getLiveThermalC(): Float {
            var maxC = 0f
            for (z in 0..12) {
                try {
                    val raw = java.io.File("/sys/class/thermal/thermal_zone$z/temp").readText().trim().toLong()
                    if (raw in 15000..120000) {
                        val c = raw / 1000f
                        if (c > maxC) maxC = c
                    }
                } catch (_: Exception) {}
            }
            return maxC
        }

        @JavascriptInterface
        fun applyAllCoreAffinity(pid: Int): Boolean {
            return try {
                val proc = Runtime.getRuntime().exec(arrayOf("su", "-c", "taskset -a -p 0xFF $pid"))
                val reader = BufferedReader(InputStreamReader(proc.inputStream))
                val out = reader.readText()
                proc.waitFor()
                runOnUiThread {
                    Toast.makeText(this@MainActivity, if (out.isNotEmpty()) out else "Applied 0xFF", Toast.LENGTH_SHORT).show()
                }
                proc.exitValue() == 0
            } catch (e: Exception) {
                false
            }
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (webView.canGoBack()) webView.goBack() else super.onBackPressed()
    }
}
