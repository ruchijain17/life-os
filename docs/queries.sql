-- Connect from PowerShell:
-- psql -U lifeos_app -h localhost -p 5432 -d lifeos
--
-- Handy psql meta-commands (run at the psql prompt; they are not SQL):
-- \conninfo                 Show current connection
-- \l                        List databases
-- \c lifeos                 Connect to the Life OS database
-- \dt                       List tables in the current schema
-- \dt+                      List tables with extra details
-- \d job_application        Show columns, indexes, and constraints
-- \d+ public.job_application Show detailed table information
-- \dn                       List schemas
-- \du                       List database roles
-- \x                        Toggle expanded output
-- \pset pager off           Keep output in the terminal
-- \q                        Exit psql

-- List every table in the public schema.
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- List all columns, types, nullability, and lengths for every table.
SELECT
    table_name,
    ordinal_position,
    column_name,
    data_type,
    is_nullable,
    character_maximum_length
FROM information_schema.columns
WHERE table_schema = 'public'
ORDER BY table_name, ordinal_position;

-- Show constraints, including foreign keys.
SELECT
    tc.table_name,
    tc.constraint_name,
    tc.constraint_type,
    kcu.column_name,
    ccu.table_name AS referenced_table,
    ccu.column_name AS referenced_column
FROM information_schema.table_constraints AS tc
LEFT JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
   AND tc.table_schema = kcu.table_schema
LEFT JOIN information_schema.constraint_column_usage AS ccu
    ON tc.constraint_name = ccu.constraint_name
   AND tc.table_schema = ccu.table_schema
WHERE tc.table_schema = 'public'
ORDER BY tc.table_name, tc.constraint_type, tc.constraint_name;

-- List indexes.
SELECT tablename, indexname, indexdef
FROM pg_indexes
WHERE schemaname = 'public'
ORDER BY tablename, indexname;

-- Inspect recent job applications.
SELECT id, company, status, applied_date, location, portal, job_url
FROM public.job_application
ORDER BY applied_date DESC NULLS LAST, id DESC;

-- Count applications by status.
SELECT status, COUNT(*) AS application_count
FROM public.job_application
GROUP BY status
ORDER BY application_count DESC, status;

-- SQL interview practice: return the two most recent jobs currently at interview stage.
SELECT id, company, status, applied_date, location, job_url
FROM public.job_application
WHERE status = 'INTERVIEW'
ORDER BY applied_date DESC NULLS LAST, id DESC
LIMIT 2;

-- SQL interview practice: search matching companies (case-insensitive), then take the top two.
SELECT id, company, status, applied_date, location, job_url
FROM public.job_application
WHERE company ILIKE '%google%'
ORDER BY applied_date DESC NULLS LAST, id DESC
LIMIT 2;

-- SQL interview practice: the two most recent applications for each status.
WITH ranked_jobs AS (
    SELECT
        id,
        company,
        status,
        applied_date,
        ROW_NUMBER() OVER (
            PARTITION BY status
            ORDER BY applied_date DESC NULLS LAST, id DESC
        ) AS row_number
    FROM public.job_application
)
SELECT id, company, status, applied_date
FROM ranked_jobs
WHERE row_number <= 2
ORDER BY status, row_number;