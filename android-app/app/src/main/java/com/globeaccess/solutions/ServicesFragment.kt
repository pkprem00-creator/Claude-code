package com.globeaccess.solutions

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Toast
import androidx.fragment.app.Fragment
import androidx.recyclerview.widget.LinearLayoutManager
import com.globeaccess.solutions.databinding.FragmentServicesBinding
import com.globeaccess.solutions.models.Service

class ServicesFragment : Fragment() {

    private var _binding: FragmentServicesBinding? = null
    private val binding get() = _binding!!

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentServicesBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        setupRecyclerView()
    }

    private fun setupRecyclerView() {
        val services = listOf(
            Service(1, getString(R.string.service_connectivity), getString(R.string.service_connectivity_desc), R.drawable.ic_connectivity),
            Service(2, getString(R.string.service_cloud), getString(R.string.service_cloud_desc), R.drawable.ic_cloud),
            Service(3, getString(R.string.service_telecom), getString(R.string.service_telecom_desc), R.drawable.ic_telecom),
            Service(4, getString(R.string.service_security), getString(R.string.service_security_desc), R.drawable.ic_security),
            Service(5, getString(R.string.service_managed_it), getString(R.string.service_managed_it_desc), R.drawable.ic_managed_it),
            Service(6, getString(R.string.service_analytics), getString(R.string.service_analytics_desc), R.drawable.ic_analytics)
        )

        val adapter = ServiceAdapter(services) { service ->
            Toast.makeText(requireContext(), "Learn more: ${service.title}", Toast.LENGTH_SHORT).show()
        }

        binding.servicesRecyclerView.apply {
            layoutManager = LinearLayoutManager(requireContext())
            this.adapter = adapter
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
