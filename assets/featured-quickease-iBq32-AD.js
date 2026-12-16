const e=`\r
# Problem & Quality Strategy\r
\r
QuickEase 2.0 is an AI-powered study helper platform utilizing **Document-Grounded Generation (DGG)**. My role involved architecting a multi-layered validation framework to ensure educational integrity and LLM reliability.\r
\r
### Test Methodology\r
\r
I led the implementation of a hybrid testing approach to cover the full application lifecycle:\r
\r
- **Integration Testing:** Automated API validation using **Postman** and backend logic verification via **Jest**.\r
- **Manual Rigor:** Iterative test case design derived from the Project Charter, utilizing GitHub-hosted Markdown documentation for collaborative tracking.\r
- **Regression Suite:** A systematic **PASS/FAIL** template used during every deployment phase to prevent feature regression.\r
\r
---\r
\r
# Research-Led DGG AI Validation\r
\r
A critical component of this project was the comparative analysis of LLM performance within our DGG pipeline. We aimed to optimize for **Inference Quality** vs. **Cost Efficiency**.\r
\r
### Evaluation Framework\r
\r
We benchmarked **Gemini 2.5 Flash** and **Gemini 2.0 Flash** against **GPT-4o mini** (Baseline).\r
\r
1.  **Grounding:** 13 specialized PDF study materials acted as the static knowledge base.\r
2.  **Task Switching:** Architected a suitability logic where complex reasoning tasks routed to **2.5 Flash**, while lightweight processing utilized **2.0 Flash**.\r
3.  **AHP Analysis:** Utilized the **Analytic Hierarchy Process (AHP)** to quantify qualitative human ratings (based on educational rubrics) into weighted scores.\r
\r
### Key Findings & Performance Hierarchy\r
\r
Based on our AHP weighted calculations, the performance hierarchy for education-grounded tasks was validated as:\r
\r
> **Gemini 2.5 Flash (Winner)** > **GPT-4o mini** > **Gemini 2.0 Flash**\r
\r
This verification enabled us to implement a cost-optimized switching logic without compromising the accuracy of study notes and quiz generation.\r
\r
---\r
\r
# System Usability & Compliance\r
\r
Beyond the AI engine, our team conducted comprehensive usability testing using the **System Usability Scale (SUS)**.\r
\r
- **Result:** Achieved a score of **77.95**, categorizing the platform as "Acceptable/Good" under ISO/IEC 25010 standards.\r
- **Outcome:** Identified and resolved 4 critical UX bottlenecks in the AI-response feedback loop.\r
`;export{e as default};
