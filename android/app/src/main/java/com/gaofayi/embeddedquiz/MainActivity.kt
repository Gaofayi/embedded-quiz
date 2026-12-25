package com.gaofayi.embeddedquiz

import android.annotation.SuppressLint
import android.app.Activity
import android.content.ClipData
import android.content.ClipboardManager
import android.content.ContentValues
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.provider.MediaStore
import android.view.ViewGroup
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import java.io.ByteArrayInputStream
import java.io.File
import java.io.FileOutputStream

class MainActivity : Activity() {

    private var webView: WebView? = null
    private var filePathCallback: ValueCallback<Array<Uri>>? = null
    private var lastBackPressedAt: Long = 0L

    companion object {
        private const val REQ_FILE_CHOOSER = 1001
        private const val APP_HOST = "appassets.androidplatform.net"
        private const val START_URL = "https://$APP_HOST/assets/www/index.html"
        private const val BG_COLOR = 0xFF0F172A.toInt()
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        try {
            val root = FrameLayout(this).apply {
                setBackgroundColor(BG_COLOR)
                fitsSystemWindows = true
                layoutParams = ViewGroup.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT
                )
            }

            val wv = WebView(this).apply {
                setBackgroundColor(BG_COLOR)
                layoutParams = FrameLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.MATCH_PARENT
                )
                overScrollMode = WebView.OVER_SCROLL_NEVER

                settings.apply {
                    javaScriptEnabled = true
                    domStorageEnabled = true
                    databaseEnabled = true
                    allowFileAccess = false
                    allowContentAccess = true
                    cacheMode = WebSettings.LOAD_DEFAULT
                    builtInZoomControls = false
                    displayZoomControls = false
                    useWideViewPort = true
                    loadWithOverviewMode = true
                    textZoom = 100
                    mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                }

                addJavascriptInterface(AndroidBridge(), "AndroidBridge")

                webViewClient = object : WebViewClient() {
                    override fun shouldInterceptRequest(
                        view: WebView,
                        request: WebResourceRequest
                    ): WebResourceResponse? {
                        return serveLocalAsset(request.url)
                    }

                    override fun shouldOverrideUrlLoading(
                        view: WebView,
                        request: WebResourceRequest
                    ): Boolean {
                        val uri = request.url
                        if (uri.host == APP_HOST) return false
                        return try {
                            startActivity(Intent(Intent.ACTION_VIEW, uri))
                            true
                        } catch (_: Exception) {
                            false
                        }
                    }
                }

                webChromeClient = object : WebChromeClient() {
                    override fun onShowFileChooser(
                        webView: WebView?,
                        callback: ValueCallback<Array<Uri>>?,
                        fileChooserParams: FileChooserParams?
                    ): Boolean {
                        filePathCallback?.onReceiveValue(null)
                        filePathCallback = callback
                        val intent = Intent(Intent.ACTION_GET_CONTENT).apply {
                            addCategory(Intent.CATEGORY_OPENABLE)
                            type = "*/*"
                            putExtra(Intent.EXTRA_MIME_TYPES, arrayOf("application/json", "text/plain"))
                        }
                        return try {
                            @Suppress("DEPRECATION")
                            startActivityForResult(
                                Intent.createChooser(intent, "选择进度备份 JSON 文件"),
                                REQ_FILE_CHOOSER
                            )
                            true
                        } catch (_: Exception) {
                            filePathCallback = null
                            false
                        }
                    }
                }
            }

            webView = wv
            root.addView(wv)
            setContentView(root)

            // 必须在 setContentView 之后再配置系统栏，避免在部分国产 ROM 上提前调用 insetsController 闪退
            root.post { configureSystemBars() }

            wv.loadUrl(START_URL)
        } catch (t: Throwable) {
            showCrashFallback(t)
        }
    }

    private fun serveLocalAsset(uri: Uri): WebResourceResponse? {
        if (uri.host != APP_HOST) return null
        val path = uri.path ?: return notFoundResponse()
        if (!path.startsWith("/assets/")) return notFoundResponse()
        val assetPath = path.removePrefix("/assets/")
        if (assetPath.isEmpty() || assetPath.contains("..")) return notFoundResponse()
        return try {
            val stream = assets.open(assetPath)
            val lower = assetPath.lowercase()
            val (mime, encoding) = when {
                lower.endsWith(".html") -> "text/html" to "UTF-8"
                lower.endsWith(".js") -> "application/javascript" to "UTF-8"
                lower.endsWith(".json") -> "application/json" to "UTF-8"
                lower.endsWith(".css") -> "text/css" to "UTF-8"
                lower.endsWith(".svg") -> "image/svg+xml" to "UTF-8"
                lower.endsWith(".png") -> "image/png" to null
                lower.endsWith(".jpg") || lower.endsWith(".jpeg") -> "image/jpeg" to null
                lower.endsWith(".webp") -> "image/webp" to null
                lower.endsWith(".ico") -> "image/x-icon" to null
                else -> "application/octet-stream" to null
            }
            val headers = mapOf("Access-Control-Allow-Origin" to "*")
            WebResourceResponse(mime, encoding, 200, "OK", headers, stream)
        } catch (_: Exception) {
            notFoundResponse()
        }
    }

    private fun notFoundResponse(): WebResourceResponse {
        return WebResourceResponse(
            "text/plain",
            "UTF-8",
            404,
            "Not Found",
            emptyMap(),
            ByteArrayInputStream(ByteArray(0))
        )
    }

    private fun configureSystemBars() {
        runCatching {
            @Suppress("DEPRECATION")
            window.statusBarColor = Color.parseColor("#0F172A")
            @Suppress("DEPRECATION")
            window.navigationBarColor = Color.parseColor("#0F172A")
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                window.insetsController?.setSystemBarsAppearance(
                    0,
                    WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS or
                        WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS
                )
            }
        }
    }

    private fun showCrashFallback(t: Throwable) {
        val trace = buildString {
            appendLine("嵌入式刷题册启动遇到异常（请截图或复制发给开发者排查）：")
            appendLine("Android API: ${Build.VERSION.SDK_INT} | Model: ${Build.MANUFACTURER} ${Build.MODEL}")
            appendLine()
            appendLine(t.stackTraceToString())
        }
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(BG_COLOR)
            setPadding(40, 80, 40, 40)
        }
        val btn = Button(this).apply {
            text = "复制错误信息"
            setOnClickListener {
                val cm = getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager
                cm.setPrimaryClip(ClipData.newPlainText("crash", trace))
                Toast.makeText(this@MainActivity, "已复制到剪贴板", Toast.LENGTH_SHORT).show()
            }
        }
        val tv = TextView(this).apply {
            text = trace
            setTextColor(Color.parseColor("#FCA5A5"))
            textSize = 13f
            setTextIsSelectable(true)
            setPadding(0, 24, 0, 0)
        }
        box.addView(btn)
        box.addView(tv)
        val scroll = ScrollView(this).apply {
            setBackgroundColor(BG_COLOR)
            addView(box)
        }
        setContentView(scroll)
    }

    @Deprecated("Deprecated in Java")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == REQ_FILE_CHOOSER) {
            val result = if (resultCode == RESULT_OK && data?.data != null) {
                arrayOf(data.data!!)
            } else {
                null
            }
            filePathCallback?.onReceiveValue(result)
            filePathCallback = null
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        val wv = webView
        if (wv == null) {
            finish()
            return
        }
        wv.evaluateJavascript(
            "(function(){ return window.__eqHandleBack ? window.__eqHandleBack() : 'exit'; })()"
        ) { value ->
            if (value == "\"handled\"") {
                return@evaluateJavascript
            }
            val now = System.currentTimeMillis()
            if (now - lastBackPressedAt < 2000L) {
                finish()
            } else {
                lastBackPressedAt = now
                Toast.makeText(this, "再按一次返回退出刷题册", Toast.LENGTH_SHORT).show()
            }
        }
    }

    override fun onPause() {
        webView?.evaluateJavascript("window.__eqFlushSync && window.__eqFlushSync()", null)
        super.onPause()
    }

    override fun onStop() {
        webView?.evaluateJavascript("window.__eqFlushSync && window.__eqFlushSync()", null)
        super.onStop()
    }

    override fun onDestroy() {
        filePathCallback?.onReceiveValue(null)
        filePathCallback = null
        webView?.destroy()
        webView = null
        super.onDestroy()
    }

    inner class AndroidBridge {
        @JavascriptInterface
        fun saveJson(filename: String, content: String) {
            val safeName = filename.replace(Regex("[^a-zA-Z0-9._-]"), "_")
            runOnUiThread {
                try {
                    val bytes = content.toByteArray(Charsets.UTF_8)
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                        val values = ContentValues().apply {
                            put(MediaStore.Downloads.DISPLAY_NAME, safeName)
                            put(MediaStore.Downloads.MIME_TYPE, "application/json")
                            put(MediaStore.Downloads.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS)
                        }
                        val uri = contentResolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values)
                        if (uri != null) {
                            contentResolver.openOutputStream(uri)?.use { it.write(bytes) }
                            Toast.makeText(
                                this@MainActivity,
                                "进度已保存到「下载」目录：$safeName",
                                Toast.LENGTH_LONG
                            ).show()
                            return@runOnUiThread
                        }
                    }
                    val dir = getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS) ?: filesDir
                    val outFile = File(dir, safeName)
                    FileOutputStream(outFile).use { it.write(bytes) }
                    Toast.makeText(
                        this@MainActivity,
                        "进度已保存：${outFile.absolutePath}",
                        Toast.LENGTH_LONG
                    ).show()
                } catch (e: Exception) {
                    Toast.makeText(
                        this@MainActivity,
                        "导出失败：${e.message}",
                        Toast.LENGTH_LONG
                    ).show()
                }
            }
        }
    }
}
