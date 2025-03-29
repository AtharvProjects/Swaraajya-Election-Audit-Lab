
import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';

type LanguageType = 'english' | 'hindi' | 'marathi';

interface LanguageContextType {
  language: LanguageType;
  setLanguage: (language: LanguageType) => void;
  translations: Record<string, Record<string, string>>;
  t: (key: string) => string;
}

const translations = {
  english: {
    // Common
    "select_language": "Select Language",
    "login": "Login",
    "admin_login": "Admin Login",
    "voter_login": "Voter Login",
    "phone_number": "Phone Number",
    "enter_phone": "Enter your phone number",
    "send_otp": "Send Verification Code",
    "verification_code": "Verification Code",
    "verify_login": "Verify & Login",
    "back_to_phone": "Back to Phone Entry",
    "otp_sent": "A verification code has been sent to",
    "invalid_otp": "The verification code you entered is incorrect",
    "login_success": "Login successful!",
    "aadhaar_number": "Aadhaar Number",
    "enter_aadhaar": "Enter your 12-digit Aadhaar number",
    "testing_note": "For testing:",
  },
  hindi: {
    // Common
    "select_language": "भाषा चुनें",
    "login": "लॉगिन",
    "admin_login": "प्रशासक लॉगिन",
    "voter_login": "मतदाता लॉगिन",
    "phone_number": "फोन नंबर",
    "enter_phone": "अपना फोन नंबर दर्ज करें",
    "send_otp": "सत्यापन कोड भेजें",
    "verification_code": "सत्यापन कोड",
    "verify_login": "सत्यापित करें और लॉगिन करें",
    "back_to_phone": "फोन नंबर पर वापस जाएं",
    "otp_sent": "सत्यापन कोड भेज दिया गया है",
    "invalid_otp": "आपका दर्ज किया गया सत्यापन कोड गलत है",
    "login_success": "लॉगिन सफल!",
    "aadhaar_number": "आधार नंबर",
    "enter_aadhaar": "अपना 12 अंकों का आधार नंबर दर्ज करें",
    "testing_note": "परीक्षण के लिए:",
  },
  marathi: {
    // Common
    "select_language": "भाषा निवडा",
    "login": "लॉगिन",
    "admin_login": "प्रशासक लॉगिन",
    "voter_login": "मतदार लॉगिन",
    "phone_number": "फोन नंबर",
    "enter_phone": "आपला फोन नंबर टाका",
    "send_otp": "सत्यापन कोड पाठवा",
    "verification_code": "सत्यापन कोड",
    "verify_login": "सत्यापित करा आणि लॉगिन करा",
    "back_to_phone": "फोन नंबर पृष्ठावर परत जा",
    "otp_sent": "सत्यापन कोड पाठवला गेला आहे",
    "invalid_otp": "आपण प्रविष्ट केलेला सत्यापन कोड चुकीचा आहे",
    "login_success": "लॉगिन यशस्वी!",
    "aadhaar_number": "आधार क्रमांक",
    "enter_aadhaar": "आपला 12 अंकी आधार क्रमांक टाका",
    "testing_note": "चाचणीसाठी:",
  }
};

const LanguageContext = createContext<LanguageContextType>({
  language: 'english',
  setLanguage: () => {},
  translations,
  t: () => '',
});

export const useLanguage = () => useContext(LanguageContext);

export const LanguageProvider: React.FC<{children: ReactNode}> = ({ children }) => {
  const [language, setLanguageState] = useState<LanguageType>(() => {
    // Try to get saved language from localStorage
    const savedLanguage = localStorage.getItem('language');
    return (savedLanguage as LanguageType) || 'english';
  });

  // Save language preference to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const setLanguage = (newLanguage: LanguageType) => {
    setLanguageState(newLanguage);
  };

  // Translate function
  const t = (key: string) => {
    return translations[language][key] || translations.english[key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, translations, t }}>
      {children}
    </LanguageContext.Provider>
  );
};
