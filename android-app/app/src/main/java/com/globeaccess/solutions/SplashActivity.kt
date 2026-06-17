package com.globeaccess.solutions

import android.annotation.SuppressLint
import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.animation.AlphaAnimation
import androidx.appcompat.app.AppCompatActivity
import com.globeaccess.solutions.databinding.ActivitySplashBinding

@SuppressLint("CustomSplashScreen")
class SplashActivity : AppCompatActivity() {

    private lateinit var binding: ActivitySplashBinding

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = ActivitySplashBinding.inflate(layoutInflater)
        setContentView(binding.root)

        startFadeInAnimations()

        Handler(Looper.getMainLooper()).postDelayed({
            startActivity(Intent(this, MainActivity::class.java))
            finish()
        }, 2500)
    }

    private fun startFadeInAnimations() {
        val fadeIn = AlphaAnimation(0f, 1f).apply {
            duration = 1000
            fillAfter = true
        }

        val fadeInDelayed = AlphaAnimation(0f, 1f).apply {
            duration = 1000
            startOffset = 300
            fillAfter = true
        }

        val fadeInMoreDelayed = AlphaAnimation(0f, 1f).apply {
            duration = 1000
            startOffset = 600
            fillAfter = true
        }

        binding.ivGlobe.startAnimation(fadeIn)
        binding.tvCompanyName.startAnimation(fadeInDelayed)
        binding.tvTagline.startAnimation(fadeInMoreDelayed)
        binding.divider.startAnimation(fadeInMoreDelayed)

        binding.ivGlobe.alpha = 1f
        binding.tvCompanyName.alpha = 1f
        binding.tvTagline.alpha = 1f
        binding.divider.alpha = 1f
    }
}
