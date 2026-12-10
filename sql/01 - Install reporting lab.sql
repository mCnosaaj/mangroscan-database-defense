-- MangroScan assessment dataset. Run once in a restored MangroScan database.
-- All writes are confined to a new schema. An existing schema causes a rollback.
BEGIN;
CREATE SCHEMA mangro_report;
SET LOCAL search_path = mangro_report, pg_catalog;
CREATE TABLE organizations (LIKE app.organizations INCLUDING ALL);
CREATE TABLE drones (LIKE app.drones INCLUDING ALL);
CREATE TABLE drone_sensors (LIKE app.drone_sensors INCLUDING ALL);
CREATE TABLE sensor_calibrations (LIKE app.sensor_calibrations INCLUDING ALL);
CREATE TABLE roles (LIKE app.roles INCLUDING ALL);
CREATE TABLE permissions (LIKE app.permissions INCLUDING ALL);
CREATE TABLE role_permissions (LIKE app.role_permissions INCLUDING ALL);
ALTER TABLE drones ADD FOREIGN KEY (organization_id) REFERENCES organizations(organization_id);
ALTER TABLE drone_sensors ADD FOREIGN KEY (drone_id) REFERENCES drones(drone_id);
ALTER TABLE sensor_calibrations ADD FOREIGN KEY (sensor_id) REFERENCES drone_sensors(sensor_id);
ALTER TABLE roles ADD FOREIGN KEY (organization_id) REFERENCES organizations(organization_id);
ALTER TABLE role_permissions ADD FOREIGN KEY (role_id) REFERENCES roles(role_id);
ALTER TABLE role_permissions ADD FOREIGN KEY (permission_id) REFERENCES permissions(permission_id);
-- Deterministic fixture identifiers make each allocation reproducible.
INSERT INTO organizations(organization_id,organization_name)
SELECT md5('org'||n)::uuid,name FROM unnest(ARRAY['Estuary North','Delta Watch','Tidal Ecology','Coastal Mapping','Mangrove Lab']) WITH ORDINALITY a(name,n);
INSERT INTO drones(drone_id,organization_id,drone_name,max_flight_minutes)
SELECT md5('drone'||n)::uuid,md5('org'||(1+(n-1)%5))::uuid,'Survey aircraft '||n,25+n%12 FROM generate_series(1,25)n;
INSERT INTO drone_sensors(sensor_id,drone_id,sensor_name,sensor_type)
SELECT md5('sensor'||n)::uuid,md5('drone'||n)::uuid,'Mapping payload '||n,(ARRAY['rgb_camera','lidar','depth','gps','imu'])[1+(n-1)%5] FROM generate_series(1,25)n;
INSERT INTO sensor_calibrations(calibration_id,sensor_id,calibration_date,calibration_method,is_valid)
SELECT md5('cal'||n)::uuid,md5('sensor'||n)::uuid,date '2026-11-01'+(n-1),
(ARRAY['Color target','Range reference','Depth target','Survey benchmark','Level platform'])[1+(n-1)%5],n%6<>0 FROM generate_series(1,25)n;
INSERT INTO roles(role_id,organization_id,role_name,role_code)
SELECT md5('role'||n)::uuid,md5('org'||(1+(n-1)/4))::uuid,(ARRAY['Field coordinator','Sensor technician','Survey lead','Quality reviewer'])[1+(n-1)%4],'TEAM-'||lpad(n::text,2,'0') FROM generate_series(1,20)n;
INSERT INTO permissions(permission_id,permission_code,permission_name)
SELECT md5('perm'||n)::uuid,resource||'.'||action,initcap(action||' '||resource)
FROM (SELECT resource,action, row_number() OVER(ORDER BY res_no,act_no) n
FROM unnest(ARRAY['missions','sensors','reports','plots','imagery']) WITH ORDINALITY r(resource,res_no)
CROSS JOIN unnest(ARRAY['view','create','review','export']) WITH ORDINALITY a(action,act_no)) p;
-- Coordinators omit exports, technicians view/create, leads have all actions,
-- reviewers omit creation for plots and imagery.
INSERT INTO role_permissions(role_id,permission_id)
SELECT r.role_id,p.permission_id FROM roles r CROSS JOIN permissions p
WHERE CASE r.role_name WHEN 'Field coordinator' THEN p.permission_code NOT LIKE '%.export'
WHEN 'Sensor technician' THEN split_part(p.permission_code,'.',2) IN ('view','create')
WHEN 'Quality reviewer' THEN p.permission_code NOT IN ('plots.create','imagery.create') ELSE true END;

CREATE VIEW fleet_inventory AS
SELECT o.organization_name, d.drone_id, d.drone_name, d.max_flight_minutes, count(s.sensor_id) AS sensors
FROM organizations o JOIN drones d USING (organization_id)
LEFT JOIN drone_sensors s ON s.drone_id=d.drone_id AND s.deleted_at IS NULL
WHERE d.deleted_at IS NULL GROUP BY o.organization_id,o.organization_name,d.drone_id;

CREATE VIEW calibration_log AS
SELECT d.drone_name,s.sensor_type,c.calibration_date,c.calibration_method,c.is_valid
FROM drones d JOIN drone_sensors s USING(drone_id) JOIN sensor_calibrations c USING(sensor_id)
WHERE d.deleted_at IS NULL AND s.deleted_at IS NULL;

CREATE VIEW service_queue AS
SELECT o.organization_name,d.drone_name,s.sensor_name,c.calibration_date
FROM organizations o JOIN drones d USING(organization_id) JOIN drone_sensors s USING(drone_id)
JOIN sensor_calibrations c USING(sensor_id)
WHERE NOT c.is_valid AND NOT EXISTS (SELECT 1 FROM sensor_calibrations newer WHERE newer.sensor_id=c.sensor_id AND newer.calibration_date>c.calibration_date);

CREATE VIEW role_access AS
SELECT r.role_code,r.role_name,p.permission_code
FROM roles r JOIN role_permissions rp USING(role_id) JOIN permissions p USING(permission_id)
WHERE r.organization_id IS NOT NULL;

CREATE VIEW organization_access AS
SELECT o.organization_name,r.role_code,count(DISTINCT p.permission_id) AS permissions
FROM organizations o JOIN roles r USING(organization_id)
LEFT JOIN role_permissions rp USING(role_id) LEFT JOIN permissions p USING(permission_id)
GROUP BY o.organization_id,o.organization_name,r.role_id,r.role_code;

CREATE PROCEDURE fleet_size(p_org text, OUT result bigint)
LANGUAGE sql AS $$ SELECT count(*) FROM mangro_report.fleet_inventory WHERE organization_name=p_org $$;

CREATE PROCEDURE average_endurance(p_org text, OUT result numeric)
LANGUAGE sql AS $$ SELECT round(avg(max_flight_minutes),2) FROM mangro_report.fleet_inventory WHERE organization_name=p_org $$;

CREATE PROCEDURE longest_endurance(p_org text, OUT result numeric)
LANGUAGE sql AS $$ SELECT max(max_flight_minutes) FROM mangro_report.fleet_inventory WHERE organization_name=p_org $$;

CREATE PROCEDURE installed_sensors(p_org text, OUT result numeric)
LANGUAGE sql AS $$ SELECT sum(sensors) FROM mangro_report.fleet_inventory WHERE organization_name=p_org $$;

CREATE PROCEDURE failed_checks(p_start date, p_end date, OUT result bigint)
LANGUAGE sql AS $$ SELECT count(*) FROM mangro_report.calibration_log WHERE NOT is_valid AND calibration_date BETWEEN p_start AND p_end $$;

CREATE PROCEDURE first_check(p_type text, OUT result date)
LANGUAGE sql AS $$ SELECT min(calibration_date) FROM mangro_report.calibration_log WHERE sensor_type=p_type $$;

CREATE PROCEDURE access_count(p_role text, OUT result bigint)
LANGUAGE sql AS $$ SELECT count(*) FROM mangro_report.role_access WHERE role_code=p_role $$;

CREATE TRIGGER touch_updated_at BEFORE UPDATE ON organizations
FOR EACH ROW EXECUTE FUNCTION app.fn_touch_updated_at();
CREATE TRIGGER touch_updated_at BEFORE UPDATE ON drones
FOR EACH ROW EXECUTE FUNCTION app.fn_touch_updated_at();
CREATE TRIGGER touch_updated_at BEFORE UPDATE ON drone_sensors
FOR EACH ROW EXECUTE FUNCTION app.fn_touch_updated_at();
CREATE TRIGGER touch_updated_at BEFORE UPDATE ON sensor_calibrations
FOR EACH ROW EXECUTE FUNCTION app.fn_touch_updated_at();
CREATE TRIGGER touch_updated_at BEFORE UPDATE ON roles
FOR EACH ROW EXECUTE FUNCTION app.fn_touch_updated_at();
CREATE TRIGGER touch_updated_at BEFORE UPDATE ON permissions
FOR EACH ROW EXECUTE FUNCTION app.fn_touch_updated_at();
-- A retired aircraft cannot receive a new payload.
CREATE FUNCTION guard_sensor_assignment() RETURNS trigger LANGUAGE plpgsql
SET search_path = mangro_report, pg_catalog AS $$
BEGIN
    IF EXISTS (SELECT 1 FROM drones WHERE drone_id=NEW.drone_id AND status='retired' FOR SHARE) THEN
        RAISE EXCEPTION 'A retired aircraft cannot receive a sensor';
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER guard_sensor_assignment BEFORE INSERT OR UPDATE OF drone_id ON drone_sensors
FOR EACH ROW EXECUTE FUNCTION guard_sensor_assignment();

-- Calibration records describe completed work.
CREATE FUNCTION guard_calibration_date() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.calibration_date > CURRENT_DATE THEN
        RAISE EXCEPTION 'A completed calibration cannot have a future date';
    END IF;
    RETURN NEW;
END;
$$;
CREATE TRIGGER guard_calibration_date BEFORE INSERT OR UPDATE OF calibration_date ON sensor_calibrations
FOR EACH ROW EXECUTE FUNCTION guard_calibration_date();

-- A newly recorded failed check sends the sensor for inspection.
CREATE FUNCTION flag_failed_check() RETURNS trigger LANGUAGE plpgsql
SET search_path = mangro_report, pg_catalog AS $$
BEGIN
    UPDATE drone_sensors SET status='maintenance' WHERE sensor_id=NEW.sensor_id;
    RETURN NEW;
END;
$$;
CREATE TRIGGER flag_failed_check AFTER INSERT ON sensor_calibrations
FOR EACH ROW WHEN (NOT NEW.is_valid) EXECUTE FUNCTION flag_failed_check();
UPDATE drone_sensors s SET status='maintenance' FROM sensor_calibrations c
WHERE c.sensor_id=s.sensor_id AND NOT c.is_valid;
COMMIT;

