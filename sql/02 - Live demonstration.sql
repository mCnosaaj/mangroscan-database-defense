-- Read-only demonstration for mangroscan_backup_10_12_2026.sql.
-- Restore the original backup first; no additional schema is needed.

-- Backup table counts
SELECT 'accuracy_metrics' AS table_name, count(*) AS rows FROM app.accuracy_metrics
UNION ALL
SELECT 'age_estimations' AS table_name, count(*) AS rows FROM app.age_estimations
UNION ALL
SELECT 'ai_model_versions' AS table_name, count(*) AS rows FROM app.ai_model_versions
UNION ALL
SELECT 'ai_models' AS table_name, count(*) AS rows FROM app.ai_models
UNION ALL
SELECT 'ai_services' AS table_name, count(*) AS rows FROM app.ai_services
UNION ALL
SELECT 'audit_logs' AS table_name, count(*) AS rows FROM app.audit_logs
UNION ALL
SELECT 'batteries' AS table_name, count(*) AS rows FROM app.batteries
UNION ALL
SELECT 'cache' AS table_name, count(*) AS rows FROM app.cache
UNION ALL
SELECT 'cache_locks' AS table_name, count(*) AS rows FROM app.cache_locks
UNION ALL
SELECT 'canopy_height_estimations' AS table_name, count(*) AS rows FROM app.canopy_height_estimations
UNION ALL
SELECT 'confidence_flags' AS table_name, count(*) AS rows FROM app.confidence_flags
UNION ALL
SELECT 'drone_sensors' AS table_name, count(*) AS rows FROM app.drone_sensors
UNION ALL
SELECT 'drones' AS table_name, count(*) AS rows FROM app.drones
UNION ALL
SELECT 'exported_files' AS table_name, count(*) AS rows FROM app.exported_files
UNION ALL
SELECT 'failed_jobs' AS table_name, count(*) AS rows FROM app.failed_jobs
UNION ALL
SELECT 'flight_checklists' AS table_name, count(*) AS rows FROM app.flight_checklists
UNION ALL
SELECT 'flight_sessions' AS table_name, count(*) AS rows FROM app.flight_sessions
UNION ALL
SELECT 'flight_waypoints' AS table_name, count(*) AS rows FROM app.flight_waypoints
UNION ALL
SELECT 'geospatial_layers' AS table_name, count(*) AS rows FROM app.geospatial_layers
UNION ALL
SELECT 'ground_truth_tree_records' AS table_name, count(*) AS rows FROM app.ground_truth_tree_records
UNION ALL
SELECT 'job_batches' AS table_name, count(*) AS rows FROM app.job_batches
UNION ALL
SELECT 'jobs' AS table_name, count(*) AS rows FROM app.jobs
UNION ALL
SELECT 'mangrove_species' AS table_name, count(*) AS rows FROM app.mangrove_species
UNION ALL
SELECT 'mangrove_tree_entities' AS table_name, count(*) AS rows FROM app.mangrove_tree_entities
UNION ALL
SELECT 'media_assets' AS table_name, count(*) AS rows FROM app.media_assets
UNION ALL
SELECT 'migrations' AS table_name, count(*) AS rows FROM app.migrations
UNION ALL
SELECT 'mission_team_members' AS table_name, count(*) AS rows FROM app.mission_team_members
UNION ALL
SELECT 'model_runs' AS table_name, count(*) AS rows FROM app.model_runs
UNION ALL
SELECT 'monitoring_plots' AS table_name, count(*) AS rows FROM app.monitoring_plots
UNION ALL
SELECT 'notification_logs' AS table_name, count(*) AS rows FROM app.notification_logs
UNION ALL
SELECT 'organization_requests' AS table_name, count(*) AS rows FROM app.organization_requests
UNION ALL
SELECT 'organizations' AS table_name, count(*) AS rows FROM app.organizations
UNION ALL
SELECT 'password_reset_tokens' AS table_name, count(*) AS rows FROM app.password_reset_tokens
UNION ALL
SELECT 'permissions' AS table_name, count(*) AS rows FROM app.permissions
UNION ALL
SELECT 'personal_access_tokens' AS table_name, count(*) AS rows FROM app.personal_access_tokens
UNION ALL
SELECT 'photogrammetry_products' AS table_name, count(*) AS rows FROM app.photogrammetry_products
UNION ALL
SELECT 'processing_jobs' AS table_name, count(*) AS rows FROM app.processing_jobs
UNION ALL
SELECT 'refresh_tokens' AS table_name, count(*) AS rows FROM app.refresh_tokens
UNION ALL
SELECT 'report_jobs' AS table_name, count(*) AS rows FROM app.report_jobs
UNION ALL
SELECT 'reports' AS table_name, count(*) AS rows FROM app.reports
UNION ALL
SELECT 'role_permissions' AS table_name, count(*) AS rows FROM app.role_permissions
UNION ALL
SELECT 'roles' AS table_name, count(*) AS rows FROM app.roles
UNION ALL
SELECT 'sensor_calibrations' AS table_name, count(*) AS rows FROM app.sensor_calibrations
UNION ALL
SELECT 'sensor_datasets' AS table_name, count(*) AS rows FROM app.sensor_datasets
UNION ALL
SELECT 'share_links' AS table_name, count(*) AS rows FROM app.share_links
UNION ALL
SELECT 'site_boundaries' AS table_name, count(*) AS rows FROM app.site_boundaries
UNION ALL
SELECT 'species_classification_results' AS table_name, count(*) AS rows FROM app.species_classification_results
UNION ALL
SELECT 'species_growth_models' AS table_name, count(*) AS rows FROM app.species_growth_models
UNION ALL
SELECT 'survey_missions' AS table_name, count(*) AS rows FROM app.survey_missions
UNION ALL
SELECT 'survey_sites' AS table_name, count(*) AS rows FROM app.survey_sites
UNION ALL
SELECT 'system_settings' AS table_name, count(*) AS rows FROM app.system_settings
UNION ALL
SELECT 'tree_observations' AS table_name, count(*) AS rows FROM app.tree_observations
UNION ALL
SELECT 'upload_sessions' AS table_name, count(*) AS rows FROM app.upload_sessions
UNION ALL
SELECT 'user_registration_requests' AS table_name, count(*) AS rows FROM app.user_registration_requests
UNION ALL
SELECT 'user_roles' AS table_name, count(*) AS rows FROM app.user_roles
UNION ALL
SELECT 'user_settings' AS table_name, count(*) AS rows FROM app.user_settings
UNION ALL
SELECT 'users' AS table_name, count(*) AS rows FROM app.users
UNION ALL
SELECT 'validation_matches' AS table_name, count(*) AS rows FROM app.validation_matches
UNION ALL
SELECT 'validation_sessions' AS table_name, count(*) AS rows FROM app.validation_sessions;

-- Regular views
SELECT schemaname, viewname FROM pg_views WHERE schemaname = 'app' ORDER BY viewname;

-- Role permission allocations
SELECT r.role_code, r.role_name, count(rp.permission_id) AS permissions
FROM app.roles r LEFT JOIN app.role_permissions rp USING (role_id)
GROUP BY r.role_id, r.role_code, r.role_name ORDER BY r.role_code;

-- Trigger inventory
SELECT trigger_name, event_manipulation, event_object_table
FROM information_schema.triggers WHERE trigger_schema = 'app'
ORDER BY trigger_name, event_manipulation;

-- View tree summaries
SELECT * FROM app.v_tree_count_summaries ORDER BY mission_id, species_id;

-- Inspect function definitions
SELECT p.proname, pg_get_functiondef(p.oid)
FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'app' AND p.prokind = 'f' ORDER BY p.proname;