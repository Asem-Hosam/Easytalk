-- EasyTalk AI — MySQL 8.0+ Compatible Schema Reference
-- Note: By default, EasyTalk uses portable SQLite (database/database.sqlite) via Laravel Migrations.
-- To use MySQL instead, create database `easytalk`, set DB_CONNECTION=mysql in backend/.env, and run:
--   php artisan migrate:fresh --seed

CREATE DATABASE IF NOT EXISTS easytalk CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE easytalk;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    email_verified_at TIMESTAMP NULL,
    password VARCHAR(255) NOT NULL,
    avatar_url VARCHAR(512) NOT NULL DEFAULT 'https://api.dicebear.com/11.x/notionists/svg?seed=EasyTalk&backgroundColor=c7d2fe',
    learning_lang TINYINT UNSIGNED NOT NULL DEFAULT 1,
    native_lang TINYINT UNSIGNED NOT NULL DEFAULT 1,
    courses JSON NULL,
    proficiency_level VARCHAR(32) NOT NULL DEFAULT 'Beginner',
    learning_goal VARCHAR(64) NOT NULL DEFAULT 'Everyday conversations',
    xp INT UNSIGNED NOT NULL DEFAULT 0,
    streak INT UNSIGNED NOT NULL DEFAULT 0,
    last_active_date DATE NULL,
    api_token VARCHAR(80) NULL UNIQUE,
    remember_token VARCHAR(100) NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    INDEX idx_users_xp (xp)
);

CREATE TABLE IF NOT EXISTS lessons (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    language_code VARCHAR(10) NOT NULL DEFAULT 'en',
    level VARCHAR(20) NOT NULL DEFAULT 'A1',
    summary TEXT NULL,
    content LONGTEXT NULL,
    order_index INT UNSIGNED NOT NULL DEFAULT 1,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS lesson_progress (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    lang_index TINYINT UNSIGNED NOT NULL DEFAULT 1,
    lesson_index TINYINT UNSIGNED NOT NULL,
    progress TINYINT UNSIGNED NOT NULL DEFAULT 0,
    completed_at TIMESTAMP NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    UNIQUE KEY uq_user_lang_lesson (user_id, lang_index, lesson_index),
    CONSTRAINT fk_lp_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS game_scores (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    game_key VARCHAR(48) NOT NULL DEFAULT 'letter_catch',
    lang_index TINYINT UNSIGNED NOT NULL DEFAULT 1,
    score INT UNSIGNED NOT NULL DEFAULT 0,
    words_solved INT UNSIGNED NOT NULL DEFAULT 0,
    xp_earned INT UNSIGNED NOT NULL DEFAULT 0,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    INDEX idx_game_score (game_key, score),
    CONSTRAINT fk_gs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS daily_activities (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    lang_index TINYINT UNSIGNED NOT NULL DEFAULT 1,
    activity_date DATE NOT NULL,
    seconds INT UNSIGNED NOT NULL DEFAULT 0,
    xp_earned INT UNSIGNED NOT NULL DEFAULT 0,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    UNIQUE KEY uq_user_lang_date (user_id, lang_index, activity_date),
    CONSTRAINT fk_da_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS quizzes (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    lesson_id BIGINT UNSIGNED NULL,
    title VARCHAR(255) NOT NULL,
    language_code VARCHAR(10) NOT NULL DEFAULT 'en',
    passing_score INT UNSIGNED NOT NULL DEFAULT 60,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    CONSTRAINT fk_quiz_lesson FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS quiz_questions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    quiz_id BIGINT UNSIGNED NOT NULL,
    question_text TEXT NOT NULL,
    options JSON NOT NULL,
    correct_answer VARCHAR(255) NOT NULL,
    explanation TEXT NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    CONSTRAINT fk_qq_quiz FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS quiz_attempts (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NULL,
    quiz_id BIGINT UNSIGNED NULL,
    quiz_key VARCHAR(64) NULL,
    lang_index TINYINT UNSIGNED NOT NULL DEFAULT 1,
    score INT UNSIGNED NOT NULL DEFAULT 0,
    total_questions INT UNSIGNED NOT NULL DEFAULT 0,
    passed TINYINT(1) NOT NULL DEFAULT 0,
    xp_earned INT UNSIGNED NOT NULL DEFAULT 0,
    completed_at TIMESTAMP NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    CONSTRAINT fk_qa_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_qa_quiz FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS tutor_chat_sessions (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NOT NULL,
    client_uid VARCHAR(64) NOT NULL,
    title VARCHAR(160) NOT NULL DEFAULT 'Free Conversation',
    scenario_id TINYINT UNSIGNED NOT NULL DEFAULT 3,
    lang_index TINYINT UNSIGNED NOT NULL DEFAULT 1,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    UNIQUE KEY uq_user_client_uid (user_id, client_uid),
    CONSTRAINT fk_tcs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS tutor_chat_messages (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    session_id BIGINT UNSIGNED NOT NULL,
    client_msg_id VARCHAR(64) NULL,
    is_user TINYINT(1) NOT NULL DEFAULT 0,
    text LONGTEXT NOT NULL,
    translation LONGTEXT NULL,
    feedback TEXT NULL,
    correction TEXT NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    CONSTRAINT fk_tcm_session FOREIGN KEY (session_id) REFERENCES tutor_chat_sessions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS ai_conversations (
    id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT UNSIGNED NULL,
    language_code VARCHAR(10) NOT NULL DEFAULT 'en',
    user_message TEXT NOT NULL,
    ai_reply LONGTEXT NOT NULL,
    grammar_feedback TEXT NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL,
    CONSTRAINT fk_aic_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);
