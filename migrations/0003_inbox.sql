ALTER TABLE shipsite_contact_messages RENAME TO legacy_inbox;
CREATE TABLE shipsite_contact_messages(id TEXT PRIMARY KEY,path TEXT NOT NULL,payload TEXT NOT NULL,created_at TEXT NOT NULL);
INSERT INTO shipsite_contact_messages SELECT id,'/contact/',json_object('name',name,'email',email,'subject',subject,'message',message),coalesce(strftime('%Y-%m-%dT%H:%M:%SZ',created_at,'unixepoch'),cast(created_at as text)) FROM legacy_inbox;
DROP TABLE legacy_inbox;
CREATE INDEX contact_inbox_order ON shipsite_contact_messages(created_at DESC);
