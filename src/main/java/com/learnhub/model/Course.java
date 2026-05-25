package com.learnhub.model;

import java.util.List;

public record Course(
    Long id,
    String title,
    String category,
    String level,
    String duration,
    String students,
    Double rating,
    String instructor,
    String image,
    String videoUrl,
    String description,
    List<String> lessons
) {}
