package com.globeaccess.solutions

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.Fragment
import androidx.recyclerview.widget.LinearLayoutManager
import com.globeaccess.solutions.databinding.FragmentServicesBinding
import com.globeaccess.solutions.models.Service

class ServicesFragment : Fragment() {

    private var _binding: FragmentServicesBinding? = null
    private val binding get() = _binding!!

    override fun onCreateView(
        inflater: LayoutInflater, container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentServicesBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        val services = listOf(
            Service(
                "🌐",
                "Global Connectivity",
                "High-speed, redundant network connections spanning 150+ countries with guaranteed SLAs and sub-millisecond latency."
            ),
            Service(
                "☁️",
                "Cloud Infrastructure",
                "Scalable, secure cloud environments with multi-region deployment, disaster recovery, and real-time monitoring."
            ),
            Service(
                "📡",
                "Telecommunications",
                "Unified communications, VoIP, and next-gen 5G solutions that keep your teams connected across continents."
            ),
            Service(
                "🔒",
                "Cybersecurity",
                "End-to-end security solutions including zero-trust architecture, threat intelligence, and 24/7 SOC monitoring."
            ),
            Service(
                "⚙️",
                "Managed IT Services",
                "Proactive IT management, helpdesk support, and infrastructure monitoring so you can focus on your business."
            ),
            Service(
                "📊",
                "Analytics & AI",
                "Data-driven insights and AI-powered automation tools that transform your operational intelligence."
            )
        )

        binding.rvServices.apply {
            layoutManager = LinearLayoutManager(requireContext())
            adapter = ServiceAdapter(services)
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
