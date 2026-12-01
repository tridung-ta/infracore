# Khảo sát schema từ dung_infracore.sql

Ngày 16/10/2026. Chỉ đọc file, không import hoặc thực thi SQL. File được .gitignore loại trừ.

- 96 CREATE TABLE: 68 MyISAM, 28 InnoDB.
- Không thấy INSERT INTO hoặc REPLACE INTO; đây là nguồn khảo sát cấu trúc, không phải backup dữ liệu đầy đủ.
- Không có bảng ita_.
- dc_users là MyISAM, id int(11) có dấu, có password và password_hash; các tham chiếu user_id mới phải tương thích kiểu và kiểm tồn tại tại ứng dụng, không FK.
- dc_users có unique (store_id, email), username chỉ là index thường. Không tự giả định username unique.
- dc_trackings là MyISAM, log theo username/action/IP; đề xuất ita_audit_logs InnoDB để lưu entity/before/after và user_id, không lưu IP mặc định.
- dc_pm_roles, dc_pm_permissions, dc_pm_role_permissions, dc_pm_user_roles, dc_pm_departments là InnoDB; có store_id. Không tái sử dụng mã vai trò/nghiệp vụ PM cho IT khi chưa thiết kế scope.
- Không suy ra user/role đang có những bản ghi nào từ file chỉ cấu trúc.
- Mọi bảng IT mới phải có scope store_id khi cần cô lập tenant, không chỉ department_id. Đây là điều chỉnh so với schema đề xuất trong Word.

## Inventory

| Bảng | Engine |
| --- | --- |
| dc_addons | MyISAM |
| dc_ads | MyISAM |
| dc_ads_categories | MyISAM |
| dc_answer | MyISAM |
| dc_areas | MyISAM |
| dc_articles | MyISAM |
| dc_article_categories | MyISAM |
| dc_article_groups | InnoDB |
| dc_cart | InnoDB |
| dc_cart_items | MyISAM |
| dc_car_battery | MyISAM |
| dc_comment | MyISAM |
| dc_contacts | InnoDB |
| dc_countries | MyISAM |
| dc_csau | MyISAM |
| dc_currencies | MyISAM |
| dc_customers | MyISAM |
| dc_customer_groups | MyISAM |
| dc_custom_fields | MyISAM |
| dc_custom_field_values | MyISAM |
| dc_custom_options_object | MyISAM |
| dc_custom_options_structure | MyISAM |
| dc_custom_options_value | MyISAM |
| dc_custom_product_options | MyISAM |
| dc_custom_product_option_default | MyISAM |
| dc_custom_product_option_values | MyISAM |
| dc_email_templates | MyISAM |
| dc_estores | MyISAM |
| dc_estore_categories | MyISAM |
| dc_estore_online_users | MyISAM |
| dc_estore_statistics | MyISAM |
| dc_events | MyISAM |
| dc_filecv | MyISAM |
| dc_img | MyISAM |
| dc_languages | MyISAM |
| dc_login_times | MyISAM |
| dc_menus | MyISAM |
| dc_menu_categories | MyISAM |
| dc_orders | MyISAM |
| dc_order_items | MyISAM |
| dc_order_log | MyISAM |
| dc_page_blocks | InnoDB |
| dc_password_reset | InnoDB |
| dc_payment_methods | MyISAM |
| dc_pm_allocations | InnoDB |
| dc_pm_allocation_locks | InnoDB |
| dc_pm_audit_logs | InnoDB |
| dc_pm_capacity_overrides | InnoDB |
| dc_pm_departments | InnoDB |
| dc_pm_hourly_rates | InnoDB |
| dc_pm_import_logs | InnoDB |
| dc_pm_import_results | InnoDB |
| dc_pm_import_staging | InnoDB |
| dc_pm_notifications | InnoDB |
| dc_pm_permissions | InnoDB |
| dc_pm_projects | InnoDB |
| dc_pm_project_members | InnoDB |
| dc_pm_roles | InnoDB |
| dc_pm_role_permissions | InnoDB |
| dc_pm_system_settings | InnoDB |
| dc_pm_tasks | InnoDB |
| dc_pm_timesheets | InnoDB |
| dc_pm_timesheet_days | InnoDB |
| dc_pm_user_roles | InnoDB |
| dc_productaccessory | MyISAM |
| dc_products | MyISAM |
| dc_product_categories | MyISAM |
| dc_product_features | InnoDB |
| dc_product_options | MyISAM |
| dc_product_options_value | MyISAM |
| dc_question | MyISAM |
| dc_recruitment | MyISAM |
| dc_saleoffs | MyISAM |
| dc_saleoff_products | MyISAM |
| dc_search | MyISAM |
| dc_shipping_methods | MyISAM |
| dc_slugs | MyISAM |
| dc_specifications | MyISAM |
| dc_static | MyISAM |
| dc_supplier | MyISAM |
| dc_support | MyISAM |
| dc_templates | MyISAM |
| dc_thanhpho | MyISAM |
| dc_trackings | MyISAM |
| dc_trackings_icon | MyISAM |
| dc_units | MyISAM |
| dc_unit_types | MyISAM |
| dc_uploads | MyISAM |
| dc_upload_albums | MyISAM |
| dc_upload_pdf | InnoDB |
| dc_upload_pdf_categories | InnoDB |
| dc_users | MyISAM |
| dc_user_online_counter | MyISAM |
| dc_wards | MyISAM |
| dc_weblink | MyISAM |
| dc_xaphuong | MyISAM |