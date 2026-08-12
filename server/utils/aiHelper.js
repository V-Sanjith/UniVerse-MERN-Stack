const generateAIStudyKit = (title, subject, description) => {
  const cleanTitle = title.trim();
  const cleanSubject = subject.trim();

  return {
    summary: `This comprehensive study guide for ${cleanSubject} ("${cleanTitle}") breaks down essential concepts, practical examples, formula derivations, and architectural principles required for exam success. It covers fundamental theory as well as advanced problem-solving methodologies.`,
    importantTopics: [
      `Core Principles & Definitions in ${cleanSubject}`,
      `Key Formulas, Equations & Diagrams`,
      `Step-by-step Problem Solving & Code Implementations`,
      `Common Exam Questions & Traps to Avoid`,
      `Real-world Applications & Case Studies`
    ],
    flashcards: [
      {
        question: `What is the primary objective covered in "${cleanTitle}"?`,
        answer: `To master the foundational concepts and analytical methodologies of ${cleanSubject}, enabling high performance in midterm and final exams.`
      },
      {
        question: `Which fundamental rule should always be verified during problem solving?`,
        answer: `Ensure correct boundary conditions, state preservation, and asymptotic efficiency checks before finalizing derivations.`
      },
      {
        question: `How does ${cleanSubject} relate to practical software/engineering systems?`,
        answer: `It provides the theoretical framework needed to optimize real-world throughput, minimize errors, and design scalable architectures.`
      },
      {
        question: `What is a common pitfall students encounter in this topic?`,
        answer: `Overlooking edge cases, miscalculating logarithmic/exponential terms, or confusing baseline assumptions with dynamic constraints.`
      }
    ],
    quiz: [
      {
        question: `Which of the following best describes the core concept in "${cleanTitle}"?`,
        options: [
          `A theoretical abstraction for state management`,
          `An essential framework for analyzing ${cleanSubject}`,
          `A legacy method superseded by modern tools`,
          `An optional optimization step`
        ],
        correctIndex: 1,
        explanation: `Understanding this framework provides the bedrock for solving complex exercises in ${cleanSubject}.`
      },
      {
        question: `When applying key formulas from ${cleanSubject}, what factor must be prioritized?`,
        options: [
          `Random sampling without replacement`,
          `Strict compliance with system constraints & inputs`,
          `Hardcoded static values`,
          `Manual line-by-line inspection only`
        ],
        correctIndex: 1,
        explanation: `System constraints dictate valid state transitions and accuracy.`
      },
      {
        question: `What is the recommended approach for reviewing flashcards in this note?`,
        options: [
          `Memorize answers without understanding proofs`,
          `Active recall followed by self-testing against edge cases`,
          `Skim once before sleeping`,
          `Skip the practice questions entirely`
        ],
        correctIndex: 1,
        explanation: `Active recall combined with self-explanation dramatically improves long-term retention and exam outcomes.`
      }
    ]
  };
};

module.exports = { generateAIStudyKit };
