package com.globeaccess.solutions

import android.view.LayoutInflater
import android.view.ViewGroup
import androidx.recyclerview.widget.RecyclerView
import com.globeaccess.solutions.databinding.ItemServiceBinding
import com.globeaccess.solutions.models.Service

class ServiceAdapter(private val services: List<Service>) :
    RecyclerView.Adapter<ServiceAdapter.ViewHolder>() {

    inner class ViewHolder(val binding: ItemServiceBinding) :
        RecyclerView.ViewHolder(binding.root)

    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): ViewHolder {
        val binding = ItemServiceBinding.inflate(
            LayoutInflater.from(parent.context), parent, false
        )
        return ViewHolder(binding)
    }

    override fun onBindViewHolder(holder: ViewHolder, position: Int) {
        val service = services[position]
        holder.binding.apply {
            tvServiceIcon.text = service.icon
            tvServiceTitle.text = service.title
            tvServiceDesc.text = service.description
        }
    }

    override fun getItemCount() = services.size
}
