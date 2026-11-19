export const MOCK_AUDIT_REPORTS = {
  "q-101": {
    questionId: "q-101",
    overallScore: 94,
    status: "Passed",
    evaluatedAt: "2026-11-15T10:35:00Z",
    dimensions: {
      answerConsistency: { score: 98, status: "Passed", details: "Code trace matches Python 3.11 AST execution exactly; Option B is verified." },
      sourceGrounding: { score: 95, status: "Passed", details: "Directly referenced in Lecture 3 section on mutable default parameter initialization." },
      distractorQuality: { score: 92, status: "Passed", details: "Distractors target common student misconceptions regarding function scope." },
      questionClarity: { score: 94, status: "Passed", details: "Unambiguous wording with clear invocation sequence provided." },
      bloomAlignment: { score: 91, status: "Passed", details: "Cognitive demand matches 'Analyze' tier through multi-step state tracing." }
    },
    findings: [
      {
        id: "f-101-1",
        dimension: "Distractor Quality",
        severity: "Low",
        title: "Plausibility of Option D",
        explanation: "Option D ('Raises TypeError') is rarely chosen by students who know default args syntax. Could be replaced with '[1] and [[1], 2]'.",
        suggestedAction: "Optionally tune Option D distractor for higher diagnostic discrimination."
      }
    ]
  },
  "q-102": {
    questionId: "q-102",
    overallScore: 92,
    status: "Passed",
    evaluatedAt: "2026-11-16T14:18:00Z",
    dimensions: {
      answerConsistency: { score: 96, status: "Passed", details: "Verified against V8 event loop specification: synchronous -> microtask -> macrotask." },
      sourceGrounding: { score: 90, status: "Passed", details: "Grounded in Module 2 notes on asynchronous tick phases." },
      distractorQuality: { score: 94, status: "Passed", details: "Distractor B and A mirror real-world developer misunderstandings." },
      questionClarity: { score: 92, status: "Passed", details: "Clear statement specifying runtime environment." },
      bloomAlignment: { score: 88, status: "Passed", details: "Requires structural analysis of async queue lifecycle." }
    },
    findings: [
      {
        id: "f-102-1",
        dimension: "Question Clarity",
        severity: "Info",
        title: "Runtime Engine Assumption",
        explanation: "Standard browser / modern Node.js behave identically here, but explicit mention of standard ECMAScript event loop standard clarifies edge conditions.",
        suggestedAction: "Add '(ECMAScript standard)' note in prompt text."
      }
    ]
  },
  "q-103": {
    questionId: "q-103",
    overallScore: 89,
    status: "Passed",
    evaluatedAt: "2026-11-16T16:50:00Z",
    dimensions: {
      answerConsistency: { score: 92, status: "Passed", details: "SQL syntax validated against ANSI SQL:2016 windowing." },
      sourceGrounding: { score: 88, status: "Passed", details: "Aligns with Chapter 7 windowing vs grouping aggregates." },
      distractorQuality: { score: 87, status: "Passed", details: "Distractor C is a classic naive correlated subquery." },
      questionClarity: { score: 90, status: "Passed", details: "Clarifies requirement for departments with single employees." },
      bloomAlignment: { score: 89, status: "Passed", details: "Applies windowing pattern to partitioned grouping problem." }
    },
    findings: [
      {
        id: "f-103-1",
        dimension: "Answer Consistency",
        severity: "Low",
        title: "Tied Salary Handling",
        explanation: "DENSE_RANK handles ties gracefully without skipping ranks, unlike RANK(). Explanation could highlight this distinction more prominently.",
        suggestedAction: "Expand explanation to clarify why DENSE_RANK was selected over RANK."
      }
    ]
  },
  "q-104": {
    questionId: "q-104",
    overallScore: 96,
    status: "Passed",
    evaluatedAt: "2026-11-17T09:25:00Z",
    dimensions: {
      answerConsistency: { score: 99, status: "Passed", details: "Strict mathematical correctness: Hash Map + DLL gives O(1) time." },
      sourceGrounding: { score: 97, status: "Passed", details: "Direct match to Lecture 8 caching syllabus." },
      distractorQuality: { score: 93, status: "Passed", details: "Each option pairs common structures with distinct algorithmic trade-offs." },
      questionClarity: { score: 96, status: "Passed", details: "Explicitly asks for both get() and put() amortized bounds." },
      bloomAlignment: { score: 95, status: "Passed", details: "Evaluates conceptual understanding of algorithmic composition." }
    },
    findings: []
  },
  "q-105": {
    questionId: "q-105",
    overallScore: 68,
    status: "Needs Revision",
    evaluatedAt: "2026-11-17T11:05:00Z",
    dimensions: {
      answerConsistency: { score: 80, status: "Warning", details: "Negative question stems ('is NOT') are pedagogically discouraged in high-stakes testing." },
      sourceGrounding: { score: 85, status: "Passed", details: "Grounding present in OS textbook Chapter 5." },
      distractorQuality: { score: 62, status: "Failed", details: "Distractor C is too obviously inverted ('Allowed by Kernel'), reducing difficulty artificially." },
      questionClarity: { score: 55, status: "Failed", details: "Negative stem creates unnecessary cognitive load without testing higher-order skills." },
      bloomAlignment: { score: 58, status: "Failed", details: "Labeled as 'Understand' in draft, but functions strictly as low-level 'Remember' recall." }
    },
    findings: [
      {
        id: "f-105-1",
        dimension: "Question Clarity",
        severity: "High",
        title: "Negative Stem Construction",
        explanation: "Questions phrased with 'Which is NOT' create avoidable reading errors. Pedagogical standards recommend positive framing.",
        suggestedAction: "Reframe as: 'Which condition, if actively prevented by the operating system, eliminates the possibility of deadlock?'"
      },
      {
        id: "f-105-2",
        dimension: "Distractor Quality",
        severity: "Medium",
        title: "Trivial Inversion Distractor",
        explanation: "Option C simply appends 'Allowed by Kernel' to an existing condition name, making it an obvious target for elimination.",
        suggestedAction: "Replace Option C with a plausible OS mechanism such as 'Aging Priority Inversion'."
      },
      {
        id: "f-105-3",
        dimension: "Bloom Alignment",
        severity: "Medium",
        title: "Cognitive Level Misclassification",
        explanation: "Rote naming of Coffman conditions is Bloom's 'Remember', not 'Understand' or 'Apply'.",
        suggestedAction: "Present a concrete resource allocation scenario to elevate to 'Apply' or downgrade label to 'Remember'."
      }
    ]
  },
  "q-106": {
    questionId: "q-106",
    overallScore: 95,
    status: "Passed",
    evaluatedAt: "2026-11-18T08:15:00Z",
    dimensions: {
      answerConsistency: { score: 98, status: "Passed", details: "Memory profile mathematically verified for Python generator objects." },
      sourceGrounding: { score: 96, status: "Passed", details: "Aligned with Section 4.2 log processing case study." },
      distractorQuality: { score: 93, status: "Passed", details: "Distractors test real architectural misunderstandings (threads/swap/compression)." },
      questionClarity: { score: 95, status: "Passed", details: "Contextualized real-world scenario (20GB file vs 8GB RAM)." },
      bloomAlignment: { score: 93, status: "Passed", details: "Demands evaluation of architectural trade-offs under hardware constraints." }
    },
    findings: []
  },
  "q-107": {
    questionId: "q-107",
    overallScore: 72,
    status: "Needs Revision",
    evaluatedAt: "2026-11-18T13:45:00Z",
    dimensions: {
      answerConsistency: { score: 95, status: "Passed", details: "Output '3, 3, 3' is empirically verified in Node.js runtime." },
      sourceGrounding: { score: 82, status: "Passed", details: "Covered in Chapter 3 closure lecture notes." },
      distractorQuality: { score: 65, status: "Warning", details: "Distractor C ('undefined, undefined, undefined') is implausible for any seasoned candidate." },
      questionClarity: { score: 70, status: "Warning", details: "Output format in question does not specify whether numbers appear on new lines or comma-separated." },
      bloomAlignment: { score: 78, status: "Passed", details: "Tests closure lifecycle correctly." }
    },
    findings: [
      {
        id: "f-107-1",
        dimension: "Question Clarity",
        severity: "Medium",
        title: "Ambiguous Console Formatting",
        explanation: "console.log in successive callbacks emits newline-separated tokens, while options are written with commas.",
        suggestedAction: "Update options to show discrete lines or clarify: 'What will be output across the console lines?'"
      },
      {
        id: "f-107-2",
        dimension: "Distractor Quality",
        severity: "Medium",
        title: "Weak Distractor C",
        explanation: "Candidates quickly eliminate 'undefined' since `i` is explicitly initialized as numeric 0.",
        suggestedAction: "Replace Option C with '0, 1, 2, 3' or 'NaN, NaN, NaN'."
      }
    ]
  },
  "q-108": {
    questionId: "q-108",
    overallScore: 91,
    status: "Passed",
    evaluatedAt: "2026-11-18T15:05:00Z",
    dimensions: {
      answerConsistency: { score: 97, status: "Passed", details: "Three-valued predicate logic verified against SQL standard." },
      sourceGrounding: { score: 92, status: "Passed", details: "Covered in Section 2.3 relational theory lecture." },
      distractorQuality: { score: 89, status: "Passed", details: "Distractors represent typical boolean assumptions of junior programmers." },
      questionClarity: { score: 94, status: "Passed", details: "Concise and unambiguous prompt." },
      bloomAlignment: { score: 88, status: "Passed", details: "Tests understanding of SQL truth tables." }
    },
    findings: []
  },
  "q-109": {
    questionId: "q-109",
    overallScore: 84,
    status: "Pending Review",
    evaluatedAt: "2026-11-19T06:20:00Z",
    dimensions: {
      answerConsistency: { score: 94, status: "Passed", details: "Amortized O(1) vs worst-case O(N) verified via potential method." },
      sourceGrounding: { score: 88, status: "Passed", details: "Grounded in Chapter 11 textbook notes." },
      distractorQuality: { score: 80, status: "Passed", details: "Options capture inverted orders and logarithmic confusion." },
      questionClarity: { score: 82, status: "Passed", details: "Distinguishes between single-operation worst case and amortized." },
      bloomAlignment: { score: 82, status: "Passed", details: "Requires analytical distinction between worst-case and average-cost bounds." }
    },
    findings: [
      {
        id: "f-109-1",
        dimension: "Source Grounding",
        severity: "Low",
        title: "Growth Factor Specifics",
        explanation: "Vector doubling factor (e.g. 1.5x in MSVC vs 2.0x in GCC) could be mentioned as an advanced detail in explanation.",
        suggestedAction: "Mention standard factor variations in the explanation field."
      }
    ]
  },
  "q-110": {
    questionId: "q-110",
    overallScore: 88,
    status: "Pending Review",
    evaluatedAt: "2026-11-19T07:35:00Z",
    dimensions: {
      answerConsistency: { score: 96, status: "Passed", details: "MMU hardware faulting mechanism verified." },
      sourceGrounding: { score: 90, status: "Passed", details: "Lecture 9 hardware architecture section." },
      distractorQuality: { score: 85, status: "Passed", details: "Plausible architectural subsystems (DMA, bus controllers)." },
      questionClarity: { score: 88, status: "Passed", details: "Clear technical description of invalid bit trigger." },
      bloomAlignment: { score: 82, status: "Passed", details: "Recall of memory subsystem hardware interfaces." }
    },
    findings: []
  }
};
