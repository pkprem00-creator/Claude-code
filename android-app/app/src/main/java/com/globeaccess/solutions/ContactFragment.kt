package com.globeaccess.solutions

import android.os.Bundle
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
        inflater: LayoutInflater, container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        _binding = FragmentContactBinding.inflate(inflater, container, false)
        return binding.root
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        binding.btnSubmit.setOnClickListener {
            val name = binding.etName.text?.toString()?.trim() ?: ""
            val email = binding.etEmail.text?.toString()?.trim() ?: ""
            val company = binding.etCompany.text?.toString()?.trim() ?: ""
            val message = binding.etMessage.text?.toString()?.trim() ?: ""

            when {
                name.isEmpty() -> binding.tilName.error = "Name is required"
                email.isEmpty() || !android.util.Patterns.EMAIL_ADDRESS.matcher(email).matches() ->
                    binding.tilEmail.error = "Valid email is required"
                message.isEmpty() -> binding.tilMessage.error = "Message is required"
                else -> {
                    binding.tilName.error = null
                    binding.tilEmail.error = null
                    binding.tilMessage.error = null
                    Toast.makeText(
                        requireContext(),
                        "Thank you, $name! We'll be in touch shortly.",
                        Toast.LENGTH_LONG
                    ).show()
                    binding.etName.text?.clear()
                    binding.etEmail.text?.clear()
                    binding.etCompany.text?.clear()
                    binding.etMessage.text?.clear()
                }
            }
        }
    }

    override fun onDestroyView() {
        super.onDestroyView()
        _binding = null
    }
}
