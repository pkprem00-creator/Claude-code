package com.globeaccess.solutions

import android.animation.Animator
import android.animation.AnimatorListenerAdapter
import android.animation.ValueAnimator
import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.view.animation.DecelerateInterpolator
import android.widget.TextView
import androidx.fragment.app.Fragment
import androidx.navigation.fragment.findNavController
import com.globeaccess.solutions.databinding.FragmentHomeBinding

class HomeFragment : Fragment() {

    private var _binding: FragmentHomeBinding? = null
    private val binding get() = _binding!!

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentHomeBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        setupClickListeners()
    }

    override fun onResume() {
        super.onResume()
        animateStats()
    }

    private fun setupClickListeners() {
        binding.btnGetStarted.setOnClickListener {
            findNavController().navigate(R.id.servicesFragment)
        }

        binding.cardConnectivity.setOnClickListener {
            findNavController().navigate(R.id.servicesFragment)
        }

        binding.cardCloud.setOnClickListener {
            findNavController().navigate(R.id.servicesFragment)
        }

        binding.cardSecurity.setOnClickListener {
            findNavController().navigate(R.id.servicesFragment)
        }

        binding.cardAnalytics.setOnClickListener {
            findNavController().navigate(R.id.servicesFragment)
        }
    }

    private fun animateStats() {
        animateCountUp(binding.tvStatCountries, 0, 150, "150+")
        animateCountUp(binding.tvStatClients, 0, 5000, "5,000+")
        animateCountUp(binding.tvStatUptime, 0, 99, "99.9%")
        animateCountUp(binding.tvStatSupport, 0, 24, "24/7")
    }

    private fun animateCountUp(textView: TextView, from: Int, to: Int, finalText: String) {
        val animator = ValueAnimator.ofInt(from, to)
        animator.duration = 1500
        animator.interpolator = DecelerateInterpolator()
        animator.addUpdateListener { animation ->
            val value = animation.animatedValue as Int
            textView.text = value.toString()
        }
        animator.addListener(object : AnimatorListenerAdapter() {
            override fun onAnimationEnd(animation: Animator) {
                textView.text = finalText
            }
        })
        animator.start()
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
