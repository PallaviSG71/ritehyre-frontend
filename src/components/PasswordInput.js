import { useState, useEffect } from "react";
import zxcvbn from "zxcvbn";
import Form from "react-bootstrap/Form";
import { FiEye, FiEyeOff } from "react-icons/fi";

function PasswordInput({ value, onChange, setValid }) {
  const [message, setMessage] = useState("");
  const [strengthLabel, setStrengthLabel] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!value) {
      setMessage("");
      setStrengthLabel("");
      setValid(false);
    }
  }, [value, setValid]);

  const validatePassword = (pwd) => {
    if (pwd.length < 12) {
      return "Password must be at least 12 characters long.";
    }

    if (pwd.length > 64) {
      return "Password must not exceed 64 characters.";
    }

    if (!/[A-Z]/.test(pwd)) {
      return "Password must include at least one uppercase letter.";
    }

    if (!/[a-z]/.test(pwd)) {
      return "Password must include at least one lowercase letter.";
    }

    if (!/[0-9]/.test(pwd)) {
      return "Password must include at least one number.";
    }

    if (!/[^A-Za-z0-9]/.test(pwd)) {
      return "Password must include at least one special character.";
    }

    if (/\s/.test(pwd)) {
      return "Password must not contain spaces.";
    }


    if (/(.)\1{2,}/.test(pwd)) {
      return "Password must not contain repeated characters.";
    }


    const sequences = [
      "0123", "1234", "2345", "3456", "4567", "5678", "6789",
      "abcd", "bcde", "cdef", "defg", "efgh"
    ];

    if (sequences.some(seq => pwd.toLowerCase().includes(seq))) {
      return "Password must not contain sequential characters.";
    }


    const weakWords = [
      "123456",
      "admin",
      "12345678",
      "123456789",
      "12345",
      "password",
      "Aa123456",
      "1234567890",
      "Pass@123",
      "admin123",
      "1234567",
      "123123",
      "111111",
      "12345678901",
      "P@ssw0rd",
      "Password",
      "Aa@123456",
      "admintelecom",
      "Admin@123",
      "112233",
      "qwerty",
      "abc123",
      "qwerty123",
      "1q2w3e4r",
      "asdfghjkl",
      "1234qwer",
      "sunshine",
      "football",
      "gin",
      "welcome",
      "login",
      "solo",
      "666666",
      "123abc",
      "********",
      "monkey",
      "dragon",
      "princess",
      "iloveyou",
      "1q2w3e4r5t",
      "1234567890!",
      "qwer1234",
      "asdfgh",
      "guest",
      "master",
      "user",
      "changeme",
      "letmein",
      "secret",
      "minecraft"
    ];

    if (weakWords.some(word => pwd.toLowerCase().includes(word))) {
      return "Password contains common or predictable words.";
    }

    return "";
  };

  const handleChange = (e) => {
    const pwd = e.target.value;
    onChange(pwd);

    const validationError = validatePassword(pwd);

    if (validationError) {
      setMessage(validationError);
      setStrengthLabel("");
      setValid(false);
      return;
    }

    const result = zxcvbn(pwd);


    if (result.score < 3) {
      setMessage("Password is too weak. Please create a stronger password.");
      setStrengthLabel("");
      setValid(false);
      return;
    }

    let label = result.score === 3 ? "Good" : "Strong";

    setMessage("");
    setStrengthLabel(`Password strength: ${label}`);
    setValid(true);
  };

  return (
    <>
      <div style={{ position: 'relative' }}>
        <Form.Control
          type={showPassword ? "text" : "password"}
          value={value}
          onChange={handleChange}
          placeholder="Enter a secure password"
          autoComplete="new-password"
          isInvalid={!!message}
          style={{ paddingRight: '42px' }}
        />
        <span
          onClick={() => setShowPassword(!showPassword)}
          style={{
            position: 'absolute',
            right: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            cursor: 'pointer',
            color: '#6c757d',
            zIndex: 5,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
        </span>
      </div>

      {strengthLabel && (
        <Form.Text className="text-success">
          {strengthLabel}
        </Form.Text>
      )}

      {message && (
        <Form.Text className="text-danger">
          {message}
        </Form.Text>
      )}
    </>
  );
}

export default PasswordInput;
