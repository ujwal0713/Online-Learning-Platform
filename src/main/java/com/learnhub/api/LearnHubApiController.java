package com.learnhub.api;

import com.learnhub.model.Course;
import com.learnhub.model.UserSession;
import com.learnhub.service.LearnHubService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class LearnHubApiController {
    private final LearnHubService service;

    public LearnHubApiController(LearnHubService service) {
        this.service = service;
    }

    @GetMapping("/courses")
    public List<Course> courses() { return service.allCourses(); }

    @GetMapping("/courses/{id}")
    public ResponseEntity<Course> course(@PathVariable Long id) {
        return service.course(id).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping("/auth/signin")
    public ResponseEntity<UserSession> signIn(@RequestBody Map<String, String> body) {
        return service.signIn(body.get("email"), body.get("password")).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.status(401).build());
    }

    @PostMapping("/auth/signup")
    public ResponseEntity<UserSession> signUp(@RequestBody Map<String, String> body) {
        return service.signUp(body.get("name"), body.get("email"), body.get("password")).map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.badRequest().build());
    }

    @GetMapping("/users/{userId}/enrollments")
    public List<Long> enrollments(@PathVariable Long userId) { return service.enrolled(userId); }

    @PostMapping("/enroll")
    public void enroll(@RequestBody Map<String, Long> body) { service.enroll(body.get("userId"), body.get("courseId")); }

    @GetMapping("/users/{userId}/progress")
    public Map<Long, Integer> progress(@PathVariable Long userId) { return service.progressPercentMap(userId); }

    @GetMapping("/users/{userId}/courses/{courseId}/lessons")
    public List<Integer> completedLessons(@PathVariable Long userId, @PathVariable Long courseId) { return service.progress(userId, courseId); }

    @PostMapping("/progress/toggle")
    public void toggleProgress(@RequestBody Map<String, Number> body) {
        service.toggleLesson(body.get("userId").longValue(), body.get("courseId").longValue(), body.get("lessonIndex").intValue());
    }

    @PostMapping("/admin/courses")
    public Map<String, Long> create(@RequestBody Course course) { return Map.of("id", service.createCourse(course)); }

    @PutMapping("/admin/courses/{id}")
    public void update(@PathVariable Long id, @RequestBody Course course) { service.updateCourse(id, course); }

    @DeleteMapping("/admin/courses/{id}")
    public void delete(@PathVariable Long id) { service.deleteCourse(id); }
}
