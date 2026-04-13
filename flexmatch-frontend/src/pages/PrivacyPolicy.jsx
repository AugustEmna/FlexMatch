import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useTheme } from "../contexts/ThemeContext";

export function PrivacyPolicy() {
  const { colors, isDark } = useTheme();
  const [expandedSections, setExpandedSections] = useState(new Set());

  const sections = [
    {
      id: "intro",
      title: "1. Introduction",
      content: `FlexMatch ("we," "us," "our," or "Company") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website and mobile application (the "Service"), as well as your rights with respect to your personal data.

Please read this Privacy Policy carefully. If you do not agree with our policies and practices, please do not use our Service.`
    },
    {
      id: "collection",
      title: "2. Information We Collect",
      content: `We collect information in various ways, including:

**A. Information You Provide Directly:**
- Account Registration: Name, email address, phone number, password, profile information, fitness goals, body measurements (weight, height)
- Gym Owner Information: Business name, gym address, phone number, bank account details for payments, gym capacity, services offered
- Booking Information: Class selections, payment method, booking history, cancellation notes
- Communications: Messages, inquiries, feedback, and support tickets

**B. Information Collected Automatically:**
- Device Information: IP address, browser type, operating system, device identifiers
- Usage Data: Pages visited, time spent on pages, bookings made, searches performed
- Location Data: GPS coordinates (with permission), city/region information
- Cookies and Tracking: Session data, preferences, analytics
- Payment Information: Transaction history, payment methods (processed securely)

**C. Information from Third Parties:**
- Payment Processors: Transaction verification, fraud detection
- Google Maps: Location services for gym discovery
- Social Media: If you link your account with social platforms`
    },
    {
      id: "usage",
      title: "3. How We Use Your Information",
      content: `We use the information we collect for the following purposes:

- **Service Delivery:** Creating and managing user accounts, processing bookings, and providing customer support
- **Payment Processing:** Processing payments through Flouci and other payment providers
- **Personalization:** Customizing your experience, recommending gyms and fitness classes based on preferences
- **Communication:** Sending transactional emails (booking confirmations, receipts), newsletters, and announcements
- **AI Analytics:** Training machine learning models for popular class recommendations, peak hours analysis, and revenue forecasting (done on aggregated, anonymized data)
- **Improvement:** Analyzing usage patterns to enhance features and fix bugs
- **Safety and Security:** Detecting fraud, preventing abuse, and protecting user accounts
- **Legal Compliance:** Meeting regulatory requirements in Tunisia and other jurisdictions
- **Marketing:** Sending promotional content (with opt-out capability)`
    },
    {
      id: "sharing",
      title: "4. Information Sharing and Disclosure",
      content: `We do not sell your personal data. However, we may share your information in these circumstances:

**A. Service Providers:**
- Payment processors (Flouci) for secure transaction handling
- Cloud hosting providers (MongoDB, hosting services)
- Email service providers for communications
- Analytics platforms to understand usage patterns

**B. Gym Owners and Staff:**
- Booking confirmations include your name and selected service
- Approved by you when making a reservation
- Only information relevant to your specific booking is shared

**C. Legal Requirements:**
- If required by law, court order, or government request
- To protect our legal rights and prevent unauthorized access
- To enforce our Terms of Service
- To protect the safety of our users

**D. Business Transfers:**
- In case of merger, acquisition, or sale of assets
- Your data would be transferred with notice and choice options`
    },
    {
      id: "security",
      title: "5. Data Security",
      content: `We implement comprehensive security measures to protect your personal data:

- **Encryption:** SSL/TLS encryption for all data in transit
- **Password Protection:** Bcryptjs hashing for password storage (minimum 12-round salt)
- **Database Security:** MongoDB with authentication controls
- **Access Controls:** Role-based access control (CLIENT, GYM_OWNER, ADMIN)
- **Regular Updates:** Maintaining up-to-date security patches
- **Monitoring:** Continuous monitoring for suspicious activity

While we employ strong security measures, no system is completely secure. We cannot guarantee absolute security of your data. You are responsible for maintaining the confidentiality of your login credentials.`
    },
    {
      id: "retention",
      title: "6. Data Retention",
      content: `We retain your personal information for as long as necessary to provide our services and fulfill the purposes outlined in this policy:

- **Account Data:** Retained while your account is active, plus 12 months after deletion
- **Booking Records:** Retained for 3 years (tax compliance and dispute resolution)
- **Payment Records:** Retained for 7 years (financial regulations)
- **Marketing Data:** Retained until you unsubscribe
- **Cookies:** Typically stored for 1 year unless you clear browser data

You may request deletion of your account and associated data at any time, subject to legal retention requirements.`
    },
    {
      id: "cookies",
      title: "7. Cookies and Tracking",
      content: `Our Service uses cookies and similar tracking technologies:

**A. Essential Cookies:**
- Session management (authentication)
- Security tokens
- User preferences (theme, language)

**B. Analytics Cookies:**
- Google Analytics for usage patterns
- Custom tracking for feature adoption
- Heatmap data for UI improvement

**C. Marketing Cookies:**
- Tracking conversions and user journeys
- Personalized recommendations

You can control cookie settings through your browser. Disabling cookies may limit functionality of the Service. We do not support "Do Not Track" signals but provide privacy controls.`
    },
    {
      id: "rights",
      title: "8. Your Privacy Rights",
      content: `You have the following rights regarding your personal data:

- **Right of Access:** Request a copy of all your personal data
- **Right to Rectification:** Correct inaccurate or incomplete data
- **Right to Erasure:** Request deletion of your data (right to be forgotten)
- **Right to Restrict Processing:** Limit how we use your data
- **Right to Data Portability:** Receive your data in a structured format
- **Right to Object:** Opt-out of marketing communications and certain processing
- **Right to Lodge Complaints:** File a complaint with data protection authorities

To exercise these rights, contact us at privacy@flexmatch.tn with your request details.`
    },
    {
      id: "children",
      title: "9. Children's Privacy",
      content: `FlexMatch is not intended for individuals under 18 years of age. We do not knowingly collect personal data from children under 18. If we become aware that a child under 18 has provided us with personal data, we will delete such information immediately.

Parents or guardians who believe their child has provided information to FlexMatch should contact us immediately at privacy@flexmatch.tn.`
    },
    {
      id: "international",
      title: "10. International Data Transfers",
      content: `FlexMatch is based in Tunisia. Your data may be transferred to, stored in, and processed in Tunisia or other countries where we operate. These countries may have data protection laws different from your jurisdiction.

By using FlexMatch, you consent to the transfer of your information to countries outside your country of residence, which may have different data protection rules.`
    },
    {
      id: "thirdparty",
      title: "11. Third-Party Links",
      content: `Our Service may contain links to third-party websites and applications that are not operated by FlexMatch. This Privacy Policy does not apply to third-party services, and we are not responsible for their privacy practices.

We recommend reviewing the privacy policies of any third-party services before providing your personal information. Examples include:
- Google Maps (location services)
- Flouci (payment processing)
- Social media platforms (if you link accounts)`
    },
    {
      id: "updates",
      title: "12. Updates to This Privacy Policy",
      content: `We may update this Privacy Policy from time to time to reflect changes in our practices, technology, legal requirements, or other factors. We will notify you of material changes by:

- Updating the "Last Updated" date at the bottom of this policy
- Sending you an email notification
- Displaying a prominent notice on our website

Your continued use of FlexMatch after changes become effective constitutes your acceptance of the updated Privacy Policy.`
    },
    {
      id: "contact",
      title: "13. Contact Us",
      content: `If you have questions, concerns, or requests regarding this Privacy Policy or our privacy practices, please contact us:

**FlexMatch Privacy Team**
Email: privacy@flexmatch.tn
Address: Tunis, Tunisia
Phone: +216 (70) 123-456

**Data Protection Officer**
Email: dpo@flexmatch.tn

Response Time: We aim to respond to all privacy inquiries within 14 business days.

For unresolved complaints, you may also contact the Tunisian data protection authority.`
    }
  ];

  const toggleSection = (id) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedSections(newExpanded);
  };

  return (
    <div style={{ background: isDark ? "#0F0F0F" : "#FFFFFF", minHeight: "100vh" }}>
      {/* Header */}
      <div
        style={{
          background: isDark ?
            "linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)" :
            "linear-gradient(135deg, #f5f5f5 0%, #e8e8e8 100%)",
          borderBottom: `1px solid ${isDark ? "#2E2E2E" : "#ddd"}`,
          padding: "60px 20px",
          textAlign: "center"
        }}
      >
        <h1 style={{
          fontSize: "42px",
          fontWeight: "700",
          color: colors.primary || "#E3000F",
          marginBottom: "12px"
        }}>
          Privacy Policy
        </h1>
        <p style={{
          fontSize: "16px",
          color: isDark ? "#A0A0A0" : "#666",
          marginBottom: "0"
        }}>
          Last Updated: April 7, 2026
        </p>
      </div>

      {/* Content */}
      <div style={{
        maxWidth: "900px",
        margin: "0 auto",
        padding: "0 20px 60px 20px"
      }}>
        {sections.map(section => (
          <div key={section.id} style={{
            marginBottom: "16px",
            border: `1px solid ${isDark ? "#2E2E2E" : "#ddd"}`,
            borderRadius: "8px",
            overflow: "hidden"
          }}>
            {/* Section Header */}
            <button
              onClick={() => toggleSection(section.id)}
              style={{
                width: "100%",
                padding: "20px",
                background: isDark ? "#1A1A1A" : "#F9F9F9",
                border: "none",
                cursor: "pointer",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                transition: "background 0.2s",
                borderBottom: expandedSections.has(section.id) ?
                  `2px solid ${colors.primary || "#E3000F"}` :
                  "none"
              }}
              onMouseEnter={(e) => !expandedSections.has(section.id) && (e.currentTarget.style.background = isDark ? "#242424" : "#f0f0f0")}
              onMouseLeave={(e) => !expandedSections.has(section.id) && (e.currentTarget.style.background = isDark ? "#1A1A1A" : "#F9F9F9")}
            >
              <h3 style={{
                fontSize: "16px",
                fontWeight: "600",
                color: isDark ? "#FFF" : "#000",
                margin: "0"
              }}>
                {section.title}
              </h3>
              {expandedSections.has(section.id) ?
                <ChevronUp size={20} color={colors.primary || "#E3000F"} /> :
                <ChevronDown size={20} color={isDark ? "#A0A0A0" : "#666"} />
              }
            </button>

            {/* Section Content */}
            {expandedSections.has(section.id) && (
              <div style={{
                padding: "20px",
                background: isDark ? "#0F0F0F" : "#FFFFFF",
                borderTop: `1px solid ${isDark ? "#2E2E2E" : "#ddd"}`
              }}>
                {section.content.split('\n\n').map((paragraph, idx) => (
                  <div key={idx} style={{ marginBottom: "16px", lineHeight: "1.6" }}>
                    {paragraph.split('\n').map((line, lineIdx) => (
                      <div
                        key={lineIdx}
                        style={{
                          color: isDark ? "#D0D0D0" : "#333",
                          fontSize: "14px",
                          fontWeight: line.startsWith('**') && line.endsWith('**') ? "600" : "400",
                          marginBottom: line ? "8px" : "0"
                        }}
                      >
                        {line.replace(/\*\*/g, '')}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Footer Note */}
      <div style={{
        background: isDark ? "#1A1A1A" : "#F9F9F9",
        borderTop: `1px solid ${isDark ? "#2E2E2E" : "#ddd"}`,
        padding: "40px 20px",
        textAlign: "center"
      }}>
        <p style={{
          maxWidth: "900px",
          margin: "0 auto",
          color: isDark ? "#A0A0A0" : "#666",
          fontSize: "14px",
          lineHeight: "1.6"
        }}>
          By using FlexMatch, you acknowledge that you have read and understood this Privacy Policy.
          Your privacy is important to us. If you have any questions or concerns, please contact our Privacy Team at{" "}
          <span style={{ color: colors.primary || "#E3000F", fontWeight: "600" }}>
            privacy@flexmatch.tn
          </span>
        </p>
      </div>
    </div>
  );
}
