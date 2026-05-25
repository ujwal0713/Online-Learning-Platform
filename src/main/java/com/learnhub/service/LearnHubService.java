package com.learnhub.service;

import com.learnhub.model.Course;
import com.learnhub.model.UserSession;
import com.learnhub.repo.LearnHubRepository;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class LearnHubService {
    private final LearnHubRepository repo;

    public LearnHubService(LearnHubRepository repo) {
        this.repo = repo;
    }

    public List<Course> allCourses() { return repo.findAllCourses(); }
    public Optional<Course> course(Long id) { return repo.findCourse(id); }
    public Optional<UserSession> signIn(String email, String password) { return repo.signIn(email, password); }
    public Optional<UserSession> signUp(String name, String email, String password) { return repo.signUp(name, email, password); }
    public List<Long> enrolled(Long userId) { return repo.enrolledCourseIds(userId); }
    public void enroll(Long userId, Long courseId) { repo.enroll(userId, courseId); }
    public List<Integer> progress(Long userId, Long courseId) { return repo.completedLessons(userId, courseId); }
    public void toggleLesson(Long userId, Long courseId, Integer lessonIndex) { repo.toggleLesson(userId, courseId, lessonIndex); }
    public Long createCourse(Course c) { return repo.createCourse(c); }
    public void updateCourse(Long id, Course c) { repo.updateCourse(id, c); }
    public void deleteCourse(Long id) { repo.deleteCourse(id); }

    public Map<Long, Integer> progressPercentMap(Long userId) {
        Map<Long, Integer> out = new HashMap<>();
        for (Course c : allCourses()) {
            int done = progress(userId, c.id()).size();
            int pct = c.lessons().isEmpty() ? 0 : (int)Math.round(done * 100.0 / c.lessons().size());
            out.put(c.id(), pct);
        }
        return out;
    }
}
