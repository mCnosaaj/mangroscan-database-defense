const catalog = [
  {
    t: "accuracy_metrics",
    cols: [
      ["accuracy_metric_id", "uuid", true],
      ["mission_id", "uuid", true],
      ["model_version_id", "uuid", false],
      ["metric_type", "character varying(80)", true],
      ["metric_value", "numeric(12,6)", true],
      ["sample_size", "integer", false],
      ["computed_at", "timestamp(0) with time zone", true],
      ["notes", "text", false],
      ["validation_session_id", "uuid", false],
    ],
    cons: [
      ["n", "NOT NULL accuracy_metric_id"],
      ["n", "NOT NULL mission_id"],
      ["n", "NOT NULL metric_type"],
      ["n", "NOT NULL metric_value"],
      ["n", "NOT NULL computed_at"],
      ["p", "PRIMARY KEY (accuracy_metric_id)"],
      ["u", "UNIQUE (validation_session_id, metric_type)"],
      [
        "f",
        "FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (model_version_id) REFERENCES app.ai_model_versions(model_version_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (validation_session_id) REFERENCES app.validation_sessions(validation_session_id) ON DELETE CASCADE",
      ],
      [
        "c",
        "CHECK (((metric_type)::text = ANY ((ARRAY['species_accuracy'::character varying, 'count_precision'::character varying, 'count_recall'::character varying, 'count_f1'::character varying, 'height_rmse'::character varying, 'age_mae'::character varying])::text[])))",
      ],
      [
        "c",
        "CHECK (((metric_value >= (0)::numeric) AND ((sample_size IS NULL) OR (sample_size >= 0))))",
      ],
    ],
    records: 0,
  },
  {
    t: "age_estimations",
    cols: [
      ["age_estimation_id", "uuid", true],
      ["tree_observation_id", "uuid", true],
      ["growth_model_id", "uuid", true],
      ["height_estimation_id", "uuid", true],
      ["estimated_age_years", "numeric(8,2)", true],
      ["min_estimated_age_years", "numeric(8,2)", false],
      ["max_estimated_age_years", "numeric(8,2)", false],
      ["confidence_score", "numeric(6,4)", false],
      ["assumptions", "text", false],
      ["is_final", "boolean", true],
      ["created_at", "timestamp(0) with time zone", true],
    ],
    cons: [
      ["n", "NOT NULL age_estimation_id"],
      ["n", "NOT NULL tree_observation_id"],
      ["n", "NOT NULL growth_model_id"],
      ["n", "NOT NULL height_estimation_id"],
      ["n", "NOT NULL estimated_age_years"],
      ["n", "NOT NULL is_final"],
      ["n", "NOT NULL created_at"],
      ["p", "PRIMARY KEY (age_estimation_id)"],
      [
        "f",
        "FOREIGN KEY (growth_model_id) REFERENCES app.species_growth_models(growth_model_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (height_estimation_id) REFERENCES app.canopy_height_estimations(height_estimation_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (tree_observation_id) REFERENCES app.tree_observations(tree_observation_id) ON DELETE CASCADE",
      ],
      [
        "c",
        "CHECK (((confidence_score IS NULL) OR ((confidence_score >= (0)::numeric) AND (confidence_score <= (1)::numeric))))",
      ],
      [
        "c",
        "CHECK (((estimated_age_years >= (0)::numeric) AND ((min_estimated_age_years IS NULL) OR (min_estimated_age_years >= (0)::numeric)) AND ((max_estimated_age_years IS NULL) OR (max_estimated_age_years >= estimated_age_years))))",
      ],
    ],
    records: 0,
  },
  {
    t: "ai_model_versions",
    cols: [
      ["model_version_id", "uuid", true],
      ["model_id", "uuid", true],
      ["version_label", "character varying(80)", true],
      ["model_file_path", "text", true],
      ["accuracy", "numeric(6,4)", false],
      ["precision_score", "numeric(6,4)", false],
      ["recall_score", "numeric(6,4)", false],
      ["f1_score", "numeric(6,4)", false],
      ["rmse", "numeric(10,4)", false],
      ["is_deployed", "boolean", true],
      ["release_notes", "text", false],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
      ["training_provenance", "jsonb", false],
    ],
    cons: [
      ["n", "NOT NULL model_version_id"],
      ["n", "NOT NULL model_id"],
      ["n", "NOT NULL version_label"],
      ["n", "NOT NULL model_file_path"],
      ["n", "NOT NULL is_deployed"],
      ["u", "UNIQUE (model_id, version_label)"],
      ["p", "PRIMARY KEY (model_version_id)"],
      [
        "f",
        "FOREIGN KEY (model_id) REFERENCES app.ai_models(model_id) ON DELETE CASCADE",
      ],
    ],
    records: 3,
  },
  {
    t: "ai_models",
    cols: [
      ["model_id", "uuid", true],
      ["model_name", "character varying(150)", true],
      ["model_type", "character varying(80)", true],
      ["framework", "character varying(80)", false],
      ["description", "text", false],
      ["created_by", "uuid", false],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
      ["deleted_at", "timestamp(0) with time zone", false],
      ["ai_service_id", "uuid", false],
      ["external_model_key", "character varying(150)", false],
    ],
    cons: [
      ["n", "NOT NULL model_id"],
      ["n", "NOT NULL model_name"],
      ["n", "NOT NULL model_type"],
      ["u", "UNIQUE (ai_service_id, external_model_key)"],
      ["p", "PRIMARY KEY (model_id)"],
      [
        "f",
        "FOREIGN KEY (ai_service_id) REFERENCES app.ai_services(ai_service_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (created_by) REFERENCES app.users(user_id) ON DELETE RESTRICT",
      ],
      [
        "c",
        "CHECK (((model_type)::text = ANY ((ARRAY['species_classifier'::character varying, 'tree_detector'::character varying, 'height_estimator'::character varying, 'age_estimator'::character varying])::text[])))",
      ],
    ],
    records: 2,
  },
  {
    t: "ai_services",
    cols: [
      ["ai_service_id", "uuid", true],
      ["service_name", "character varying(150)", true],
      ["base_url", "character varying(2048)", true],
      ["encrypted_api_key", "text", true],
      ["environment", "character varying(50)", true],
      ["enabled", "boolean", true],
      ["health_status", "character varying(30)", true],
      ["service_version", "character varying(100)", false],
      ["capabilities", "jsonb", false],
      ["last_health_checked_at", "timestamp(0) with time zone", false],
      ["last_synchronized_at", "timestamp(0) with time zone", false],
      ["created_by", "uuid", false],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
      ["last_health_latency_ms", "integer", false],
    ],
    cons: [
      ["n", "NOT NULL ai_service_id"],
      ["n", "NOT NULL service_name"],
      ["n", "NOT NULL base_url"],
      ["n", "NOT NULL encrypted_api_key"],
      ["n", "NOT NULL environment"],
      ["n", "NOT NULL enabled"],
      ["n", "NOT NULL health_status"],
      ["u", "UNIQUE (base_url)"],
      ["p", "PRIMARY KEY (ai_service_id)"],
      ["u", "UNIQUE (service_name, environment)"],
      [
        "f",
        "FOREIGN KEY (created_by) REFERENCES app.users(user_id) ON DELETE RESTRICT",
      ],
      [
        "c",
        "CHECK (((health_status)::text = ANY ((ARRAY['unknown'::character varying, 'healthy'::character varying, 'degraded'::character varying, 'unavailable'::character varying])::text[])))",
      ],
    ],
    records: 1,
  },
  {
    t: "audit_logs",
    cols: [
      ["audit_log_id", "uuid", true],
      ["user_id", "uuid", false],
      ["action", "character varying(150)", true],
      ["table_name", "character varying(100)", true],
      ["record_id", "uuid", false],
      ["old_values", "jsonb", false],
      ["new_values", "jsonb", false],
      ["ip_address", "character varying(60)", false],
      ["user_agent", "text", false],
      ["request_id", "character varying(100)", false],
      ["created_at", "timestamp(0) without time zone", true],
    ],
    cons: [
      ["n", "NOT NULL audit_log_id"],
      ["n", "NOT NULL action"],
      ["n", "NOT NULL table_name"],
      ["n", "NOT NULL created_at"],
      ["p", "PRIMARY KEY (audit_log_id)"],
      [
        "f",
        "FOREIGN KEY (user_id) REFERENCES app.users(user_id) ON DELETE SET NULL",
      ],
    ],
    records: 1425,
  },
  {
    t: "batteries",
    cols: [
      ["battery_id", "uuid", true],
      ["organization_id", "uuid", true],
      ["battery_code", "character varying(100)", true],
      ["battery_type", "character varying(50)", true],
      ["capacity_mah", "numeric(10,2)", false],
      ["voltage", "numeric(8,2)", false],
      ["status", "character varying(30)", true],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
      ["deleted_at", "timestamp(0) with time zone", false],
    ],
    cons: [
      ["n", "NOT NULL battery_id"],
      ["n", "NOT NULL organization_id"],
      ["n", "NOT NULL battery_code"],
      ["n", "NOT NULL battery_type"],
      ["n", "NOT NULL status"],
      ["u", "UNIQUE (battery_code)"],
      ["p", "PRIMARY KEY (battery_id)"],
      [
        "f",
        "FOREIGN KEY (organization_id) REFERENCES app.organizations(organization_id) ON DELETE RESTRICT",
      ],
      [
        "c",
        "CHECK (((status)::text = ANY ((ARRAY['available'::character varying, 'in_use'::character varying, 'charging'::character varying, 'maintenance'::character varying, 'retired'::character varying])::text[])))",
      ],
      [
        "c",
        "CHECK (((battery_type)::text = ANY ((ARRAY['lipo'::character varying, 'li-ion'::character varying, 'nimh'::character varying])::text[])))",
      ],
    ],
    records: 0,
  },
  {
    t: "cache",
    cols: [
      ["key", "character varying(255)", true],
      ["value", "text", true],
      ["expiration", "integer", true],
    ],
    cons: [
      ["n", "NOT NULL key"],
      ["n", "NOT NULL value"],
      ["n", "NOT NULL expiration"],
      ["p", "PRIMARY KEY (key)"],
    ],
    records: 19,
  },
  {
    t: "cache_locks",
    cols: [
      ["key", "character varying(255)", true],
      ["owner", "character varying(255)", true],
      ["expiration", "integer", true],
    ],
    cons: [
      ["n", "NOT NULL key"],
      ["n", "NOT NULL owner"],
      ["n", "NOT NULL expiration"],
      ["p", "PRIMARY KEY (key)"],
    ],
    records: 0,
  },
  {
    t: "canopy_height_estimations",
    cols: [
      ["height_estimation_id", "uuid", true],
      ["tree_observation_id", "uuid", true],
      ["model_run_id", "uuid", false],
      ["method", "character varying(80)", true],
      ["height_meters", "numeric(8,2)", true],
      ["height_confidence_score", "numeric(6,4)", false],
      ["source_dataset_id", "uuid", false],
      ["measurement_notes", "text", false],
      ["is_final", "boolean", true],
      ["created_at", "timestamp(0) with time zone", true],
    ],
    cons: [
      ["n", "NOT NULL height_estimation_id"],
      ["n", "NOT NULL tree_observation_id"],
      ["n", "NOT NULL method"],
      ["n", "NOT NULL height_meters"],
      ["n", "NOT NULL is_final"],
      ["n", "NOT NULL created_at"],
      ["p", "PRIMARY KEY (height_estimation_id)"],
      [
        "f",
        "FOREIGN KEY (model_run_id) REFERENCES app.model_runs(model_run_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (source_dataset_id) REFERENCES app.sensor_datasets(sensor_dataset_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (tree_observation_id) REFERENCES app.tree_observations(tree_observation_id) ON DELETE CASCADE",
      ],
      [
        "c",
        "CHECK (((height_confidence_score IS NULL) OR ((height_confidence_score >= (0)::numeric) AND (height_confidence_score <= (1)::numeric))))",
      ],
      [
        "c",
        "CHECK (((method)::text = ANY ((ARRAY['lidar'::character varying, 'stereo_depth'::character varying, 'photogrammetry'::character varying, 'manual'::character varying])::text[])))",
      ],
      ["c", "CHECK ((height_meters >= (0)::numeric))"],
    ],
    records: 0,
  },
  {
    t: "confidence_flags",
    cols: [
      ["confidence_flag_id", "uuid", true],
      ["mission_id", "uuid", true],
      ["result_id", "uuid", true],
      ["result_type", "character varying(30)", true],
      ["status", "character varying(30)", true],
      ["severity", "character varying(20)", true],
      ["review_note", "text", false],
      ["assigned_to", "uuid", false],
      ["reason", "text", false],
      ["resolution_notes", "text", false],
      ["created_by", "uuid", true],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
    ],
    cons: [
      ["n", "NOT NULL confidence_flag_id"],
      ["n", "NOT NULL mission_id"],
      ["n", "NOT NULL result_id"],
      ["n", "NOT NULL result_type"],
      ["n", "NOT NULL status"],
      ["n", "NOT NULL severity"],
      ["n", "NOT NULL created_by"],
      ["p", "PRIMARY KEY (confidence_flag_id)"],
      ["u", "UNIQUE (result_type, result_id)"],
      [
        "f",
        "FOREIGN KEY (assigned_to) REFERENCES app.users(user_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (created_by) REFERENCES app.users(user_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE CASCADE",
      ],
      [
        "c",
        "CHECK (((result_type)::text = ANY ((ARRAY['detection'::character varying, 'species'::character varying, 'height'::character varying, 'age'::character varying])::text[])))",
      ],
      [
        "c",
        "CHECK (((severity)::text = ANY ((ARRAY['low'::character varying, 'medium'::character varying, 'high'::character varying, 'critical'::character varying])::text[])))",
      ],
      [
        "c",
        "CHECK (((status)::text = ANY ((ARRAY['open'::character varying, 'in_review'::character varying, 'resolved'::character varying, 'dismissed'::character varying])::text[])))",
      ],
    ],
    records: 232,
  },
  {
    t: "drone_sensors",
    cols: [
      ["sensor_id", "uuid", true],
      ["drone_id", "uuid", true],
      ["sensor_name", "character varying(100)", true],
      ["sensor_type", "character varying(50)", true],
      ["manufacturer", "character varying(100)", false],
      ["model", "character varying(100)", false],
      ["serial_number", "character varying(100)", false],
      ["resolution", "character varying(80)", false],
      ["range_meters", "numeric(8,2)", false],
      ["calibration_required", "boolean", true],
      ["status", "character varying(30)", true],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
      ["deleted_at", "timestamp(0) with time zone", false],
    ],
    cons: [
      ["n", "NOT NULL sensor_id"],
      ["n", "NOT NULL drone_id"],
      ["n", "NOT NULL sensor_name"],
      ["n", "NOT NULL sensor_type"],
      ["n", "NOT NULL calibration_required"],
      ["n", "NOT NULL status"],
      ["p", "PRIMARY KEY (sensor_id)"],
      [
        "f",
        "FOREIGN KEY (drone_id) REFERENCES app.drones(drone_id) ON DELETE CASCADE",
      ],
      [
        "c",
        "CHECK (((range_meters IS NULL) OR (range_meters > (0)::numeric)))",
      ],
      [
        "c",
        "CHECK (((status)::text = ANY ((ARRAY['active'::character varying, 'inactive'::character varying, 'maintenance'::character varying])::text[])))",
      ],
      [
        "c",
        "CHECK (((sensor_type)::text = ANY ((ARRAY['rgb_camera'::character varying, 'lidar'::character varying, 'depth'::character varying, 'gps'::character varying, 'imu'::character varying])::text[])))",
      ],
    ],
    records: 0,
  },
  {
    t: "drones",
    cols: [
      ["drone_id", "uuid", true],
      ["organization_id", "uuid", true],
      ["drone_name", "character varying(100)", true],
      ["model", "character varying(100)", false],
      ["serial_number", "character varying(100)", false],
      ["firmware_version", "character varying(80)", false],
      ["max_flight_minutes", "numeric(5,2)", false],
      ["payload_capacity_grams", "numeric(8,2)", false],
      ["status", "character varying(30)", true],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
      ["deleted_at", "timestamp(0) with time zone", false],
      ["image_path", "character varying(500)", false],
    ],
    cons: [
      ["n", "NOT NULL drone_id"],
      ["n", "NOT NULL organization_id"],
      ["n", "NOT NULL drone_name"],
      ["n", "NOT NULL status"],
      ["p", "PRIMARY KEY (drone_id)"],
      ["u", "UNIQUE (serial_number)"],
      [
        "f",
        "FOREIGN KEY (organization_id) REFERENCES app.organizations(organization_id) ON DELETE RESTRICT",
      ],
      [
        "c",
        "CHECK (((status)::text = ANY ((ARRAY['available'::character varying, 'maintenance'::character varying, 'retired'::character varying])::text[])))",
      ],
    ],
    records: 1,
  },
  {
    t: "exported_files",
    cols: [
      ["export_file_id", "uuid", true],
      ["report_id", "uuid", false],
      ["mission_id", "uuid", false],
      ["export_type", "character varying(50)", true],
      ["file_name", "character varying(255)", true],
      ["file_path", "text", true],
      ["file_size_bytes", "bigint", false],
      ["exported_by", "uuid", true],
      ["exported_at", "timestamp(0) with time zone", true],
    ],
    cons: [
      ["n", "NOT NULL export_file_id"],
      ["n", "NOT NULL export_type"],
      ["n", "NOT NULL file_name"],
      ["n", "NOT NULL file_path"],
      ["n", "NOT NULL exported_by"],
      ["n", "NOT NULL exported_at"],
      ["u", "UNIQUE (file_path)"],
      ["p", "PRIMARY KEY (export_file_id)"],
      [
        "f",
        "FOREIGN KEY (exported_by) REFERENCES app.users(user_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (report_id) REFERENCES app.reports(report_id) ON DELETE RESTRICT",
      ],
      [
        "c",
        "CHECK (((export_type)::text = ANY ((ARRAY['csv'::character varying, 'xlsx'::character varying, 'geojson'::character varying, 'kml'::character varying])::text[])))",
      ],
    ],
    records: 0,
  },
  {
    t: "failed_jobs",
    cols: [
      ["id", "bigint", true],
      ["uuid", "character varying(255)", true],
      ["connection", "text", true],
      ["queue", "text", true],
      ["payload", "text", true],
      ["exception", "text", true],
      ["failed_at", "timestamp(0) without time zone", true],
    ],
    cons: [
      ["n", "NOT NULL id"],
      ["n", "NOT NULL uuid"],
      ["n", "NOT NULL connection"],
      ["n", "NOT NULL queue"],
      ["n", "NOT NULL payload"],
      ["n", "NOT NULL exception"],
      ["n", "NOT NULL failed_at"],
      ["p", "PRIMARY KEY (id)"],
      ["u", "UNIQUE (uuid)"],
    ],
    records: 0,
  },
  {
    t: "flight_checklists",
    cols: [
      ["checklist_id", "uuid", true],
      ["flight_session_id", "uuid", true],
      ["checked_by", "uuid", true],
      ["checklist_type", "character varying(30)", true],
      ["battery_ok", "boolean", true],
      ["weather_ok", "boolean", true],
      ["gps_ok", "boolean", true],
      ["camera_ok", "boolean", true],
      ["lidar_depth_ok", "boolean", true],
      ["storage_ok", "boolean", true],
      ["overall_status", "character varying(30)", true],
      ["remarks", "text", false],
      ["created_at", "timestamp(0) with time zone", true],
    ],
    cons: [
      ["n", "NOT NULL checklist_id"],
      ["n", "NOT NULL flight_session_id"],
      ["n", "NOT NULL checked_by"],
      ["n", "NOT NULL checklist_type"],
      ["n", "NOT NULL battery_ok"],
      ["n", "NOT NULL weather_ok"],
      ["n", "NOT NULL gps_ok"],
      ["n", "NOT NULL camera_ok"],
      ["n", "NOT NULL lidar_depth_ok"],
      ["n", "NOT NULL storage_ok"],
      ["n", "NOT NULL overall_status"],
      ["n", "NOT NULL created_at"],
      ["p", "PRIMARY KEY (checklist_id)"],
      [
        "f",
        "FOREIGN KEY (checked_by) REFERENCES app.users(user_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (flight_session_id) REFERENCES app.flight_sessions(flight_session_id) ON DELETE CASCADE",
      ],
      [
        "c",
        "CHECK (((overall_status)::text = ANY ((ARRAY['passed'::character varying, 'failed'::character varying, 'conditional'::character varying])::text[])))",
      ],
      [
        "c",
        "CHECK (((checklist_type)::text = ANY ((ARRAY['pre_flight'::character varying, 'post_flight'::character varying])::text[])))",
      ],
    ],
    records: 3,
  },
  {
    t: "flight_sessions",
    cols: [
      ["flight_session_id", "uuid", true],
      ["mission_id", "uuid", true],
      ["drone_id", "uuid", true],
      ["pilot_user_id", "uuid", false],
      ["flight_code", "character varying(50)", true],
      ["takeoff_location", "public.geometry(Point,4326)", false],
      ["landing_location", "public.geometry(Point,4326)", false],
      ["planned_altitude_meters", "numeric(8,2)", false],
      ["actual_avg_altitude_meters", "numeric(8,2)", false],
      ["started_at", "timestamp(0) with time zone", false],
      ["ended_at", "timestamp(0) with time zone", false],
      ["flight_duration_minutes", "numeric(8,2)", false],
      ["flight_status", "character varying(30)", true],
      ["quality_status", "character varying(30)", true],
      ["notes", "text", false],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
      ["flight_mode", "character varying(20)", true],
      ["environment_summary", "jsonb", false],
      ["deleted_at", "timestamp(0) with time zone", false],
    ],
    cons: [
      ["n", "NOT NULL flight_session_id"],
      ["n", "NOT NULL mission_id"],
      ["n", "NOT NULL drone_id"],
      ["n", "NOT NULL flight_code"],
      ["n", "NOT NULL flight_status"],
      ["n", "NOT NULL quality_status"],
      ["n", "NOT NULL flight_mode"],
      ["u", "UNIQUE (flight_code)"],
      ["p", "PRIMARY KEY (flight_session_id)"],
      [
        "f",
        "FOREIGN KEY (drone_id) REFERENCES app.drones(drone_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (pilot_user_id) REFERENCES app.users(user_id) ON DELETE RESTRICT",
      ],
      [
        "c",
        "CHECK (((flight_mode)::text = ANY ((ARRAY['autonomous'::character varying, 'manual'::character varying])::text[])))",
      ],
      [
        "c",
        "CHECK (((quality_status)::text = ANY ((ARRAY['pending'::character varying, 'acceptable'::character varying, 'rejected'::character varying, 'needs_recapture'::character varying])::text[])))",
      ],
      [
        "c",
        "CHECK (((flight_status)::text = ANY ((ARRAY['planned'::character varying, 'flying'::character varying, 'completed'::character varying, 'aborted'::character varying, 'failed'::character varying])::text[])))",
      ],
    ],
    records: 2,
  },
  {
    t: "flight_waypoints",
    cols: [
      ["waypoint_id", "uuid", true],
      ["flight_session_id", "uuid", true],
      ["sequence_no", "integer", true],
      ["waypoint_location", "public.geometry(Point,4326)", true],
      ["altitude_meters", "numeric(8,2)", false],
      ["speed_mps", "numeric(8,2)", false],
      ["action", "character varying(80)", false],
      ["created_at", "timestamp(0) with time zone", true],
    ],
    cons: [
      ["n", "NOT NULL waypoint_id"],
      ["n", "NOT NULL flight_session_id"],
      ["n", "NOT NULL sequence_no"],
      ["n", "NOT NULL waypoint_location"],
      ["n", "NOT NULL created_at"],
      ["u", "UNIQUE (flight_session_id, sequence_no)"],
      ["p", "PRIMARY KEY (waypoint_id)"],
      [
        "f",
        "FOREIGN KEY (flight_session_id) REFERENCES app.flight_sessions(flight_session_id) ON DELETE CASCADE",
      ],
      [
        "c",
        "CHECK (((action IS NULL) OR ((action)::text = ANY ((ARRAY['capture'::character varying, 'turn'::character varying, 'hover'::character varying, 'return_home'::character varying])::text[]))))",
      ],
    ],
    records: 14,
  },
  {
    t: "geospatial_layers",
    cols: [
      ["layer_id", "uuid", true],
      ["mission_id", "uuid", true],
      ["layer_name", "character varying(150)", true],
      ["layer_type", "character varying(50)", true],
      ["storage_key", "character varying(1024)", true],
      ["style_config", "jsonb", false],
      ["is_visible_default", "boolean", true],
      ["created_by", "uuid", false],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
    ],
    cons: [
      ["n", "NOT NULL layer_id"],
      ["n", "NOT NULL mission_id"],
      ["n", "NOT NULL layer_name"],
      ["n", "NOT NULL layer_type"],
      ["n", "NOT NULL storage_key"],
      ["n", "NOT NULL is_visible_default"],
      ["p", "PRIMARY KEY (layer_id)"],
      ["u", "UNIQUE (storage_key)"],
      [
        "f",
        "FOREIGN KEY (created_by) REFERENCES app.users(user_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE CASCADE",
      ],
      [
        "c",
        "CHECK (((layer_type)::text = ANY ((ARRAY['tree_points'::character varying, 'species_map'::character varying, 'canopy_height'::character varying, 'orthomosaic'::character varying])::text[])))",
      ],
    ],
    records: 0,
  },
  {
    t: "ground_truth_tree_records",
    cols: [
      ["ground_truth_id", "uuid", true],
      ["validation_session_id", "uuid", true],
      ["species_id", "uuid", false],
      ["ground_location", "public.geometry(Point,4326)", true],
      ["measured_height_meters", "numeric(8,2)", false],
      ["estimated_age_years", "numeric(8,2)", false],
      ["diameter_cm", "numeric(8,2)", false],
      ["health_status", "character varying(50)", true],
      ["photo_path", "text", false],
      ["remarks", "text", false],
      ["created_at", "timestamp(0) with time zone", true],
      ["field_code", "character varying(80)", false],
      ["crown_diameter_m", "numeric(8,2)", false],
      ["is_tree", "boolean", true],
    ],
    cons: [
      ["n", "NOT NULL ground_truth_id"],
      ["n", "NOT NULL validation_session_id"],
      ["n", "NOT NULL ground_location"],
      ["n", "NOT NULL health_status"],
      ["n", "NOT NULL created_at"],
      ["n", "NOT NULL is_tree"],
      ["p", "PRIMARY KEY (ground_truth_id)"],
      [
        "f",
        "FOREIGN KEY (species_id) REFERENCES app.mangrove_species(species_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (validation_session_id) REFERENCES app.validation_sessions(validation_session_id) ON DELETE CASCADE",
      ],
      [
        "c",
        "CHECK (((crown_diameter_m IS NULL) OR (crown_diameter_m >= (0)::numeric)))",
      ],
      [
        "c",
        "CHECK (((health_status)::text = ANY ((ARRAY['healthy'::character varying, 'stressed'::character varying, 'dead'::character varying, 'unknown'::character varying])::text[])))",
      ],
      [
        "c",
        "CHECK ((((measured_height_meters IS NULL) OR (measured_height_meters >= (0)::numeric)) AND ((estimated_age_years IS NULL) OR (estimated_age_years >= (0)::numeric)) AND ((diameter_cm IS NULL) OR (diameter_cm >= (0)::numeric))))",
      ],
    ],
    records: 0,
  },
  {
    t: "job_batches",
    cols: [
      ["id", "character varying(255)", true],
      ["name", "character varying(255)", true],
      ["total_jobs", "integer", true],
      ["pending_jobs", "integer", true],
      ["failed_jobs", "integer", true],
      ["failed_job_ids", "text", true],
      ["options", "text", false],
      ["cancelled_at", "integer", false],
      ["created_at", "integer", true],
      ["finished_at", "integer", false],
    ],
    cons: [
      ["n", "NOT NULL id"],
      ["n", "NOT NULL name"],
      ["n", "NOT NULL total_jobs"],
      ["n", "NOT NULL pending_jobs"],
      ["n", "NOT NULL failed_jobs"],
      ["n", "NOT NULL failed_job_ids"],
      ["n", "NOT NULL created_at"],
      ["p", "PRIMARY KEY (id)"],
    ],
    records: 0,
  },
  {
    t: "jobs",
    cols: [
      ["id", "bigint", true],
      ["queue", "character varying(255)", true],
      ["payload", "text", true],
      ["attempts", "smallint", true],
      ["reserved_at", "integer", false],
      ["available_at", "integer", true],
      ["created_at", "integer", true],
    ],
    cons: [
      ["n", "NOT NULL id"],
      ["n", "NOT NULL queue"],
      ["n", "NOT NULL payload"],
      ["n", "NOT NULL attempts"],
      ["n", "NOT NULL available_at"],
      ["n", "NOT NULL created_at"],
      ["p", "PRIMARY KEY (id)"],
    ],
    records: 0,
  },
  {
    t: "mangrove_species",
    cols: [
      ["species_id", "uuid", true],
      ["scientific_name", "character varying(150)", true],
      ["common_name", "character varying(150)", false],
      ["local_name", "character varying(150)", false],
      ["description", "text", false],
      ["typical_growth_rate_cm_per_year", "numeric(8,2)", false],
      ["is_active", "boolean", true],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
    ],
    cons: [
      ["n", "NOT NULL species_id"],
      ["n", "NOT NULL scientific_name"],
      ["n", "NOT NULL is_active"],
      ["p", "PRIMARY KEY (species_id)"],
      ["u", "UNIQUE (scientific_name)"],
      [
        "c",
        "CHECK (((typical_growth_rate_cm_per_year IS NULL) OR (typical_growth_rate_cm_per_year >= (0)::numeric)))",
      ],
    ],
    records: 5,
  },
  {
    t: "mangrove_tree_entities",
    cols: [
      ["tree_entity_id", "uuid", true],
      ["site_id", "uuid", true],
      ["persistent_tree_code", "character varying(80)", true],
      ["first_detected_mission_id", "uuid", false],
      ["initial_location", "public.geometry(Point,4326)", true],
      ["current_status", "character varying(30)", true],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
      ["deleted_at", "timestamp(0) with time zone", false],
    ],
    cons: [
      ["n", "NOT NULL tree_entity_id"],
      ["n", "NOT NULL site_id"],
      ["n", "NOT NULL persistent_tree_code"],
      ["n", "NOT NULL initial_location"],
      ["n", "NOT NULL current_status"],
      ["u", "UNIQUE (persistent_tree_code)"],
      ["p", "PRIMARY KEY (tree_entity_id)"],
      [
        "f",
        "FOREIGN KEY (first_detected_mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (site_id) REFERENCES app.survey_sites(site_id) ON DELETE RESTRICT",
      ],
      [
        "c",
        "CHECK (((current_status)::text = ANY ((ARRAY['alive'::character varying, 'missing'::character varying, 'dead'::character varying, 'uncertain'::character varying])::text[])))",
      ],
    ],
    records: 0,
  },
  {
    t: "media_assets",
    cols: [
      ["media_asset_id", "uuid", true],
      ["flight_session_id", "uuid", true],
      ["uploaded_by_user_id", "uuid", false],
      ["file_name", "character varying(255)", true],
      ["file_type", "character varying(20)", true],
      ["mime_type", "character varying(150)", true],
      ["file_size_bytes", "bigint", true],
      ["storage_key", "character varying(1024)", true],
      ["checksum_sha256", "character varying(64)", false],
      ["capture_location", "public.geometry(Point,4326)", false],
      ["captured_at", "timestamp(0) with time zone", false],
      ["metadata", "jsonb", false],
      ["quality_score", "numeric(5,2)", false],
      ["quality_status", "character varying(30)", true],
      ["notes", "text", false],
      ["processing_status", "character varying(30)", true],
      ["sync_version", "bigint", true],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
      ["deleted_at", "timestamp(0) with time zone", false],
    ],
    cons: [
      ["n", "NOT NULL media_asset_id"],
      ["n", "NOT NULL flight_session_id"],
      ["n", "NOT NULL file_name"],
      ["n", "NOT NULL file_type"],
      ["n", "NOT NULL mime_type"],
      ["n", "NOT NULL file_size_bytes"],
      ["n", "NOT NULL storage_key"],
      ["n", "NOT NULL quality_status"],
      ["n", "NOT NULL processing_status"],
      ["n", "NOT NULL sync_version"],
      ["p", "PRIMARY KEY (media_asset_id)"],
      ["u", "UNIQUE (storage_key)"],
      [
        "f",
        "FOREIGN KEY (flight_session_id) REFERENCES app.flight_sessions(flight_session_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (uploaded_by_user_id) REFERENCES app.users(user_id) ON DELETE RESTRICT",
      ],
      [
        "c",
        "CHECK (((checksum_sha256 IS NULL) OR ((checksum_sha256)::text ~ '^[0-9a-f]{64}$'::text)))",
      ],
      [
        "c",
        "CHECK (((file_type)::text = ANY ((ARRAY['image'::character varying, 'video'::character varying])::text[])))",
      ],
      [
        "c",
        "CHECK (((processing_status)::text = ANY ((ARRAY['pending'::character varying, 'queued'::character varying, 'processing'::character varying, 'completed'::character varying, 'failed'::character varying])::text[])))",
      ],
      [
        "c",
        "CHECK (((quality_score IS NULL) OR ((quality_score >= (0)::numeric) AND (quality_score <= (100)::numeric))))",
      ],
      [
        "c",
        "CHECK (((quality_status)::text = ANY ((ARRAY['pending'::character varying, 'acceptable'::character varying, 'rejected'::character varying, 'needs_recapture'::character varying])::text[])))",
      ],
    ],
    records: 41,
  },
  {
    t: "migrations",
    cols: [
      ["id", "integer", true],
      ["migration", "character varying(255)", true],
      ["batch", "integer", true],
    ],
    cons: [
      ["n", "NOT NULL id"],
      ["n", "NOT NULL migration"],
      ["n", "NOT NULL batch"],
      ["p", "PRIMARY KEY (id)"],
    ],
    records: 88,
  },
  {
    t: "mission_team_members",
    cols: [
      ["mission_team_id", "uuid", true],
      ["mission_id", "uuid", true],
      ["user_id", "uuid", true],
      ["team_role", "character varying(80)", true],
      ["assigned_at", "timestamp(0) with time zone", true],
    ],
    cons: [
      ["n", "NOT NULL mission_team_id"],
      ["n", "NOT NULL mission_id"],
      ["n", "NOT NULL user_id"],
      ["n", "NOT NULL team_role"],
      ["n", "NOT NULL assigned_at"],
      ["u", "UNIQUE (mission_id, user_id, team_role)"],
      ["p", "PRIMARY KEY (mission_team_id)"],
      [
        "f",
        "FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE CASCADE",
      ],
      [
        "f",
        "FOREIGN KEY (user_id) REFERENCES app.users(user_id) ON DELETE RESTRICT",
      ],
    ],
    records: 6,
  },
  {
    t: "model_runs",
    cols: [
      ["model_run_id", "uuid", true],
      ["processing_job_id", "uuid", true],
      ["model_version_id", "uuid", true],
      ["run_type", "character varying(80)", true],
      ["input_media_id", "uuid", false],
      ["parameters", "jsonb", false],
      ["started_at", "timestamp(0) with time zone", false],
      ["completed_at", "timestamp(0) with time zone", false],
      ["run_status", "character varying(30)", true],
      ["created_at", "timestamp(0) with time zone", true],
    ],
    cons: [
      ["n", "NOT NULL model_run_id"],
      ["n", "NOT NULL processing_job_id"],
      ["n", "NOT NULL model_version_id"],
      ["n", "NOT NULL run_type"],
      ["n", "NOT NULL run_status"],
      ["n", "NOT NULL created_at"],
      ["p", "PRIMARY KEY (model_run_id)"],
      [
        "f",
        "FOREIGN KEY (input_media_id) REFERENCES app.media_assets(media_asset_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (model_version_id) REFERENCES app.ai_model_versions(model_version_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (processing_job_id) REFERENCES app.processing_jobs(processing_job_id) ON DELETE CASCADE",
      ],
      [
        "c",
        "CHECK (((run_status)::text = ANY ((ARRAY['queued'::character varying, 'running'::character varying, 'completed'::character varying, 'failed'::character varying, 'cancelled'::character varying])::text[])))",
      ],
      [
        "c",
        "CHECK (((completed_at IS NULL) OR ((started_at IS NOT NULL) AND (completed_at >= started_at))))",
      ],
      [
        "c",
        "CHECK (((run_type)::text = ANY ((ARRAY['tree_detection'::character varying, 'species_classification'::character varying])::text[])))",
      ],
    ],
    records: 12,
  },
  {
    t: "monitoring_plots",
    cols: [
      ["plot_id", "uuid", true],
      ["site_id", "uuid", true],
      ["plot_code", "character varying(50)", true],
      ["plot_name", "character varying(150)", false],
      ["plot_geom", "public.geometry(Polygon,4326)", true],
      ["area_square_meters", "numeric(12,2)", false],
      ["description", "text", false],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
      ["deleted_at", "timestamp(0) with time zone", false],
    ],
    cons: [
      ["n", "NOT NULL plot_id"],
      ["n", "NOT NULL site_id"],
      ["n", "NOT NULL plot_code"],
      ["n", "NOT NULL plot_geom"],
      ["p", "PRIMARY KEY (plot_id)"],
      ["u", "UNIQUE (site_id, plot_code)"],
      [
        "f",
        "FOREIGN KEY (site_id) REFERENCES app.survey_sites(site_id) ON DELETE CASCADE",
      ],
      [
        "c",
        "CHECK (((area_square_meters IS NULL) OR (area_square_meters > (0)::numeric)))",
      ],
    ],
    records: 2,
  },
  {
    t: "notification_logs",
    cols: [
      ["notification_id", "uuid", true],
      ["user_id", "uuid", true],
      ["notification_type", "character varying(80)", true],
      ["title", "character varying(150)", true],
      ["message", "text", true],
      ["is_read", "boolean", true],
      ["created_at", "timestamp(0) with time zone", true],
    ],
    cons: [
      ["n", "NOT NULL notification_id"],
      ["n", "NOT NULL user_id"],
      ["n", "NOT NULL notification_type"],
      ["n", "NOT NULL title"],
      ["n", "NOT NULL message"],
      ["n", "NOT NULL is_read"],
      ["n", "NOT NULL created_at"],
      ["p", "PRIMARY KEY (notification_id)"],
      [
        "f",
        "FOREIGN KEY (user_id) REFERENCES app.users(user_id) ON DELETE RESTRICT",
      ],
    ],
    records: 25,
  },
  {
    t: "organization_requests",
    cols: [
      ["request_id", "uuid", true],
      ["organization_name", "character varying(160)", true],
      ["organization_type", "character varying(80)", true],
      ["contact_name", "character varying(160)", true],
      ["contact_email", "character varying(255)", true],
      ["contact_phone", "character varying(50)", false],
      ["address", "text", false],
      ["justification", "text", false],
      ["status", "character varying(30)", true],
      ["rejection_reason", "text", false],
      ["reviewed_by", "uuid", false],
      ["reviewed_at", "timestamp(0) without time zone", false],
      ["created_organization_id", "uuid", false],
      ["created_at", "timestamp(0) without time zone", false],
      ["updated_at", "timestamp(0) without time zone", false],
      ["website_url", "character varying(500)", false],
      ["institutional_background", "text", false],
      ["registration_reason", "text", false],
      ["land_access_type", "character varying(80)", false],
      ["target_site_area_hectares", "numeric(10,2)", false],
      ["intended_survey_frequency", "character varying(80)", false],
      ["target_coastal_region", "character varying(255)", false],
      ["personnel", "json", false],
      ["caap_compliance_acknowledged", "boolean", true],
      ["data_sharing_agreed", "boolean", true],
      ["deleted_at", "timestamp(0) with time zone", false],
    ],
    cons: [
      ["n", "NOT NULL request_id"],
      ["n", "NOT NULL organization_name"],
      ["n", "NOT NULL organization_type"],
      ["n", "NOT NULL contact_name"],
      ["n", "NOT NULL contact_email"],
      ["n", "NOT NULL status"],
      ["n", "NOT NULL caap_compliance_acknowledged"],
      ["n", "NOT NULL data_sharing_agreed"],
      ["p", "PRIMARY KEY (request_id)"],
      [
        "f",
        "FOREIGN KEY (created_organization_id) REFERENCES app.organizations(organization_id) ON DELETE SET NULL",
      ],
      [
        "f",
        "FOREIGN KEY (reviewed_by) REFERENCES app.users(user_id) ON DELETE SET NULL",
      ],
    ],
    records: 3,
  },
  {
    t: "organizations",
    cols: [
      ["organization_id", "uuid", true],
      ["organization_name", "character varying(150)", true],
      ["organization_type", "character varying(50)", false],
      ["contact_email", "character varying(150)", false],
      ["contact_number", "character varying(50)", false],
      ["address", "text", false],
      ["status", "character varying(30)", true],
      ["created_at", "timestamp(0) without time zone", false],
      ["updated_at", "timestamp(0) without time zone", false],
      ["deleted_at", "timestamp(0) without time zone", false],
    ],
    cons: [
      ["n", "NOT NULL organization_id"],
      ["n", "NOT NULL organization_name"],
      ["n", "NOT NULL status"],
      ["p", "PRIMARY KEY (organization_id)"],
    ],
    records: 3,
  },
  {
    t: "password_reset_tokens",
    cols: [
      ["email", "character varying(255)", true],
      ["token", "character varying(255)", true],
      ["created_at", "timestamp(0) without time zone", false],
    ],
    cons: [
      ["n", "NOT NULL email"],
      ["n", "NOT NULL token"],
      ["p", "PRIMARY KEY (email)"],
    ],
    records: 0,
  },
  {
    t: "permissions",
    cols: [
      ["permission_id", "uuid", true],
      ["permission_code", "character varying(150)", true],
      ["permission_name", "character varying(150)", true],
      ["description", "text", false],
      ["created_at", "timestamp(0) without time zone", false],
      ["updated_at", "timestamp(0) without time zone", false],
    ],
    cons: [
      ["n", "NOT NULL permission_id"],
      ["n", "NOT NULL permission_code"],
      ["n", "NOT NULL permission_name"],
      ["u", "UNIQUE (permission_code)"],
      ["p", "PRIMARY KEY (permission_id)"],
    ],
    records: 55,
  },
  {
    t: "personal_access_tokens",
    cols: [
      ["personal_access_token_id", "uuid", true],
      ["tokenable_type", "character varying(255)", true],
      ["tokenable_id", "uuid", true],
      ["name", "text", true],
      ["token", "character varying(64)", true],
      ["abilities", "text", false],
      ["last_used_at", "timestamp(0) without time zone", false],
      ["expires_at", "timestamp(0) without time zone", false],
      ["created_at", "timestamp(0) without time zone", false],
      ["updated_at", "timestamp(0) without time zone", false],
    ],
    cons: [
      ["n", "NOT NULL personal_access_token_id"],
      ["n", "NOT NULL tokenable_type"],
      ["n", "NOT NULL tokenable_id"],
      ["n", "NOT NULL name"],
      ["n", "NOT NULL token"],
      ["p", "PRIMARY KEY (personal_access_token_id)"],
      ["u", "UNIQUE (token)"],
    ],
    records: 307,
  },
  {
    t: "photogrammetry_products",
    cols: [
      ["product_id", "uuid", true],
      ["mission_id", "uuid", true],
      ["processing_job_id", "uuid", true],
      ["product_type", "character varying(50)", true],
      ["file_name", "character varying(255)", true],
      ["storage_key", "character varying(1024)", true],
      ["file_format", "character varying(50)", true],
      ["resolution_cm_per_pixel", "numeric(8,2)", false],
      ["spatial_reference", "character varying(80)", true],
      ["bounding_geom", "public.geometry(Polygon,4326)", false],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
    ],
    cons: [
      ["n", "NOT NULL product_id"],
      ["n", "NOT NULL mission_id"],
      ["n", "NOT NULL processing_job_id"],
      ["n", "NOT NULL product_type"],
      ["n", "NOT NULL file_name"],
      ["n", "NOT NULL storage_key"],
      ["n", "NOT NULL file_format"],
      ["n", "NOT NULL spatial_reference"],
      ["p", "PRIMARY KEY (product_id)"],
      ["u", "UNIQUE (storage_key)"],
      [
        "f",
        "FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE CASCADE",
      ],
      [
        "f",
        "FOREIGN KEY (processing_job_id) REFERENCES app.processing_jobs(processing_job_id) ON DELETE RESTRICT",
      ],
      [
        "c",
        "CHECK (((resolution_cm_per_pixel IS NULL) OR (resolution_cm_per_pixel > (0)::numeric)))",
      ],
      [
        "c",
        "CHECK (((product_type)::text = ANY ((ARRAY['orthomosaic'::character varying, 'point_cloud'::character varying, 'dsm'::character varying, 'dtm'::character varying, 'chm'::character varying])::text[])))",
      ],
    ],
    records: 0,
  },
  {
    t: "processing_jobs",
    cols: [
      ["processing_job_id", "uuid", true],
      ["mission_id", "uuid", true],
      ["flight_session_id", "uuid", false],
      ["job_type", "character varying(80)", true],
      ["job_status", "character varying(30)", true],
      ["input_summary", "jsonb", false],
      ["output_summary", "jsonb", false],
      ["started_at", "timestamp(0) with time zone", false],
      ["completed_at", "timestamp(0) with time zone", false],
      ["error_message", "text", false],
      ["created_by", "uuid", false],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
      ["idempotency_key", "character varying(100)", false],
      ["request_fingerprint", "character varying(64)", false],
      ["retry_of_job_id", "uuid", false],
      ["retry_reason", "text", false],
      ["cancelled_at", "timestamp(0) with time zone", false],
      ["cancelled_by", "uuid", false],
      ["cancellation_reason", "text", false],
      ["failed_at", "timestamp(0) with time zone", false],
      ["attempt_number", "integer", true],
    ],
    cons: [
      ["n", "NOT NULL processing_job_id"],
      ["n", "NOT NULL mission_id"],
      ["n", "NOT NULL job_type"],
      ["n", "NOT NULL job_status"],
      ["n", "NOT NULL attempt_number"],
      ["u", "UNIQUE (created_by, idempotency_key)"],
      ["p", "PRIMARY KEY (processing_job_id)"],
      [
        "f",
        "FOREIGN KEY (cancelled_by) REFERENCES app.users(user_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (created_by) REFERENCES app.users(user_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (flight_session_id) REFERENCES app.flight_sessions(flight_session_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (retry_of_job_id) REFERENCES app.processing_jobs(processing_job_id) ON DELETE RESTRICT",
      ],
      [
        "c",
        "CHECK (((((job_status)::text = 'cancelled'::text) AND (cancelled_at IS NOT NULL) AND (cancelled_by IS NOT NULL)) OR (((job_status)::text <> 'cancelled'::text) AND (cancelled_at IS NULL) AND (cancelled_by IS NULL) AND (cancellation_reason IS NULL))))",
      ],
      [
        "c",
        "CHECK (((job_status)::text = ANY ((ARRAY['queued'::character varying, 'running'::character varying, 'completed'::character varying, 'failed'::character varying, 'cancelled'::character varying])::text[])))",
      ],
      [
        "c",
        "CHECK (((completed_at IS NULL) OR ((started_at IS NOT NULL) AND (completed_at >= started_at))))",
      ],
      [
        "c",
        "CHECK (((job_type)::text = ANY ((ARRAY['image_quality'::character varying, 'detection'::character varying, 'classification'::character varying, 'photogrammetry'::character varying, 'full_pipeline'::character varying])::text[])))",
      ],
    ],
    records: 13,
  },
  {
    t: "refresh_tokens",
    cols: [
      ["refresh_token_id", "uuid", true],
      ["user_id", "uuid", true],
      ["token_hash", "character varying(64)", true],
      ["expires_at", "timestamp(0) with time zone", true],
      ["revoked_at", "timestamp(0) with time zone", false],
      ["replaced_by", "uuid", false],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
    ],
    cons: [
      ["n", "NOT NULL refresh_token_id"],
      ["n", "NOT NULL user_id"],
      ["n", "NOT NULL token_hash"],
      ["n", "NOT NULL expires_at"],
      ["p", "PRIMARY KEY (refresh_token_id)"],
      ["u", "UNIQUE (token_hash)"],
      [
        "f",
        "FOREIGN KEY (replaced_by) REFERENCES app.refresh_tokens(refresh_token_id) ON DELETE SET NULL",
      ],
      [
        "f",
        "FOREIGN KEY (user_id) REFERENCES app.users(user_id) ON DELETE CASCADE",
      ],
    ],
    records: 642,
  },
  {
    t: "report_jobs",
    cols: [
      ["report_job_id", "uuid", true],
      ["organization_id", "uuid", true],
      ["report_id", "uuid", true],
      ["mission_id", "uuid", false],
      ["job_kind", "character varying(30)", true],
      ["format", "character varying(20)", true],
      ["filters", "jsonb", false],
      ["options", "jsonb", false],
      ["job_status", "character varying(30)", true],
      ["exported_file_id", "uuid", false],
      ["file_name", "character varying(255)", false],
      ["storage_key", "character varying(1024)", false],
      ["file_size_bytes", "bigint", false],
      ["checksum_sha256", "character varying(64)", false],
      ["created_by", "uuid", true],
      ["idempotency_key", "character varying(100)", true],
      ["request_fingerprint", "character varying(64)", true],
      ["started_at", "timestamp(0) with time zone", false],
      ["completed_at", "timestamp(0) with time zone", false],
      ["error_message", "text", false],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
    ],
    cons: [
      ["n", "NOT NULL report_job_id"],
      ["n", "NOT NULL organization_id"],
      ["n", "NOT NULL report_id"],
      ["n", "NOT NULL job_kind"],
      ["n", "NOT NULL format"],
      ["n", "NOT NULL job_status"],
      ["n", "NOT NULL created_by"],
      ["n", "NOT NULL idempotency_key"],
      ["n", "NOT NULL request_fingerprint"],
      ["u", "UNIQUE (exported_file_id)"],
      ["p", "PRIMARY KEY (report_job_id)"],
      ["u", "UNIQUE (storage_key)"],
      ["u", "UNIQUE (created_by, job_kind, idempotency_key)"],
      [
        "f",
        "FOREIGN KEY (created_by) REFERENCES app.users(user_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (exported_file_id) REFERENCES app.exported_files(export_file_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (organization_id) REFERENCES app.organizations(organization_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (report_id) REFERENCES app.reports(report_id) ON DELETE RESTRICT",
      ],
      [
        "c",
        "CHECK (((format)::text = ANY ((ARRAY['pdf'::character varying, 'csv'::character varying, 'xlsx'::character varying, 'geojson'::character varying, 'kml'::character varying])::text[])))",
      ],
      [
        "c",
        "CHECK (((job_kind)::text = ANY ((ARRAY['pdf_report'::character varying, 'data_export'::character varying])::text[])))",
      ],
      [
        "c",
        "CHECK (((((job_kind)::text = 'pdf_report'::text) AND ((format)::text = 'pdf'::text) AND (exported_file_id IS NULL)) OR (((job_kind)::text = 'data_export'::text) AND (mission_id IS NOT NULL) AND ((format)::text = ANY ((ARRAY['csv'::character varying, 'xlsx'::character varying, 'geojson'::character varying, 'kml'::character varying])::text[])))))",
      ],
      [
        "c",
        "CHECK (((job_status)::text = ANY ((ARRAY['queued'::character varying, 'running'::character varying, 'completed'::character varying, 'failed'::character varying])::text[])))",
      ],
    ],
    records: 0,
  },
  {
    t: "reports",
    cols: [
      ["report_id", "uuid", true],
      ["mission_id", "uuid", true],
      ["site_id", "uuid", true],
      ["report_title", "character varying(200)", true],
      ["report_type", "character varying(80)", true],
      ["report_status", "character varying(30)", true],
      ["generated_by", "uuid", false],
      ["approved_by", "uuid", false],
      ["summary", "text", false],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
      ["audience", "text", false],
      ["interpretation", "text", false],
      ["limitations", "text", false],
      ["recommendations", "text", false],
      ["formats", "jsonb", false],
    ],
    cons: [
      ["n", "NOT NULL report_id"],
      ["n", "NOT NULL mission_id"],
      ["n", "NOT NULL site_id"],
      ["n", "NOT NULL report_title"],
      ["n", "NOT NULL report_type"],
      ["n", "NOT NULL report_status"],
      ["p", "PRIMARY KEY (report_id)"],
      [
        "f",
        "FOREIGN KEY (approved_by) REFERENCES app.users(user_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (generated_by) REFERENCES app.users(user_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (site_id) REFERENCES app.survey_sites(site_id) ON DELETE RESTRICT",
      ],
      [
        "c",
        "CHECK (((report_status)::text = ANY ((ARRAY['draft'::character varying, 'generated'::character varying, 'approved'::character varying, 'archived'::character varying])::text[])))",
      ],
      [
        "c",
        "CHECK (((report_type)::text = ANY ((ARRAY['monitoring_summary'::character varying, 'validation_report'::character varying, 'species_report'::character varying])::text[])))",
      ],
    ],
    records: 0,
  },
  {
    t: "role_permissions",
    cols: [
      ["role_id", "uuid", true],
      ["permission_id", "uuid", true],
      ["created_at", "timestamp(0) without time zone", false],
      ["updated_at", "timestamp(0) without time zone", false],
    ],
    cons: [
      ["n", "NOT NULL role_id"],
      ["n", "NOT NULL permission_id"],
      ["p", "PRIMARY KEY (role_id, permission_id)"],
      [
        "f",
        "FOREIGN KEY (permission_id) REFERENCES app.permissions(permission_id) ON DELETE CASCADE",
      ],
      [
        "f",
        "FOREIGN KEY (role_id) REFERENCES app.roles(role_id) ON DELETE CASCADE",
      ],
    ],
    records: 150,
  },
  {
    t: "roles",
    cols: [
      ["role_id", "uuid", true],
      ["organization_id", "uuid", false],
      ["role_name", "character varying(100)", true],
      ["role_code", "character varying(100)", true],
      ["description", "text", false],
      ["is_system_role", "boolean", true],
      ["created_at", "timestamp(0) without time zone", false],
      ["updated_at", "timestamp(0) without time zone", false],
    ],
    cons: [
      ["n", "NOT NULL role_id"],
      ["n", "NOT NULL role_name"],
      ["n", "NOT NULL role_code"],
      ["n", "NOT NULL is_system_role"],
      ["u", "UNIQUE (organization_id, role_code)"],
      ["p", "PRIMARY KEY (role_id)"],
      [
        "f",
        "FOREIGN KEY (organization_id) REFERENCES app.organizations(organization_id) ON DELETE CASCADE",
      ],
    ],
    records: 7,
  },
  {
    t: "sensor_calibrations",
    cols: [
      ["calibration_id", "uuid", true],
      ["sensor_id", "uuid", true],
      ["calibration_date", "date", true],
      ["calibration_method", "character varying(100)", true],
      ["calibration_file_path", "character varying(500)", false],
      ["calibration_notes", "text", false],
      ["is_valid", "boolean", true],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
    ],
    cons: [
      ["n", "NOT NULL calibration_id"],
      ["n", "NOT NULL sensor_id"],
      ["n", "NOT NULL calibration_date"],
      ["n", "NOT NULL calibration_method"],
      ["n", "NOT NULL is_valid"],
      ["p", "PRIMARY KEY (calibration_id)"],
      [
        "f",
        "FOREIGN KEY (sensor_id) REFERENCES app.drone_sensors(sensor_id) ON DELETE RESTRICT",
      ],
      ["c", "CHECK ((char_length(TRIM(BOTH FROM calibration_method)) > 0))"],
    ],
    records: 0,
  },
  {
    t: "sensor_datasets",
    cols: [
      ["sensor_dataset_id", "uuid", true],
      ["flight_session_id", "uuid", true],
      ["sensor_id", "uuid", true],
      ["dataset_type", "character varying(50)", true],
      ["file_name", "character varying(255)", true],
      ["storage_key", "character varying(1024)", true],
      ["file_format", "character varying(50)", true],
      ["recorded_start_at", "timestamp(0) with time zone", false],
      ["recorded_end_at", "timestamp(0) with time zone", false],
      ["spatial_reference", "character varying(80)", false],
      ["metadata", "jsonb", false],
      ["quality_status", "character varying(30)", true],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
      ["deleted_at", "timestamp(0) with time zone", false],
    ],
    cons: [
      ["n", "NOT NULL sensor_dataset_id"],
      ["n", "NOT NULL flight_session_id"],
      ["n", "NOT NULL sensor_id"],
      ["n", "NOT NULL dataset_type"],
      ["n", "NOT NULL file_name"],
      ["n", "NOT NULL storage_key"],
      ["n", "NOT NULL file_format"],
      ["n", "NOT NULL quality_status"],
      ["p", "PRIMARY KEY (sensor_dataset_id)"],
      ["u", "UNIQUE (storage_key)"],
      [
        "f",
        "FOREIGN KEY (flight_session_id) REFERENCES app.flight_sessions(flight_session_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (sensor_id) REFERENCES app.drone_sensors(sensor_id) ON DELETE RESTRICT",
      ],
      [
        "c",
        "CHECK (((quality_status)::text = ANY ((ARRAY['pending'::character varying, 'acceptable'::character varying, 'rejected'::character varying])::text[])))",
      ],
      [
        "c",
        "CHECK (((recorded_end_at IS NULL) OR (recorded_start_at IS NULL) OR (recorded_end_at >= recorded_start_at)))",
      ],
      [
        "c",
        "CHECK (((dataset_type)::text = ANY ((ARRAY['lidar_point_cloud'::character varying, 'depth_map'::character varying, 'gps_log'::character varying, 'imu_log'::character varying])::text[])))",
      ],
    ],
    records: 0,
  },
  {
    t: "share_links",
    cols: [
      ["share_link_id", "uuid", true],
      ["mission_id", "uuid", true],
      ["token", "character varying(64)", true],
      ["title", "character varying(160)", false],
      ["description", "text", false],
      ["expires_at", "timestamp(0) without time zone", false],
      ["is_active", "boolean", true],
      ["access_count", "integer", true],
      ["last_accessed_at", "timestamp(0) without time zone", false],
      ["created_by", "uuid", false],
      ["created_at", "timestamp(0) without time zone", false],
      ["updated_at", "timestamp(0) without time zone", false],
      ["deleted_at", "timestamp(0) with time zone", false],
    ],
    cons: [
      ["n", "NOT NULL share_link_id"],
      ["n", "NOT NULL mission_id"],
      ["n", "NOT NULL token"],
      ["n", "NOT NULL is_active"],
      ["n", "NOT NULL access_count"],
      ["p", "PRIMARY KEY (share_link_id)"],
      ["u", "UNIQUE (token)"],
      [
        "f",
        "FOREIGN KEY (created_by) REFERENCES app.users(user_id) ON DELETE SET NULL",
      ],
      [
        "f",
        "FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE CASCADE",
      ],
    ],
    records: 2,
  },
  {
    t: "site_boundaries",
    cols: [
      ["boundary_id", "uuid", true],
      ["site_id", "uuid", true],
      ["boundary_name", "character varying(150)", true],
      ["boundary_type", "character varying(50)", true],
      ["boundary_geom", "public.geometry(Polygon,4326)", true],
      ["source", "character varying(100)", false],
      ["created_by", "uuid", false],
      ["created_at", "timestamp(0) without time zone", false],
      ["updated_at", "timestamp(0) without time zone", false],
      ["deleted_at", "timestamp(0) with time zone", false],
    ],
    cons: [
      ["n", "NOT NULL boundary_id"],
      ["n", "NOT NULL site_id"],
      ["n", "NOT NULL boundary_name"],
      ["n", "NOT NULL boundary_type"],
      ["n", "NOT NULL boundary_geom"],
      ["p", "PRIMARY KEY (boundary_id)"],
      [
        "f",
        "FOREIGN KEY (created_by) REFERENCES app.users(user_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (site_id) REFERENCES app.survey_sites(site_id) ON DELETE CASCADE",
      ],
    ],
    records: 2,
  },
  {
    t: "species_classification_results",
    cols: [
      [
        "classification_result_id",
        "uuid CONSTRAINT species_classification_result_classification_result_id_not_null",
        true,
      ],
      ["tree_observation_id", "uuid", true],
      ["model_run_id", "uuid", true],
      ["predicted_species_id", "uuid", true],
      ["confidence_score", "numeric(6,4)", true],
      ["rank_no", "integer", true],
      ["classification_basis", "jsonb", false],
      ["is_final", "boolean", true],
      ["created_at", "timestamp(0) with time zone", true],
    ],
    cons: [
      ["n", "NOT NULL classification_result_id"],
      ["n", "NOT NULL tree_observation_id"],
      ["n", "NOT NULL model_run_id"],
      ["n", "NOT NULL predicted_species_id"],
      ["n", "NOT NULL confidence_score"],
      ["n", "NOT NULL rank_no"],
      ["n", "NOT NULL is_final"],
      ["n", "NOT NULL created_at"],
      ["p", "PRIMARY KEY (classification_result_id)"],
      ["u", "UNIQUE (tree_observation_id, model_run_id, rank_no)"],
      [
        "f",
        "FOREIGN KEY (model_run_id) REFERENCES app.model_runs(model_run_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (predicted_species_id) REFERENCES app.mangrove_species(species_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (tree_observation_id) REFERENCES app.tree_observations(tree_observation_id) ON DELETE CASCADE",
      ],
      [
        "c",
        "CHECK (((confidence_score >= (0)::numeric) AND (confidence_score <= (1)::numeric)))",
      ],
      ["c", "CHECK ((rank_no >= 1))"],
    ],
    records: 261,
  },
  {
    t: "species_growth_models",
    cols: [
      ["growth_model_id", "uuid", true],
      ["species_id", "uuid", true],
      ["model_name", "character varying(150)", true],
      ["formula_type", "character varying(80)", true],
      ["formula_expression", "text", true],
      ["min_height_meters", "numeric(8,2)", false],
      ["max_height_meters", "numeric(8,2)", false],
      ["source_reference", "text", true],
      ["confidence_notes", "text", false],
      ["is_active", "boolean", true],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
    ],
    cons: [
      ["n", "NOT NULL growth_model_id"],
      ["n", "NOT NULL species_id"],
      ["n", "NOT NULL model_name"],
      ["n", "NOT NULL formula_type"],
      ["n", "NOT NULL formula_expression"],
      ["n", "NOT NULL source_reference"],
      ["n", "NOT NULL is_active"],
      ["p", "PRIMARY KEY (growth_model_id)"],
      ["u", "UNIQUE (species_id, model_name)"],
      [
        "f",
        "FOREIGN KEY (species_id) REFERENCES app.mangrove_species(species_id) ON DELETE RESTRICT",
      ],
      [
        "c",
        "CHECK (((formula_type)::text = ANY ((ARRAY['linear'::character varying, 'polynomial'::character varying, 'lookup_table'::character varying, 'custom'::character varying])::text[])))",
      ],
      [
        "c",
        "CHECK (((min_height_meters IS NULL) OR (max_height_meters IS NULL) OR (max_height_meters >= min_height_meters)))",
      ],
    ],
    records: 0,
  },
  {
    t: "survey_missions",
    cols: [
      ["mission_id", "uuid", true],
      ["site_id", "uuid", true],
      ["mission_code", "character varying(50)", true],
      ["mission_title", "character varying(150)", true],
      ["mission_objective", "text", true],
      ["planned_start_at", "timestamp(0) with time zone", false],
      ["planned_end_at", "timestamp(0) with time zone", false],
      ["actual_start_at", "timestamp(0) with time zone", false],
      ["actual_end_at", "timestamp(0) with time zone", false],
      ["mission_status", "character varying(30)", true],
      ["coverage_target_hectares", "numeric(12,4)", false],
      ["coverage_completed_hectares", "numeric(12,4)", false],
      ["created_by", "uuid", false],
      ["approved_by", "uuid", false],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
      ["deleted_at", "timestamp(0) with time zone", false],
    ],
    cons: [
      ["n", "NOT NULL mission_id"],
      ["n", "NOT NULL site_id"],
      ["n", "NOT NULL mission_code"],
      ["n", "NOT NULL mission_title"],
      ["n", "NOT NULL mission_objective"],
      ["n", "NOT NULL mission_status"],
      ["u", "UNIQUE (mission_code)"],
      ["p", "PRIMARY KEY (mission_id)"],
      [
        "f",
        "FOREIGN KEY (approved_by) REFERENCES app.users(user_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (created_by) REFERENCES app.users(user_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (site_id) REFERENCES app.survey_sites(site_id) ON DELETE RESTRICT",
      ],
      [
        "c",
        "CHECK (((mission_status)::text = ANY ((ARRAY['planned'::character varying, 'in_progress'::character varying, 'completed'::character varying, 'cancelled'::character varying, 'failed'::character varying])::text[])))",
      ],
    ],
    records: 2,
  },
  {
    t: "survey_sites",
    cols: [
      ["site_id", "uuid", true],
      ["organization_id", "uuid", true],
      ["site_name", "character varying(150)", true],
      ["site_code", "character varying(50)", true],
      ["description", "text", false],
      ["province", "character varying(100)", true],
      ["city_municipality", "character varying(100)", true],
      ["barangay", "character varying(100)", false],
      ["center_point", "public.geometry(Point,4326)", false],
      ["area_hectares", "numeric(12,4)", false],
      ["environment_type", "character varying(80)", true],
      ["access_notes", "text", false],
      ["status", "character varying(30)", true],
      ["created_by", "uuid", false],
      ["created_at", "timestamp(0) without time zone", false],
      ["updated_at", "timestamp(0) without time zone", false],
      ["deleted_at", "timestamp(0) without time zone", false],
    ],
    cons: [
      ["n", "NOT NULL site_id"],
      ["n", "NOT NULL organization_id"],
      ["n", "NOT NULL site_name"],
      ["n", "NOT NULL site_code"],
      ["n", "NOT NULL province"],
      ["n", "NOT NULL city_municipality"],
      ["n", "NOT NULL environment_type"],
      ["n", "NOT NULL status"],
      ["p", "PRIMARY KEY (site_id)"],
      ["u", "UNIQUE (site_code)"],
      [
        "f",
        "FOREIGN KEY (created_by) REFERENCES app.users(user_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (organization_id) REFERENCES app.organizations(organization_id) ON DELETE RESTRICT",
      ],
    ],
    records: 14,
  },
  {
    t: "system_settings",
    cols: [
      ["setting_key", "character varying(150)", true],
      ["setting_group", "character varying(80)", true],
      ["setting_value", "text", true],
      ["description", "text", false],
      ["created_at", "timestamp(0) without time zone", false],
      ["updated_at", "timestamp(0) without time zone", false],
    ],
    cons: [
      ["n", "NOT NULL setting_key"],
      ["n", "NOT NULL setting_group"],
      ["n", "NOT NULL setting_value"],
      ["p", "PRIMARY KEY (setting_key)"],
    ],
    records: 3,
  },
  {
    t: "tree_observations",
    cols: [
      ["tree_observation_id", "uuid", true],
      ["tree_entity_id", "uuid", false],
      ["mission_id", "uuid", true],
      ["flight_session_id", "uuid", true],
      ["model_run_id", "uuid", false],
      ["source_media_id", "uuid", false],
      ["tree_code", "character varying(80)", true],
      ["tree_location", "public.geometry(Point,4326)", true],
      ["crown_polygon", "public.geometry(Polygon,4326)", false],
      ["bounding_box", "jsonb", false],
      ["detection_confidence", "numeric(6,4)", false],
      ["final_species_id", "uuid", false],
      ["final_height_meters", "numeric(8,2)", false],
      ["final_estimated_age_years", "numeric(8,2)", false],
      ["validation_status", "character varying(30)", true],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
      ["deleted_at", "timestamp(0) with time zone", false],
      ["ai_category", "character varying(150)", false],
      ["ai_confidence", "numeric(6,4)", false],
      ["requires_manual_verification", "boolean", true],
      ["verified_by", "uuid", false],
      ["verified_at", "timestamp(0) with time zone", false],
      ["rejection_reason", "text", false],
    ],
    cons: [
      ["n", "NOT NULL tree_observation_id"],
      ["n", "NOT NULL mission_id"],
      ["n", "NOT NULL flight_session_id"],
      ["n", "NOT NULL tree_code"],
      ["n", "NOT NULL tree_location"],
      ["n", "NOT NULL validation_status"],
      ["n", "NOT NULL requires_manual_verification"],
      ["u", "UNIQUE (mission_id, tree_code)"],
      ["p", "PRIMARY KEY (tree_observation_id)"],
      [
        "f",
        "FOREIGN KEY (final_species_id) REFERENCES app.mangrove_species(species_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (flight_session_id) REFERENCES app.flight_sessions(flight_session_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (model_run_id) REFERENCES app.model_runs(model_run_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (source_media_id) REFERENCES app.media_assets(media_asset_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (tree_entity_id) REFERENCES app.mangrove_tree_entities(tree_entity_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (verified_by) REFERENCES app.users(user_id) ON DELETE SET NULL",
      ],
      [
        "c",
        "CHECK (((final_estimated_age_years IS NULL) OR (final_estimated_age_years >= (0)::numeric)))",
      ],
      [
        "c",
        "CHECK (((ai_confidence IS NULL) OR ((ai_confidence >= (0)::numeric) AND (ai_confidence <= (1)::numeric))))",
      ],
      [
        "c",
        "CHECK (((detection_confidence IS NULL) OR ((detection_confidence >= (0)::numeric) AND (detection_confidence <= (1)::numeric))))",
      ],
      [
        "c",
        "CHECK (((final_height_meters IS NULL) OR (final_height_meters >= (0)::numeric)))",
      ],
      [
        "c",
        "CHECK (((validation_status)::text = ANY ((ARRAY['unvalidated'::character varying, 'validated'::character varying, 'corrected'::character varying, 'rejected'::character varying])::text[])))",
      ],
    ],
    records: 360,
  },
  {
    t: "upload_sessions",
    cols: [
      ["upload_id", "uuid", true],
      ["upload_kind", "character varying(30)", true],
      ["flight_session_id", "uuid", true],
      ["sensor_id", "uuid", false],
      ["initiated_by_user_id", "uuid", true],
      ["idempotency_key", "character varying(100)", true],
      ["completion_idempotency_key", "character varying(100)", false],
      ["request_fingerprint", "character varying(64)", true],
      ["completion_fingerprint", "character varying(64)", false],
      ["storage_disk", "character varying(100)", true],
      ["storage_key", "character varying(1024)", true],
      ["file_name", "character varying(255)", true],
      ["file_type", "character varying(20)", false],
      ["mime_type", "character varying(150)", false],
      ["dataset_type", "character varying(50)", false],
      ["file_format", "character varying(50)", false],
      ["spatial_reference", "character varying(80)", false],
      ["file_size_bytes", "bigint", true],
      ["checksum_sha256", "character varying(64)", false],
      ["capture_location", "public.geometry(Point,4326)", false],
      ["captured_at", "timestamp(0) with time zone", false],
      ["metadata", "jsonb", false],
      ["upload_status", "character varying(30)", true],
      ["expires_at", "timestamp(0) with time zone", true],
      ["completed_at", "timestamp(0) with time zone", false],
      ["media_asset_id", "uuid", false],
      ["sensor_dataset_id", "uuid", false],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
    ],
    cons: [
      ["n", "NOT NULL upload_id"],
      ["n", "NOT NULL upload_kind"],
      ["n", "NOT NULL flight_session_id"],
      ["n", "NOT NULL initiated_by_user_id"],
      ["n", "NOT NULL idempotency_key"],
      ["n", "NOT NULL request_fingerprint"],
      ["n", "NOT NULL storage_disk"],
      ["n", "NOT NULL storage_key"],
      ["n", "NOT NULL file_name"],
      ["n", "NOT NULL file_size_bytes"],
      ["n", "NOT NULL upload_status"],
      ["n", "NOT NULL expires_at"],
      ["p", "PRIMARY KEY (upload_id)"],
      ["u", "UNIQUE (storage_key)"],
      [
        "u",
        "UNIQUE (initiated_by_user_id, upload_kind, completion_idempotency_key)",
      ],
      ["u", "UNIQUE (initiated_by_user_id, upload_kind, idempotency_key)"],
      [
        "f",
        "FOREIGN KEY (flight_session_id) REFERENCES app.flight_sessions(flight_session_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (initiated_by_user_id) REFERENCES app.users(user_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (media_asset_id) REFERENCES app.media_assets(media_asset_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (sensor_dataset_id) REFERENCES app.sensor_datasets(sensor_dataset_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (sensor_id) REFERENCES app.drone_sensors(sensor_id) ON DELETE RESTRICT",
      ],
      [
        "c",
        "CHECK (((checksum_sha256 IS NULL) OR ((checksum_sha256)::text ~ '^[0-9a-f]{64}$'::text)))",
      ],
      ["c", "CHECK ((expires_at > created_at))"],
      [
        "c",
        "CHECK (((upload_kind)::text = ANY ((ARRAY['media'::character varying, 'sensor_dataset'::character varying])::text[])))",
      ],
      [
        "c",
        "CHECK (((((upload_kind)::text = 'media'::text) AND ((file_type)::text = ANY ((ARRAY['image'::character varying, 'video'::character varying])::text[])) AND (mime_type IS NOT NULL) AND (sensor_dataset_id IS NULL) AND ((((upload_status)::text = 'completed'::text) AND (completed_at IS NOT NULL) AND (media_asset_id IS NOT NULL)) OR (((upload_status)::text <> 'completed'::text) AND (completed_at IS NULL) AND (media_asset_id IS NULL)))) OR (((upload_kind)::text = 'sensor_dataset'::text) AND (sensor_id IS NOT NULL) AND ((dataset_type)::text = ANY ((ARRAY['lidar_point_cloud'::character varying, 'depth_map'::character varying, 'gps_log'::character varying, 'imu_log'::character varying])::text[])) AND (file_format IS NOT NULL) AND (media_asset_id IS NULL) AND ((((upload_status)::text = 'completed'::text) AND (completed_at IS NOT NULL) AND (sensor_dataset_id IS NOT NULL)) OR (((upload_status)::text <> 'completed'::text) AND (completed_at IS NULL) AND (sensor_dataset_id IS NULL))))))",
      ],
      [
        "c",
        "CHECK (((upload_status)::text = ANY ((ARRAY['initiated'::character varying, 'completed'::character varying, 'expired'::character varying, 'failed'::character varying])::text[])))",
      ],
    ],
    records: 79,
  },
  {
    t: "user_registration_requests",
    cols: [
      ["registration_id", "uuid", true],
      ["organization_id", "uuid", true],
      ["first_name", "character varying(100)", true],
      ["middle_name", "character varying(100)", false],
      ["last_name", "character varying(100)", true],
      ["username", "character varying(80)", true],
      ["email", "character varying(150)", true],
      ["password", "character varying(255)", true],
      ["requested_role_code", "character varying(80)", true],
      ["requested_department", "character varying(120)", true],
      ["position_title", "character varying(100)", false],
      ["status", "character varying(32)", true],
      ["rejection_reason", "text", false],
      ["reviewed_by", "uuid", false],
      ["reviewed_at", "timestamp(0) with time zone", false],
      ["created_user_id", "uuid", false],
      ["created_at", "timestamp(0) with time zone", false],
      ["updated_at", "timestamp(0) with time zone", false],
    ],
    cons: [
      ["n", "NOT NULL registration_id"],
      ["n", "NOT NULL organization_id"],
      ["n", "NOT NULL first_name"],
      ["n", "NOT NULL last_name"],
      ["n", "NOT NULL username"],
      ["n", "NOT NULL email"],
      ["n", "NOT NULL password"],
      ["n", "NOT NULL requested_role_code"],
      ["n", "NOT NULL requested_department"],
      ["n", "NOT NULL status"],
      ["p", "PRIMARY KEY (registration_id)"],
    ],
    records: 0,
  },
  {
    t: "user_roles",
    cols: [
      ["user_id", "uuid", true],
      ["role_id", "uuid", true],
      ["created_at", "timestamp(0) without time zone", false],
      ["updated_at", "timestamp(0) without time zone", false],
    ],
    cons: [
      ["n", "NOT NULL user_id"],
      ["n", "NOT NULL role_id"],
      ["p", "PRIMARY KEY (user_id, role_id)"],
      [
        "f",
        "FOREIGN KEY (role_id) REFERENCES app.roles(role_id) ON DELETE CASCADE",
      ],
      [
        "f",
        "FOREIGN KEY (user_id) REFERENCES app.users(user_id) ON DELETE CASCADE",
      ],
    ],
    records: 9,
  },
  {
    t: "user_settings",
    cols: [
      ["user_id", "uuid", true],
      ["theme", "character varying(20)", true],
      ["compact_mode", "boolean", true],
      ["settings_json", "json", false],
      ["created_at", "timestamp(0) without time zone", false],
      ["updated_at", "timestamp(0) without time zone", false],
    ],
    cons: [
      ["n", "NOT NULL user_id"],
      ["n", "NOT NULL theme"],
      ["n", "NOT NULL compact_mode"],
      ["p", "PRIMARY KEY (user_id)"],
      [
        "f",
        "FOREIGN KEY (user_id) REFERENCES app.users(user_id) ON DELETE CASCADE",
      ],
    ],
    records: 1,
  },
  {
    t: "users",
    cols: [
      ["user_id", "uuid", true],
      ["organization_id", "uuid", true],
      ["first_name", "character varying(100)", true],
      ["middle_name", "character varying(100)", false],
      ["last_name", "character varying(100)", true],
      ["email", "character varying(150)", true],
      ["password", "character varying(255)", true],
      ["status", "character varying(30)", true],
      ["email_verified_at", "timestamp(0) without time zone", false],
      ["remember_token", "character varying(100)", false],
      ["created_at", "timestamp(0) without time zone", false],
      ["updated_at", "timestamp(0) without time zone", false],
      ["deleted_at", "timestamp(0) without time zone", false],
      ["position_title", "character varying(100)", false],
      ["avatar_path", "character varying(2048)", false],
      ["username", "character varying(80)", false],
      ["department", "character varying(120)", false],
      ["last_login_at", "timestamp(0) with time zone", false],
    ],
    cons: [
      ["n", "NOT NULL user_id"],
      ["n", "NOT NULL organization_id"],
      ["n", "NOT NULL first_name"],
      ["n", "NOT NULL last_name"],
      ["n", "NOT NULL email"],
      ["n", "NOT NULL password"],
      ["n", "NOT NULL status"],
      ["u", "UNIQUE (email)"],
      ["p", "PRIMARY KEY (user_id)"],
      ["u", "UNIQUE (username)"],
      [
        "f",
        "FOREIGN KEY (organization_id) REFERENCES app.organizations(organization_id) ON DELETE RESTRICT",
      ],
    ],
    records: 9,
  },
  {
    t: "validation_matches",
    cols: [
      ["validation_match_id", "uuid", true],
      ["ground_truth_id", "uuid", false],
      ["tree_observation_id", "uuid", false],
      ["match_status", "character varying(30)", true],
      ["distance_error_meters", "numeric(10,4)", false],
      ["species_correct", "boolean", false],
      ["height_error_meters", "numeric(10,4)", false],
      ["age_error_years", "numeric(10,4)", false],
      ["validated_by", "uuid", true],
      ["validated_at", "timestamp(0) with time zone", true],
      ["validation_session_id", "uuid", true],
      ["accepted_species_id", "uuid", false],
      ["accepted_height_m", "numeric(8,2)", false],
      ["accepted_age_years", "numeric(8,2)", false],
      ["corrected_geometry", "public.geometry(Point,4326)", false],
      ["notes", "text", false],
      ["validation_evidence", "jsonb", false],
    ],
    cons: [
      ["n", "NOT NULL validation_match_id"],
      ["n", "NOT NULL match_status"],
      ["n", "NOT NULL validated_by"],
      ["n", "NOT NULL validated_at"],
      ["n", "NOT NULL validation_session_id"],
      ["p", "PRIMARY KEY (validation_match_id)"],
      [
        "f",
        "FOREIGN KEY (accepted_species_id) REFERENCES app.mangrove_species(species_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (ground_truth_id) REFERENCES app.ground_truth_tree_records(ground_truth_id) ON DELETE CASCADE",
      ],
      [
        "f",
        "FOREIGN KEY (tree_observation_id) REFERENCES app.tree_observations(tree_observation_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (validated_by) REFERENCES app.users(user_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (validation_session_id) REFERENCES app.validation_sessions(validation_session_id) ON DELETE CASCADE",
      ],
      [
        "c",
        "CHECK ((((accepted_height_m IS NULL) OR (accepted_height_m >= (0)::numeric)) AND ((accepted_age_years IS NULL) OR (accepted_age_years >= (0)::numeric))))",
      ],
      [
        "c",
        "CHECK ((((distance_error_meters IS NULL) OR (distance_error_meters >= (0)::numeric)) AND ((height_error_meters IS NULL) OR (height_error_meters >= (0)::numeric)) AND ((age_error_years IS NULL) OR (age_error_years >= (0)::numeric))))",
      ],
      [
        "c",
        "CHECK (((((match_status)::text = ANY ((ARRAY['matched'::character varying, 'corrected'::character varying])::text[])) AND (ground_truth_id IS NOT NULL) AND (tree_observation_id IS NOT NULL)) OR (((match_status)::text = 'false_positive'::text) AND (ground_truth_id IS NULL) AND (tree_observation_id IS NOT NULL)) OR (((match_status)::text = 'false_negative'::text) AND (ground_truth_id IS NOT NULL) AND (tree_observation_id IS NULL))))",
      ],
      [
        "c",
        "CHECK (((match_status)::text = ANY ((ARRAY['matched'::character varying, 'false_positive'::character varying, 'false_negative'::character varying, 'corrected'::character varying])::text[])))",
      ],
    ],
    records: 0,
  },
  {
    t: "validation_sessions",
    cols: [
      ["validation_session_id", "uuid", true],
      ["mission_id", "uuid", true],
      ["site_id", "uuid", true],
      ["plot_id", "uuid", false],
      ["validated_by", "uuid", true],
      ["validation_date", "date", true],
      ["method", "character varying(80)", true],
      ["notes", "text", false],
      ["created_at", "timestamp(0) with time zone", true],
      ["updated_at", "timestamp(0) with time zone", true],
      ["status", "character varying(30)", true],
      ["completed_at", "timestamp(0) with time zone", false],
      ["completed_by", "uuid", false],
    ],
    cons: [
      ["n", "NOT NULL validation_session_id"],
      ["n", "NOT NULL mission_id"],
      ["n", "NOT NULL site_id"],
      ["n", "NOT NULL validated_by"],
      ["n", "NOT NULL validation_date"],
      ["n", "NOT NULL method"],
      ["n", "NOT NULL created_at"],
      ["n", "NOT NULL updated_at"],
      ["n", "NOT NULL status"],
      ["p", "PRIMARY KEY (validation_session_id)"],
      [
        "f",
        "FOREIGN KEY (completed_by) REFERENCES app.users(user_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (plot_id) REFERENCES app.monitoring_plots(plot_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (site_id) REFERENCES app.survey_sites(site_id) ON DELETE RESTRICT",
      ],
      [
        "f",
        "FOREIGN KEY (validated_by) REFERENCES app.users(user_id) ON DELETE RESTRICT",
      ],
      [
        "c",
        "CHECK (((method)::text = ANY ((ARRAY['ground_survey'::character varying, 'expert_review'::character varying, 'sample_plot'::character varying])::text[])))",
      ],
      [
        "c",
        "CHECK (((status)::text = ANY ((ARRAY['open'::character varying, 'completed'::character varying])::text[])))",
      ],
    ],
    records: 2,
  },
];
const demos = [
  [
    "Backup table counts",
    "SELECT 'accuracy_metrics' AS table_name, count(*) AS rows FROM app.accuracy_metrics\nUNION ALL\nSELECT 'age_estimations' AS table_name, count(*) AS rows FROM app.age_estimations\nUNION ALL\nSELECT 'ai_model_versions' AS table_name, count(*) AS rows FROM app.ai_model_versions\nUNION ALL\nSELECT 'ai_models' AS table_name, count(*) AS rows FROM app.ai_models\nUNION ALL\nSELECT 'ai_services' AS table_name, count(*) AS rows FROM app.ai_services\nUNION ALL\nSELECT 'audit_logs' AS table_name, count(*) AS rows FROM app.audit_logs\nUNION ALL\nSELECT 'batteries' AS table_name, count(*) AS rows FROM app.batteries\nUNION ALL\nSELECT 'cache' AS table_name, count(*) AS rows FROM app.cache\nUNION ALL\nSELECT 'cache_locks' AS table_name, count(*) AS rows FROM app.cache_locks\nUNION ALL\nSELECT 'canopy_height_estimations' AS table_name, count(*) AS rows FROM app.canopy_height_estimations\nUNION ALL\nSELECT 'confidence_flags' AS table_name, count(*) AS rows FROM app.confidence_flags\nUNION ALL\nSELECT 'drone_sensors' AS table_name, count(*) AS rows FROM app.drone_sensors\nUNION ALL\nSELECT 'drones' AS table_name, count(*) AS rows FROM app.drones\nUNION ALL\nSELECT 'exported_files' AS table_name, count(*) AS rows FROM app.exported_files\nUNION ALL\nSELECT 'failed_jobs' AS table_name, count(*) AS rows FROM app.failed_jobs\nUNION ALL\nSELECT 'flight_checklists' AS table_name, count(*) AS rows FROM app.flight_checklists\nUNION ALL\nSELECT 'flight_sessions' AS table_name, count(*) AS rows FROM app.flight_sessions\nUNION ALL\nSELECT 'flight_waypoints' AS table_name, count(*) AS rows FROM app.flight_waypoints\nUNION ALL\nSELECT 'geospatial_layers' AS table_name, count(*) AS rows FROM app.geospatial_layers\nUNION ALL\nSELECT 'ground_truth_tree_records' AS table_name, count(*) AS rows FROM app.ground_truth_tree_records\nUNION ALL\nSELECT 'job_batches' AS table_name, count(*) AS rows FROM app.job_batches\nUNION ALL\nSELECT 'jobs' AS table_name, count(*) AS rows FROM app.jobs\nUNION ALL\nSELECT 'mangrove_species' AS table_name, count(*) AS rows FROM app.mangrove_species\nUNION ALL\nSELECT 'mangrove_tree_entities' AS table_name, count(*) AS rows FROM app.mangrove_tree_entities\nUNION ALL\nSELECT 'media_assets' AS table_name, count(*) AS rows FROM app.media_assets\nUNION ALL\nSELECT 'migrations' AS table_name, count(*) AS rows FROM app.migrations\nUNION ALL\nSELECT 'mission_team_members' AS table_name, count(*) AS rows FROM app.mission_team_members\nUNION ALL\nSELECT 'model_runs' AS table_name, count(*) AS rows FROM app.model_runs\nUNION ALL\nSELECT 'monitoring_plots' AS table_name, count(*) AS rows FROM app.monitoring_plots\nUNION ALL\nSELECT 'notification_logs' AS table_name, count(*) AS rows FROM app.notification_logs\nUNION ALL\nSELECT 'organization_requests' AS table_name, count(*) AS rows FROM app.organization_requests\nUNION ALL\nSELECT 'organizations' AS table_name, count(*) AS rows FROM app.organizations\nUNION ALL\nSELECT 'password_reset_tokens' AS table_name, count(*) AS rows FROM app.password_reset_tokens\nUNION ALL\nSELECT 'permissions' AS table_name, count(*) AS rows FROM app.permissions\nUNION ALL\nSELECT 'personal_access_tokens' AS table_name, count(*) AS rows FROM app.personal_access_tokens\nUNION ALL\nSELECT 'photogrammetry_products' AS table_name, count(*) AS rows FROM app.photogrammetry_products\nUNION ALL\nSELECT 'processing_jobs' AS table_name, count(*) AS rows FROM app.processing_jobs\nUNION ALL\nSELECT 'refresh_tokens' AS table_name, count(*) AS rows FROM app.refresh_tokens\nUNION ALL\nSELECT 'report_jobs' AS table_name, count(*) AS rows FROM app.report_jobs\nUNION ALL\nSELECT 'reports' AS table_name, count(*) AS rows FROM app.reports\nUNION ALL\nSELECT 'role_permissions' AS table_name, count(*) AS rows FROM app.role_permissions\nUNION ALL\nSELECT 'roles' AS table_name, count(*) AS rows FROM app.roles\nUNION ALL\nSELECT 'sensor_calibrations' AS table_name, count(*) AS rows FROM app.sensor_calibrations\nUNION ALL\nSELECT 'sensor_datasets' AS table_name, count(*) AS rows FROM app.sensor_datasets\nUNION ALL\nSELECT 'share_links' AS table_name, count(*) AS rows FROM app.share_links\nUNION ALL\nSELECT 'site_boundaries' AS table_name, count(*) AS rows FROM app.site_boundaries\nUNION ALL\nSELECT 'species_classification_results' AS table_name, count(*) AS rows FROM app.species_classification_results\nUNION ALL\nSELECT 'species_growth_models' AS table_name, count(*) AS rows FROM app.species_growth_models\nUNION ALL\nSELECT 'survey_missions' AS table_name, count(*) AS rows FROM app.survey_missions\nUNION ALL\nSELECT 'survey_sites' AS table_name, count(*) AS rows FROM app.survey_sites\nUNION ALL\nSELECT 'system_settings' AS table_name, count(*) AS rows FROM app.system_settings\nUNION ALL\nSELECT 'tree_observations' AS table_name, count(*) AS rows FROM app.tree_observations\nUNION ALL\nSELECT 'upload_sessions' AS table_name, count(*) AS rows FROM app.upload_sessions\nUNION ALL\nSELECT 'user_registration_requests' AS table_name, count(*) AS rows FROM app.user_registration_requests\nUNION ALL\nSELECT 'user_roles' AS table_name, count(*) AS rows FROM app.user_roles\nUNION ALL\nSELECT 'user_settings' AS table_name, count(*) AS rows FROM app.user_settings\nUNION ALL\nSELECT 'users' AS table_name, count(*) AS rows FROM app.users\nUNION ALL\nSELECT 'validation_matches' AS table_name, count(*) AS rows FROM app.validation_matches\nUNION ALL\nSELECT 'validation_sessions' AS table_name, count(*) AS rows FROM app.validation_sessions;",
  ],
  [
    "Regular views",
    "SELECT schemaname, viewname FROM pg_views WHERE schemaname = 'app' ORDER BY viewname;",
  ],
  [
    "Role permission allocations",
    "SELECT r.role_code, r.role_name, count(rp.permission_id) AS permissions\nFROM app.roles r LEFT JOIN app.role_permissions rp USING (role_id)\nGROUP BY r.role_id, r.role_code, r.role_name ORDER BY r.role_code;",
  ],
  [
    "Trigger inventory",
    "SELECT trigger_name, event_manipulation, event_object_table\nFROM information_schema.triggers WHERE trigger_schema = 'app'\nORDER BY trigger_name, event_manipulation;",
  ],
  [
    "View tree summaries",
    "SELECT * FROM app.v_tree_count_summaries ORDER BY mission_id, species_id;",
  ],
  [
    "Inspect function definitions",
    "SELECT p.proname, pg_get_functiondef(p.oid)\nFROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace\nWHERE n.nspname = 'app' AND p.prokind = 'f' ORDER BY p.proname;",
  ],
];
const outputs = [
  "table_name | rows\n-----------+-----\naccuracy_metrics | 0\nage_estimations | 0\nai_model_versions | 3\nai_models | 2\nai_services | 1\naudit_logs | 1425\nbatteries | 0\ncache | 19\ncache_locks | 0\ncanopy_height_estimations | 0\nconfidence_flags | 232\ndrone_sensors | 0\ndrones | 1\nexported_files | 0\nfailed_jobs | 0\nflight_checklists | 3\nflight_sessions | 2\nflight_waypoints | 14\ngeospatial_layers | 0\nground_truth_tree_records | 0\njob_batches | 0\njobs | 0\nmangrove_species | 5\nmangrove_tree_entities | 0\nmedia_assets | 41\nmigrations | 88\nmission_team_members | 6\nmodel_runs | 12\nmonitoring_plots | 2\nnotification_logs | 25\norganization_requests | 3\norganizations | 3\npassword_reset_tokens | 0\npermissions | 55\npersonal_access_tokens | 307\nphotogrammetry_products | 0\nprocessing_jobs | 13\nrefresh_tokens | 642\nreport_jobs | 0\nreports | 0\nrole_permissions | 150\nroles | 7\nsensor_calibrations | 0\nsensor_datasets | 0\nshare_links | 2\nsite_boundaries | 2\nspecies_classification_results | 261\nspecies_growth_models | 0\nsurvey_missions | 2\nsurvey_sites | 14\nsystem_settings | 3\ntree_observations | 360\nupload_sessions | 79\nuser_registration_requests | 0\nuser_roles | 9\nuser_settings | 1\nusers | 9\nvalidation_matches | 0\nvalidation_sessions | 2\n(59 rows)",
  "schemaname | viewname\n-----------+---------\napp | v_mission_accuracy_summary\napp | v_report_source_summary\napp | v_tree_count_summaries\napp | v_user_effective_permissions\n(4 rows)",
  "role_code | role_name | permissions\n----------+-----------+------------\ndrone_operator | Drone Operator | 11\ndrone_operator | Drone Operator | 11\nenvironmental_specialist | Environmental Specialist | 25\nenvironmental_specialist | Environmental Specialist | 25\nresearcher | Researcher | 29\nresearcher | Researcher | 29\nsystem_administrator | System Administrator | 20\n(7 rows)",
  "Run this in pgAdmin to list the installed trigger events. The backup declares 40 triggers; the audit trigger fires on both UPDATE and DELETE.",
  "Run this in pgAdmin to see the view on your restored database. This offline page does not claim a live result.",
  "Run this in pgAdmin to read the installed function definitions. The backup declares five functions.",
];
const $ = (id) => document.getElementById(id),
  sections = [...document.querySelectorAll("section")];
let pos = 0;
function opt(select, text, value) {
  select.add(new Option(text, value));
}
sections.forEach((s, i) =>
  opt($("jump"), s.querySelector("h1").textContent, i),
);
function show(i) {
  pos = Math.max(0, Math.min(sections.length - 1, i));
  sections.forEach((s, j) => s.classList.toggle("active", j === pos));
  $("jump").value = pos;
  $("page").textContent = pos + 1 + " / " + sections.length;
  $("prev").disabled = !pos;
  $("next").disabled = pos === sections.length - 1;
  scrollTo(0, 0);
}
$("prev").onclick = () => show(pos - 1);
$("next").onclick = () => show(pos + 1);
$("jump").onchange = (e) => show(+e.target.value);
document.onkeydown = (e) => {
  if (["INPUT", "SELECT", "BUTTON", "SUMMARY"].includes(e.target.tagName))
    return;
  if (e.key === "ArrowRight") show(pos + 1);
  if (e.key === "ArrowLeft") show(pos - 1);
};
show(0);
demos.forEach(([n], i) => opt($("demo"), n, i));
function sample() {
  let i = +$("demo").value;
  $("query").textContent = demos[i][1];
  $("output").textContent = outputs[i];
}
$("demo").onchange = sample;
sample();
const esc = (x) =>
  String(x)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
const edges = [];
for (const t of catalog) {
  for (const [kind, def] of t.cons || []) {
    if (kind !== "f") continue;
    const m = def.match(
      /FOREIGN KEY \(([^)]+)\) REFERENCES (?:app\.)?(\w+)\(([^)]+)\)/,
    );
    if (!m) continue;
    const col = t.cols.find((x) => x[0] === m[1]);
    const unique = t.cons.some(
      ([k, d]) => ["p", "u"].includes(k) && d.endsWith("(" + m[1] + ")"),
    );
    edges.push({
      child: t.t,
      parent: m[2],
      field: m[1],
      key: m[3],
      parentN: col?.[2] ? "1" : "0..1",
      childN: unique ? "0..1" : "0..many",
    });
  }
}
for (const t of catalog) opt($("entity"), t.t, t.t);
function inspect(name) {
  $("entity").value = name;
  let t = catalog.find((x) => x.t === name);
  let links = edges.filter((e) => e.child === name || e.parent === name);
  $("entityPanel").innerHTML =
    '<div class="map"><div><h3>' +
    esc(name) +
    " · " +
    t.records +
    ' backup rows</h3><div class="scroll"><table><tr><th>Attribute</th><th>Type</th></tr>' +
    t.cols
      .map(
        ([c, y, r]) =>
          "<tr><td>" +
          esc(c) +
          "</td><td>" +
          esc(y) +
          (r ? " · required" : "") +
          "</td></tr>",
      )
      .join("") +
    '</table></div></div><div><h3>ERD · linked entities</h3><div class="scroll relationship-list">' +
    (links
      .map(
        (e) =>
          '<div class="node"><div class="relationship-row"><button data-target="' +
          e.parent +
          '">' +
          esc(e.parent) +
          '</button><span class="relationship-cardinality" aria-label="' +
          e.parentN +
          " to " +
          e.childN +
          '"><span>' +
          e.parentN +
          '</span><i aria-hidden="true"></i><span>' +
          e.childN +
          '</span></span><button data-target="' +
          e.child +
          '">' +
          esc(e.child) +
          "</button></div><small>" +
          esc(e.child + "." + e.field) +
          " &rarr; " +
          esc(e.parent + "." + e.key) +
          "</small></div>",
      )
      .join("") ||
      '<div class="relationship-empty"><strong>No linked entities</strong><p>This table has no declared foreign-key relationships in the backup.</p></div>') +
    "</div></div></div><details><summary>Declared keys and constraints</summary><pre>" +
    esc((t.cons || []).map((x) => x[1]).join("\n")) +
    "</pre></details>";
  document
    .querySelectorAll("[data-target]")
    .forEach((b) => (b.onclick = () => inspect(b.dataset.target)));
}
$("entity").onchange = (e) => inspect(e.target.value);
inspect("drone_sensors");
document
  .querySelectorAll("[data-count]")
  .forEach(
    (e) =>
      (e.textContent = catalog.find((t) => t.t === e.dataset.count).records),
  );

const outputPre = $("output");
const resultArea = document.createElement("div");
resultArea.id = "formatted-output";
outputPre.after(resultArea);
outputPre.hidden = true;
function renderResult() {
  const raw = outputs[+$("demo").value] || "";
  const lines = raw.trim().split(/\r?\n/);
  const divider = lines.findIndex((line) => /^[-+]+$/.test(line.trim()));
  resultArea.replaceChildren();
  if (divider < 1) {
    const pre = document.createElement("pre");
    pre.textContent = raw;
    resultArea.append(pre);
    return;
  }
  const headers = lines[divider - 1].split("|").map((x) => x.trim());
  const rowLines = lines
    .slice(divider + 1)
    .filter((line) => line.trim() && !/^\(\d+ rows?\)$/.test(line.trim()));
  const wrap = document.createElement("div");
  wrap.className = "result-table-wrap";
  const table = document.createElement("table"),
    thead = document.createElement("thead"),
    tr = document.createElement("tr");
  headers.forEach((name) => {
    const th = document.createElement("th");
    th.scope = "col";
    th.textContent = name
      .replaceAll("_", " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
    tr.append(th);
  });
  thead.append(tr);
  table.append(thead);
  const tbody = document.createElement("tbody");
  rowLines.forEach((line) => {
    const row = document.createElement("tr");
    line.split("|").forEach((value) => {
      const td = document.createElement("td");
      let v = value.trim();
      td.textContent = v === "t" ? "True" : v === "f" ? "False" : v;
      row.append(td);
    });
    tbody.append(row);
  });
  table.append(tbody);
  wrap.append(table);
  resultArea.append(wrap);
  const count = document.createElement("span");
  count.className = "result-count";
  count.textContent =
    rowLines.length + " " + (rowLines.length === 1 ? "row" : "rows");
  resultArea.append(count);
}
$("demo").addEventListener("change", renderResult);
renderResult();
const jumpSelect = $("jump");
const picker = document.createElement("div");
picker.className = "slide-picker";
jumpSelect.before(picker);
picker.append(jumpSelect);
const toggle = document.createElement("button");
toggle.className = "picker-toggle";
toggle.type = "button";
toggle.setAttribute("aria-expanded", "false");
toggle.setAttribute("aria-controls", "slide-menu");
const menu = document.createElement("div");
menu.className = "picker-menu";
menu.id = "slide-menu";
menu.hidden = true;
menu.setAttribute("aria-label", "Choose a slide");
picker.append(toggle, menu);
function closePicker() {
  menu.hidden = true;
  toggle.setAttribute("aria-expanded", "false");
}
function updatePicker() {
  toggle.replaceChildren(document.createTextNode(jumpSelect.options[pos].text));
  const chevron = document.createElement("span");
  chevron.textContent = "▾";
  chevron.setAttribute("aria-hidden", "true");
  toggle.append(chevron);
  [...menu.children].forEach((b, i) => {
    b.setAttribute("aria-current", String(i === pos));
    b.lastChild.textContent = i === pos ? "•" : "";
  });
}
[...jumpSelect.options].forEach((option, i) => {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "picker-option";
  const label = document.createElement("span");
  label.textContent = option.text;
  const check = document.createElement("span");
  check.setAttribute("aria-hidden", "true");
  b.append(label, check);
  b.onclick = () => {
    show(i);
    closePicker();
    toggle.focus();
  };
  menu.append(b);
});
toggle.onclick = () => {
  const opening = menu.hidden;
  menu.hidden = !opening;
  toggle.setAttribute("aria-expanded", String(opening));
  if (opening) menu.children[pos].focus();
};
picker.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closePicker();
    toggle.focus();
    e.stopPropagation();
  }
  if (!menu.hidden && ["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
    e.preventDefault();
    e.stopPropagation();
    let index = [...menu.children].indexOf(document.activeElement);
    index =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? menu.children.length - 1
          : (index + (e.key === "ArrowDown" ? 1 : -1) + menu.children.length) %
            menu.children.length;
    menu.children[index].focus();
  }
});
document.addEventListener("click", (e) => {
  if (!picker.contains(e.target)) closePicker();
});
const originalShow = show;
show = function (i) {
  originalShow(i);
  if (new URLSearchParams(location.hash.slice(1)).has("table")) {
    history.replaceState(null, "", location.pathname + location.search);
  }
  updatePicker();
  try {
    localStorage.setItem("mangroscan.currentSlide", String(pos));
  } catch {}
};
const initialTableHash = location.hash;
let restoredSlide = 0;
try {
  const saved = localStorage.getItem("mangroscan.currentSlide");
  if (saved !== null && /^\d+$/.test(saved)) {
    restoredSlide = Math.min(Number(saved), sections.length - 1);
  }
} catch {}
show(restoredSlide);
(() => {
  const v = document.getElementById("pgerdView"),
    img = document.getElementById("pgerdImg");
  if (!v || !img) return;
  let z = 1;
  function zoom(f, cx, cy) {
    const r = v.getBoundingClientRect();
    cx = cx ?? r.width / 2;
    cy = cy ?? r.height / 2;
    const px = (v.scrollLeft + cx) / v.scrollWidth,
      py = (v.scrollTop + cy) / v.scrollHeight;
    z = Math.max(1, Math.min(12, z * f));
    img.style.width = z * 100 + "%";
    v.scrollLeft = px * v.scrollWidth - cx;
    v.scrollTop = py * v.scrollHeight - cy;
  }
  document.querySelectorAll("[data-pz]").forEach(
    (b) =>
      (b.onclick = () => {
        const k = b.dataset.pz;
        if (k === "fit") {
          z = 1;
          img.style.width = "100%";
          v.scrollTo(0, 0);
        } else zoom(k === "in" ? 1.4 : 1 / 1.4);
      }),
  );
  v.addEventListener(
    "wheel",
    (e) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      const r = v.getBoundingClientRect();
      zoom(e.deltaY < 0 ? 1.2 : 1 / 1.2, e.clientX - r.left, e.clientY - r.top);
    },
    { passive: false },
  );
  img.addEventListener("dblclick", (e) => {
    const r = v.getBoundingClientRect();
    zoom(2.5, e.clientX - r.left, e.clientY - r.top);
  });
  let d = null;
  v.addEventListener("pointerdown", (e) => {
    d = { x: e.clientX, y: e.clientY, l: v.scrollLeft, t: v.scrollTop };
    v.setPointerCapture(e.pointerId);
    v.classList.add("drag");
  });
  v.addEventListener("pointermove", (e) => {
    if (!d) return;
    v.scrollLeft = d.l - (e.clientX - d.x);
    v.scrollTop = d.t - (e.clientY - d.y);
  });
  v.addEventListener("pointerup", () => {
    d = null;
    v.classList.remove("drag");
  });
})();

const entitySelect = $("entity"),
  entityPicker = document.createElement("div");
entityPicker.className = "entity-picker";
entitySelect.before(entityPicker);
entityPicker.append(entitySelect);
const entityToggle = document.createElement("button");
entityToggle.type = "button";
entityToggle.className = "entity-toggle";
entityToggle.setAttribute("aria-expanded", "false");
entityToggle.setAttribute("aria-controls", "entity-popover");
const entityPopover = document.createElement("div");
entityPopover.id = "entity-popover";
entityPopover.className = "entity-popover";
entityPopover.hidden = true;
const entitySearch = document.createElement("input");
entitySearch.type = "search";
entitySearch.className = "entity-search";
entitySearch.placeholder = "Search tables...";
entitySearch.setAttribute("aria-label", "Search database tables");
const entityOptions = document.createElement("div");
entityOptions.className = "entity-options";
entityPopover.append(entityOptions);
entityPicker.append(entityToggle, entityPopover);
function closeEntity() {
  entityPopover.hidden = true;
  entityToggle.setAttribute("aria-expanded", "false");
}
function populateEntities() {
  entityOptions.replaceChildren();
  const term = entitySearch.value.toLowerCase();
  [...entitySelect.options]
    .filter((o) => o.text.toLowerCase().includes(term))
    .forEach((o) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "entity-option";
      b.setAttribute("aria-current", String(o.value === entitySelect.value));
      b.textContent = o.text;
      if (o.value === entitySelect.value) {
        const mark = document.createElement("span");
        mark.textContent = "Selected";
        mark.style.fontSize = "11px";
        b.append(mark);
      }
      b.onclick = () => {
        inspect(o.value);
        closeEntity();
        entityToggle.focus();
      };
      entityOptions.append(b);
    });
  if (!entityOptions.children.length) {
    const empty = document.createElement("div");
    empty.className = "entity-empty";
    empty.textContent = "No matching tables";
    entityOptions.append(empty);
  }
}
const originalInspect = inspect;
inspect = function (name) {
  originalInspect(name);
  entityToggle.replaceChildren();
  const nameLabel = document.createElement("span");
  nameLabel.textContent = name;
  const arrow = document.createElement("span");
  arrow.className = "entity-chevron";
  arrow.setAttribute("aria-hidden", "true");
  entityToggle.append(nameLabel, arrow);
  populateEntities();
};
entityToggle.onclick = () => {
  const open = entityPopover.hidden;
  entityPopover.hidden = !open;
  entityToggle.setAttribute("aria-expanded", String(open));
  if (open) {
    entitySearch.value = "";
    populateEntities();
    const selected = entityOptions.querySelector("[aria-current=true]");
    if (selected) {
      selected.focus();
      selected.scrollIntoView({ block: "nearest" });
    }
  }
};
entitySearch.oninput = populateEntities;
entityPicker.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeEntity();
    entityToggle.focus();
    e.stopPropagation();
  }
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    e.stopPropagation();
    const buttons = [...entityOptions.querySelectorAll("button")];
    if (!buttons.length) return;
    const current = buttons.indexOf(document.activeElement);
    buttons[
      (current + (e.key === "ArrowDown" ? 1 : -1) + buttons.length) %
        buttons.length
    ].focus();
  }
});
entityOptions.addEventListener("click", (e) => e.stopPropagation());
document.addEventListener("click", (e) => {
  if (!entityPicker.contains(e.target)) closeEntity();
});
inspect(entitySelect.value);
document.querySelector("a.brand-logo").addEventListener("click", (e) => {
  e.preventDefault();
  closePicker();
  closeEntity();
  show(0);
});
let initialLinkHandled = false;
function openTableFromLink() {
  const linkHash =
    location.hash || (!initialLinkHandled ? initialTableHash : "");
  initialLinkHandled = true;
  const name = new URLSearchParams(linkHash.slice(1)).get("table");
  if (!name || !catalog.some((t) => t.t === name)) return;
  const index = sections.findIndex((section) =>
    section.contains($("entityPanel")),
  );
  show(index);
  inspect(name);
  history.replaceState(null, "", location.pathname + location.search);
  requestAnimationFrame(() => {
    $("entity")
      .closest("label")
      .scrollIntoView({ block: "start", behavior: "smooth" });
  });
}
window.addEventListener("hashchange", openTableFromLink);
openTableFromLink();

const locateERD = document.createElement("a");
locateERD.className = "locate-erd";
locateERD.textContent = "Locate in ERD";
entityPicker.closest("label").after(locateERD);
function updateERDLink() {
  locateERD.href =
    document.getElementById("pgerdImg").getAttribute("src").split("#")[0] +
    "#table=" +
    encodeURIComponent(entitySelect.value);
  locateERD.setAttribute(
    "aria-label",
    "Locate " + entitySelect.value + " in the full ERD",
  );
}
const inspectBeforeERDLink = inspect;
inspect = function (name) {
  inspectBeforeERDLink(name);
  updateERDLink();
};
updateERDLink();

function formatConstraints() {
  const pre = document.querySelector("#entityPanel>details>pre");
  if (!pre) return;
  const list = document.createElement("div");
  list.className = "constraint-list";
  const rules = pre.textContent.split("\n").filter(Boolean);
  if (!rules.length) {
    const row = document.createElement("div");
    row.className = "constraint-row";
    row.textContent = "No constraint definitions available in this source.";
    list.append(row);
  }
  for (const rule of rules) {
    const row = document.createElement("div");
    row.className = "constraint-row";
    const kind = document.createElement("span");
    kind.className = "constraint-kind";
    kind.textContent =
      rule.match(/^(PRIMARY KEY|FOREIGN KEY|NOT NULL|UNIQUE|CHECK)/)?.[0] ||
      "CONSTRAINT";
    const code = document.createElement("code");
    code.textContent = rule;
    row.append(kind, code);
    list.append(row);
  }
  pre.replaceWith(list);
}
const inspectBeforeConstraintFormatting = inspect;
inspect = function (name) {
  inspectBeforeConstraintFormatting(name);
  formatConstraints();
};
formatConstraints();

const tableDefinitions = {
  accuracy_metrics:
    "CREATE TABLE app.accuracy_metrics (\n    accuracy_metric_id uuid NOT NULL,\n    mission_id uuid NOT NULL,\n    model_version_id uuid,\n    metric_type character varying(80) NOT NULL,\n    metric_value numeric(12,6) NOT NULL,\n    sample_size integer,\n    computed_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,\n    notes text,\n    validation_session_id uuid,\n    CONSTRAINT accuracy_metrics_type_check CHECK (((metric_type)::text = ANY ((ARRAY['species_accuracy'::character varying, 'count_precision'::character varying, 'count_recall'::character varying, 'count_f1'::character varying, 'height_rmse'::character varying, 'age_mae'::character varying])::text[]))),\n    CONSTRAINT accuracy_metrics_value_check CHECK (((metric_value >= (0)::numeric) AND ((sample_size IS NULL) OR (sample_size >= 0)))),\n    PRIMARY KEY (accuracy_metric_id),\n    UNIQUE (validation_session_id, metric_type),\n    FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE RESTRICT,\n    FOREIGN KEY (model_version_id) REFERENCES app.ai_model_versions(model_version_id) ON DELETE RESTRICT,\n    FOREIGN KEY (validation_session_id) REFERENCES app.validation_sessions(validation_session_id) ON DELETE CASCADE\n);",
  age_estimations:
    "CREATE TABLE app.age_estimations (\n    age_estimation_id uuid NOT NULL,\n    tree_observation_id uuid NOT NULL,\n    growth_model_id uuid NOT NULL,\n    height_estimation_id uuid NOT NULL,\n    estimated_age_years numeric(8,2) NOT NULL,\n    min_estimated_age_years numeric(8,2),\n    max_estimated_age_years numeric(8,2),\n    confidence_score numeric(6,4),\n    assumptions text,\n    is_final boolean DEFAULT false NOT NULL,\n    created_at timestamp(0) with time zone NOT NULL,\n    CONSTRAINT age_estimation_confidence_check CHECK (((confidence_score IS NULL) OR ((confidence_score >= (0)::numeric) AND (confidence_score <= (1)::numeric)))),\n    CONSTRAINT age_estimation_value_check CHECK (((estimated_age_years >= (0)::numeric) AND ((min_estimated_age_years IS NULL) OR (min_estimated_age_years >= (0)::numeric)) AND ((max_estimated_age_years IS NULL) OR (max_estimated_age_years >= estimated_age_years)))),\n    PRIMARY KEY (age_estimation_id),\n    FOREIGN KEY (growth_model_id) REFERENCES app.species_growth_models(growth_model_id) ON DELETE RESTRICT,\n    FOREIGN KEY (height_estimation_id) REFERENCES app.canopy_height_estimations(height_estimation_id) ON DELETE RESTRICT,\n    FOREIGN KEY (tree_observation_id) REFERENCES app.tree_observations(tree_observation_id) ON DELETE CASCADE\n);",
  ai_model_versions:
    "CREATE TABLE app.ai_model_versions (\n    model_version_id uuid NOT NULL,\n    model_id uuid NOT NULL,\n    version_label character varying(80) NOT NULL,\n    model_file_path text NOT NULL,\n    accuracy numeric(6,4),\n    precision_score numeric(6,4),\n    recall_score numeric(6,4),\n    f1_score numeric(6,4),\n    rmse numeric(10,4),\n    is_deployed boolean DEFAULT false NOT NULL,\n    release_notes text,\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    training_provenance jsonb,\n    UNIQUE (model_id, version_label),\n    PRIMARY KEY (model_version_id),\n    FOREIGN KEY (model_id) REFERENCES app.ai_models(model_id) ON DELETE CASCADE\n);",
  ai_models:
    "CREATE TABLE app.ai_models (\n    model_id uuid NOT NULL,\n    model_name character varying(150) NOT NULL,\n    model_type character varying(80) NOT NULL,\n    framework character varying(80),\n    description text,\n    created_by uuid,\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    deleted_at timestamp(0) with time zone,\n    ai_service_id uuid,\n    external_model_key character varying(150),\n    CONSTRAINT ai_models_type_check CHECK (((model_type)::text = ANY ((ARRAY['species_classifier'::character varying, 'tree_detector'::character varying, 'height_estimator'::character varying, 'age_estimator'::character varying])::text[]))),\n    UNIQUE (ai_service_id, external_model_key),\n    PRIMARY KEY (model_id),\n    FOREIGN KEY (ai_service_id) REFERENCES app.ai_services(ai_service_id) ON DELETE RESTRICT,\n    FOREIGN KEY (created_by) REFERENCES app.users(user_id) ON DELETE RESTRICT\n);",
  ai_services:
    "CREATE TABLE app.ai_services (\n    ai_service_id uuid NOT NULL,\n    service_name character varying(150) NOT NULL,\n    base_url character varying(2048) NOT NULL,\n    encrypted_api_key text NOT NULL,\n    environment character varying(50) NOT NULL,\n    enabled boolean DEFAULT true NOT NULL,\n    health_status character varying(30) DEFAULT 'unknown'::character varying NOT NULL,\n    service_version character varying(100),\n    capabilities jsonb,\n    last_health_checked_at timestamp(0) with time zone,\n    last_synchronized_at timestamp(0) with time zone,\n    created_by uuid,\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    last_health_latency_ms integer,\n    CONSTRAINT ai_services_health_status_check CHECK (((health_status)::text = ANY ((ARRAY['unknown'::character varying, 'healthy'::character varying, 'degraded'::character varying, 'unavailable'::character varying])::text[]))),\n    UNIQUE (base_url),\n    PRIMARY KEY (ai_service_id),\n    UNIQUE (service_name, environment),\n    FOREIGN KEY (created_by) REFERENCES app.users(user_id) ON DELETE RESTRICT\n);",
  audit_logs:
    "CREATE TABLE app.audit_logs (\n    audit_log_id uuid NOT NULL,\n    user_id uuid,\n    action character varying(150) NOT NULL,\n    table_name character varying(100) NOT NULL,\n    record_id uuid,\n    old_values jsonb,\n    new_values jsonb,\n    ip_address character varying(60),\n    user_agent text,\n    request_id character varying(100),\n    created_at timestamp(0) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,\n    PRIMARY KEY (audit_log_id),\n    FOREIGN KEY (user_id) REFERENCES app.users(user_id) ON DELETE SET NULL\n);",
  batteries:
    "CREATE TABLE app.batteries (\n    battery_id uuid NOT NULL,\n    organization_id uuid NOT NULL,\n    battery_code character varying(100) NOT NULL,\n    battery_type character varying(50) NOT NULL,\n    capacity_mah numeric(10,2),\n    voltage numeric(8,2),\n    status character varying(30) DEFAULT 'available'::character varying NOT NULL,\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    deleted_at timestamp(0) with time zone,\n    CONSTRAINT batteries_status_check CHECK (((status)::text = ANY ((ARRAY['available'::character varying, 'in_use'::character varying, 'charging'::character varying, 'maintenance'::character varying, 'retired'::character varying])::text[]))),\n    CONSTRAINT batteries_type_check CHECK (((battery_type)::text = ANY ((ARRAY['lipo'::character varying, 'li-ion'::character varying, 'nimh'::character varying])::text[]))),\n    UNIQUE (battery_code),\n    PRIMARY KEY (battery_id),\n    FOREIGN KEY (organization_id) REFERENCES app.organizations(organization_id) ON DELETE RESTRICT\n);",
  cache:
    "CREATE TABLE app.cache (\n    key character varying(255) NOT NULL,\n    value text NOT NULL,\n    expiration integer NOT NULL,\n    PRIMARY KEY (key)\n);",
  cache_locks:
    "CREATE TABLE app.cache_locks (\n    key character varying(255) NOT NULL,\n    owner character varying(255) NOT NULL,\n    expiration integer NOT NULL,\n    PRIMARY KEY (key)\n);",
  canopy_height_estimations:
    "CREATE TABLE app.canopy_height_estimations (\n    height_estimation_id uuid NOT NULL,\n    tree_observation_id uuid NOT NULL,\n    model_run_id uuid,\n    method character varying(80) NOT NULL,\n    height_meters numeric(8,2) NOT NULL,\n    height_confidence_score numeric(6,4),\n    source_dataset_id uuid,\n    measurement_notes text,\n    is_final boolean DEFAULT false NOT NULL,\n    created_at timestamp(0) with time zone NOT NULL,\n    CONSTRAINT canopy_height_confidence_check CHECK (((height_confidence_score IS NULL) OR ((height_confidence_score >= (0)::numeric) AND (height_confidence_score <= (1)::numeric)))),\n    CONSTRAINT canopy_height_method_check CHECK (((method)::text = ANY ((ARRAY['lidar'::character varying, 'stereo_depth'::character varying, 'photogrammetry'::character varying, 'manual'::character varying])::text[]))),\n    CONSTRAINT canopy_height_value_check CHECK ((height_meters >= (0)::numeric)),\n    PRIMARY KEY (height_estimation_id),\n    FOREIGN KEY (model_run_id) REFERENCES app.model_runs(model_run_id) ON DELETE RESTRICT,\n    FOREIGN KEY (source_dataset_id) REFERENCES app.sensor_datasets(sensor_dataset_id) ON DELETE RESTRICT,\n    FOREIGN KEY (tree_observation_id) REFERENCES app.tree_observations(tree_observation_id) ON DELETE CASCADE\n);",
  confidence_flags:
    "CREATE TABLE app.confidence_flags (\n    confidence_flag_id uuid NOT NULL,\n    mission_id uuid NOT NULL,\n    result_id uuid NOT NULL,\n    result_type character varying(30) NOT NULL,\n    status character varying(30) DEFAULT 'open'::character varying NOT NULL,\n    severity character varying(20) NOT NULL,\n    review_note text,\n    assigned_to uuid,\n    reason text,\n    resolution_notes text,\n    created_by uuid NOT NULL,\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    CONSTRAINT confidence_flags_result_type_check CHECK (((result_type)::text = ANY ((ARRAY['detection'::character varying, 'species'::character varying, 'height'::character varying, 'age'::character varying])::text[]))),\n    CONSTRAINT confidence_flags_severity_check CHECK (((severity)::text = ANY ((ARRAY['low'::character varying, 'medium'::character varying, 'high'::character varying, 'critical'::character varying])::text[]))),\n    CONSTRAINT confidence_flags_status_check CHECK (((status)::text = ANY ((ARRAY['open'::character varying, 'in_review'::character varying, 'resolved'::character varying, 'dismissed'::character varying])::text[]))),\n    PRIMARY KEY (confidence_flag_id),\n    UNIQUE (result_type, result_id),\n    FOREIGN KEY (assigned_to) REFERENCES app.users(user_id) ON DELETE RESTRICT,\n    FOREIGN KEY (created_by) REFERENCES app.users(user_id) ON DELETE RESTRICT,\n    FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE CASCADE\n);",
  drone_sensors:
    "CREATE TABLE app.drone_sensors (\n    sensor_id uuid NOT NULL,\n    drone_id uuid NOT NULL,\n    sensor_name character varying(100) NOT NULL,\n    sensor_type character varying(50) NOT NULL,\n    manufacturer character varying(100),\n    model character varying(100),\n    serial_number character varying(100),\n    resolution character varying(80),\n    range_meters numeric(8,2),\n    calibration_required boolean DEFAULT false NOT NULL,\n    status character varying(30) DEFAULT 'active'::character varying NOT NULL,\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    deleted_at timestamp(0) with time zone,\n    CONSTRAINT drone_sensors_range_check CHECK (((range_meters IS NULL) OR (range_meters > (0)::numeric))),\n    CONSTRAINT drone_sensors_status_check CHECK (((status)::text = ANY ((ARRAY['active'::character varying, 'inactive'::character varying, 'maintenance'::character varying])::text[]))),\n    CONSTRAINT drone_sensors_type_check CHECK (((sensor_type)::text = ANY ((ARRAY['rgb_camera'::character varying, 'lidar'::character varying, 'depth'::character varying, 'gps'::character varying, 'imu'::character varying])::text[]))),\n    PRIMARY KEY (sensor_id),\n    FOREIGN KEY (drone_id) REFERENCES app.drones(drone_id) ON DELETE CASCADE\n);",
  drones:
    "CREATE TABLE app.drones (\n    drone_id uuid NOT NULL,\n    organization_id uuid NOT NULL,\n    drone_name character varying(100) NOT NULL,\n    model character varying(100),\n    serial_number character varying(100),\n    firmware_version character varying(80),\n    max_flight_minutes numeric(5,2),\n    payload_capacity_grams numeric(8,2),\n    status character varying(30) DEFAULT 'available'::character varying NOT NULL,\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    deleted_at timestamp(0) with time zone,\n    image_path character varying(500),\n    CONSTRAINT drones_status_check CHECK (((status)::text = ANY ((ARRAY['available'::character varying, 'maintenance'::character varying, 'retired'::character varying])::text[]))),\n    PRIMARY KEY (drone_id),\n    UNIQUE (serial_number),\n    FOREIGN KEY (organization_id) REFERENCES app.organizations(organization_id) ON DELETE RESTRICT\n);",
  exported_files:
    "CREATE TABLE app.exported_files (\n    export_file_id uuid NOT NULL,\n    report_id uuid,\n    mission_id uuid,\n    export_type character varying(50) NOT NULL,\n    file_name character varying(255) NOT NULL,\n    file_path text NOT NULL,\n    file_size_bytes bigint,\n    exported_by uuid NOT NULL,\n    exported_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,\n    CONSTRAINT exported_files_type_check CHECK (((export_type)::text = ANY ((ARRAY['csv'::character varying, 'xlsx'::character varying, 'geojson'::character varying, 'kml'::character varying])::text[]))),\n    UNIQUE (file_path),\n    PRIMARY KEY (export_file_id),\n    FOREIGN KEY (exported_by) REFERENCES app.users(user_id) ON DELETE RESTRICT,\n    FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE RESTRICT,\n    FOREIGN KEY (report_id) REFERENCES app.reports(report_id) ON DELETE RESTRICT\n);",
  failed_jobs:
    "CREATE TABLE app.failed_jobs (\n    id bigint NOT NULL,\n    uuid character varying(255) NOT NULL,\n    connection text NOT NULL,\n    queue text NOT NULL,\n    payload text NOT NULL,\n    exception text NOT NULL,\n    failed_at timestamp(0) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,\n    PRIMARY KEY (id),\n    UNIQUE (uuid)\n);",
  flight_checklists:
    "CREATE TABLE app.flight_checklists (\n    checklist_id uuid NOT NULL,\n    flight_session_id uuid NOT NULL,\n    checked_by uuid NOT NULL,\n    checklist_type character varying(30) NOT NULL,\n    battery_ok boolean NOT NULL,\n    weather_ok boolean NOT NULL,\n    gps_ok boolean NOT NULL,\n    camera_ok boolean NOT NULL,\n    lidar_depth_ok boolean NOT NULL,\n    storage_ok boolean NOT NULL,\n    overall_status character varying(30) NOT NULL,\n    remarks text,\n    created_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,\n    CONSTRAINT flight_checklists_status_check CHECK (((overall_status)::text = ANY ((ARRAY['passed'::character varying, 'failed'::character varying, 'conditional'::character varying])::text[]))),\n    CONSTRAINT flight_checklists_type_check CHECK (((checklist_type)::text = ANY ((ARRAY['pre_flight'::character varying, 'post_flight'::character varying])::text[]))),\n    PRIMARY KEY (checklist_id),\n    FOREIGN KEY (checked_by) REFERENCES app.users(user_id) ON DELETE RESTRICT,\n    FOREIGN KEY (flight_session_id) REFERENCES app.flight_sessions(flight_session_id) ON DELETE CASCADE\n);",
  flight_sessions:
    "CREATE TABLE app.flight_sessions (\n    flight_session_id uuid NOT NULL,\n    mission_id uuid NOT NULL,\n    drone_id uuid NOT NULL,\n    pilot_user_id uuid,\n    flight_code character varying(50) NOT NULL,\n    takeoff_location public.geometry(Point,4326),\n    landing_location public.geometry(Point,4326),\n    planned_altitude_meters numeric(8,2),\n    actual_avg_altitude_meters numeric(8,2),\n    started_at timestamp(0) with time zone,\n    ended_at timestamp(0) with time zone,\n    flight_duration_minutes numeric(8,2),\n    flight_status character varying(30) DEFAULT 'planned'::character varying NOT NULL,\n    quality_status character varying(30) DEFAULT 'pending'::character varying NOT NULL,\n    notes text,\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    flight_mode character varying(20) DEFAULT 'autonomous'::character varying NOT NULL,\n    environment_summary jsonb,\n    deleted_at timestamp(0) with time zone,\n    CONSTRAINT flight_sessions_mode_check CHECK (((flight_mode)::text = ANY ((ARRAY['autonomous'::character varying, 'manual'::character varying])::text[]))),\n    CONSTRAINT flight_sessions_quality_status_check CHECK (((quality_status)::text = ANY ((ARRAY['pending'::character varying, 'acceptable'::character varying, 'rejected'::character varying, 'needs_recapture'::character varying])::text[]))),\n    CONSTRAINT flight_sessions_status_check CHECK (((flight_status)::text = ANY ((ARRAY['planned'::character varying, 'flying'::character varying, 'completed'::character varying, 'aborted'::character varying, 'failed'::character varying])::text[]))),\n    UNIQUE (flight_code),\n    PRIMARY KEY (flight_session_id),\n    FOREIGN KEY (drone_id) REFERENCES app.drones(drone_id) ON DELETE RESTRICT,\n    FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE RESTRICT,\n    FOREIGN KEY (pilot_user_id) REFERENCES app.users(user_id) ON DELETE RESTRICT\n);",
  flight_waypoints:
    "CREATE TABLE app.flight_waypoints (\n    waypoint_id uuid NOT NULL,\n    flight_session_id uuid NOT NULL,\n    sequence_no integer NOT NULL,\n    waypoint_location public.geometry(Point,4326) NOT NULL,\n    altitude_meters numeric(8,2),\n    speed_mps numeric(8,2),\n    action character varying(80),\n    created_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,\n    CONSTRAINT flight_waypoints_action_check CHECK (((action IS NULL) OR ((action)::text = ANY ((ARRAY['capture'::character varying, 'turn'::character varying, 'hover'::character varying, 'return_home'::character varying])::text[])))),\n    UNIQUE (flight_session_id, sequence_no),\n    PRIMARY KEY (waypoint_id),\n    FOREIGN KEY (flight_session_id) REFERENCES app.flight_sessions(flight_session_id) ON DELETE CASCADE\n);",
  geospatial_layers:
    "CREATE TABLE app.geospatial_layers (\n    layer_id uuid NOT NULL,\n    mission_id uuid NOT NULL,\n    layer_name character varying(150) NOT NULL,\n    layer_type character varying(50) NOT NULL,\n    storage_key character varying(1024) NOT NULL,\n    style_config jsonb,\n    is_visible_default boolean DEFAULT true NOT NULL,\n    created_by uuid,\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    CONSTRAINT geospatial_layers_type_check CHECK (((layer_type)::text = ANY ((ARRAY['tree_points'::character varying, 'species_map'::character varying, 'canopy_height'::character varying, 'orthomosaic'::character varying])::text[]))),\n    PRIMARY KEY (layer_id),\n    UNIQUE (storage_key),\n    FOREIGN KEY (created_by) REFERENCES app.users(user_id) ON DELETE RESTRICT,\n    FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE CASCADE\n);",
  ground_truth_tree_records:
    "CREATE TABLE app.ground_truth_tree_records (\n    ground_truth_id uuid NOT NULL,\n    validation_session_id uuid NOT NULL,\n    species_id uuid,\n    ground_location public.geometry(Point,4326) NOT NULL,\n    measured_height_meters numeric(8,2),\n    estimated_age_years numeric(8,2),\n    diameter_cm numeric(8,2),\n    health_status character varying(50) NOT NULL,\n    photo_path text,\n    remarks text,\n    created_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,\n    field_code character varying(80),\n    crown_diameter_m numeric(8,2),\n    is_tree boolean DEFAULT true NOT NULL,\n    CONSTRAINT ground_truth_tree_records_crown_diameter_check CHECK (((crown_diameter_m IS NULL) OR (crown_diameter_m >= (0)::numeric))),\n    CONSTRAINT ground_truth_tree_records_health_status_check CHECK (((health_status)::text = ANY ((ARRAY['healthy'::character varying, 'stressed'::character varying, 'dead'::character varying, 'unknown'::character varying])::text[]))),\n    CONSTRAINT ground_truth_tree_records_measurements_check CHECK ((((measured_height_meters IS NULL) OR (measured_height_meters >= (0)::numeric)) AND ((estimated_age_years IS NULL) OR (estimated_age_years >= (0)::numeric)) AND ((diameter_cm IS NULL) OR (diameter_cm >= (0)::numeric)))),\n    PRIMARY KEY (ground_truth_id),\n    FOREIGN KEY (species_id) REFERENCES app.mangrove_species(species_id) ON DELETE RESTRICT,\n    FOREIGN KEY (validation_session_id) REFERENCES app.validation_sessions(validation_session_id) ON DELETE CASCADE\n);",
  job_batches:
    "CREATE TABLE app.job_batches (\n    id character varying(255) NOT NULL,\n    name character varying(255) NOT NULL,\n    total_jobs integer NOT NULL,\n    pending_jobs integer NOT NULL,\n    failed_jobs integer NOT NULL,\n    failed_job_ids text NOT NULL,\n    options text,\n    cancelled_at integer,\n    created_at integer NOT NULL,\n    finished_at integer,\n    PRIMARY KEY (id)\n);",
  jobs: "CREATE TABLE app.jobs (\n    id bigint NOT NULL,\n    queue character varying(255) NOT NULL,\n    payload text NOT NULL,\n    attempts smallint NOT NULL,\n    reserved_at integer,\n    available_at integer NOT NULL,\n    created_at integer NOT NULL,\n    PRIMARY KEY (id)\n);",
  mangrove_species:
    "CREATE TABLE app.mangrove_species (\n    species_id uuid NOT NULL,\n    scientific_name character varying(150) NOT NULL,\n    common_name character varying(150),\n    local_name character varying(150),\n    description text,\n    typical_growth_rate_cm_per_year numeric(8,2),\n    is_active boolean DEFAULT true NOT NULL,\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    CONSTRAINT mangrove_species_growth_rate_check CHECK (((typical_growth_rate_cm_per_year IS NULL) OR (typical_growth_rate_cm_per_year >= (0)::numeric))),\n    PRIMARY KEY (species_id),\n    UNIQUE (scientific_name)\n);",
  mangrove_tree_entities:
    "CREATE TABLE app.mangrove_tree_entities (\n    tree_entity_id uuid NOT NULL,\n    site_id uuid NOT NULL,\n    persistent_tree_code character varying(80) NOT NULL,\n    first_detected_mission_id uuid,\n    initial_location public.geometry(Point,4326) NOT NULL,\n    current_status character varying(30) DEFAULT 'alive'::character varying NOT NULL,\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    deleted_at timestamp(0) with time zone,\n    CONSTRAINT mangrove_tree_entities_status_check CHECK (((current_status)::text = ANY ((ARRAY['alive'::character varying, 'missing'::character varying, 'dead'::character varying, 'uncertain'::character varying])::text[]))),\n    UNIQUE (persistent_tree_code),\n    PRIMARY KEY (tree_entity_id),\n    FOREIGN KEY (first_detected_mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE RESTRICT,\n    FOREIGN KEY (site_id) REFERENCES app.survey_sites(site_id) ON DELETE RESTRICT\n);",
  media_assets:
    "CREATE TABLE app.media_assets (\n    media_asset_id uuid NOT NULL,\n    flight_session_id uuid NOT NULL,\n    uploaded_by_user_id uuid,\n    file_name character varying(255) NOT NULL,\n    file_type character varying(20) NOT NULL,\n    mime_type character varying(150) NOT NULL,\n    file_size_bytes bigint NOT NULL,\n    storage_key character varying(1024) NOT NULL,\n    checksum_sha256 character varying(64),\n    capture_location public.geometry(Point,4326),\n    captured_at timestamp(0) with time zone,\n    metadata jsonb,\n    quality_score numeric(5,2),\n    quality_status character varying(30) DEFAULT 'pending'::character varying NOT NULL,\n    notes text,\n    processing_status character varying(30) DEFAULT 'pending'::character varying NOT NULL,\n    sync_version bigint DEFAULT '1'::bigint NOT NULL,\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    deleted_at timestamp(0) with time zone,\n    CONSTRAINT media_assets_checksum_check CHECK (((checksum_sha256 IS NULL) OR ((checksum_sha256)::text ~ '^[0-9a-f]{64}$'::text))),\n    CONSTRAINT media_assets_file_type_check CHECK (((file_type)::text = ANY ((ARRAY['image'::character varying, 'video'::character varying])::text[]))),\n    CONSTRAINT media_assets_processing_status_check CHECK (((processing_status)::text = ANY ((ARRAY['pending'::character varying, 'queued'::character varying, 'processing'::character varying, 'completed'::character varying, 'failed'::character varying])::text[]))),\n    CONSTRAINT media_assets_quality_score_check CHECK (((quality_score IS NULL) OR ((quality_score >= (0)::numeric) AND (quality_score <= (100)::numeric)))),\n    CONSTRAINT media_assets_quality_status_check CHECK (((quality_status)::text = ANY ((ARRAY['pending'::character varying, 'acceptable'::character varying, 'rejected'::character varying, 'needs_recapture'::character varying])::text[]))),\n    PRIMARY KEY (media_asset_id),\n    UNIQUE (storage_key),\n    FOREIGN KEY (flight_session_id) REFERENCES app.flight_sessions(flight_session_id) ON DELETE RESTRICT,\n    FOREIGN KEY (uploaded_by_user_id) REFERENCES app.users(user_id) ON DELETE RESTRICT\n);",
  migrations:
    "CREATE TABLE app.migrations (\n    id integer NOT NULL,\n    migration character varying(255) NOT NULL,\n    batch integer NOT NULL,\n    PRIMARY KEY (id)\n);",
  mission_team_members:
    "CREATE TABLE app.mission_team_members (\n    mission_team_id uuid NOT NULL,\n    mission_id uuid NOT NULL,\n    user_id uuid NOT NULL,\n    team_role character varying(80) NOT NULL,\n    assigned_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,\n    UNIQUE (mission_id, user_id, team_role),\n    PRIMARY KEY (mission_team_id),\n    FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE CASCADE,\n    FOREIGN KEY (user_id) REFERENCES app.users(user_id) ON DELETE RESTRICT\n);",
  model_runs:
    "CREATE TABLE app.model_runs (\n    model_run_id uuid NOT NULL,\n    processing_job_id uuid NOT NULL,\n    model_version_id uuid NOT NULL,\n    run_type character varying(80) NOT NULL,\n    input_media_id uuid,\n    parameters jsonb,\n    started_at timestamp(0) with time zone,\n    completed_at timestamp(0) with time zone,\n    run_status character varying(30) DEFAULT 'queued'::character varying NOT NULL,\n    created_at timestamp(0) with time zone NOT NULL,\n    CONSTRAINT model_runs_status_check CHECK (((run_status)::text = ANY ((ARRAY['queued'::character varying, 'running'::character varying, 'completed'::character varying, 'failed'::character varying, 'cancelled'::character varying])::text[]))),\n    CONSTRAINT model_runs_timestamps_check CHECK (((completed_at IS NULL) OR ((started_at IS NOT NULL) AND (completed_at >= started_at)))),\n    CONSTRAINT model_runs_type_check CHECK (((run_type)::text = ANY ((ARRAY['tree_detection'::character varying, 'species_classification'::character varying])::text[]))),\n    PRIMARY KEY (model_run_id),\n    FOREIGN KEY (input_media_id) REFERENCES app.media_assets(media_asset_id) ON DELETE RESTRICT,\n    FOREIGN KEY (model_version_id) REFERENCES app.ai_model_versions(model_version_id) ON DELETE RESTRICT,\n    FOREIGN KEY (processing_job_id) REFERENCES app.processing_jobs(processing_job_id) ON DELETE CASCADE\n);",
  monitoring_plots:
    "CREATE TABLE app.monitoring_plots (\n    plot_id uuid NOT NULL,\n    site_id uuid NOT NULL,\n    plot_code character varying(50) NOT NULL,\n    plot_name character varying(150),\n    plot_geom public.geometry(Polygon,4326) NOT NULL,\n    area_square_meters numeric(12,2),\n    description text,\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    deleted_at timestamp(0) with time zone,\n    CONSTRAINT monitoring_plots_area_check CHECK (((area_square_meters IS NULL) OR (area_square_meters > (0)::numeric))),\n    PRIMARY KEY (plot_id),\n    UNIQUE (site_id, plot_code),\n    FOREIGN KEY (site_id) REFERENCES app.survey_sites(site_id) ON DELETE CASCADE\n);",
  notification_logs:
    "CREATE TABLE app.notification_logs (\n    notification_id uuid NOT NULL,\n    user_id uuid NOT NULL,\n    notification_type character varying(80) NOT NULL,\n    title character varying(150) NOT NULL,\n    message text NOT NULL,\n    is_read boolean DEFAULT false NOT NULL,\n    created_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,\n    PRIMARY KEY (notification_id),\n    FOREIGN KEY (user_id) REFERENCES app.users(user_id) ON DELETE RESTRICT\n);",
  organization_requests:
    "CREATE TABLE app.organization_requests (\n    request_id uuid NOT NULL,\n    organization_name character varying(160) NOT NULL,\n    organization_type character varying(80) DEFAULT 'government'::character varying NOT NULL,\n    contact_name character varying(160) NOT NULL,\n    contact_email character varying(255) NOT NULL,\n    contact_phone character varying(50),\n    address text,\n    justification text,\n    status character varying(30) DEFAULT 'pending'::character varying NOT NULL,\n    rejection_reason text,\n    reviewed_by uuid,\n    reviewed_at timestamp(0) without time zone,\n    created_organization_id uuid,\n    created_at timestamp(0) without time zone,\n    updated_at timestamp(0) without time zone,\n    website_url character varying(500),\n    institutional_background text,\n    registration_reason text,\n    land_access_type character varying(80),\n    target_site_area_hectares numeric(10,2),\n    intended_survey_frequency character varying(80),\n    target_coastal_region character varying(255),\n    personnel json,\n    caap_compliance_acknowledged boolean DEFAULT false NOT NULL,\n    data_sharing_agreed boolean DEFAULT false NOT NULL,\n    deleted_at timestamp(0) with time zone,\n    PRIMARY KEY (request_id),\n    FOREIGN KEY (created_organization_id) REFERENCES app.organizations(organization_id) ON DELETE SET NULL,\n    FOREIGN KEY (reviewed_by) REFERENCES app.users(user_id) ON DELETE SET NULL\n);",
  organizations:
    "CREATE TABLE app.organizations (\n    organization_id uuid NOT NULL,\n    organization_name character varying(150) NOT NULL,\n    organization_type character varying(50),\n    contact_email character varying(150),\n    contact_number character varying(50),\n    address text,\n    status character varying(30) DEFAULT 'active'::character varying NOT NULL,\n    created_at timestamp(0) without time zone,\n    updated_at timestamp(0) without time zone,\n    deleted_at timestamp(0) without time zone,\n    PRIMARY KEY (organization_id)\n);",
  password_reset_tokens:
    "CREATE TABLE app.password_reset_tokens (\n    email character varying(255) NOT NULL,\n    token character varying(255) NOT NULL,\n    created_at timestamp(0) without time zone,\n    PRIMARY KEY (email)\n);",
  permissions:
    "CREATE TABLE app.permissions (\n    permission_id uuid NOT NULL,\n    permission_code character varying(150) NOT NULL,\n    permission_name character varying(150) NOT NULL,\n    description text,\n    created_at timestamp(0) without time zone,\n    updated_at timestamp(0) without time zone,\n    UNIQUE (permission_code),\n    PRIMARY KEY (permission_id)\n);",
  personal_access_tokens:
    "CREATE TABLE app.personal_access_tokens (\n    personal_access_token_id uuid NOT NULL,\n    tokenable_type character varying(255) NOT NULL,\n    tokenable_id uuid NOT NULL,\n    name text NOT NULL,\n    token character varying(64) NOT NULL,\n    abilities text,\n    last_used_at timestamp(0) without time zone,\n    expires_at timestamp(0) without time zone,\n    created_at timestamp(0) without time zone,\n    updated_at timestamp(0) without time zone,\n    PRIMARY KEY (personal_access_token_id),\n    UNIQUE (token)\n);",
  photogrammetry_products:
    "CREATE TABLE app.photogrammetry_products (\n    product_id uuid NOT NULL,\n    mission_id uuid NOT NULL,\n    processing_job_id uuid NOT NULL,\n    product_type character varying(50) NOT NULL,\n    file_name character varying(255) NOT NULL,\n    storage_key character varying(1024) NOT NULL,\n    file_format character varying(50) NOT NULL,\n    resolution_cm_per_pixel numeric(8,2),\n    spatial_reference character varying(80) NOT NULL,\n    bounding_geom public.geometry(Polygon,4326),\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    CONSTRAINT photogrammetry_products_resolution_check CHECK (((resolution_cm_per_pixel IS NULL) OR (resolution_cm_per_pixel > (0)::numeric))),\n    CONSTRAINT photogrammetry_products_type_check CHECK (((product_type)::text = ANY ((ARRAY['orthomosaic'::character varying, 'point_cloud'::character varying, 'dsm'::character varying, 'dtm'::character varying, 'chm'::character varying])::text[]))),\n    PRIMARY KEY (product_id),\n    UNIQUE (storage_key),\n    FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE CASCADE,\n    FOREIGN KEY (processing_job_id) REFERENCES app.processing_jobs(processing_job_id) ON DELETE RESTRICT\n);",
  processing_jobs:
    "CREATE TABLE app.processing_jobs (\n    processing_job_id uuid NOT NULL,\n    mission_id uuid NOT NULL,\n    flight_session_id uuid,\n    job_type character varying(80) NOT NULL,\n    job_status character varying(30) DEFAULT 'queued'::character varying NOT NULL,\n    input_summary jsonb,\n    output_summary jsonb,\n    started_at timestamp(0) with time zone,\n    completed_at timestamp(0) with time zone,\n    error_message text,\n    created_by uuid,\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    idempotency_key character varying(100),\n    request_fingerprint character varying(64),\n    retry_of_job_id uuid,\n    retry_reason text,\n    cancelled_at timestamp(0) with time zone,\n    cancelled_by uuid,\n    cancellation_reason text,\n    failed_at timestamp(0) with time zone,\n    attempt_number integer DEFAULT 1 NOT NULL,\n    CONSTRAINT processing_jobs_cancellation_check CHECK (((((job_status)::text = 'cancelled'::text) AND (cancelled_at IS NOT NULL) AND (cancelled_by IS NOT NULL)) OR (((job_status)::text <> 'cancelled'::text) AND (cancelled_at IS NULL) AND (cancelled_by IS NULL) AND (cancellation_reason IS NULL)))),\n    CONSTRAINT processing_jobs_status_check CHECK (((job_status)::text = ANY ((ARRAY['queued'::character varying, 'running'::character varying, 'completed'::character varying, 'failed'::character varying, 'cancelled'::character varying])::text[]))),\n    CONSTRAINT processing_jobs_timestamps_check CHECK (((completed_at IS NULL) OR ((started_at IS NOT NULL) AND (completed_at >= started_at)))),\n    CONSTRAINT processing_jobs_type_check CHECK (((job_type)::text = ANY ((ARRAY['image_quality'::character varying, 'detection'::character varying, 'classification'::character varying, 'photogrammetry'::character varying, 'full_pipeline'::character varying])::text[]))),\n    UNIQUE (created_by, idempotency_key),\n    PRIMARY KEY (processing_job_id),\n    FOREIGN KEY (cancelled_by) REFERENCES app.users(user_id) ON DELETE RESTRICT,\n    FOREIGN KEY (created_by) REFERENCES app.users(user_id) ON DELETE RESTRICT,\n    FOREIGN KEY (flight_session_id) REFERENCES app.flight_sessions(flight_session_id) ON DELETE RESTRICT,\n    FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE RESTRICT,\n    FOREIGN KEY (retry_of_job_id) REFERENCES app.processing_jobs(processing_job_id) ON DELETE RESTRICT\n);",
  refresh_tokens:
    "CREATE TABLE app.refresh_tokens (\n    refresh_token_id uuid NOT NULL,\n    user_id uuid NOT NULL,\n    token_hash character varying(64) NOT NULL,\n    expires_at timestamp(0) with time zone NOT NULL,\n    revoked_at timestamp(0) with time zone,\n    replaced_by uuid,\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    PRIMARY KEY (refresh_token_id),\n    UNIQUE (token_hash),\n    FOREIGN KEY (replaced_by) REFERENCES app.refresh_tokens(refresh_token_id) ON DELETE SET NULL,\n    FOREIGN KEY (user_id) REFERENCES app.users(user_id) ON DELETE CASCADE\n);",
  report_jobs:
    "CREATE TABLE app.report_jobs (\n    report_job_id uuid NOT NULL,\n    organization_id uuid NOT NULL,\n    report_id uuid NOT NULL,\n    mission_id uuid,\n    job_kind character varying(30) NOT NULL,\n    format character varying(20) NOT NULL,\n    filters jsonb,\n    options jsonb,\n    job_status character varying(30) DEFAULT 'queued'::character varying NOT NULL,\n    exported_file_id uuid,\n    file_name character varying(255),\n    storage_key character varying(1024),\n    file_size_bytes bigint,\n    checksum_sha256 character varying(64),\n    created_by uuid NOT NULL,\n    idempotency_key character varying(100) NOT NULL,\n    request_fingerprint character varying(64) NOT NULL,\n    started_at timestamp(0) with time zone,\n    completed_at timestamp(0) with time zone,\n    error_message text,\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    CONSTRAINT report_jobs_format_check CHECK (((format)::text = ANY ((ARRAY['pdf'::character varying, 'csv'::character varying, 'xlsx'::character varying, 'geojson'::character varying, 'kml'::character varying])::text[]))),\n    CONSTRAINT report_jobs_kind_check CHECK (((job_kind)::text = ANY ((ARRAY['pdf_report'::character varying, 'data_export'::character varying])::text[]))),\n    CONSTRAINT report_jobs_kind_consistency_check CHECK (((((job_kind)::text = 'pdf_report'::text) AND ((format)::text = 'pdf'::text) AND (exported_file_id IS NULL)) OR (((job_kind)::text = 'data_export'::text) AND (mission_id IS NOT NULL) AND ((format)::text = ANY ((ARRAY['csv'::character varying, 'xlsx'::character varying, 'geojson'::character varying, 'kml'::character varying])::text[]))))),\n    CONSTRAINT report_jobs_status_check CHECK (((job_status)::text = ANY ((ARRAY['queued'::character varying, 'running'::character varying, 'completed'::character varying, 'failed'::character varying])::text[]))),\n    UNIQUE (exported_file_id),\n    PRIMARY KEY (report_job_id),\n    UNIQUE (storage_key),\n    UNIQUE (created_by, job_kind, idempotency_key),\n    FOREIGN KEY (created_by) REFERENCES app.users(user_id) ON DELETE RESTRICT,\n    FOREIGN KEY (exported_file_id) REFERENCES app.exported_files(export_file_id) ON DELETE RESTRICT,\n    FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE RESTRICT,\n    FOREIGN KEY (organization_id) REFERENCES app.organizations(organization_id) ON DELETE RESTRICT,\n    FOREIGN KEY (report_id) REFERENCES app.reports(report_id) ON DELETE RESTRICT\n);",
  reports:
    "CREATE TABLE app.reports (\n    report_id uuid NOT NULL,\n    mission_id uuid NOT NULL,\n    site_id uuid NOT NULL,\n    report_title character varying(200) NOT NULL,\n    report_type character varying(80) NOT NULL,\n    report_status character varying(30) DEFAULT 'draft'::character varying NOT NULL,\n    generated_by uuid,\n    approved_by uuid,\n    summary text,\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    audience text,\n    interpretation text,\n    limitations text,\n    recommendations text,\n    formats jsonb,\n    CONSTRAINT reports_status_check CHECK (((report_status)::text = ANY ((ARRAY['draft'::character varying, 'generated'::character varying, 'approved'::character varying, 'archived'::character varying])::text[]))),\n    CONSTRAINT reports_type_check CHECK (((report_type)::text = ANY ((ARRAY['monitoring_summary'::character varying, 'validation_report'::character varying, 'species_report'::character varying])::text[]))),\n    PRIMARY KEY (report_id),\n    FOREIGN KEY (approved_by) REFERENCES app.users(user_id) ON DELETE RESTRICT,\n    FOREIGN KEY (generated_by) REFERENCES app.users(user_id) ON DELETE RESTRICT,\n    FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE RESTRICT,\n    FOREIGN KEY (site_id) REFERENCES app.survey_sites(site_id) ON DELETE RESTRICT\n);",
  role_permissions:
    "CREATE TABLE app.role_permissions (\n    role_id uuid NOT NULL,\n    permission_id uuid NOT NULL,\n    created_at timestamp(0) without time zone,\n    updated_at timestamp(0) without time zone,\n    PRIMARY KEY (role_id, permission_id),\n    FOREIGN KEY (permission_id) REFERENCES app.permissions(permission_id) ON DELETE CASCADE,\n    FOREIGN KEY (role_id) REFERENCES app.roles(role_id) ON DELETE CASCADE\n);",
  roles:
    "CREATE TABLE app.roles (\n    role_id uuid NOT NULL,\n    organization_id uuid,\n    role_name character varying(100) NOT NULL,\n    role_code character varying(100) NOT NULL,\n    description text,\n    is_system_role boolean DEFAULT false NOT NULL,\n    created_at timestamp(0) without time zone,\n    updated_at timestamp(0) without time zone,\n    UNIQUE (organization_id, role_code),\n    PRIMARY KEY (role_id),\n    FOREIGN KEY (organization_id) REFERENCES app.organizations(organization_id) ON DELETE CASCADE\n);",
  sensor_calibrations:
    "CREATE TABLE app.sensor_calibrations (\n    calibration_id uuid NOT NULL,\n    sensor_id uuid NOT NULL,\n    calibration_date date NOT NULL,\n    calibration_method character varying(100) NOT NULL,\n    calibration_file_path character varying(500),\n    calibration_notes text,\n    is_valid boolean NOT NULL,\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    CONSTRAINT sensor_calibrations_method_check CHECK ((char_length(TRIM(BOTH FROM calibration_method)) > 0)),\n    PRIMARY KEY (calibration_id),\n    FOREIGN KEY (sensor_id) REFERENCES app.drone_sensors(sensor_id) ON DELETE RESTRICT\n);",
  sensor_datasets:
    "CREATE TABLE app.sensor_datasets (\n    sensor_dataset_id uuid NOT NULL,\n    flight_session_id uuid NOT NULL,\n    sensor_id uuid NOT NULL,\n    dataset_type character varying(50) NOT NULL,\n    file_name character varying(255) NOT NULL,\n    storage_key character varying(1024) NOT NULL,\n    file_format character varying(50) NOT NULL,\n    recorded_start_at timestamp(0) with time zone,\n    recorded_end_at timestamp(0) with time zone,\n    spatial_reference character varying(80),\n    metadata jsonb,\n    quality_status character varying(30) DEFAULT 'pending'::character varying NOT NULL,\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    deleted_at timestamp(0) with time zone,\n    CONSTRAINT sensor_datasets_quality_check CHECK (((quality_status)::text = ANY ((ARRAY['pending'::character varying, 'acceptable'::character varying, 'rejected'::character varying])::text[]))),\n    CONSTRAINT sensor_datasets_time_check CHECK (((recorded_end_at IS NULL) OR (recorded_start_at IS NULL) OR (recorded_end_at >= recorded_start_at))),\n    CONSTRAINT sensor_datasets_type_check CHECK (((dataset_type)::text = ANY ((ARRAY['lidar_point_cloud'::character varying, 'depth_map'::character varying, 'gps_log'::character varying, 'imu_log'::character varying])::text[]))),\n    PRIMARY KEY (sensor_dataset_id),\n    UNIQUE (storage_key),\n    FOREIGN KEY (flight_session_id) REFERENCES app.flight_sessions(flight_session_id) ON DELETE RESTRICT,\n    FOREIGN KEY (sensor_id) REFERENCES app.drone_sensors(sensor_id) ON DELETE RESTRICT\n);",
  share_links:
    "CREATE TABLE app.share_links (\n    share_link_id uuid NOT NULL,\n    mission_id uuid NOT NULL,\n    token character varying(64) NOT NULL,\n    title character varying(160),\n    description text,\n    expires_at timestamp(0) without time zone,\n    is_active boolean DEFAULT true NOT NULL,\n    access_count integer DEFAULT 0 NOT NULL,\n    last_accessed_at timestamp(0) without time zone,\n    created_by uuid,\n    created_at timestamp(0) without time zone,\n    updated_at timestamp(0) without time zone,\n    deleted_at timestamp(0) with time zone,\n    PRIMARY KEY (share_link_id),\n    UNIQUE (token),\n    FOREIGN KEY (created_by) REFERENCES app.users(user_id) ON DELETE SET NULL,\n    FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE CASCADE\n);",
  site_boundaries:
    "CREATE TABLE app.site_boundaries (\n    boundary_id uuid NOT NULL,\n    site_id uuid NOT NULL,\n    boundary_name character varying(150) NOT NULL,\n    boundary_type character varying(50) NOT NULL,\n    boundary_geom public.geometry(Polygon,4326) NOT NULL,\n    source character varying(100),\n    created_by uuid,\n    created_at timestamp(0) without time zone,\n    updated_at timestamp(0) without time zone,\n    deleted_at timestamp(0) with time zone,\n    PRIMARY KEY (boundary_id),\n    FOREIGN KEY (created_by) REFERENCES app.users(user_id) ON DELETE RESTRICT,\n    FOREIGN KEY (site_id) REFERENCES app.survey_sites(site_id) ON DELETE CASCADE\n);",
  species_classification_results:
    "CREATE TABLE app.species_classification_results (\n    classification_result_id uuid CONSTRAINT species_classification_result_classification_result_id_not_null NOT NULL,\n    tree_observation_id uuid NOT NULL,\n    model_run_id uuid NOT NULL,\n    predicted_species_id uuid NOT NULL,\n    confidence_score numeric(6,4) NOT NULL,\n    rank_no integer NOT NULL,\n    classification_basis jsonb,\n    is_final boolean DEFAULT false NOT NULL,\n    created_at timestamp(0) with time zone NOT NULL,\n    CONSTRAINT species_classification_confidence_check CHECK (((confidence_score >= (0)::numeric) AND (confidence_score <= (1)::numeric))),\n    CONSTRAINT species_classification_rank_check CHECK ((rank_no >= 1)),\n    PRIMARY KEY (classification_result_id),\n    UNIQUE (tree_observation_id, model_run_id, rank_no),\n    FOREIGN KEY (model_run_id) REFERENCES app.model_runs(model_run_id) ON DELETE RESTRICT,\n    FOREIGN KEY (predicted_species_id) REFERENCES app.mangrove_species(species_id) ON DELETE RESTRICT,\n    FOREIGN KEY (tree_observation_id) REFERENCES app.tree_observations(tree_observation_id) ON DELETE CASCADE\n);",
  species_growth_models:
    "CREATE TABLE app.species_growth_models (\n    growth_model_id uuid NOT NULL,\n    species_id uuid NOT NULL,\n    model_name character varying(150) NOT NULL,\n    formula_type character varying(80) NOT NULL,\n    formula_expression text NOT NULL,\n    min_height_meters numeric(8,2),\n    max_height_meters numeric(8,2),\n    source_reference text NOT NULL,\n    confidence_notes text,\n    is_active boolean DEFAULT true NOT NULL,\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    CONSTRAINT species_growth_models_formula_check CHECK (((formula_type)::text = ANY ((ARRAY['linear'::character varying, 'polynomial'::character varying, 'lookup_table'::character varying, 'custom'::character varying])::text[]))),\n    CONSTRAINT species_growth_models_height_check CHECK (((min_height_meters IS NULL) OR (max_height_meters IS NULL) OR (max_height_meters >= min_height_meters))),\n    PRIMARY KEY (growth_model_id),\n    UNIQUE (species_id, model_name),\n    FOREIGN KEY (species_id) REFERENCES app.mangrove_species(species_id) ON DELETE RESTRICT\n);",
  survey_missions:
    "CREATE TABLE app.survey_missions (\n    mission_id uuid NOT NULL,\n    site_id uuid NOT NULL,\n    mission_code character varying(50) NOT NULL,\n    mission_title character varying(150) NOT NULL,\n    mission_objective text NOT NULL,\n    planned_start_at timestamp(0) with time zone,\n    planned_end_at timestamp(0) with time zone,\n    actual_start_at timestamp(0) with time zone,\n    actual_end_at timestamp(0) with time zone,\n    mission_status character varying(30) DEFAULT 'planned'::character varying NOT NULL,\n    coverage_target_hectares numeric(12,4),\n    coverage_completed_hectares numeric(12,4),\n    created_by uuid,\n    approved_by uuid,\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    deleted_at timestamp(0) with time zone,\n    CONSTRAINT survey_missions_status_check CHECK (((mission_status)::text = ANY ((ARRAY['planned'::character varying, 'in_progress'::character varying, 'completed'::character varying, 'cancelled'::character varying, 'failed'::character varying])::text[]))),\n    UNIQUE (mission_code),\n    PRIMARY KEY (mission_id),\n    FOREIGN KEY (approved_by) REFERENCES app.users(user_id) ON DELETE RESTRICT,\n    FOREIGN KEY (created_by) REFERENCES app.users(user_id) ON DELETE RESTRICT,\n    FOREIGN KEY (site_id) REFERENCES app.survey_sites(site_id) ON DELETE RESTRICT\n);",
  survey_sites:
    "CREATE TABLE app.survey_sites (\n    site_id uuid NOT NULL,\n    organization_id uuid NOT NULL,\n    site_name character varying(150) NOT NULL,\n    site_code character varying(50) NOT NULL,\n    description text,\n    province character varying(100) NOT NULL,\n    city_municipality character varying(100) NOT NULL,\n    barangay character varying(100),\n    center_point public.geometry(Point,4326),\n    area_hectares numeric(12,4),\n    environment_type character varying(80) NOT NULL,\n    access_notes text,\n    status character varying(30) DEFAULT 'active'::character varying NOT NULL,\n    created_by uuid,\n    created_at timestamp(0) without time zone,\n    updated_at timestamp(0) without time zone,\n    deleted_at timestamp(0) without time zone,\n    PRIMARY KEY (site_id),\n    UNIQUE (site_code),\n    FOREIGN KEY (created_by) REFERENCES app.users(user_id) ON DELETE RESTRICT,\n    FOREIGN KEY (organization_id) REFERENCES app.organizations(organization_id) ON DELETE RESTRICT\n);",
  system_settings:
    "CREATE TABLE app.system_settings (\n    setting_key character varying(150) NOT NULL,\n    setting_group character varying(80) NOT NULL,\n    setting_value text NOT NULL,\n    description text,\n    created_at timestamp(0) without time zone,\n    updated_at timestamp(0) without time zone,\n    PRIMARY KEY (setting_key)\n);",
  tree_observations:
    "CREATE TABLE app.tree_observations (\n    tree_observation_id uuid NOT NULL,\n    tree_entity_id uuid,\n    mission_id uuid NOT NULL,\n    flight_session_id uuid NOT NULL,\n    model_run_id uuid,\n    source_media_id uuid,\n    tree_code character varying(80) NOT NULL,\n    tree_location public.geometry(Point,4326) NOT NULL,\n    crown_polygon public.geometry(Polygon,4326),\n    bounding_box jsonb,\n    detection_confidence numeric(6,4),\n    final_species_id uuid,\n    final_height_meters numeric(8,2),\n    final_estimated_age_years numeric(8,2),\n    validation_status character varying(30) DEFAULT 'unvalidated'::character varying NOT NULL,\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    deleted_at timestamp(0) with time zone,\n    ai_category character varying(150),\n    ai_confidence numeric(6,4),\n    requires_manual_verification boolean DEFAULT false NOT NULL,\n    verified_by uuid,\n    verified_at timestamp(0) with time zone,\n    rejection_reason text,\n    CONSTRAINT tree_observations_age_check CHECK (((final_estimated_age_years IS NULL) OR (final_estimated_age_years >= (0)::numeric))),\n    CONSTRAINT tree_observations_ai_confidence_check CHECK (((ai_confidence IS NULL) OR ((ai_confidence >= (0)::numeric) AND (ai_confidence <= (1)::numeric)))),\n    CONSTRAINT tree_observations_confidence_check CHECK (((detection_confidence IS NULL) OR ((detection_confidence >= (0)::numeric) AND (detection_confidence <= (1)::numeric)))),\n    CONSTRAINT tree_observations_height_check CHECK (((final_height_meters IS NULL) OR (final_height_meters >= (0)::numeric))),\n    CONSTRAINT tree_observations_validation_status_check CHECK (((validation_status)::text = ANY ((ARRAY['unvalidated'::character varying, 'validated'::character varying, 'corrected'::character varying, 'rejected'::character varying])::text[]))),\n    UNIQUE (mission_id, tree_code),\n    PRIMARY KEY (tree_observation_id),\n    FOREIGN KEY (final_species_id) REFERENCES app.mangrove_species(species_id) ON DELETE RESTRICT,\n    FOREIGN KEY (flight_session_id) REFERENCES app.flight_sessions(flight_session_id) ON DELETE RESTRICT,\n    FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE RESTRICT,\n    FOREIGN KEY (model_run_id) REFERENCES app.model_runs(model_run_id) ON DELETE RESTRICT,\n    FOREIGN KEY (source_media_id) REFERENCES app.media_assets(media_asset_id) ON DELETE RESTRICT,\n    FOREIGN KEY (tree_entity_id) REFERENCES app.mangrove_tree_entities(tree_entity_id) ON DELETE RESTRICT,\n    FOREIGN KEY (verified_by) REFERENCES app.users(user_id) ON DELETE SET NULL\n);",
  upload_sessions:
    "CREATE TABLE app.upload_sessions (\n    upload_id uuid NOT NULL,\n    upload_kind character varying(30) DEFAULT 'media'::character varying NOT NULL,\n    flight_session_id uuid NOT NULL,\n    sensor_id uuid,\n    initiated_by_user_id uuid NOT NULL,\n    idempotency_key character varying(100) NOT NULL,\n    completion_idempotency_key character varying(100),\n    request_fingerprint character varying(64) NOT NULL,\n    completion_fingerprint character varying(64),\n    storage_disk character varying(100) NOT NULL,\n    storage_key character varying(1024) NOT NULL,\n    file_name character varying(255) NOT NULL,\n    file_type character varying(20),\n    mime_type character varying(150),\n    dataset_type character varying(50),\n    file_format character varying(50),\n    spatial_reference character varying(80),\n    file_size_bytes bigint NOT NULL,\n    checksum_sha256 character varying(64),\n    capture_location public.geometry(Point,4326),\n    captured_at timestamp(0) with time zone,\n    metadata jsonb,\n    upload_status character varying(30) DEFAULT 'initiated'::character varying NOT NULL,\n    expires_at timestamp(0) with time zone NOT NULL,\n    completed_at timestamp(0) with time zone,\n    media_asset_id uuid,\n    sensor_dataset_id uuid,\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    CONSTRAINT upload_sessions_checksum_check CHECK (((checksum_sha256 IS NULL) OR ((checksum_sha256)::text ~ '^[0-9a-f]{64}$'::text))),\n    CONSTRAINT upload_sessions_expiry_check CHECK ((expires_at > created_at)),\n    CONSTRAINT upload_sessions_kind_check CHECK (((upload_kind)::text = ANY ((ARRAY['media'::character varying, 'sensor_dataset'::character varying])::text[]))),\n    CONSTRAINT upload_sessions_kind_payload_check CHECK (((((upload_kind)::text = 'media'::text) AND ((file_type)::text = ANY ((ARRAY['image'::character varying, 'video'::character varying])::text[])) AND (mime_type IS NOT NULL) AND (sensor_dataset_id IS NULL) AND ((((upload_status)::text = 'completed'::text) AND (completed_at IS NOT NULL) AND (media_asset_id IS NOT NULL)) OR (((upload_status)::text <> 'completed'::text) AND (completed_at IS NULL) AND (media_asset_id IS NULL)))) OR (((upload_kind)::text = 'sensor_dataset'::text) AND (sensor_id IS NOT NULL) AND ((dataset_type)::text = ANY ((ARRAY['lidar_point_cloud'::character varying, 'depth_map'::character varying, 'gps_log'::character varying, 'imu_log'::character varying])::text[])) AND (file_format IS NOT NULL) AND (media_asset_id IS NULL) AND ((((upload_status)::text = 'completed'::text) AND (completed_at IS NOT NULL) AND (sensor_dataset_id IS NOT NULL)) OR (((upload_status)::text <> 'completed'::text) AND (completed_at IS NULL) AND (sensor_dataset_id IS NULL)))))),\n    CONSTRAINT upload_sessions_status_check CHECK (((upload_status)::text = ANY ((ARRAY['initiated'::character varying, 'completed'::character varying, 'expired'::character varying, 'failed'::character varying])::text[]))),\n    PRIMARY KEY (upload_id),\n    UNIQUE (storage_key),\n    UNIQUE (initiated_by_user_id, upload_kind, completion_idempotency_key),\n    UNIQUE (initiated_by_user_id, upload_kind, idempotency_key),\n    FOREIGN KEY (flight_session_id) REFERENCES app.flight_sessions(flight_session_id) ON DELETE RESTRICT,\n    FOREIGN KEY (initiated_by_user_id) REFERENCES app.users(user_id) ON DELETE RESTRICT,\n    FOREIGN KEY (media_asset_id) REFERENCES app.media_assets(media_asset_id) ON DELETE RESTRICT,\n    FOREIGN KEY (sensor_dataset_id) REFERENCES app.sensor_datasets(sensor_dataset_id) ON DELETE RESTRICT,\n    FOREIGN KEY (sensor_id) REFERENCES app.drone_sensors(sensor_id) ON DELETE RESTRICT\n);",
  user_registration_requests:
    "CREATE TABLE app.user_registration_requests (\n    registration_id uuid NOT NULL,\n    organization_id uuid NOT NULL,\n    first_name character varying(100) NOT NULL,\n    middle_name character varying(100),\n    last_name character varying(100) NOT NULL,\n    username character varying(80) NOT NULL,\n    email character varying(150) NOT NULL,\n    password character varying(255) NOT NULL,\n    requested_role_code character varying(80) NOT NULL,\n    requested_department character varying(120) NOT NULL,\n    position_title character varying(100),\n    status character varying(32) DEFAULT 'pending'::character varying NOT NULL,\n    rejection_reason text,\n    reviewed_by uuid,\n    reviewed_at timestamp(0) with time zone,\n    created_user_id uuid,\n    created_at timestamp(0) with time zone,\n    updated_at timestamp(0) with time zone,\n    PRIMARY KEY (registration_id)\n);",
  user_roles:
    "CREATE TABLE app.user_roles (\n    user_id uuid NOT NULL,\n    role_id uuid NOT NULL,\n    created_at timestamp(0) without time zone,\n    updated_at timestamp(0) without time zone,\n    PRIMARY KEY (user_id, role_id),\n    FOREIGN KEY (role_id) REFERENCES app.roles(role_id) ON DELETE CASCADE,\n    FOREIGN KEY (user_id) REFERENCES app.users(user_id) ON DELETE CASCADE\n);",
  user_settings:
    "CREATE TABLE app.user_settings (\n    user_id uuid NOT NULL,\n    theme character varying(20) DEFAULT 'light'::character varying NOT NULL,\n    compact_mode boolean DEFAULT false NOT NULL,\n    settings_json json,\n    created_at timestamp(0) without time zone,\n    updated_at timestamp(0) without time zone,\n    PRIMARY KEY (user_id),\n    FOREIGN KEY (user_id) REFERENCES app.users(user_id) ON DELETE CASCADE\n);",
  users:
    "CREATE TABLE app.users (\n    user_id uuid NOT NULL,\n    organization_id uuid NOT NULL,\n    first_name character varying(100) NOT NULL,\n    middle_name character varying(100),\n    last_name character varying(100) NOT NULL,\n    email character varying(150) NOT NULL,\n    password character varying(255) NOT NULL,\n    status character varying(30) DEFAULT 'active'::character varying NOT NULL,\n    email_verified_at timestamp(0) without time zone,\n    remember_token character varying(100),\n    created_at timestamp(0) without time zone,\n    updated_at timestamp(0) without time zone,\n    deleted_at timestamp(0) without time zone,\n    position_title character varying(100),\n    avatar_path character varying(2048),\n    username character varying(80),\n    department character varying(120),\n    last_login_at timestamp(0) with time zone,\n    UNIQUE (email),\n    PRIMARY KEY (user_id),\n    UNIQUE (username),\n    FOREIGN KEY (organization_id) REFERENCES app.organizations(organization_id) ON DELETE RESTRICT\n);",
  validation_matches:
    "CREATE TABLE app.validation_matches (\n    validation_match_id uuid NOT NULL,\n    ground_truth_id uuid,\n    tree_observation_id uuid,\n    match_status character varying(30) NOT NULL,\n    distance_error_meters numeric(10,4),\n    species_correct boolean,\n    height_error_meters numeric(10,4),\n    age_error_years numeric(10,4),\n    validated_by uuid NOT NULL,\n    validated_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,\n    validation_session_id uuid NOT NULL,\n    accepted_species_id uuid,\n    accepted_height_m numeric(8,2),\n    accepted_age_years numeric(8,2),\n    corrected_geometry public.geometry(Point,4326),\n    notes text,\n    validation_evidence jsonb,\n    CONSTRAINT validation_matches_accepted_values_check CHECK ((((accepted_height_m IS NULL) OR (accepted_height_m >= (0)::numeric)) AND ((accepted_age_years IS NULL) OR (accepted_age_years >= (0)::numeric)))),\n    CONSTRAINT validation_matches_error_values_check CHECK ((((distance_error_meters IS NULL) OR (distance_error_meters >= (0)::numeric)) AND ((height_error_meters IS NULL) OR (height_error_meters >= (0)::numeric)) AND ((age_error_years IS NULL) OR (age_error_years >= (0)::numeric)))),\n    CONSTRAINT validation_matches_reference_shape_check CHECK (((((match_status)::text = ANY ((ARRAY['matched'::character varying, 'corrected'::character varying])::text[])) AND (ground_truth_id IS NOT NULL) AND (tree_observation_id IS NOT NULL)) OR (((match_status)::text = 'false_positive'::text) AND (ground_truth_id IS NULL) AND (tree_observation_id IS NOT NULL)) OR (((match_status)::text = 'false_negative'::text) AND (ground_truth_id IS NOT NULL) AND (tree_observation_id IS NULL)))),\n    CONSTRAINT validation_matches_status_check CHECK (((match_status)::text = ANY ((ARRAY['matched'::character varying, 'false_positive'::character varying, 'false_negative'::character varying, 'corrected'::character varying])::text[]))),\n    PRIMARY KEY (validation_match_id),\n    FOREIGN KEY (accepted_species_id) REFERENCES app.mangrove_species(species_id) ON DELETE RESTRICT,\n    FOREIGN KEY (ground_truth_id) REFERENCES app.ground_truth_tree_records(ground_truth_id) ON DELETE CASCADE,\n    FOREIGN KEY (tree_observation_id) REFERENCES app.tree_observations(tree_observation_id) ON DELETE RESTRICT,\n    FOREIGN KEY (validated_by) REFERENCES app.users(user_id) ON DELETE RESTRICT,\n    FOREIGN KEY (validation_session_id) REFERENCES app.validation_sessions(validation_session_id) ON DELETE CASCADE\n);",
  validation_sessions:
    "CREATE TABLE app.validation_sessions (\n    validation_session_id uuid NOT NULL,\n    mission_id uuid NOT NULL,\n    site_id uuid NOT NULL,\n    plot_id uuid,\n    validated_by uuid NOT NULL,\n    validation_date date NOT NULL,\n    method character varying(80) NOT NULL,\n    notes text,\n    created_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,\n    updated_at timestamp(0) with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,\n    status character varying(30) DEFAULT 'open'::character varying NOT NULL,\n    completed_at timestamp(0) with time zone,\n    completed_by uuid,\n    CONSTRAINT validation_sessions_method_check CHECK (((method)::text = ANY ((ARRAY['ground_survey'::character varying, 'expert_review'::character varying, 'sample_plot'::character varying])::text[]))),\n    CONSTRAINT validation_sessions_status_check CHECK (((status)::text = ANY ((ARRAY['open'::character varying, 'completed'::character varying])::text[]))),\n    PRIMARY KEY (validation_session_id),\n    FOREIGN KEY (completed_by) REFERENCES app.users(user_id) ON DELETE RESTRICT,\n    FOREIGN KEY (mission_id) REFERENCES app.survey_missions(mission_id) ON DELETE RESTRICT,\n    FOREIGN KEY (plot_id) REFERENCES app.monitoring_plots(plot_id) ON DELETE RESTRICT,\n    FOREIGN KEY (site_id) REFERENCES app.survey_sites(site_id) ON DELETE RESTRICT,\n    FOREIGN KEY (validated_by) REFERENCES app.users(user_id) ON DELETE RESTRICT\n);",
};
function renderTableSQL() {
  const details = document.querySelector("#entityPanel>details");
  if (!details) return;
  const sql = tableDefinitions[entitySelect.value];
  if (!sql) return;
  const section = document.createElement("div");
  section.className = "table-sql";
  const heading = document.createElement("h4");
  heading.textContent = "How These Rules Are Declared";
  const explanation = document.createElement("p");
  explanation.textContent =
    "Column rules such as NOT NULL appear beside their data types. PRIMARY KEY, FOREIGN KEY, UNIQUE and CHECK constraints can be declared at table level. This CREATE TABLE statement combines the definitions from your SQL backup. Referenced tables and required types must exist before execution.";
  const card = document.createElement("div");
  card.className = "sql-card";
  const bar = document.createElement("div");
  bar.className = "sql-card-bar";
  const label = document.createElement("span");
  label.textContent = "POSTGRESQL";
  const copy = document.createElement("button");
  copy.type = "button";
  copy.textContent = "Copy SQL";
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(sql);
      copy.textContent = "Copied";
      setTimeout(() => (copy.textContent = "Copy SQL"), 1500);
    } catch {
      copy.textContent = "Select SQL to copy";
    }
  };
  bar.append(label, copy);
  const pre = document.createElement("pre"),
    code = document.createElement("code");
  const tokens = sql.split(
    /(CREATE TABLE|CONSTRAINT|PRIMARY KEY|FOREIGN KEY|REFERENCES|NOT NULL|UNIQUE|CHECK|DEFAULT|ON DELETE|CASCADE|RESTRICT)/g,
  );
  tokens.forEach((token, i) => {
    if (i % 2) {
      const span = document.createElement("span");
      span.className = "sql-keyword";
      span.textContent = token;
      code.append(span);
    } else code.append(document.createTextNode(token));
  });
  pre.append(code);
  card.append(bar, pre);
  section.append(heading, explanation, card);
  details.append(section);
}
const inspectBeforeTableSQL = inspect;
inspect = function (name) {
  inspectBeforeTableSQL(name);
  renderTableSQL();
};
renderTableSQL();
