CREATE USER IF NOT EXISTS 'store_manager'@'localhost' IDENTIFIED BY 'store123';

GRANT SELECT, INSERT, UPDATE ON store.* TO 'store_manager'@'localhost';

REVOKE UPDATE ON store.* FROM 'store_manager'@'localhost';

GRANT DELETE ON store.Sales TO 'store_manager'@'localhost';