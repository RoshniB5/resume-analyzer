// FILE UPLOAD HANDLER (PDF, DOCX, TXT)
document.getElementById("fileInput").addEventListener("change", function () {
    const file = this.files[0];
    if (!file) return;

    const ext = file.name.split(".").pop().toLowerCase();

    if (ext === "txt") return readTXT(file);
    if (ext === "pdf") return readPDF(file);
    if (ext === "docx") return readDOCX(file);

    alert("Unsupported file format!");
});

// READ TXT
function readTXT(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        document.getElementById("resumeText").value = e.target.result;
    };
    reader.readAsText(file);
}

// READ PDF
async function readPDF(file) {
    let typedarray = new Uint8Array(await file.arrayBuffer());
    let pdf = await pdfjsLib.getDocument(typedarray).promise;

    let fullText = "";

    for (let i = 1; i <= pdf.numPages; i++) {
        let page = await pdf.getPage(i);
        let content = await page.getTextContent();
        fullText += content.items.map(x => x.str).join(" ") + "\n";
    }

    document.getElementById("resumeText").value = fullText;
}

// READ DOCX
function readDOCX(file) {
    const reader = new FileReader();
    reader.onload = async function () {
        let result = await mammoth.extractRawText({ arrayBuffer: reader.result });
        document.getElementById("resumeText").value = result.value;
    };
    reader.readAsArrayBuffer(file);
}

// MAIN ANALYZER
function analyzeResume() {
    let text = document.getElementById("resumeText").value.toLowerCase();
    if (!text.trim()) return alert("Enter or upload resume text!");

    let words = text.match(/\b[a-zA-Z]+\b/g) || [];

    document.getElementById("wordCount").innerText = words.length;

    // SKILLS
    const skillBank = [
        "python","java","c","c++","html","css","javascript",
        "sql","react","node","flutter","firebase","aws",
        "machine learning","data science","git","github","excel","communication"
    ];

    let found = skillBank.filter(skill => text.includes(skill));
    let missing = skillBank.filter(skill => !text.includes(skill));

    document.getElementById("skills").innerText = found.length ? found.join(", ") : "None detected";
    document.getElementById("missingSkills").innerText = missing.join(", ");

    // ATS SCORE
    const atsTerms = ["project","experience","skills","education","internship","certification"];
    let atsHits = atsTerms.filter(t => text.includes(t));
    let score = Math.round((atsHits.length / atsTerms.length) * 100);
    document.getElementById("atsScore").innerText = score + "% ATS friendly";

    // EXPERIENCE
    let experienceMatch = text.match(/(\d+)\s+years?/);
    document.getElementById("experience").innerText = experienceMatch ?
        experienceMatch[0] : "Not Mentioned";

    // STRENGTHS
    const strengthWords = ["team", "managed", "handled", "created", "developed", "leadership"];
    let strengths = strengthWords.filter(w => text.includes(w));
    document.getElementById("strengths").innerText =
        strengths.length ? strengths.join(", ") : "Not enough strong words found";

    // WHAT CAN BE ADDED
    let suggestions = [];

    if (!text.includes("project")) suggestions.push("Add at least 2 projects.");
    if (!text.includes("internship")) suggestions.push("Add internship or practical experience.");
    if (!text.includes("certification")) suggestions.push("Mention certifications (NPTEL, Udemy, Coursera).");
    if (missing.length > 10) suggestions.push("Add more technical skills.");
    if (score < 50) suggestions.push("Improve ATS keywords.");
    if (words.length < 150) suggestions.push("Resume is too short. Add more content.");

    document.getElementById("suggestions").innerText =
        suggestions.length ? suggestions.join(" | ") : "Your resume looks very good!";
}
