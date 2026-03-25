-- 회원가입 후 비회원 리딩을 계정에 연결하는 RPC 함수
CREATE OR REPLACE FUNCTION link_readings_to_user(
  p_user_id UUID,
  p_device_fingerprint TEXT
)
RETURNS void AS $$
BEGIN
  UPDATE readings
  SET user_id = p_user_id
  WHERE device_fingerprint = p_device_fingerprint
    AND user_id IS NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
