package com.learnhub.repo;

import com.learnhub.model.Course;
import com.learnhub.model.UserSession;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.support.GeneratedKeyHolder;
import org.springframework.stereotype.Repository;

import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.*;

@Repository
public class LearnHubRepository {
    private final JdbcTemplate jdbc;

    public LearnHubRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    private Course mapCourse(ResultSet rs, int rowNum) throws SQLException {
        return new Course(
            rs.getLong("id"),
            rs.getString("title"),
            rs.getString("category"),
            rs.getString("level"),
            rs.getString("duration"),
            rs.getString("students"),
            rs.getDouble("rating"),
            rs.getString("instructor"),
            rs.getString("image"),
            rs.getString("video_url"),
            rs.getString("description"),
            List.of()
        );
    }

    public List<Course> findAllCourses() {
        List<Course> base = jdbc.query("select * from courses order by id", this::mapCourse);
        Map<Long, List<String>> lessons = getLessonsMap();
        return base.stream().map(c -> new Course(c.id(), c.title(), c.category(), c.level(), c.duration(), c.students(), c.rating(), c.instructor(), c.image(), c.videoUrl(), c.description(), lessons.getOrDefault(c.id(), List.of()))).toList();
    }

    public Optional<Course> findCourse(Long id) {
        List<Course> rows = jdbc.query("select * from courses where id=?", this::mapCourse, id);
        if (rows.isEmpty()) return Optional.empty();
        List<String> lessons = jdbc.query("select lesson_title from lessons where course_id=? order by lesson_order", (rs, i) -> rs.getString(1), id);
        Course c = rows.get(0);
        return Optional.of(new Course(c.id(), c.title(), c.category(), c.level(), c.duration(), c.students(), c.rating(), c.instructor(), c.image(), c.videoUrl(), c.description(), lessons));
    }

    private Map<Long, List<String>> getLessonsMap() {
        Map<Long, List<String>> out = new HashMap<>();
        jdbc.query("select course_id, lesson_title from lessons order by course_id, lesson_order", rs -> {
            out.computeIfAbsent(rs.getLong("course_id"), x -> new ArrayList<>()).add(rs.getString("lesson_title"));
        });
        return out;
    }

    public Optional<UserSession> signIn(String email, String password) {
        List<UserSession> users = jdbc.query("select id,full_name,email,role from app_users where email=? and password=?", (rs, i) -> new UserSession(rs.getLong(1), rs.getString(2), rs.getString(3), rs.getString(4)), email, password);
        return users.stream().findFirst();
    }

    public Optional<UserSession> signUp(String name, String email, String password) {
        Integer exists = jdbc.queryForObject("select count(*) from app_users where email=?", Integer.class, email);
        if (exists != null && exists > 0) return Optional.empty();
        GeneratedKeyHolder keyHolder = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement("insert into app_users(full_name,email,password,role) values (?,?,?,?)", Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, name);
            ps.setString(2, email);
            ps.setString(3, password);
            ps.setString(4, "student");
            return ps;
        }, keyHolder);
        Long id = Objects.requireNonNull(keyHolder.getKey()).longValue();
        return Optional.of(new UserSession(id, name, email, "student"));
    }

    public List<Long> enrolledCourseIds(Long userId) {
        return jdbc.query("select course_id from enrollments where user_id=?", (rs, i) -> rs.getLong(1), userId);
    }

    public void enroll(Long userId, Long courseId) {
        Integer count = jdbc.queryForObject("select count(*) from enrollments where user_id=? and course_id=?", Integer.class, userId, courseId);
        if (count == null || count == 0) {
            jdbc.update("insert into enrollments(user_id, course_id) values (?,?)", userId, courseId);
        }
    }

    public List<Integer> completedLessons(Long userId, Long courseId) {
        return jdbc.query("select lesson_index from lesson_progress where user_id=? and course_id=? order by lesson_index", (rs, i) -> rs.getInt(1), userId, courseId);
    }

    public void toggleLesson(Long userId, Long courseId, Integer lessonIndex) {
        Integer count = jdbc.queryForObject("select count(*) from lesson_progress where user_id=? and course_id=? and lesson_index=?", Integer.class, userId, courseId, lessonIndex);
        if (count != null && count > 0) {
            jdbc.update("delete from lesson_progress where user_id=? and course_id=? and lesson_index=?", userId, courseId, lessonIndex);
        } else {
            jdbc.update("insert into lesson_progress(user_id, course_id, lesson_index) values (?,?,?)", userId, courseId, lessonIndex);
        }
    }

    public Long createCourse(Course c) {
        GeneratedKeyHolder keyHolder = new GeneratedKeyHolder();
        jdbc.update(con -> {
            PreparedStatement ps = con.prepareStatement("insert into courses(title,category,level,duration,students,rating,instructor,image,video_url,description) values (?,?,?,?,?,?,?,?,?,?)", Statement.RETURN_GENERATED_KEYS);
            ps.setString(1, c.title());
            ps.setString(2, c.category());
            ps.setString(3, c.level());
            ps.setString(4, c.duration());
            ps.setString(5, c.students());
            ps.setDouble(6, c.rating());
            ps.setString(7, c.instructor());
            ps.setString(8, c.image());
            ps.setString(9, c.videoUrl());
            ps.setString(10, c.description());
            return ps;
        }, keyHolder);
        Long id = Objects.requireNonNull(keyHolder.getKey()).longValue();
        replaceLessons(id, c.lessons());
        return id;
    }

    public void updateCourse(Long id, Course c) {
        jdbc.update("update courses set title=?,category=?,level=?,duration=?,students=?,rating=?,instructor=?,image=?,video_url=?,description=? where id=?",
            c.title(), c.category(), c.level(), c.duration(), c.students(), c.rating(), c.instructor(), c.image(), c.videoUrl(), c.description(), id);
        replaceLessons(id, c.lessons());
    }

    private void replaceLessons(Long courseId, List<String> lessons) {
        jdbc.update("delete from lessons where course_id=?", courseId);
        int i = 1;
        for (String lesson : lessons) {
            jdbc.update("insert into lessons(course_id, lesson_order, lesson_title) values (?,?,?)", courseId, i++, lesson);
        }
    }

    public void deleteCourse(Long id) {
        jdbc.update("delete from courses where id=?", id);
    }
}
