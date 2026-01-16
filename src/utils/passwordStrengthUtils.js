export const getPasswordStrength = (password) => {
    let strength = 0;


    if (password.length >= 8) strength += 20;
    if (/[A-Z]/.test(password)) strength += 20;
    if (/[a-z]/.test(password)) strength += 20;
    if (/[0-9]/.test(password)) strength += 20;
    if (/[@$!%*?&#]/.test(password)) strength += 20;
    return strength;
};


export const getStrengthBars = (strength) => {
    if (strength <= 20) return 1;
    if (strength <= 40) return 2;
    if (strength <= 60) return 3;
    if (strength <= 80) return 4;
    return 5;
};

export const getStrengthLabel = (strength) => {
    if (strength === 0) return ""
    if (strength <= 20) return "Very Weak"
    if (strength <= 40) return "Weak"
    if (strength <= 60) return "Medium"
    if (strength <= 80) return "Strong"
    return "Very Strong"
}

export const getStrengthColor = (strength) => {
    if (strength <= 20) return "#FF4D4F"
    if (strength <= 40) return "#FAAD14"
    if (strength <= 60) return "#FADB14"
    if (strength <= 80) return "#52C41A"
    return "#22C55E"
}

