package com.globeaccess.solutions

import android.os.Bundle
import android.util.Patterns
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Toast
import androidx.fragment.app.Fragment
import com.globeaccess.solutions.databinding.FragmentContactBinding

class ContactFragment : Fragment() {

    private var _binding: FragmentContactBinding? = null
    private val binding get() = _binding!!

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentContactBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        setupClickListeners()
    }

    private fun setupClickListeners() {
        binding.btnSend.setOnClickListener {
            if (validateForm()) {
                Toast.makeText(requireContext(), getString(R.string.message_sent), Toast.LENGTH_LONG).show()
                clearForm()
            }
        }
    }

    private fun validateForm(): Boolean {
        var isValid = true

        val name = binding.etName.text?.toString()?.trim() ?: ""
        if (name.isEmpty()) {
            binding.tilName.error = getString(R.string.error_name_required)
            isValid = false
        } else {
            binding.tilName.error = null
        }

        val email = binding.etEmail.text?.toString()?.trim() ?: ""
        if (email.isEmpty()) {
            binding.tilEmail.error = getString(R.string.error_email_required)
            isValid = false
        } else if (!Patterns.EMAIL_ADDRESS.matcher(email).matches()) {
            binding.tilEmail.error = getString(R.string.error_email_invalid)
            isValid = false
        } else {
            binding.tilEmail.error = null
        }

        val company = binding.etCompany.text?.toString()?.trim() ?: ""
        if (company.isEmpty()) {
            binding.tilCompany.error = getString(R.string.error_company_required)
            isValid = false
        } else {
            binding.tilCompany.error = null
        }

        val message = binding.etMessage.text?.toString()?.trim() ?: ""
        if (message.isEmpty()) {
            binding.tilMessage.error = getString(R.string.error_message_required)
            isValid = false
        } else {
            binding.tilMessage.error = null
        }

        return isValid
    }

    private fun clearForm() {
        binding.etName.text?.clear()
        binding.etEmail.text?.clear()
        binding.etCompany.text?.clear()
        binding.etMessage.text?.clear()
        binding.tilName.error = null
        binding.tilEmail.error = null
        binding.tilCompany.error = null
        binding.tilMessage.error = null
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
