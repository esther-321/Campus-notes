
CREATE DATABASE IF NOT EXISTS campus_notes;

USE campus_notes;

CREATE TABLE IF NOT EXISTS students (
    student_id INT(11) NOT NULL AUTO_INCREMENT,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (student_id)
);

CREATE TABLE IF NOT EXISTS notes (
    note_id INT(11) NOT NULL AUTO_INCREMENT,
    student_id INT(11) NOT NULL,
    course VARCHAR(100) NOT NULL,
    topic VARCHAR(150) NOT NULL,
    content TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (note_id),
    KEY student_id (student_id),
    CONSTRAINT notes_ibfk_1
        FOREIGN KEY (student_id)
        REFERENCES students(student_id)
);
