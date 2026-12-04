export const dictEn: Record<string, string> = {
  "nav.home": "Home",
  "nav.upload": "Upload",
  "nav.learn": "Learn",
  "nav.about": "About",
  "nav.pitch": "Pitch",
  "nav.language": "Language",
  "lang.en": "EN",
  "lang.hant": "繁中",
  "lang.hans": "簡中",

  "footer.important": "Important",
  "footer.permanent":
    "Permanent notice: LungLens is for education only. It does not diagnose disease, interpret your scan as a clinician would, or replace advice from your doctor or radiologist.",
  "footer.extra":
    "LungLens does not replace professional medical judgment. For emergencies, call your local emergency number. Imaging interpretation belongs to your licensed care team.",
  "footer.copy": "Educational use only",

  "landing.hero.badge": "Chest X-ray education companion",
  "landing.hero.title": "Understand Your Chest X-Ray",
  "landing.hero.subtitle":
    "Already have your X-ray results? Let us help you learn what you're looking at.",
  "landing.hero.ctaUpload": "Upload Your X-Ray",
  "landing.hero.ctaLearn": "Learn about chest X-rays",
  "landing.hero.trust": "Your images are not stored after analysis",

  "landing.how.title": "How it works",
  "landing.how.subtitle":
    "Three calm steps from your clinic's imaging to clearer understanding.",
  "landing.how.step1.title": "Visit your doctor & get your X-ray",
  "landing.how.step1.body":
    "Obtain your imaging through normal care-after a checkup, visit, or follow-up.",
  "landing.how.step2.title": "Upload your image for educational analysis",
  "landing.how.step2.body":
    "Bring your JPEG or PNG here for anatomy context and plain-language guidance-not a diagnosis.",
  "landing.how.step3.title": "Understand your results & ask smarter questions",
  "landing.how.step3.body":
    "Explore what you're seeing and take better questions back to your clinician.",
  "landing.how.step": "Step",

  "landing.expect.title": "Set expectations",
  "landing.expect.subtitle":
    "A clear line between education and medical decision-making.",
  "landing.expect.does": "What this tool does",
  "landing.expect.not": "What this tool does not do",
  "landing.expect.does.1": "Explain anatomy and common terms in plain language",
  "landing.expect.does.2":
    "Show where an educational model focuses attention on your image",
  "landing.expect.does.3":
    "Suggest questions you might ask your doctor or radiology team",
  "landing.expect.does.4":
    "Support health literacy after you already have imaging from care",
  "landing.expect.not.1": "Diagnose pneumonia, cancer, or any condition",
  "landing.expect.not.2": "Replace a radiologist or your treating clinician",
  "landing.expect.not.3":
    "Tell you whether you need treatment or emergency care",
  "landing.expect.not.4":
    "Guarantee completeness or accuracy of any automated output",

  "landing.explore.aria": "More about LungLens",
  "landing.disclaimer.title": "Medical disclaimer",
  "landing.disclaimer.p1":
    "LungLens is an educational health-literacy tool only. It is not a medical device and does not provide a diagnosis, prognosis, or treatment advice. Always follow the guidance of a qualified healthcare professional and your official radiology report.",
  "landing.disclaimer.p2":
    "If you have chest pain, trouble breathing, fever, or other concerning symptoms, seek appropriate medical care rather than relying on this website.",

  "upload.title": "Upload your X-ray",
  "upload.subtitle": "Upload your chest X-ray to begin the analysis pipeline.",
  "upload.step1": "Doctor gate",
  "upload.step2": "Privacy",
  "upload.step3": "Upload",
  "upload.step4": "Questionnaire",
  "upload.gate.title":
    "Has a doctor already reviewed your chest X-ray?",
  "upload.gate.desc":
    "We'll tailor disclaimers based on your answer. This app does not replace medical care.",
  "upload.gate.yes": "Yes",
  "upload.gate.no": "No",
  "upload.gate.warnTitle": "We recommend seeing a clinician first",
  "upload.gate.warnBody":
    "We recommend consulting a doctor first. This tool helps you UNDERSTAND results, not replace professional diagnosis.",
  "upload.gate.findDoctor": "Find a doctor near me",
  "upload.gate.continue": "Continue to learn anyway",

  "upload.privacy.title": "Privacy & purpose",
  "upload.privacy.desc":
    "Your image is sent to our secure API for educational analysis only. It is processed in memory and not stored on our servers afterward. We don't use it for advertising.",
  "upload.privacy.ack":
    "I understand this is educational, not diagnostic. I will not use LungLens to decide whether I need treatment or emergency care.",
  "upload.privacy.next": "Continue to upload",

  "upload.dicom.title": "Supported image formats",
  "upload.dicom.desc":
    "Upload JPEG, PNG, or WEBP files. Maximum file size: 10MB.",
  "upload.drop.prompt": "Drag & drop your chest X-ray",
  "upload.drop.note": "JPEG, PNG, or WEBP - up to 10MB",
  "upload.preview": "Preview",
  "upload.preview.noInline":
    "Preview unavailable for this file in the browser.",
  "upload.preview.noType": "No image preview for this file type.",
  "upload.analyze": "Analyze",
  "upload.pipeline.init": "Starting AI analysis (first run may take a few minutes)...",
  "upload.pipeline.model1": "Running Model 1 (ResNet-50) pattern matching...",
  "upload.pipeline.model2": "Running Model 6 (Chronic Lung Risk / COPD) from your questionnaire…",
  "upload.pipeline.model3": "Applying Model 3 (DenseNet-121) visual interpretability...",
  "upload.pipeline.model4": "Engaging Model 4 (Swin Transformer) deep analysis...",
  "upload.pipeline.model5": "Validating consensus with Model 5 (DenseNet-121)...",
  "upload.pipeline.gemini": "Consulting Gemini AI for clinical education summary...",
  "upload.pipeline.finalize": "Finalizing personalized report...",
  "upload.pipeline.progressLabel": "Analysis progress",
  "upload.analyzing":
    "Our AI is studying your X-ray... (usually takes 5-10 seconds)",
  "upload.fileError.type": "Use JPEG, PNG, or WEBP.",
  "upload.fileError.size": "File is larger than 10MB.",

  "densenet.confidence": "Confidence",
  "densenet.probabilities": "Class probabilities",
  "densenet.label.covid": "COVID-19",
  "densenet.label.normal": "Normal",
  "densenet.label.pneumonia": "Pneumonia",
  "densenet.original": "Original image",
  "densenet.gradcam.sectionTitle": "Visualization",
  "densenet.model3Attention.title": "Model 3 — DenseNet-121 Attention",
  "densenet.gradcam.label": "Grad-CAM overlay",
  "densenet.gradcam.caption": "Highlighted regions show where the model focused",
  "densenet.gradcam.unavailable":
    "Grad-CAM overlay was not returned for this run (class probabilities above are still shown).",
  "densenet.alt.preview": "Uploaded chest X-ray preview",
  "densenet.alt.gradcam": "DenseNet-121 Grad-CAM overlay",
  "densenet.caption.modelInputCrop":
    "Same 224×224 center crop fed to DenseNet-121 (matches Grad-CAM framing).",
  "densenet.caption.fullUploadPreview":
    "Full upload preview. Framing may differ from the 224×224 model input and Grad-CAM.",
  "densenet.gradcam.captionAligned": "Same center crop and size as the image on the left.",

  "upload.q.title": "Clinical questionnaire",
  "upload.q.subtitle":
    "Because findings were positive, please answer a few questions to generate contextual risk guidance.",
  "upload.q.age": "Age",
  "upload.q.fever": "Fever",
  "upload.q.coughDays": "Cough duration (days)",
  "upload.q.smoking": "Smoking status",
  "upload.q.breathing": "Breathing difficulty",
  "upload.q.never": "Never",
  "upload.q.former": "Former",
  "upload.q.current": "Current",
  "upload.q.none": "None",
  "upload.q.mild": "Mild",
  "upload.q.severe": "Severe",
  "upload.q.submit": "Generate final report",
  "upload.q.generating": "Generating report...",
  "upload.modeConfiguredTitle": "Analysis connection",
  "upload.modeConfigured.api": "Configured to call backend API (final run mode depends on backend provenance).",
  "upload.geminiOptional.label": "Gemini API key (optional, for AI clinical summary)",
  "upload.geminiOptional.help":
    "Optional. Stored only in this browser. Validated when you submit this form, then sent with your answers as gemini_api_key. LungLens servers do not retain it.",
  "upload.geminiOptional.placeholder": "Paste your Google AI Studio key for BYOK",

  "results.loading": "Loading results...",
  "results.redirecting": "Redirecting to upload...",
  "results.title": "Your education report",
  "results.subtitle":
    "Explore your image, attention map, and anatomy-then bring questions to your care team.",
  "results.newUpload": "New upload",
  "results.exportPdf": "Export PDF",
  "results.exportingPdf": "Exporting PDF...",
  "results.exportPdfError": "Failed to export PDF. Please try again.",
  "results.pdfGeneratedAt": "Generated at",
  "results.pdfReportHeaderTitle": "LungLens Educational Report",
  "results.llmEducatorTitle": "AI Clinical Advisor",
  "results.llmAdvisorTitle": "AI Clinical Advisor",
  "results.llmAiGeneratedBadge": "AI Generated",
  "results.llmFailedHint":
    "When this appears, the backend usually could not complete the Gemini call (invalid key, quota, model error, or network). Confirm your key on the questionnaire step and check Google AI Studio.",
  "results.llmSkippedHint":
    "Optional: add a Gemini API key on the questionnaire step so the educator summary can run (BYOK).",
  "results.llmLocaleUnavailable": "No educator summary text was returned for this language.",
  "results.llmHowGeneratedTrigger": "How this summary was produced",
  "results.llmHowGeneratedBodyEn":
    "This section uses a large language model (LLM) on the server to turn model outputs and educational context into plain-language notes. It is for learning only: it does not diagnose disease, confirm that you are healthy, or replace your clinician or radiologist. Always discuss imaging with your care team.",
  "results.llmHowGeneratedBodyHant":
    "此區塊由伺服端的大型語言模型（LLM）將模型輸出與教育脈絡整理成較易讀的文字，僅供學習參考：不作疾病診斷、不保證身體狀況，也不能取代醫師或放射科醫師。影像判讀請務必與醫護團隊討論。",
  "results.llmHowGeneratedBodyHans":
    "此区块由服务器端的大型语言模型（LLM）将模型输出与教育语境整理成较易读的文字，仅供学习参考：不作疾病诊断、不保证身体状况，也不能替代医师或放射科医生。影像解读请务必与医护团队讨论。",
  "results.pdfSection.visualXray": "Visual X-Ray Analysis",
  "results.ensembleArchitecture.title": "View Ensemble Architecture Details",
  "results.ensembleArchitecture.colDisplayName": "Display Name",
  "results.ensembleArchitecture.colArchitecture": "Architecture",
  "results.ensembleArchitecture.colApiField": "API Field",
  "results.ensembleArchitecture.colTrainedBy": "Trained By",
  "results.pdfSection.clinicalAssessment": "Model 6 — Clinical Patient Assessment",
  "results.modelBadge.model1": "Model 1 ✓",
  "results.modelBadge.model2": "Model 2 ✓",
  "results.modelBadge.model3": "Model 3 ✓",
  "results.modelBadge.model4": "Model 4 ✓",
  "results.modelBadge.model5": "Model 5 ✓",
  "results.modelBadge.model6": "Model 6 ✓",
  "results.poweredBy.model1": "Powered by Model 1 (ResNet-50) • Trained by Casper",
  "results.poweredBy.model2": "Powered by Model 2 (ResNet-152V2) • Trained by Edward Choi",
  "results.model2Clinical.probabilitiesTitle": "COPD risk probabilities",
  "results.model2Clinical.labelHigh": "High COPD risk",
  "results.model2Clinical.labelLow": "Low COPD risk",
  "results.model2Clinical.unavailable":
    "Model 6 unavailable (complete the clinical questionnaire to run COPD screening).",
  "results.poweredBy.model3": "Powered by Model 3 (DenseNet-121) • Trained by Charles",
  "results.poweredBy.model4": "Powered by Model 4 (Swin Transformer) • Trained by Casper",
  "results.poweredBy.model5": "Powered by Model 5 (DenseNet-121) • Trained by Dicky",
  "results.poweredBy.model6": "Powered by Model 6 (Chronic Lung Risk / COPD) • LungLens clinical team",
  "results.pdfXray": "Original X-ray",
  "results.pdfAttentionMap": "AI attention map",
  "results.noDoctor":
    "You indicated a doctor has not yet reviewed your X-ray. Please consult a healthcare professional for proper diagnosis.",
  "results.tab.xray": "Your X-Ray",
  "results.tab.attention": "AI Attention Maps",
  "results.attention.cardTitle": "X-Ray Heatmap Analysis",
  "results.attention.cardDescription":
    "Grad-CAM overlays show where convolutional models focused on the lung field. Educational only—not a diagnosis.",
  "results.attention.overlayBadge": "Model 1 — ResNet-50 Attention",
  "results.attention.overlayBadgeModel3": "Model 3 — DenseNet-121 Attention",
  "results.attention.overlayBadgeGlobal": "AI Attention Map",
  "results.attention.edu.title": "Understanding the AI Attention Map",
  "results.attention.edu.intro":
    "Advanced AI models can feel like a black box. To stay transparent, LungLens uses explainable AI (XAI) heatmaps so you can see what influenced the model's educational summary. This is not a diagnosis.",
  "results.attention.edu.colorsTitle": "The colors",
  "results.attention.edu.colorsBody":
    "Red and yellow areas highlight the pixel patterns that most strongly influenced the model's educational output.",
  "results.attention.edu.purposeTitle": "The purpose",
  "results.attention.edu.purposeBody":
    "This helps confirm the model is focusing on your lung fields rather than medical hardware, posture differences, or text on the X-ray film. You and your doctor can discuss what the AI highlighted together.",
  "results.attention.edu.soloModelCamNote":
    "This overlay uses the same 224×224 center-cropped input the model analyzed. It may not match your full-resolution upload preview. Educational only.",
  "results.tab.anatomy": "Anatomy Guide",
  "results.noPreview":
    "Preview not available for this file. Export a PNG or JPEG if you need to view it here.",
  "results.noAttention": "Attention map not available for this run.",
  "results.attentionNote":
    "Warmer or emphasized regions show where the model focused-this is not a finding list and not a substitute for a radiologist.",
  "results.attentionNoteSoloModelCam":
    "Shown: ResNet-50 Grad-CAM fused on the same 224×224 center-cropped input the model used (not overlaid on your full-resolution preview). Educational only.",
  "results.noAttentionReturned": "No attention map returned for this analysis.",
  "results.anatomyPlaceholder":
    "Typical label positions on a standard PA chest film (educational schematic).",
  "results.anatomyHeader": "What the AI noticed",
  "results.notice.pneumoniaBacterialTitle": "Pneumonia (bacterial pattern)",
  "results.notice.pneumoniaViralTitle": "Pneumonia (viral pattern)",
  "results.notice.pneumoniaBacterialBody":
    "Educationally, bacterial pneumonia is often described as air-space consolidation (sometimes lobar). Pleural fluid may appear. Patterns overlap on X-ray and cannot confirm the germ alone. This is a model-score hint—your clinician interprets it with symptoms and tests.",
  "results.notice.pneumoniaViralBody":
    "Viral pneumonia is often described with more interstitial change and later patchy opacities. Ground-glass or small nodules may appear on advanced imaging but can resemble other pneumonias. Educational output only—not a substitute for viral testing or clinical judgment.",
  "results.anatomySub":
    "Educational model scores-not a diagnosis. Only a radiologist can confirm what your film shows.",
  "results.noSignificant":
    "The AI did not highlight any significant areas. This is generally consistent with a normal chest X-ray, but only a radiologist can confirm.",
  "results.attentionLevel": "Attention level",
  "results.low": "Low",
  "results.moderate": "Moderate",
  "results.high": "High",
  "results.questionsTitle": "Health information for your scan",
  "results.questionsSub":
    "General background on your AI findings—treatment themes and evidence context, not a diagnosis or live news feed.",
  "results.doctorQuestionsEmptyFallback":
    "Could not load educational insights for these findings. Please discuss your results with a clinician.",
  "results.copy": "Copy",
  "results.copied": "Copied",
  "results.learnMore": "Learn more",
  "results.learnMoreSub":
    "Short guides on the Learn hub-use them to prepare for conversations with your clinician.",
  "results.basics": "Chest X-ray basics",
  "results.basicsSub":
    "Anatomy, common terms, and how to read your report at a high level",
  "results.topicSub": "Vocabulary, typical context, and questions for your visit",
  "anatomy.trachea": "Trachea",
  "anatomy.heart": "Heart",
  "anatomy.left-lung": "Left lung",
  "anatomy.right-lung": "Right lung",
  "anatomy.diaphragm": "Diaphragm",
  "anatomy.desc.trachea":
    "Midline airway. Deviation can have many causes your radiologist comments on.",
  "anatomy.desc.heart":
    "Cardiac silhouette-size and shape are interpreted with your clinical context.",
  "anatomy.desc.left-lung":
    "Appears on the right side of the image in a standard PA view.",
  "anatomy.desc.right-lung":
    "Appears on the left side of the image in a standard PA view.",
  "anatomy.desc.diaphragm":
    "Domed muscle below the lungs. Position helps assess lung volume.",
  "results.complianceImportant": "Important",
  "results.sticky":
    "LungLens is an educational tool only. This is not a medical diagnosis. Always consult a qualified healthcare professional for medical advice.",
  "results.pipelineTitle": "Pipeline model summary",
  "results.pipelineAllModelsTitle": "All model results",
  "results.model1": "Model 1 — ResNet-50",
  "results.model2": "Model 2 — ResNet-152V2 (Edward)",
  "results.model6": "Model 6 — Chronic Lung Risk (COPD)",
  "results.model3DenseNet": "Model 3 — DenseNet-121",
  "results.model3DenseNet.loading": "Loading DenseNet-121 results…",
  "results.model3DenseNet.unavailable": "Model 3 unavailable (DenseNet-121 could not run).",
  "results.model3DenseNet.disclaimer":
    "⚠️ DenseNet-121 output is for educational/research use only. Not a substitute for professional medical diagnosis.",
  "results.gateDecision": "Gate decision",
  "results.model3Risk": "Clinical risk (questionnaire)",
  "results.timingReportTitle": "Timing & report",
  "results.totalLatency": "Total latency",
  "results.reportSummary": "Report summary",
  "results.reportSummaryGenerated": "Backend report generated. Top highlighted pattern:",
  "results.questionnaireRequired": "Questionnaire required before final synthesis.",
  "results.na": "N/A",
  "results.classProbabilitiesTitle": "Class probabilities",
  "results.modelSummary.highestPct": "{pct}% — highest probability",
  "results.runModeTitle": "Run mode",
  "results.runMode.real": "Live model output",
  "results.runMode.hybrid": "Hybrid (mixed sources)",
  "results.warningsTitle": "Model warnings",
  "results.provenance.sourceUnknown": "Not specified",
  "results.provenance.badge.model": "ML Model ✓",
  "results.provenance.badge.rule": "Rule-based",
  "results.provenance.badge.rules": "Rule-based",
  "results.provenance.hybridBanner.bothModels":
    "Models 1 and 6 used live classifiers on this run. The attention overlay and some report text may still use rule-based scaffolding.",
  "results.provenance.hybridBanner.model1Only":
    "Model 1 used a live classifier. Model 6 (COPD tabular) did not run as a loaded neural model on this run. Findings, attention overlay, and doctor-question hints may include rule-based scaffolding.",
  "results.provenance.hybridBanner.model2Only":
    "Model 6 (COPD tabular) ran on this upload. Model 1 did not run as a loaded X-ray classifier. Findings, attention overlay, and doctor-question hints may include rule-based scaffolding.",
  "results.provenance.hybridBanner.fallback":
    "This run mixed live and non-live sources. Check the pipeline badges for which steps used a model, rules, LLM, or static educational content.",
  "results.provenance.badge.llm": "LLM",
  "results.provenance.badge.static": "Static",
  "results.provenance.section.model1_result": "Model 1 — ResNet-50",
  "results.provenance.section.model2_result": "Model 2 — ResNet-152V2 (Edward)",
  "results.provenance.section.model6_result": "Model 6 — Chronic Lung Risk (COPD)",
  "results.provenance.section.gate_decision": "Gate decision",
  "results.provenance.section.findings": "Findings (primary class scores)",
  "results.provenance.section.doctor_questions": "Doctor question suggestions",
  "results.provenance.section.report_summary": "Report summary",
  "results.provenance.section.anatomy_guide": "Anatomy guide",
  "results.provenance.narrative.model": "Uses ML model output: {list}.",
  "results.provenance.narrative.rules": "Rule-based sections: {list}.",
  "results.provenance.narrative.llm": "LLM-generated: {list}.",
  "results.provenance.narrative.static": "Static educational content: {list}.",
  "results.provenance.findingsPrimaryClassNotice":
    "These findings are generated directly from the AI models' primary classifications.",
  "results.provenance.nested.stageSkipped": "Model {n} was skipped.",
  "results.provenance.nested.stagesSkippedRange": "Models {from}-{to} were skipped.",
  "results.provenance.nested.stageUsesModel": "Model {n} uses a real ML model.",
  "results.provenance.nested.stageUsesRule": "Model {n} is rule-based.",
  "results.provenance.nested.stageUsesLlm": "Model {n} is LLM-based.",
  "results.provenance.nested.stageUsesStatic": "Model {n} is static content.",
  "results.provenance.nested.stageUnknown": "Model {n}: unknown source.",
  "results.provenance.impact.model1": "Model 1 — ResNet-50",
  "results.provenance.impact.model2": "Model 2 — ResNet-152V2 (Edward)",
  "results.provenance.impact.model3": "Model 3 — DenseNet-121",
  "results.provenance.impact.model4_swint": "Model 4 — Swin Transformer",
  "results.provenance.impact.model5": "Model 5 — DenseNet-121 (H5)",
  "results.provenance.impact.model6": "Model 6 — Chronic Lung Risk (COPD)",
  "results.impact.title": "Model impact map",
  "results.impact.subtitle":
    "Each row is part of this educational report. The right column shows whether that part ran in this session—not a clinical verdict.",
  "results.impact.colSection": "Section",
  "results.impact.colSource": "How it is produced",
  "results.impact.colRun": "This session",
  "results.impact.pipelineSection": "Pipeline model summary",
  "results.impact.findingsSection": "Findings explanation",
  "results.impact.questionsSection": "Doctor questions",
  "results.impact.reportSection": "Final report summary",
  "results.impact.anatomySection": "Anatomy guide",
  "results.impact.sourceModel": "Model-derived",
  "results.impact.sourceRulesModel": "Rules + model data",
  "results.impact.sourceLlm": "LLM synthesis",
  "results.impact.sourceStatic": "Static educational content",
  "results.impact.statusOk": "Completed for this report",
  "results.impact.statusFallback": "Partial / limited",
  "results.impact.statusFailed": "Could not complete",
  "results.impact.statusSkipped": "Not used this run",
  "stage.Normal": "Normal",
  "stage.Pneumonia-Bacteria": "Pneumonia (bacterial pattern)",
  "stage.Pneumonia-Virus": "Pneumonia (viral pattern)",
  "stage.Pneumonia": "Pneumonia",
  "stage.Lung Opacity": "Lung Opacity",
  "stage.Viral Pneumonia": "Viral Pneumonia",
  "stage.Other": "Other",
  "gate.early_stop": "early stop",
  "gate.continue": "continue",
  "gate.both_negative": "both negative",
  "gate.positive_detected": "positive detected",
  "risk.low": "low",
  "risk.medium": "medium",
  "risk.high": "high",
  "risk.moderate": "moderate",
  "risk.favorable": "favorable",
  "risk.guarded": "guarded",
  "risk.uncertain": "uncertain",
  "upload.error.analysisFailed": "Analysis failed",
  "upload.error.retry": "Retry analysis",
  "alt.selectedPreview": "Selected X-ray preview",
  "alt.uploadedXray": "Your uploaded chest X-ray",
  "alt.attentionOverlay": "Educational attention overlay",
  "alt.xray": "Your X-ray",
  "alt.attentionNoPreview": "Attention map without original preview",
  "alt.anatomyXray": "Chest X-ray with anatomy labels",

  "learn.title": "Learn about chest X-rays",
  "learn.topicPrefix": "Learn:",
  "learn.desc":
    "Educational hub for anatomy, vocabulary, and how to read your report-without replacing your radiologist.",
  "learn.topicDesc":
    "Placeholder module for this topic. Rich articles and interactives will ship here.",
  "learn.coming": "Coming soon",
  "learn.comingDesc":
    "Interactive diagrams, normal vs. example cases, and short quizzes will complement what you see on your results dashboard.",

  "about.badge": "About LungLens",
  "about.title": "Built to make chest X-ray learning accessible",
  "about.subtitle":
    "LungLens is a medical chest X-ray analysis and education tool designed to help people better understand imaging results in plain language. The focus is health literacy: helping users ask better questions, not replacing professional care.",
  "about.storyTitle": "Project Story",
  "about.storySub": "Research collaboration + independent product build",
  "about.story1":
    "The machine learning model behind LungLens was developed as part of an MSc group project at CUHK Chinese University Hong Kong.",
  "about.story2":
    "I then built this web application independently so the tool could be freely accessible to everyone in a clean, easy-to-use format.",
  "about.team": "Meet the Team",
  "about.teamSub":
    "Engineers, researchers, and builders who trained the models and shaped the LungLens experience.",
  "about.member.charles.role": "Full-Stack Developer & Architect",
  "about.member.charles.detail":
    "Designed the system architecture and developed the frontend web application and backend API integration. Trained, evaluated, and deployed Model 3 (DenseNet-121) with integrated Grad-CAM visual interpretability.",
  "about.member.casper.role": "Vision AI Researcher",
  "about.member.casper.detail":
    "Developed and optimized two computer vision pipelines for the ensemble system: Model 1 (ResNet-50) for primary feature classification and Model 4 (Swin Transformer Tiny) for advanced pattern recognition.",
  "about.member.edward.role": "Vision AI Researcher & Clinical Logic",
  "about.member.edward.detail":
    "Developed and trained Model 2 (ResNet-152V2). Designed the conditional user intake questionnaire to capture patient context and supply structured clinical inputs to the LLM diagnostic module.",
  "about.member.jina.role": "Code Contributor",
  "about.member.jina.detail":
    "Provided assistance with code enhancements and repository maintenance.",
  "about.member.dicky.role": "Vision AI Researcher",
  "about.member.dicky.detail":
    "Conducted data analysis on medical reporting standards and deploying Model 5 (DenseNet-121) to scale our diagnostic ensemble.",
  "about.disclaimerTitle": "Medical Disclaimer",
  "about.disclaimer1": "This tool is for educational and research purposes only.",
  "about.disclaimer2":
    "It is NOT a substitute for professional medical diagnosis.",
  "about.disclaimer3": "Always consult a qualified healthcare professional.",
  "about.stack": "Tech Stack",
  "about.stackModel": "Model: PyTorch, trained on [dataset name, e.g. NIH ChestX-ray14]",
  "about.stackFrontend": "Frontend: Next.js, Tailwind CSS",
  "about.stackDeploy": "Deployment: [Railway / Cloud Run / etc.]",
  "about.contactTitle": "Open Source / Contact",
  "about.contactSub": "Interested in collaboration, feedback, or contributing?",
  "about.github": "View GitHub Repository",
  "about.email": "Email Contact",
  "about.linkedin": "LinkedIn",
  "upload.sample.title": "Try a synthetic sample scan",
  "upload.sample.subtitle":
    "No chest X-ray handy? Load a lightweight, de-identified synthetic PA chest X-ray to preview the full pipeline.",
  "upload.sample.normal": "Normal PA sample",
  "upload.sample.pneumonia": "Pneumonia-pattern sample",
  "upload.sample.loading": "Loading sample...",
  "upload.sample.error":
    "Could not load the sample image. Please try again or upload your own file.",
};
