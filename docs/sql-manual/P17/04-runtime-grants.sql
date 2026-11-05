-- User manually reviews existing runtime account, never use app credential for grants.
-- BEFORE: three tables InnoDB; selected schema and runtime account match hosting panel.
SELECT DATABASE() selected_schema;
SELECT TABLE_NAME,ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ('ita_asset_report_tokens','ita_incident_reports','ita_incident_limits');
-- COMMAND: replace placeholders privately. Stop on access denied; use hosting panel.
GRANT SELECT, INSERT(store_id,asset_id,token_hash,public_code,public_name,issued_by,issued_department_id), UPDATE(active)
 ON `<<SCHEMA_DANG_CHON>>`.ita_asset_report_tokens TO '<<RUNTIME_USER>>'@'<<RUNTIME_HOST>>';
GRANT SELECT, INSERT(store_id,token_id,asset_id,receipt,request_hash,payload_hash,issue,reporter_name,contact), UPDATE(state,ticket_id,decision_note,decided_by,revision,decided_at)
 ON `<<SCHEMA_DANG_CHON>>`.ita_incident_reports TO '<<RUNTIME_USER>>'@'<<RUNTIME_HOST>>';
GRANT SELECT, INSERT(store_id,limit_key,bucket_start,hits), UPDATE(bucket_start,hits)
 ON `<<SCHEMA_DANG_CHON>>`.ita_incident_limits TO '<<RUNTIME_USER>>'@'<<RUNTIME_HOST>>';
-- AFTER: only privileges above for new tables; existing ticket/event/audit grants preserved.
SHOW GRANTS FOR '<<RUNTIME_USER>>'@'<<RUNTIME_HOST>>';
-- Report P17-04 + table/privilege names or errno; do not paste credential/hash/raw grants.
