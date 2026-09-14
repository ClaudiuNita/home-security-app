package com.example.home_security_api.dto;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;

import com.example.home_security_api.model.FileData;

public class FileDataPageResponse extends PageImpl<FileData> {
    
    private double totalFileSize;

    public FileDataPageResponse(Page<FileData> page, double totalFileSize) {
        super(
            page.getContent(), 
            page.getPageable(), 
            page.getTotalElements()
        );

        this.totalFileSize = totalFileSize;
    }

    public double getTotalFileSize() {
        return totalFileSize;
    }
}
