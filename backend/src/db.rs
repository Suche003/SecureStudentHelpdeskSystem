use sqlx::{sqlite::SqlitePoolOptions, Pool, Row, Sqlite};

pub type DbPool = Pool<Sqlite>;

pub async fn init_db() -> DbPool {
    let pool = SqlitePoolOptions::new()
        .max_connections(5)
        .connect("sqlite:helpdesk.db?mode=rwc")
        .await
        .expect("Failed to connect database");

    sqlx::query(
        "
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL,
            role TEXT NOT NULL
        );
        ",
    )
    .execute(&pool)
    .await
    .unwrap();

    sqlx::query(
        "
        CREATE TABLE IF NOT EXISTS tickets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT NOT NULL,
            category TEXT NOT NULL,
            priority TEXT NOT NULL,
            status TEXT NOT NULL,
            created_by INTEGER NOT NULL
        );
        ",
    )
    .execute(&pool)
    .await
    .unwrap();

    sqlx::query(
        "
        CREATE TABLE IF NOT EXISTS responses (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ticket_id INTEGER NOT NULL,
            message TEXT NOT NULL,
            responded_by INTEGER NOT NULL,
            responder_role TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        ",
    )
    .execute(&pool)
    .await
    .unwrap();

    sqlx::query(
        "
        CREATE TABLE IF NOT EXISTS announcements (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            status TEXT NOT NULL,
            posted_by INTEGER NOT NULL,
            created_at TEXT NOT NULL,
            updated_at TEXT
        );
        ",
    )
    .execute(&pool)
    .await
    .unwrap();

    let columns = sqlx::query("PRAGMA table_info(announcements);")
        .fetch_all(&pool)
        .await
        .unwrap();

    let has_updated_at = columns.iter().any(|row| {
        let name: String = row.get("name");
        name == "updated_at"
    });

    if !has_updated_at {
        sqlx::query("ALTER TABLE announcements ADD COLUMN updated_at TEXT;")
            .execute(&pool)
            .await
            .unwrap();
    }

    println!("SQLite database connected successfully!");

    pool
}