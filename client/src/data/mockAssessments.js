export const INITIAL_QUESTIONS = [
  {
    id: "q-101",
    assessmentId: "asmt-01",
    subject: "Python",
    title: "Mutable Default Arguments in Function Definitions",
    question: "What is the output of calling `append_item(1)` followed by `append_item(2)` given the Python function definition below?",
    codeSnippet: `def append_item(item, target_list=[]):\n    target_list.append(item)\n    return target_list\n\nprint(append_item(1))\nprint(append_item(2))`,
    options: [
      { id: "A", text: "[1] and [2]" },
      { id: "B", text: "[1] and [1, 2]" },
      { id: "C", text: "[1, 2] and [1, 2]" },
      { id: "D", text: "Raises TypeError at runtime" }
    ],
    answer: "B",
    explanation: "In Python, default arguments are evaluated only once when the function is defined, not each time it is called. Because a list is mutable, successive calls without passing an explicit list mutate the exact same list instance in memory, resulting in [1] then [1, 2].",
    bloomLevel: "Analyze",
    difficulty: "Medium",
    status: "Approved",
    sourceEvidence: "Lecture 3: Python Data Model & Function Scope — Section 3.4 'Mutable Defaults Trap'",
    createdAt: "2026-11-15T10:30:00Z"
  },
  {
    id: "q-102",
    assessmentId: "asmt-01",
    subject: "JavaScript",
    title: "Event Loop Microtasks vs Macrotasks",
    question: "In what sequence will the console statements print in the following Node.js / browser environment script?",
    codeSnippet: `console.log('1');\nsetTimeout(() => console.log('2'), 0);\nPromise.resolve().then(() => console.log('3'));\nconsole.log('4');`,
    options: [
      { id: "A", text: "1, 2, 3, 4" },
      { id: "B", text: "1, 4, 2, 3" },
      { id: "C", text: "1, 4, 3, 2" },
      { id: "D", text: "3, 1, 4, 2" }
    ],
    answer: "C",
    explanation: "Synchronous statements ('1' and '4') execute on the main call stack immediately. Resolved Promise handlers queue in the microtask queue, which is drained immediately after the current call stack clears before the next macrotask (setTimeout) in the event loop runs.",
    bloomLevel: "Analyze",
    difficulty: "Hard",
    status: "Approved",
    sourceEvidence: "Module 2: Asynchronous JavaScript — Section 2.1 'Event Loop Phasing and Microtask Draining'",
    createdAt: "2026-11-16T14:15:00Z"
  },
  {
    id: "q-103",
    assessmentId: "asmt-02",
    subject: "SQL",
    title: "Correlated Subqueries vs Window Functions",
    question: "Which query correctly retrieves the second-highest salary for each distinct department without eliminating departments having only one employee?",
    codeSnippet: `SELECT department_id, salary\nFROM (\n    SELECT department_id, salary,\n           DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) as rank_num\n    FROM employees\n) ranked\nWHERE rank_num = 2;`,
    options: [
      { id: "A", text: "The provided DENSE_RANK window function query" },
      { id: "B", text: "SELECT department_id, MAX(salary) FROM employees GROUP BY department_id" },
      { id: "C", text: "SELECT department_id, salary FROM employees WHERE salary < (SELECT MAX(salary) FROM employees)" },
      { id: "D", text: "SELECT DISTINCT department_id, salary FROM employees ORDER BY salary DESC LIMIT 1 OFFSET 1" }
    ],
    answer: "A",
    explanation: "Using DENSE_RANK() partitioned by department_id properly groups records by department and ranks distinct salary tiers. Filtering by rank_num = 2 isolates the second-highest salary per department, correctly handling ties.",
    bloomLevel: "Apply",
    difficulty: "Medium",
    status: "Approved",
    sourceEvidence: "Advanced Relational Modeling — Chapter 7 'Analytical and Window Aggregates'",
    createdAt: "2026-11-16T16:45:00Z"
  },
  {
    id: "q-104",
    assessmentId: "asmt-02",
    subject: "DSA",
    title: "LRU Cache Time Complexity Guarantees",
    question: "Which combination of data structures provides true O(1) average time complexity for both `get(key)` and `put(key, value)` operations in a Least Recently Used (LRU) Cache?",
    codeSnippet: null,
    options: [
      { id: "A", text: "Hash Map and Doubly Linked List" },
      { id: "B", text: "Binary Search Tree and Queue" },
      { id: "C", text: "Dynamic Array and Singly Linked List" },
      { id: "D", text: "Hash Map and Min-Heap" }
    ],
    answer: "A",
    explanation: "A Hash Map provides O(1) key lookup referencing nodes directly, while a Doubly Linked List enables O(1) removal and insertion at both head (most recent) and tail (least recent) without shifting elements.",
    bloomLevel: "Understand",
    difficulty: "Medium",
    status: "Approved",
    sourceEvidence: "Data Structures & Algorithmic Analysis — Lecture 8 'Caching Strategies & Linked Hash Maps'",
    createdAt: "2026-11-17T09:20:00Z"
  },
  {
    id: "q-105",
    assessmentId: "asmt-03",
    subject: "Operating Systems",
    title: "Deadlock Necessary Conditions (Coffman Conditions)",
    question: "Which of the following is NOT one of the four Coffman conditions necessary for a deadlock to occur in a concurrent computing system?",
    codeSnippet: null,
    options: [
      { id: "A", text: "Mutual Exclusion" },
      { id: "B", text: "Hold and Wait" },
      { id: "C", text: "Preemption Allowed by Kernel" },
      { id: "D", text: "Circular Wait" }
    ],
    answer: "C",
    explanation: "The fourth condition is 'No Preemption' (resources cannot be forcibly taken from a holding process). If kernel preemption IS allowed, deadlock is broken, making 'Preemption Allowed' contrary to deadlock conditions.",
    bloomLevel: "Remember",
    difficulty: "Easy",
    status: "Needs Revision",
    sourceEvidence: "Operating Systems Concepts — Chapter 5 'Deadlocks & Resource Allocation Graphs'",
    createdAt: "2026-11-17T11:00:00Z"
  },
  {
    id: "q-106",
    assessmentId: "asmt-03",
    subject: "Python",
    title: "Generator Memory Profile vs List Comprehensions",
    question: "When processing a 20GB server access log line-by-line on an 8GB RAM host, why does a generator expression prevent Out-Of-Memory (OOM) fatal crashes compared to a list comprehension?",
    codeSnippet: `# Generator Expression\nlines = (parse_log(line) for line in file_handle)\n\n# List Comprehension\nlines = [parse_log(line) for line in file_handle]`,
    options: [
      { id: "A", text: "Generators utilize multi-threading to bypass Python GIL" },
      { id: "B", text: "Generators produce items lazily via iterator protocol, keeping only one item in memory at a time" },
      { id: "C", text: "Generators write intermediary state to swap partition automatically" },
      { id: "D", text: "Generators compress data buffers using zlib in C-runtime" }
    ],
    answer: "B",
    explanation: "List comprehensions eagerly allocate and evaluate all elements in memory simultaneously. Generator expressions implement lazy evaluation (yielding one item on each __next__() invocation), utilizing constant O(1) space regardless of stream volume.",
    bloomLevel: "Evaluate",
    difficulty: "Hard",
    status: "Approved",
    sourceEvidence: "Python Concurrency & Memory Profiles — Section 4.2 'Lazy Iterators and Stream Processing'",
    createdAt: "2026-11-18T08:10:00Z"
  },
  {
    id: "q-107",
    assessmentId: "asmt-04",
    subject: "JavaScript",
    title: "Scope and Closure in Asynchronous Iterations",
    question: "What is logged by the following code snippet after 100 milliseconds?",
    codeSnippet: `for (var i = 0; i < 3; i++) {\n  setTimeout(() => console.log(i), 100);\n}`,
    options: [
      { id: "A", text: "0, 1, 2" },
      { id: "B", text: "3, 3, 3" },
      { id: "C", text: "undefined, undefined, undefined" },
      { id: "D", text: "0, 0, 0" }
    ],
    answer: "B",
    explanation: "Because `var` is function-scoped rather than block-scoped, all three scheduled timer callbacks close over the exact same variable `i`. By the time the callbacks execute after the call stack finishes, the loop has completed and `i` equals 3.",
    bloomLevel: "Analyze",
    difficulty: "Medium",
    status: "Needs Revision",
    sourceEvidence: "Core JS Fundamentals — Chapter 3 'Lexical Scoping and Hoisting'",
    createdAt: "2026-11-18T13:40:00Z"
  },
  {
    id: "q-108",
    assessmentId: "asmt-04",
    subject: "SQL",
    title: "NULL Comparison Predicates in Three-Valued Logic",
    question: "What does the predicate `WHERE status != 'inactive'` evaluate to for rows where the `status` column is NULL?",
    codeSnippet: null,
    options: [
      { id: "A", text: "TRUE (included in result set)" },
      { id: "B", text: "FALSE (excluded from result set)" },
      { id: "C", text: "UNKNOWN / NULL (excluded from WHERE filtering)" },
      { id: "D", text: "Raises an SQL syntax error" }
    ],
    answer: "C",
    explanation: "SQL utilizes three-valued logic (TRUE, FALSE, UNKNOWN). Any standard comparison operator with NULL yields UNKNOWN. The WHERE clause only accepts rows where the predicate evaluates strictly to TRUE; therefore, rows with NULL are omitted.",
    bloomLevel: "Understand",
    difficulty: "Medium",
    status: "Approved",
    sourceEvidence: "Relational Database Theory — Section 2.3 'Three-Valued Logic and NULL Semantics'",
    createdAt: "2026-11-18T15:00:00Z"
  },
  {
    id: "q-109",
    assessmentId: "asmt-05",
    subject: "DSA",
    title: "Amortized Time Complexity of Dynamic Arrays",
    question: "What is the worst-case single-operation time complexity versus the amortized time complexity of inserting an element into an n-element dynamic array (e.g. Python list / C++ std::vector)?",
    codeSnippet: null,
    options: [
      { id: "A", text: "Worst-case O(n), Amortized O(1)" },
      { id: "B", text: "Worst-case O(1), Amortized O(n)" },
      { id: "C", text: "Worst-case O(log n), Amortized O(1)" },
      { id: "D", text: "Both worst-case and amortized are O(1)" }
    ],
    answer: "A",
    explanation: "When capacity is exceeded, resizing requires allocating a new memory buffer of double capacity and copying all n elements over, costing O(n). However, geometric doubling spreads this cost so that across n insertions, the average amortized cost per append remains O(1).",
    bloomLevel: "Analyze",
    difficulty: "Medium",
    status: "Pending Review",
    sourceEvidence: "Algorithm Design & Analysis — Chapter 11 'Amortized Analysis via Accounting Method'",
    createdAt: "2026-11-19T06:15:00Z"
  },
  {
    id: "q-110",
    assessmentId: "asmt-05",
    subject: "Operating Systems",
    title: "Virtual Memory Page Fault Resolution Routine",
    question: "During hardware page translation, what physical component generates the interrupt when the valid-invalid bit in the page table entry is 0 (invalid)?",
    codeSnippet: null,
    options: [
      { id: "A", text: "Memory Management Unit (MMU)" },
      { id: "B", text: "DMA Controller" },
      { id: "C", text: "L2 Cache Controller" },
      { id: "D", text: "Southbridge PCIe Bridge" }
    ],
    answer: "A",
    explanation: "The Memory Management Unit (MMU) is the hardware component responsible for translating virtual addresses to physical addresses. If it detects an invalid bit in the page table, it raises a hardware page fault interrupt to trap into kernel space.",
    bloomLevel: "Remember",
    difficulty: "Medium",
    status: "Pending Review",
    sourceEvidence: "Computer Systems Architecture — Lecture 9 'MMU & Virtual Address Spaces'",
    createdAt: "2026-11-19T07:30:00Z"
  }
];

export const SAMPLE_NOTE_TEMPLATES = {
  python: `Topic: Python Memory Management & Functions
1. Mutable Default Arguments: In Python, functions are first-class objects. Default parameters are evaluated when function definition executes, not on call. Thus, using mutable types like lists or dicts creates shared state between invocations.
2. Generator Expressions vs List Comprehensions: List comprehensions allocate entire collections in RAM. Generators yield values lazily one-by-one following the iterator protocol (__iter__, __next__), keeping memory overhead at O(1).
3. GIL & Threading: CPython's Global Interpreter Lock allows only one native thread to execute Python bytecode at a time. CPU-bound concurrency requires multiprocessing, whereas I/O-bound tasks benefit from asyncio or threading.`,
  
  javascript: `Topic: JavaScript Runtime & Asynchronous Execution
1. Event Loop: Consists of Call Stack, Microtask Queue (Promises, queueMicrotask), and Macrotask Queue (setTimeout, setInterval, I/O). Microtask queue is completely drained after each execution frame before next macrotask is popped.
2. Closures & Scope: 'var' is function-scoped and hoisted. 'let' and 'const' are block-scoped and subject to the Temporal Dead Zone (TDZ). In asynchronous loops, closures over 'var' observe the final mutated index unless wrapped in IIFE or rewritten with 'let'.`,
  
  sql: `Topic: Advanced SQL Querying & Optimization
1. Window Functions: DENSE_RANK() vs RANK() vs ROW_NUMBER(). Window functions calculate across a set of rows without collapsing rows like GROUP BY does.
2. Three-Valued Logic: NULL represents missing or unknown values. Comparisons (=, !=, <, >) against NULL evaluate to UNKNOWN. In WHERE clauses, only predicates evaluating to TRUE are returned.
3. Indexes: B-Tree indexes enable logarithmic search O(log N). Leading-column rule applies to composite indexes. Non-sargable expressions (e.g. WHERE UPPER(name) = 'ALICE') prevent index seek unless a function-based index exists.`,

  dsa: `Topic: Data Structures & Amortized Analysis
1. Hash Maps: Average O(1) lookup and insert. Collision resolution via Chaining (linked lists or balanced trees) or Open Addressing (Linear/Quadratic Probing).
2. Dynamic Arrays: Doubling capacity on full buffer ensures amortized O(1) appends, despite occasional O(N) allocation and copy penalty.
3. LRU Cache: Hash map for O(1) key indexing mapped to nodes in a doubly-linked list. Most recent access moved to head; eviction removes from tail.`,

  os: `Topic: Operating Systems Concurrency & Memory
1. Coffman Deadlock Conditions: Mutual exclusion, hold-and-wait, no preemption, circular wait. All four must simultaneously hold for deadlock to occur.
2. Virtual Memory & Page Faults: The MMU raises an interrupt when accessing a page marked invalid. The OS kernel retrieves the page from secondary storage swap space and updates the page table.
3. Context Switching: Saving CPU registers, program counter, and stack pointer of active process and loading those of the scheduled process, incurring cache eviction overhead.`
};
