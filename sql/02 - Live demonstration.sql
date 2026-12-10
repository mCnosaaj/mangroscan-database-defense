-- Report population
SELECT 'organizations' AS relation, count(*) AS records FROM mangro_report.organizations
UNION ALL
SELECT 'drones' AS relation, count(*) AS records FROM mangro_report.drones
UNION ALL
SELECT 'drone_sensors' AS relation, count(*) AS records FROM mangro_report.drone_sensors
UNION ALL
SELECT 'sensor_calibrations' AS relation, count(*) AS records FROM mangro_report.sensor_calibrations
UNION ALL
SELECT 'roles' AS relation, count(*) AS records FROM mangro_report.roles
UNION ALL
SELECT 'permissions' AS relation, count(*) AS records FROM mangro_report.permissions
UNION ALL
SELECT 'role_permissions' AS relation, count(*) AS records FROM mangro_report.role_permissions;

-- Role allocation
SELECT role_code, role_name, count(*) AS permissions
FROM mangro_report.role_access
WHERE role_code IN ('TEAM-01','TEAM-02','TEAM-03','TEAM-04')
GROUP BY role_code, role_name ORDER BY role_code;

-- Find aircraft without sensors
SELECT d.drone_name FROM mangro_report.drones d
LEFT JOIN mangro_report.drone_sensors s USING (drone_id)
WHERE s.sensor_id IS NULL;

-- fleet_inventory
SELECT * FROM mangro_report.fleet_inventory ORDER BY 1,2 LIMIT 5;

-- calibration_log
SELECT * FROM mangro_report.calibration_log ORDER BY 1,2 LIMIT 5;

-- service_queue
SELECT * FROM mangro_report.service_queue ORDER BY 1,2 LIMIT 5;

-- role_access
SELECT * FROM mangro_report.role_access ORDER BY 1,2 LIMIT 5;

-- organization_access
SELECT * FROM mangro_report.organization_access ORDER BY 1,2 LIMIT 5;

-- fleet_size
CALL mangro_report.fleet_size('Estuary North', NULL);

-- average_endurance
CALL mangro_report.average_endurance('Estuary North', NULL);

-- longest_endurance
CALL mangro_report.longest_endurance('Estuary North', NULL);

-- installed_sensors
CALL mangro_report.installed_sensors('Estuary North', NULL);

-- failed_checks
CALL mangro_report.failed_checks('2026-11-01','2026-11-30', NULL);

-- first_check
CALL mangro_report.first_check('rgb_camera', NULL);

-- access_count
CALL mangro_report.access_count('TEAM-01', NULL);

-- Test the timestamp trigger
BEGIN;
UPDATE mangro_report.drones SET drone_name = drone_name
WHERE drone_id = md5('drone1')::uuid
RETURNING drone_name, updated_at IS NOT NULL AS timestamp_set;
ROLLBACK;
