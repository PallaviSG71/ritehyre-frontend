import React, { useState } from 'react';

/**
 * @param {number} length - Number of OTP digits (default: 6)
 * @param {function} onComplete - Callback when all digits are filled, receives the complete OTP string
 * @param {function} onChange - Callback on any change, receives the current OTP string
 */
function OtpInput({ length = 6, onComplete, onChange }) {
    const [otpDigits, setOtpDigits] = useState(Array(length).fill(""));

    const handleOtpChange = (index, value) => {
        if (value.length > 1) {
            value = value.slice(-1);
        }
        if (value && !/^\d$/.test(value)) {
            return;
        }

        const newOtpDigits = [...otpDigits];
        newOtpDigits[index] = value;
        setOtpDigits(newOtpDigits);

        const otpString = newOtpDigits.join("");
        if (onChange) {
            onChange(otpString);
        }

        if (value && index < length - 1) {
            const nextInput = document.getElementById(`otp-input-${index + 1}`);
            if (nextInput) {
                nextInput.focus();
            }
        }

        if (newOtpDigits.every(d => d !== "") && onComplete) {
            onComplete(otpString);
        }
    };

    const handleOtpKeyDown = (index, e) => {
        if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
            const prevInput = document.getElementById(`otp-input-${index - 1}`);
            if (prevInput) {
                prevInput.focus();
            }
        }
    };

    const handleOtpPaste = (e) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData("text").slice(0, length);
        if (/^\d+$/.test(pastedData)) {
            const newOtpDigits = [...otpDigits];
            for (let i = 0; i < pastedData.length && i < length; i++) {
                newOtpDigits[i] = pastedData[i];
            }
            setOtpDigits(newOtpDigits);

            const otpString = newOtpDigits.join("");
            if (onChange) {
                onChange(otpString);
            }

            const focusIndex = Math.min(pastedData.length - 1, length - 1);
            const input = document.getElementById(`otp-input-${focusIndex}`);
            if (input) {
                input.focus();
            }

            if (newOtpDigits.every(d => d !== "") && onComplete) {
                onComplete(otpString);
            }
        }
    };

    const inputStyle = (digit) => ({
        width: "50px",
        height: "55px",
        textAlign: "center",
        fontSize: "24px",
        fontWeight: "600",
        border: digit ? "2px solid #0d6efd" : "2px solid #dee2e6",
        borderRadius: "12px",
        outline: "none",
        transition: "all 0.2s ease",
        backgroundColor: digit ? "#f8f9ff" : "#fff",
    });

    return (
        <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
            {otpDigits.map((digit, index) => (
                <input
                    key={index}
                    id={`otp-input-${index}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    onPaste={handleOtpPaste}
                    style={inputStyle(digit)}
                    onFocus={(e) => {
                        e.target.style.borderColor = "#0d6efd";
                        e.target.style.boxShadow = "0 0 0 3px rgba(13, 110, 253, 0.15)";
                    }}
                    onBlur={(e) => {
                        e.target.style.borderColor = digit ? "#0d6efd" : "#dee2e6";
                        e.target.style.boxShadow = "none";
                    }}
                />
            ))}
        </div>
    );
}

export default OtpInput;
