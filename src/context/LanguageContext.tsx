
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
    "home": "Home",
    
    // Admin Dashboard
    "admin_dashboard": "Admin Dashboard",
    "start_election": "Start Election",
    "stop_election": "Stop Election",
    "election_in_progress": "Election in Progress",
    "election_not_started": "Election Not Started",
    "ongoing_elections": "Ongoing Elections",
    "political_parties": "Political Parties",
    "candidates": "Candidates",
    "voters": "Voters",
    "total_votes": "Total Votes",
    "voter_turnout": "Voter Turnout",
    "constituency": "Constituency",
    "current_status": "Current Status",
    "party_wise_votes": "Party-wise Votes",
    "recent_voting_activity": "Recent Voting Activity",
    "charts_and_stats": "Charts and Stats",
    "recent_activity": "Recent Activity",
    "active": "Active",
    "upcoming": "Upcoming",
    "completed": "Completed",
    "unknown_voter": "Unknown Voter",
    "unknown_candidate": "Unknown Candidate",
    "unknown_party": "Unknown Party",
    "voted_for": "voted for",
    "no_voting_activity": "No voting activity yet.",
    
    // Voter Dashboard
    "voter_dashboard": "Voter Dashboard",
    "cast_vote": "Cast Vote",
    "select_candidate": "Select the candidate you want to vote for",
    "casting_vote": "Casting Vote...",
    "vote_cast_success": "Vote cast successfully",
    "already_voted": "You have already voted",
    "election_not_active": "The election has not started yet",
    "wait_for_admin": "Please wait for the administrator to start the election.",
    "each_voter_once": "Each voter is only allowed to vote once.",
    "selected": "Selected",
    "voting_info": "Voting Information",
    "view_results": "View Results",
    "how_to_vote": "How to Vote",
    "your_vote": "Your Vote"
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
    "home": "होम",
    
    // Admin Dashboard
    "admin_dashboard": "प्रशासक डैशबोर्ड",
    "start_election": "मतदान शुरू करें",
    "stop_election": "मतदान बंद करें",
    "election_in_progress": "मतदान प्रगति पर है",
    "election_not_started": "मतदान शुरू नहीं हुआ है",
    "ongoing_elections": "चल रहे चुनाव",
    "political_parties": "राजनीतिक दल",
    "candidates": "उम्मीदवार",
    "voters": "मतदाता",
    "total_votes": "कुल वोट",
    "voter_turnout": "मतदाता भागीदारी",
    "constituency": "निर्वाचन क्षेत्र",
    "current_status": "वर्तमान स्थिति",
    "party_wise_votes": "दल-वार वोट",
    "recent_voting_activity": "हाल की मतदान गतिविधि",
    "charts_and_stats": "चार्ट और आंकड़े",
    "recent_activity": "हाल की गतिविधि",
    "active": "सक्रिय",
    "upcoming": "आगामी",
    "completed": "पूर्ण",
    "unknown_voter": "अज्ञात मतदाता",
    "unknown_candidate": "अज्ञात उम्मीदवार",
    "unknown_party": "अज्ञात दल",
    "voted_for": "ने वोट दिया",
    "no_voting_activity": "अभी तक कोई मतदान गतिविधि नहीं.",
    
    // Voter Dashboard
    "voter_dashboard": "मतदाता डैशबोर्ड",
    "cast_vote": "वोट डालें",
    "select_candidate": "जिस उम्मीदवार को आप वोट देना चाहते हैं उसे चुनें",
    "casting_vote": "वोट डाला जा रहा है...",
    "vote_cast_success": "वोट सफलतापूर्वक डाला गया",
    "already_voted": "आपने पहले ही वोट दिया है",
    "election_not_active": "चुनाव अभी शुरू नहीं हुआ है",
    "wait_for_admin": "कृपया प्रशासक द्वारा चुनाव शुरू करने की प्रतीक्षा करें.",
    "each_voter_once": "प्रत्येक मतदाता को केवल एक बार ही वोट देने की अनुमति है.",
    "selected": "चयनित",
    "voting_info": "मतदान जानकारी",
    "view_results": "परिणाम देखें",
    "how_to_vote": "वोट कैसे दें",
    "your_vote": "आपका वोट"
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
    "home": "होम",
    
    // Admin Dashboard
    "admin_dashboard": "प्रशासक डॅशबोर्ड",
    "start_election": "निवडणूक सुरू करा",
    "stop_election": "निवडणूक थांबवा",
    "election_in_progress": "निवडणूक प्रगतीपथावर आहे",
    "election_not_started": "निवडणूक अद्याप सुरू झाली नाही",
    "ongoing_elections": "चालू निवडणुका",
    "political_parties": "राजकीय पक्ष",
    "candidates": "उमेदवार",
    "voters": "मतदार",
    "total_votes": "एकूण मते",
    "voter_turnout": "मतदार उपस्थिती",
    "constituency": "मतदारसंघ",
    "current_status": "सध्याची स्थिती",
    "party_wise_votes": "पक्षनिहाय मते",
    "recent_voting_activity": "अलीकडील मतदान क्रियाकलाप",
    "charts_and_stats": "तक्ते आणि आकडेवारी",
    "recent_activity": "अलीकडील क्रियाकलाप",
    "active": "सक्रिय",
    "upcoming": "आगामी",
    "completed": "पूर्ण",
    "unknown_voter": "अज्ञात मतदार",
    "unknown_candidate": "अज्ञात उमेदवार",
    "unknown_party": "अज्ञात पक्ष",
    "voted_for": "यांना मत दिले",
    "no_voting_activity": "अद्याप कोणतीही मतदान क्रियाकलाप नाही.",
    
    // Voter Dashboard
    "voter_dashboard": "मतदार डॅशबोर्ड",
    "cast_vote": "मतदान करा",
    "select_candidate": "आपण ज्या उमेदवाराला मतदान करू इच्छिता त्याची निवड करा",
    "casting_vote": "मतदान केले जात आहे...",
    "vote_cast_success": "मतदान यशस्वीरित्या केले",
    "already_voted": "आपण आधीच मतदान केले आहे",
    "election_not_active": "निवडणूक अद्याप सुरू झालेली नाही",
    "wait_for_admin": "कृपया प्रशासकाने निवडणूक सुरू करण्याची प्रतीक्षा करा.",
    "each_voter_once": "प्रत्येक मतदाराला फक्त एकदाच मतदान करण्याची परवानगी आहे.",
    "selected": "निवडलेले",
    "voting_info": "मतदान माहिती",
    "view_results": "निकाल पहा",
    "how_to_vote": "मतदान कसे करावे",
    "your_vote": "तुमचे मतदान"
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
