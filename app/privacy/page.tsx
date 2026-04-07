import Link from 'next/link';

const POLICY_HTML = `<div><strong><span style="font-size: 26px;">PRIVACY NOTICE</span></strong></div><div><span style="color: rgb(127, 127, 127);"><strong><span style="font-size: 15px;">Last updated April 07, 2026</span></strong></span></div><div><br></div><div style="line-height: 1.5;"><span style="color: rgb(89, 89, 89); font-size: 15px;">This Privacy Notice for <strong>Paply LTD</strong> ('we', 'us', or 'our'), describes how and why we might access, collect, store, use, and/or share ('process') your personal information when you use our services ('Services'), including when you:</span></div><ul><li style="line-height: 1.5; color: rgb(89, 89, 89); font-size: 15px;">Visit our website at <a href="https://paply.io" style="color: rgb(0, 58, 250);">https://paply.io</a> or any website of ours that links to this Privacy Notice</li><li style="line-height: 1.5; color: rgb(89, 89, 89); font-size: 15px;">Engage with us in other related ways, including any marketing or events</li></ul><div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><strong>Questions or concerns?</strong> Reading this Privacy Notice will help you understand your privacy rights and choices. If you do not agree with our policies and practices, please do not use our Services. If you still have any questions or concerns, please contact us at <a href="mailto:Hello@paply.com" style="color: rgb(0, 58, 250);">Hello@paply.com</a>.</span></div>

<div style="line-height: 1.5;"><br></div><h2 style="font-size: 19px;">SUMMARY OF KEY POINTS</h2>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><strong>What personal information do we process?</strong> When you visit, use, or navigate our Services, we may process personal information depending on how you interact with us and the Services, the choices you make, and the products and features you use.</span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><strong>Do we process any sensitive personal information?</strong> We may process sensitive personal information when necessary with your consent or as otherwise permitted by applicable law.</span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><strong>Do we collect any information from third parties?</strong> We do not collect any information from third parties.</span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><strong>How do we process your information?</strong> We process your information to provide, improve, and administer our Services, communicate with you, for security and fraud prevention, and to comply with law.</span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><strong>How do we keep your information safe?</strong> We have adequate organisational and technical processes and procedures in place to protect your personal information.</span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><strong>How do you exercise your rights?</strong> Submit a <a href="https://app.termly.io/dsar/795e90a9-33f9-4263-8eca-d1595e202b78" target="_blank" style="color: rgb(0, 58, 250);">data subject access request</a> or contact us at <a href="mailto:Jack@paply.io" style="color: rgb(0, 58, 250);">Jack@paply.io</a>.</span></div>

<div style="line-height: 1.5;"><br></div><h2 style="font-size: 19px;">TABLE OF CONTENTS</h2>
<div style="font-size: 15px; line-height: 2;">
  <div><a href="#infocollect" style="color: rgb(0, 58, 250);">1. WHAT INFORMATION DO WE COLLECT?</a></div>
  <div><a href="#infouse" style="color: rgb(0, 58, 250);">2. HOW DO WE PROCESS YOUR INFORMATION?</a></div>
  <div><a href="#legalbases" style="color: rgb(0, 58, 250);">3. WHAT LEGAL BASES DO WE RELY ON TO PROCESS YOUR PERSONAL INFORMATION?</a></div>
  <div><a href="#whoshare" style="color: rgb(0, 58, 250);">4. WHEN AND WITH WHOM DO WE SHARE YOUR PERSONAL INFORMATION?</a></div>
  <div><a href="#cookies" style="color: rgb(0, 58, 250);">5. DO WE USE COOKIES AND OTHER TRACKING TECHNOLOGIES?</a></div>
  <div><a href="#ai" style="color: rgb(0, 58, 250);">6. DO WE OFFER ARTIFICIAL INTELLIGENCE-BASED PRODUCTS?</a></div>
  <div><a href="#inforetain" style="color: rgb(0, 58, 250);">7. HOW LONG DO WE KEEP YOUR INFORMATION?</a></div>
  <div><a href="#infosafe" style="color: rgb(0, 58, 250);">8. HOW DO WE KEEP YOUR INFORMATION SAFE?</a></div>
  <div><a href="#infominors" style="color: rgb(0, 58, 250);">9. DO WE COLLECT INFORMATION FROM MINORS?</a></div>
  <div><a href="#privacyrights" style="color: rgb(0, 58, 250);">10. WHAT ARE YOUR PRIVACY RIGHTS?</a></div>
  <div><a href="#DNT" style="color: rgb(0, 58, 250);">11. CONTROLS FOR DO-NOT-TRACK FEATURES</a></div>
  <div><a href="#policyupdates" style="color: rgb(0, 58, 250);">12. DO WE MAKE UPDATES TO THIS NOTICE?</a></div>
  <div><a href="#contact" style="color: rgb(0, 58, 250);">13. HOW CAN YOU CONTACT US ABOUT THIS NOTICE?</a></div>
  <div><a href="#request" style="color: rgb(0, 58, 250);">14. HOW CAN YOU REVIEW, UPDATE, OR DELETE THE DATA WE COLLECT FROM YOU?</a></div>
</div>

<div style="line-height: 1.5;"><br></div>
<h2 id="infocollect" style="font-size: 19px;">1. WHAT INFORMATION DO WE COLLECT?</h2>
<h3 style="font-size: 17px;">Personal information you disclose to us</h3>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><em><strong>In Short:</strong> We collect personal information that you provide to us.</em></span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);">We collect personal information that you voluntarily provide to us when you express an interest in obtaining information about us or our products and Services, when you participate in activities on the Services, or otherwise when you contact us.</span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><strong>Personal Information Provided by You.</strong> The personal information we collect may include: names, email addresses, phone numbers, mailing addresses, job titles, contact preferences, contact or authentication data.</span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><strong>Sensitive Information.</strong> When necessary, with your consent or as otherwise permitted by applicable law, we process financial data.</span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><strong>Payment Data.</strong> We may collect data necessary to process your payment. All payment data is handled and stored by <strong>Stripe</strong>. You may find their privacy notice at <a href="https://stripe.com/en-gb/privacy" style="color: rgb(0, 58, 250);">https://stripe.com/en-gb/privacy</a>.</span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);">All personal information that you provide to us must be true, complete, and accurate, and you must notify us of any changes to such personal information.</span></div>

<h3 style="font-size: 17px;">Information automatically collected</h3>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><em><strong>In Short:</strong> Some information — such as your IP address and/or browser and device characteristics — is collected automatically when you visit our Services.</em></span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);">We automatically collect certain information when you visit, use, or navigate the Services. This information does not reveal your specific identity but may include device and usage information, IP address, browser and device characteristics, operating system, language preferences, referring URLs, and other technical information. Like many businesses, we also collect information through cookies and similar technologies.</span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);">The information we collect includes: <em>Log and Usage Data</em> (IP address, device info, activity in the Services); <em>Device Data</em> (computer, phone, or tablet information); <em>Location Data</em> (device location based on IP address).</span></div>

<h3 style="font-size: 17px;">Google API</h3>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);">Our use of information received from Google APIs will adhere to <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" style="color: rgb(0, 58, 250);">Google API Services User Data Policy</a>, including the <a href="https://developers.google.com/terms/api-services-user-data-policy#limited-use" target="_blank" style="color: rgb(0, 58, 250);">Limited Use requirements</a>.</span></div>

<div style="line-height: 1.5;"><br></div>
<h2 id="infouse" style="font-size: 19px;">2. HOW DO WE PROCESS YOUR INFORMATION?</h2>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><em><strong>In Short:</strong> We process your information to provide, improve, and administer our Services, communicate with you, for security and fraud prevention, and to comply with law.</em></span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><strong>We process your personal information for a variety of reasons, including:</strong></span></div>
<ul style="font-size: 15px; color: rgb(89, 89, 89); line-height: 1.8;">
  <li><strong>To deliver and facilitate delivery of services to the user.</strong> We may process your information to provide you with the requested service.</li>
  <li><strong>To respond to user inquiries/offer support to users.</strong> We may process your information to respond to your inquiries and solve any potential issues.</li>
  <li><strong>To enable user-to-user communications.</strong> We may process your information if you choose to use any of our offerings that allow for communication with another user.</li>
  <li><strong>To save or protect an individual's vital interest.</strong> We may process your information when necessary to save or protect an individual's vital interest, such as to prevent harm.</li>
</ul>

<div style="line-height: 1.5;"><br></div>
<h2 id="legalbases" style="font-size: 19px;">3. WHAT LEGAL BASES DO WE RELY ON TO PROCESS YOUR INFORMATION?</h2>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><em><strong>In Short:</strong> We only process your personal information when we believe it is necessary and we have a valid legal reason to do so under applicable law.</em></span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);">The General Data Protection Regulation (GDPR) and UK GDPR require us to explain the valid legal bases we rely on. We may rely on:</span></div>
<ul style="font-size: 15px; color: rgb(89, 89, 89); line-height: 1.8;">
  <li><strong>Consent.</strong> We may process your information if you have given us permission for a specific purpose. You can withdraw your consent at any time.</li>
  <li><strong>Performance of a Contract.</strong> We may process your personal information when necessary to fulfil our contractual obligations to you.</li>
  <li><strong>Legal Obligations.</strong> We may process your information where necessary for compliance with our legal obligations.</li>
  <li><strong>Vital Interests.</strong> We may process your information where necessary to protect your vital interests or those of a third party.</li>
</ul>

<div style="line-height: 1.5;"><br></div>
<h2 id="whoshare" style="font-size: 19px;">4. WHEN AND WITH WHOM DO WE SHARE YOUR PERSONAL INFORMATION?</h2>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><em><strong>In Short:</strong> We may share information in specific situations and with specific categories of third parties.</em></span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);">The categories of third parties we may share personal information with include: AI Platforms, Affiliate Marketing Programs, Cloud Computing Services, Communication &amp; Collaboration Tools, Data Analytics Services, Data Storage Service Providers, Finance &amp; Accounting Tools, Government Entities, Payment Processors, Sales &amp; Marketing Tools, User Account Registration &amp; Authentication Services, Website Hosting Service Providers.</span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);">We may also need to share your personal information in the following situations:</span></div>
<ul style="font-size: 15px; color: rgb(89, 89, 89); line-height: 1.8;">
  <li><strong>Business Transfers.</strong> We may share or transfer your information in connection with any merger, sale of company assets, or acquisition.</li>
  <li><strong>Business Partners.</strong> We may share your information with our business partners to offer you certain products, services, or promotions.</li>
</ul>

<div style="line-height: 1.5;"><br></div>
<h2 id="cookies" style="font-size: 19px;">5. DO WE USE COOKIES AND OTHER TRACKING TECHNOLOGIES?</h2>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><em><strong>In Short:</strong> We may use cookies and other tracking technologies to collect and store your information.</em></span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);">We may use cookies and similar tracking technologies to gather information when you interact with our Services. We also permit third parties and service providers to use online tracking technologies for analytics and advertising purposes.</span></div><div style="line-height: 1.5;"><br></div>
<h3 style="font-size: 17px;">Google Analytics</h3>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);">We may share your information with Google Analytics to track and analyse the use of the Services, including Remarketing with Google Analytics, Google Display Network Impressions Reporting, and Google Analytics Demographics and Interests Reporting. To opt out, visit <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" style="color: rgb(0, 58, 250);">https://tools.google.com/dlpage/gaoptout</a>.</span></div>

<div style="line-height: 1.5;"><br></div>
<h2 id="ai" style="font-size: 19px;">6. DO WE OFFER ARTIFICIAL INTELLIGENCE-BASED PRODUCTS?</h2>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><em><strong>In Short:</strong> We offer products, features, or tools powered by artificial intelligence, machine learning, or similar technologies.</em></span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);">We provide AI Products through third-party service providers, including <strong>Anthropic</strong>. Your input, output, and personal information will be shared with and processed by these AI Service Providers. You must not use the AI Products in any way that violates the terms or policies of any AI Service Provider.</span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><strong>Our AI Products</strong> are designed for: AI bots, AI deployment, AI document generation, AI search.</span></div>

<div style="line-height: 1.5;"><br></div>
<h2 id="inforetain" style="font-size: 19px;">7. HOW LONG DO WE KEEP YOUR INFORMATION?</h2>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><em><strong>In Short:</strong> We keep your information for as long as necessary to fulfil the purposes outlined in this Privacy Notice unless otherwise required by law.</em></span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);">We will only keep your personal information for as long as necessary, unless a longer retention period is required by law. When we have no ongoing legitimate business need to process your personal information, we will either delete or anonymise it.</span></div>

<div style="line-height: 1.5;"><br></div>
<h2 id="infosafe" style="font-size: 19px;">8. HOW DO WE KEEP YOUR INFORMATION SAFE?</h2>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><em><strong>In Short:</strong> We aim to protect your personal information through a system of organisational and technical security measures.</em></span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);">We have implemented appropriate and reasonable technical and organisational security measures designed to protect the security of any personal information we process. However, no electronic transmission over the Internet can be guaranteed to be 100% secure. You should only access the Services within a secure environment.</span></div>

<div style="line-height: 1.5;"><br></div>
<h2 id="infominors" style="font-size: 19px;">9. DO WE COLLECT INFORMATION FROM MINORS?</h2>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><em><strong>In Short:</strong> We do not knowingly collect data from or market to children under 18 years of age.</em></span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);">We do not knowingly collect, solicit data from, or market to children under 18 years of age. If you become aware of any data we may have collected from children under age 18, please contact us at <a href="mailto:Jack@paply.io" style="color: rgb(0, 58, 250);">Jack@paply.io</a>.</span></div>

<div style="line-height: 1.5;"><br></div>
<h2 id="privacyrights" style="font-size: 19px;">10. WHAT ARE YOUR PRIVACY RIGHTS?</h2>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><em><strong>In Short:</strong> In some regions, such as the EEA, UK, and Switzerland, you have rights that allow you greater access to and control over your personal information.</em></span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);">In some regions, you have certain rights under applicable data protection laws including: (i) request access and obtain a copy of your personal information, (ii) request rectification or erasure, (iii) restrict the processing of your personal information, (iv) data portability, and (v) not to be subject to automated decision-making.</span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);">If you are located in the EEA or UK and you believe we are unlawfully processing your personal information, you have the right to complain to your <a href="https://ec.europa.eu/justice/data-protection/bodies/authorities/index_en.htm" target="_blank" style="color: rgb(0, 58, 250);">Member State data protection authority</a> or the <a href="https://ico.org.uk/make-a-complaint/data-protection-complaints/data-protection-complaints/" target="_blank" style="color: rgb(0, 58, 250);">UK data protection authority</a>.</span></div><div style="line-height: 1.5;"><br></div>
<div id="withdrawconsent" style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><strong><u>Withdrawing your consent:</u></strong> You have the right to withdraw your consent at any time by contacting us at <a href="mailto:Hello@paply.com" style="color: rgb(0, 58, 250);">Hello@paply.com</a>.</span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><strong><u>Opting out of marketing and promotional communications:</u></strong> You can unsubscribe at any time by replying 'STOP' or 'UNSUBSCRIBE' to SMS messages, or by contacting us using the details below.</span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);">If you have questions or comments about your privacy rights, email us at <a href="mailto:Hello@paply.com" style="color: rgb(0, 58, 250);">Hello@paply.com</a>.</span></div>

<div style="line-height: 1.5;"><br></div>
<h2 id="DNT" style="font-size: 19px;">11. CONTROLS FOR DO-NOT-TRACK FEATURES</h2>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);">Most web browsers include a Do-Not-Track ('DNT') feature. At this stage, no uniform technology standard for recognising and implementing DNT signals has been finalised. As such, we do not currently respond to DNT browser signals. If a standard for online tracking is adopted that we must follow in the future, we will inform you about that practice in a revised version of this Privacy Notice.</span></div>

<div style="line-height: 1.5;"><br></div>
<h2 id="policyupdates" style="font-size: 19px;">12. DO WE MAKE UPDATES TO THIS NOTICE?</h2>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);"><em><strong>In Short:</strong> Yes, we will update this notice as necessary to stay compliant with relevant laws.</em></span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);">We may update this Privacy Notice from time to time. The updated version will be indicated by an updated 'Revised' date at the top. We encourage you to review this Privacy Notice frequently.</span></div>

<div style="line-height: 1.5;"><br></div>
<h2 id="contact" style="font-size: 19px;">13. HOW CAN YOU CONTACT US ABOUT THIS NOTICE?</h2>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);">If you have questions or comments about this notice, you may contact our Data Protection Officer (DPO):</span></div><div style="line-height: 1.5;"><br></div>
<div style="line-height: 1.5; font-size: 15px; color: rgb(89, 89, 89);">
  <strong>Paply LTD</strong><br>
  Data Protection Officer<br>
  Email: <a href="mailto:Jack@paply.io" style="color: rgb(0, 58, 250);">Jack@paply.io</a><br>
  Phone: 07798646349
</div>

<div style="line-height: 1.5;"><br></div>
<h2 id="request" style="font-size: 19px;">14. HOW CAN YOU REVIEW, UPDATE, OR DELETE THE DATA WE COLLECT FROM YOU?</h2>
<div style="line-height: 1.5;"><span style="font-size: 15px; color: rgb(89, 89, 89);">You have the right to request access to the personal information we collect from you, correct inaccuracies, or delete your personal information. To request to review, update, or delete your personal information, please fill out and submit a <a href="https://app.termly.io/dsar/795e90a9-33f9-4263-8eca-d1595e202b78" target="_blank" style="color: rgb(0, 58, 250);">data subject access request</a>.</span></div>

<div style="line-height: 1.5;"><br></div><div style="line-height: 1.5; font-size: 13px; color: rgb(150, 150, 150);">This Privacy Policy was created using <a href="https://termly.io/products/privacy-policy-generator/" target="_blank" rel="noopener" style="color: rgb(0, 58, 250);">Termly's Privacy Policy Generator</a>.</div>`;

export default function PrivacyPage() {
  return (
    <div style={{ backgroundColor: "#ffffff", minHeight: "100vh" }}>
      {/* Nav */}
      <nav style={{ borderBottom: "1px solid #e5e7eb", padding: "0 16px", height: "60px", display: "flex", alignItems: "center", justifyContent: "space-between", backgroundColor: "#ffffff", position: "sticky", top: 0, zIndex: 50 }}>
        <Link href="/" style={{ fontWeight: "700", fontSize: "14px", color: "#111", textDecoration: "none", display: "flex", alignItems: "center", gap: "8px" }}>
          <svg width="28" height="28" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="8" fill="#FF4D3D" />
            <path d="M8 24V10h7c3.3 0 5.5 2 5.5 5s-2.2 5-5.5 5h-3v4H8zm4-8h2.8c1.3 0 2-.8 2-2s-.7-2-2-2H12v4z" fill="white" />
            <circle cx="22" cy="22" r="3" fill="white" fillOpacity="0.5" />
          </svg>
          Paply
        </Link>
        <Link href="/" style={{ fontSize: "13px", color: "#6b7280", textDecoration: "none" }}>← Back to Paply</Link>
      </nav>

      {/* Content */}
      <main style={{ maxWidth: "860px", margin: "0 auto", padding: "48px 24px 80px" }}>
        <div
          dangerouslySetInnerHTML={{ __html: POLICY_HTML }}
          style={{ fontFamily: "Arial, sans-serif" }}
        />
      </main>

      {/* Footer */}
      <footer style={{ borderTop: "1px solid #e5e7eb", padding: "24px 16px", textAlign: "center", backgroundColor: "#f9fafb" }}>
        <p style={{ fontSize: "13px", color: "#9ca3af" }}>© 2026 Paply Ltd · Registered in England &amp; Wales</p>
      </footer>
    </div>
  );
}
