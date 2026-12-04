DATABASES:
PostgreSQL (recommended): free/open-source, robust relational DB, strong real-world interview value; run locally or with Docker.
File-based H2: minimal setup and persists locally, but less representative of production.
MySQL Community / MariaDB: free relational alternatives, also widely used.
SQLite: simple single-file DB, but less suitable if this grows into a concurrent multi-user service.
MongoDB: document DB, but your current job/interview/learning data fits relational tables more naturally.



# psql commands:
open powershell and check version plsql --version
psql -U postgres -h localhost -p 5432 and provide pwd when prompted.
\l - will show all the databases.
\c - connect to db

\conninfo          -- current connection
\l                 -- databases
\dt                -- tables
\d+ public.job_application
\d+ public.interview_feedback
\d+ public.learning_topic
\du                -- roles/users
\x on              -- expanded output
\q                 -- quit