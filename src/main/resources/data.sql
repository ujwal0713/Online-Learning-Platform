INSERT INTO app_users(full_name,email,password,role)
SELECT 'Admin','admin@learnhub.com','admin123','admin'
WHERE NOT EXISTS (SELECT 1 FROM app_users WHERE email='admin@learnhub.com');

UPDATE courses SET students='0', rating=0, video_url='';

INSERT INTO courses(title,category,level,duration,students,rating,instructor,image,video_url,description)
SELECT * FROM (
SELECT 'Full-Stack Web Development with React & Node.js','Development','Intermediate','42 hours','0',0,'Elena Vasquez','https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=1200','','Build production-ready web applications from scratch, covering both client and server.' UNION ALL
SELECT 'Python for Data Science & Machine Learning','Data Science','Beginner','38 hours','0',0,'Dr. Marcus Chen','https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200','','Go from NumPy to practical ML workflows with clear lesson-by-lesson projects.' UNION ALL
SELECT 'UI/UX Design Fundamentals','Design','Beginner','24 hours','0',0,'Aisha Okonkwo','https://images.unsplash.com/photo-1452802447250-470a88ac82bc?w=1200','','Learn the complete UX process from user research to polished prototypes.' UNION ALL
SELECT 'Database Design & SQL Mastery','Development','Beginner','22 hours','0',0,'Dr. Priya Nair','https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=1200','','Design relational databases and write clear SQL queries for real applications.' UNION ALL
SELECT 'Cloud Architecture Basics','Cloud','Intermediate','30 hours','0',0,'James Oduya','https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200','','Learn the foundations of scalable cloud systems, deployment, and infrastructure planning.'
) t
WHERE NOT EXISTS (SELECT 1 FROM courses);

INSERT INTO courses(title,category,level,duration,students,rating,instructor,image,video_url,description)
SELECT 'Database Design & SQL Mastery','Development','Beginner','22 hours','0',0,'Dr. Priya Nair','https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=1200','','Design relational databases and write clear SQL queries for real applications.'
WHERE NOT EXISTS (SELECT 1 FROM courses WHERE title='Database Design & SQL Mastery');

INSERT INTO courses(title,category,level,duration,students,rating,instructor,image,video_url,description)
SELECT 'Cloud Architecture Basics','Cloud','Intermediate','30 hours','0',0,'James Oduya','https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200','','Learn the foundations of scalable cloud systems, deployment, and infrastructure planning.'
WHERE NOT EXISTS (SELECT 1 FROM courses WHERE title='Cloud Architecture Basics');

INSERT INTO lessons(course_id,lesson_order,lesson_title)
SELECT c.id, l.lesson_order, l.lesson_title
FROM courses c
JOIN (
  SELECT 'Full-Stack Web Development with React & Node.js' AS title, 1 AS lesson_order, 'Setup & Tooling' AS lesson_title UNION ALL
  SELECT 'Full-Stack Web Development with React & Node.js',2,'Modern JavaScript' UNION ALL
  SELECT 'Full-Stack Web Development with React & Node.js',3,'React Fundamentals' UNION ALL
  SELECT 'Python for Data Science & Machine Learning',1,'Python Refresher' UNION ALL
  SELECT 'Python for Data Science & Machine Learning',2,'NumPy Arrays' UNION ALL
  SELECT 'Python for Data Science & Machine Learning',3,'Pandas Data Wrangling' UNION ALL
  SELECT 'UI/UX Design Fundamentals',1,'Design Thinking' UNION ALL
  SELECT 'UI/UX Design Fundamentals',2,'User Research' UNION ALL
  SELECT 'UI/UX Design Fundamentals',3,'Wireframes' UNION ALL
  SELECT 'Database Design & SQL Mastery',1,'Database Fundamentals' UNION ALL
  SELECT 'Database Design & SQL Mastery',2,'SQL Select Queries' UNION ALL
  SELECT 'Database Design & SQL Mastery',3,'Joins and Relationships' UNION ALL
  SELECT 'Cloud Architecture Basics',1,'Cloud Service Models' UNION ALL
  SELECT 'Cloud Architecture Basics',2,'Storage and Networking' UNION ALL
  SELECT 'Cloud Architecture Basics',3,'Deployment Planning'
) l ON c.title=l.title
WHERE NOT EXISTS (
  SELECT 1 FROM lessons
  WHERE lessons.course_id = c.id
  AND lessons.lesson_order = l.lesson_order
);
