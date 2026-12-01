-- Migration: 006_update_dummy_client_credentials.sql
-- Description: Simplify dummy client/dentist login emails and password (Password123*) for local testing
-- Created: 2026-12-01

UPDATE user
SET email = 'client1@gmail.com',
    password_hash = '$2a$10$kAk8Jd7B52Un/jHhLR.jzOI5Qy.WiA95DQSl8Yglp7cUaxzu0zNIi'
WHERE username = 'smiledental' OR email = 'client@smiledental.com';

UPDATE user
SET email = 'client2@gmail.com',
    password_hash = '$2a$10$kAk8Jd7B52Un/jHhLR.jzOI5Qy.WiA95DQSl8Yglp7cUaxzu0zNIi'
WHERE username = 'dentist_maria' OR email = 'dentist@hjmclinic.com';
