package com.learnhub.model;

import java.util.List;

public record CourseProgress(Long courseId, List<Integer> completedIndexes) {}
