const CCA_QUESTIONS = [
  {
    "id": "cca-d1-001",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "Your team is building an autonomous research agent using the Messages API. The agent should iteratively search the web, synthesize findings, and stop only when it determines it has enough information to answer the user's question. A junior engineer proposes checking whether the model's response text contains the phrase 'I have completed my research' to decide when to exit the loop. What is the correct approach?",
    "options": [
      "Inspect the stop_reason field in the API response; continue looping when stop_reason is 'tool_use' and terminate when it is 'end_turn', letting the model decide when research is sufficient",
      "Parse the model's text output for sentinel phrases like 'DONE' or 'research complete' and break out of the loop when detected",
      "Set a fixed iteration cap of 10 loops and return whatever the model has gathered at that point",
      "Check the content array for the presence of any text block and treat that as the final answer regardless of stop_reason"
    ],
    "correct": 0,
    "explanation": "The correct approach is to inspect stop_reason. When stop_reason is 'tool_use', the model wants to call a tool and the loop should continue. When stop_reason is 'end_turn', the model has decided it has enough information and is providing its final response. Option B is the anti-pattern of parsing natural language for termination signals, which is fragile and unreliable since the model may use varied phrasing. Option C imposes an arbitrary iteration cap that may cut research short or waste cycles. Option D treats any text content as a final answer, but models routinely emit text blocks alongside tool_use blocks (e.g., 'Let me search for that...') so this would cause premature termination."
  },
  {
    "id": "cca-d1-002",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "You are debugging an agentic loop that intermittently returns incomplete answers. Upon investigation, you find the loop exits whenever the model emits a text content block, even if the stop_reason is 'tool_use'. The model sometimes outputs reasoning text like 'I need to check the database next' alongside a tool call. What should you fix?",
    "options": [
      "Filter out all text content blocks from the response before processing tool calls",
      "Change the termination condition to rely solely on stop_reason rather than checking for the presence of text content blocks",
      "Instruct the model via system prompt to never emit text alongside tool calls",
      "Add a secondary check that counts the number of tool calls made and only exits after at least 3 calls"
    ],
    "correct": 1,
    "explanation": "The fix is to base the loop termination condition solely on stop_reason. The model legitimately emits text content blocks alongside tool_use blocks (e.g., explaining its reasoning), so checking for text content as a termination signal is the 'text-content-as-completion' anti-pattern. Option A (filtering text blocks) would lose valuable reasoning context. Option C (prompting the model to suppress text) is unreliable since prompt instructions cannot guarantee output format, and the reasoning text is actually useful. Option D (minimum tool call count) is an arbitrary threshold that doesn't reflect whether the task is actually complete."
  },
  {
    "id": "cca-d1-003",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "A data analysis agent uses the Messages API to query databases and generate reports. After each tool call, the developer appends the tool result to the messages array and sends it back for the next iteration. However, the agent sometimes 're-calls' the same tool with identical parameters. The developer wants to add logic that parses the model's text output for phrases like 'I already have this data' to skip redundant calls. What is wrong with this approach and what should be done instead?",
    "options": [
      "The developer should implement client-side deduplication of tool calls with identical parameters while keeping the stop_reason-based loop intact",
      "The approach is correct but needs a more comprehensive list of sentinel phrases to catch all variations",
      "The developer should set a maximum of one call per unique tool name to prevent any repetition",
      "The developer should remove tool results from the message history to prevent the model from seeing prior data"
    ],
    "correct": 0,
    "explanation": "Client-side deduplication of identical tool calls is a legitimate optimization that does not interfere with the model-driven loop. Parsing natural language for termination or skip signals (Option B) is fragile and unreliable. Option C (one call per tool name) is too restrictive since the agent may legitimately need to call the same tool with different parameters. Option D (removing tool results) would break the agent's context and cause it to re-request data it cannot see, making the problem worse."
  },
  {
    "id": "cca-d1-004",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "You are designing an agentic coding assistant that uses tool calls to read files, write code, and run tests. During testing, you notice that complex tasks sometimes require 25+ iterations. A team member suggests capping iterations at 15 to control costs. What is the most architecturally sound approach?",
    "options": [
      "Implement the hard cap at 15 iterations since cost control is paramount",
      "Remove all iteration limits and let the model run indefinitely until stop_reason is 'end_turn'",
      "Keep the model-driven loop based on stop_reason but implement a generous safety limit (e.g., 100+) with logging and alerting, not as a task-completion mechanism",
      "Cap at 15 but parse the model's output for 'I need more iterations' to dynamically extend the limit"
    ],
    "correct": 2,
    "explanation": "A generous safety limit protects against runaway loops (a legitimate concern) without interfering with the model's ability to complete complex tasks. The limit should be a safety net, not a task-completion mechanism. Option A (hard cap at 15) is the 'arbitrary iteration cap' anti-pattern that will truncate legitimate complex work. Option B (no limit) is dangerous since bugs or adversarial inputs could cause infinite loops and unbounded costs. Option D combines two anti-patterns: an arbitrary low cap and parsing natural language to adjust it, which is fragile and unpredictable."
  },
  {
    "id": "cca-d1-005",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "An engineer is implementing an agentic loop for a customer support agent. After each API call, they receive a response with a content array containing both a text block ('Let me look that up for you') and a tool_use block requesting a knowledge base search. The engineer's code currently does the following: if any text block is present, return it to the user as the final answer. Why does this cause failures?",
    "options": [
      "Text blocks in the content array should be concatenated with tool results before returning",
      "The engineer should check whether the text block contains a question mark to determine if the model needs more information",
      "The code should only check stop_reason to determine if the response is final; text blocks accompanying tool_use blocks are intermediate reasoning, not final answers",
      "The engineer should use a separate API call to determine if the text is a final answer or intermediate reasoning"
    ],
    "correct": 2,
    "explanation": "When stop_reason is 'tool_use', any text blocks in the content array are intermediate reasoning or conversational filler, not the final answer. The model is signaling via stop_reason that it wants to execute a tool before providing its final response. Option A (concatenating text with tool results) conflates intermediate reasoning with data. Option B (checking for question marks) is a fragile heuristic based on natural language parsing. Option D (a separate API call for classification) adds unnecessary cost and latency when stop_reason already provides the signal."
  },
  {
    "id": "cca-d1-006",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "Your agentic loop receives a tool_use response from the Messages API. After executing the tool, you need to send the result back. A developer on your team constructs the next request by placing the tool result as a plain text message in the user role rather than using the proper tool_result content block with the matching tool_use_id. What is the likely consequence?",
    "options": [
      "The API will accept it but the model will have reduced accuracy because it cannot associate the result with the specific tool call",
      "The API will reject the request because tool results must be returned as tool_result content blocks with the corresponding tool_use_id",
      "The model will interpret the text as a new user query and attempt to answer it instead of continuing the agentic loop",
      "The tool result will be silently ignored and the model will re-issue the same tool call"
    ],
    "correct": 1,
    "explanation": "The Messages API requires that when a response contains a tool_use block, the subsequent message must include a tool_result content block with the matching tool_use_id. Failing to do so will cause the API to reject the request with an error. Option A understates the severity; it is not merely a quality degradation but an outright API error. Option C might happen in some LLM systems but the Anthropic API enforces strict tool result formatting. Option D is incorrect because the request would fail before the model could process anything."
  },
  {
    "id": "cca-d1-007",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "Your company is building a complex customer onboarding system with three specialized capabilities: document verification, credit scoring, and account provisioning. A senior architect proposes a hub-and-spoke multi-agent design with a coordinator agent delegating to three subagents. A team member asks whether the subagents should receive the full coordinator conversation history for context. What is the correct answer?",
    "options": [
      "Yes, subagents should inherit the full coordinator history to maintain conversational coherence",
      "Subagents should receive the last 5 messages from the coordinator history as a sliding window",
      "No, subagents should NOT inherit the coordinator's conversation history; the coordinator should pass only the specific task description and relevant data each subagent needs",
      "Subagents should receive the coordinator history but in a summarized form generated by a separate summarization call"
    ],
    "correct": 2,
    "explanation": "In hub-and-spoke multi-agent orchestration, subagents do NOT inherit the coordinator's conversation history. This is a critical design principle. The coordinator extracts and passes only the relevant context each subagent needs. Option A (full history) defeats the purpose of multi-agent decomposition by burdening subagents with irrelevant context, increasing cost and risking attention dilution. Option B (sliding window) still leaks irrelevant coordinator context and may miss important early messages. Option D (summarized history) adds unnecessary cost and complexity; the coordinator should simply pass the specific task and data needed."
  },
  {
    "id": "cca-d1-008",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "You are designing a multi-agent system for a legal research platform. The coordinator agent receives a complex legal question and needs to delegate research to three subagents simultaneously: one for case law, one for statutory analysis, and one for regulatory review. How should the coordinator invoke these subagents?",
    "options": [
      "The coordinator should use multiple parallel Task tool calls to spawn all three subagents simultaneously, each with its specific research brief",
      "The coordinator should call each subagent sequentially, passing the results of each to the next for accumulated context",
      "The coordinator should create a shared message queue that all subagents read from and write to",
      "The coordinator should spawn a single subagent that handles all three research domains to maintain consistency"
    ],
    "correct": 0,
    "explanation": "Parallel execution via multiple Task calls is the correct pattern when subagents have independent workloads. Each subagent gets its specific research brief and works simultaneously, reducing total latency. Option B (sequential execution) unnecessarily increases latency when the three research tasks are independent. Option C (shared message queue) violates the context isolation principle of hub-and-spoke; subagents should not communicate directly. Option D (single subagent) loses the specialization benefit and risks attention dilution by overloading one agent with three domains."
  },
  {
    "id": "cca-d1-009",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "In your hub-and-spoke multi-agent system, the coordinator delegates a data analysis task to a subagent. The subagent completes its analysis and returns results to the coordinator. The coordinator then needs to delegate a follow-up visualization task to a different subagent. A developer proposes passing the entire first subagent's conversation history to the second subagent for context. What is wrong with this design?",
    "options": [
      "Nothing is wrong; sharing subagent history improves coherence across the pipeline",
      "The first subagent's history should be passed but only the tool results, not the reasoning",
      "The coordinator should extract the relevant findings from the first subagent's results and include them as structured context in the second subagent's task description, not pass raw conversation history",
      "The second subagent should directly query the first subagent for the information it needs"
    ],
    "correct": 2,
    "explanation": "The coordinator is responsible for extracting relevant findings and passing structured context to each subagent. Subagent conversation histories contain internal reasoning, tool calls, and other noise that would dilute the second subagent's context. Option A violates context isolation and wastes tokens on irrelevant internal reasoning. Option B is a partial improvement but still passes raw conversation artifacts. Option D (direct subagent communication) breaks the hub-and-spoke pattern where all communication flows through the coordinator."
  },
  {
    "id": "cca-d1-010",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "Your team is building a multi-agent code review system. The coordinator receives a pull request and delegates to subagents for security review, performance review, and style review. During testing, you notice the security subagent sometimes makes recommendations that conflict with the performance subagent's recommendations. Who should resolve these conflicts?",
    "options": [
      "Add a shared context space where subagents can see each other's recommendations and self-resolve conflicts",
      "Implement a priority system where the security subagent's recommendations always override others",
      "The coordinator agent should synthesize all subagent results and resolve conflicts as part of its orchestration role",
      "Create a fourth subagent specifically for conflict resolution that receives all three reports"
    ],
    "correct": 2,
    "explanation": "In hub-and-spoke orchestration, the coordinator is the synthesis point. It receives all subagent results and is responsible for resolving conflicts, prioritizing recommendations, and producing a coherent final output. Option A (shared context) breaks context isolation and the hub-and-spoke pattern. Option B (static priority) is too rigid since sometimes performance concerns should override security suggestions depending on context. Option D (conflict resolution subagent) adds unnecessary complexity when the coordinator already has the full picture and is designed for exactly this synthesis role."
  },
  {
    "id": "cca-d1-011",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "A team is building a multi-agent system for insurance claim processing. The coordinator delegates to an 'assessment' subagent and a 'fraud detection' subagent in parallel. Both subagents need the claim details, but the fraud detection subagent also needs the claimant's historical data. How should context be passed?",
    "options": [
      "Pass only the claim details to the assessment subagent, and pass the claim details plus historical data to the fraud detection subagent, each as structured task descriptions via separate Task tool calls",
      "Pass the full claim file plus historical data to both subagents so they have complete context",
      "Store the claim file in a shared database and pass the database query to both subagents",
      "Have the coordinator summarize all information into a single briefing document and pass it to both subagents"
    ],
    "correct": 0,
    "explanation": "Each subagent should receive only the context it needs for its specific task, passed as a structured task description via the Task tool. The assessment subagent needs only claim details, while the fraud subagent needs claim details plus historical data. Option B (full context to both) wastes tokens and violates the principle of minimal context passing; the assessment subagent does not need historical data. Option C (shared database) adds infrastructure complexity and breaks the clean Task-based invocation pattern. Option D (single briefing) ignores the different context needs of each subagent."
  },
  {
    "id": "cca-d1-012",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "You are designing a subagent invocation strategy for a research platform. The coordinator needs to spawn three subagents to analyze different aspects of a dataset. Each subagent will return findings that the coordinator must synthesize. A developer asks how findings should be structured in the subagent's return. What is the best practice?",
    "options": [
      "Subagents should return free-form prose that the coordinator can interpret naturally",
      "Subagents should return complete findings with structured metadata (e.g., confidence levels, data sources, key metrics) so the coordinator can efficiently synthesize across multiple subagent responses",
      "Subagents should return raw tool outputs without any processing to preserve data fidelity",
      "Subagents should write results to a shared file system and return the file path to the coordinator"
    ],
    "correct": 1,
    "explanation": "Subagents should return complete findings with structured metadata so the coordinator can efficiently compare, prioritize, and synthesize across subagent responses. Option A (free-form prose) makes synthesis harder and less reliable since the coordinator would need to parse unstructured text. Option C (raw tool outputs) shifts processing burden to the coordinator and may include irrelevant data. Option D (file system) introduces external state management and reduces the self-contained nature of the agent communication."
  },
  {
    "id": "cca-d1-013",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "Your coordinator agent needs to spawn a subagent for competitive analysis. The competitive analysis requires data from three different tools: a web scraper, a financial data API, and a news aggregator. Should the coordinator pass the raw data from all three tools to the subagent, or let the subagent call the tools itself?",
    "options": [
      "The coordinator should pre-fetch all data from the three tools and pass the raw results to the subagent",
      "The coordinator should pass the task description and let the subagent call the tools itself, since the subagent can adaptively decide what data to fetch based on its analysis needs",
      "The coordinator should create three separate subagents, one per tool, and then a fourth subagent to synthesize",
      "The coordinator should pass the task description with pre-fetched data from one tool and let the subagent fetch the rest"
    ],
    "correct": 1,
    "explanation": "When a subagent's work requires adaptive tool usage (where what to fetch depends on interim findings), the subagent should have access to the tools and drive its own data gathering. This enables the subagent to make intelligent decisions about what data to request based on what it discovers. Option A (pre-fetch all) may fetch irrelevant data and miss data the subagent would have adaptively requested. Option C (one subagent per tool) over-fragments the task when a single subagent with tool access can handle the integrated analysis. Option D is an arbitrary hybrid that does not follow a clear design principle."
  },
  {
    "id": "cca-d1-014",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "A developer is spawning subagents using the Task tool for a document processing pipeline. They notice that subagents are consuming excessive tokens because they receive context from the coordinator that is irrelevant to their specific task. What is the root cause and fix?",
    "options": [
      "The developer is not properly scoping the task description; they should include only the complete, relevant findings and structured metadata the subagent needs rather than forwarding the coordinator's accumulated context",
      "The Task tool has a bug that leaks coordinator context; upgrade to the latest SDK version",
      "Token consumption is expected in multi-agent systems and cannot be optimized",
      "The subagent's system prompt is too long and should be shortened"
    ],
    "correct": 0,
    "explanation": "Context isolation is a key benefit of the Task tool, but the developer must actively scope what context to pass. If the developer forwards the coordinator's entire accumulated context instead of extracting only relevant information, subagents will waste tokens on irrelevant data. Option B blames the SDK when the issue is in the developer's context-passing design. Option C is defeatist and ignores that context isolation is specifically designed to optimize token usage. Option D (system prompt length) may contribute to token usage but is not the root cause described in the scenario."
  },
  {
    "id": "cca-d1-015",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "You need to spawn five subagents to research different market segments. The results from each subagent are independent, and the coordinator will synthesize them afterward. One developer proposes spawning them sequentially 'to be safe'. Another proposes parallel spawning. What is the correct architectural decision?",
    "options": [
      "Sequential spawning is safer because it prevents race conditions in the coordinator's context",
      "Parallel spawning is correct because the tasks are independent; the Task tool supports concurrent execution, reducing total latency without race conditions since each subagent has isolated context",
      "Parallel spawning should be limited to 3 concurrent subagents to avoid API rate limits",
      "Sequential spawning is preferred because the coordinator needs to validate each subagent's output before spawning the next"
    ],
    "correct": 1,
    "explanation": "When subagent tasks are independent, parallel spawning via multiple Task calls is the correct approach. Each subagent has isolated context so there are no race conditions. This dramatically reduces total latency. Option A's concern about race conditions is unfounded because context isolation means subagents cannot interfere with each other. Option C's arbitrary concurrency limit of 3 is not a design principle; rate limits should be handled at the infrastructure level. Option D describes a sequential pipeline pattern that is appropriate only when outputs depend on each other, which is not the case here."
  },
  {
    "id": "cca-d1-016",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "Your subagent returns the following to the coordinator: 'I searched the database and found some relevant results. The customer seems to have a history of late payments.' A senior architect reviews this and flags it as inadequate. Why?",
    "options": [
      "The subagent should have returned structured metadata including specific payment dates, amounts, frequency of late payments, and confidence in the assessment, not vague prose",
      "The response is too short; subagents should return at least 500 words",
      "The subagent should have directly emailed the findings to the stakeholder instead of returning to the coordinator",
      "The response format is fine; the architect is being overly prescriptive"
    ],
    "correct": 0,
    "explanation": "Subagent returns should include complete findings with structured metadata so the coordinator can make informed decisions. Vague prose like 'seems to have a history' provides no actionable data for synthesis. The coordinator needs specific data points: dates, amounts, frequency, and confidence levels. Option B (word count) is an arbitrary metric that does not address the quality issue. Option C (direct email) violates the hub-and-spoke pattern where all communication flows through the coordinator. Option D ignores the well-established principle that structured returns enable better coordination."
  },
  {
    "id": "cca-d1-017",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "Your fintech company is building an agent that can execute wire transfers over $10,000. A developer implements the safeguard by adding a system prompt instruction: 'Always ask for manager approval before executing transfers over $10,000.' During a security review, this design is rejected. What is the correct approach?",
    "options": [
      "Strengthen the prompt by adding 'CRITICAL: You MUST NOT under any circumstances execute transfers over $10,000 without manager approval'",
      "Add a second LLM call to verify the first model's compliance with the approval policy",
      "Use a fine-tuned model specifically trained to follow financial compliance rules",
      "Implement programmatic enforcement in the application layer that intercepts wire transfer tool calls, checks the amount, and requires a human-in-the-loop approval workflow before executing transfers over $10,000"
    ],
    "correct": 3,
    "explanation": "Financial operations require PROGRAMMATIC enforcement, not prompt-based guidance. The application layer must intercept the tool call, check the amount, and enforce a human-in-the-loop approval flow. This provides a deterministic guarantee that cannot be bypassed by prompt injection or model error. Option A (stronger prompt) is still prompt-based and can be bypassed. Option B (second LLM verification) is still probabilistic and compounds error rates rather than eliminating them. Option C (fine-tuned model) is still fundamentally probabilistic; no amount of fine-tuning provides a deterministic guarantee for financial controls."
  },
  {
    "id": "cca-d1-018",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "An e-commerce company's agent can modify product listings, adjust prices, and process refunds. The team needs to decide how to enforce a policy that refunds over $500 require supervisor approval. A developer argues that since the model reliably follows the prompt instruction 98% of the time, prompt-based enforcement is sufficient. How should you respond?",
    "options": [
      "98% compliance is acceptable for most business operations; approve the prompt-based approach",
      "Add a secondary prompt check to bring compliance to 99.96%, which is sufficient",
      "For financial operations, even 98% compliance is unacceptable because the 2% failure rate represents real monetary losses; implement programmatic enforcement with human-in-the-loop for refunds over $500",
      "Use a rule-based post-processing step that parses the model's output text to detect unauthorized refund attempts"
    ],
    "correct": 2,
    "explanation": "Financial operations demand deterministic enforcement. A 2% failure rate on refund approvals means real unauthorized refunds. Programmatic enforcement in the application layer intercepts the refund tool call and gates it behind supervisor approval, providing a 100% guarantee. Option A normalizes an unacceptable risk for financial operations. Option B (stacking prompts) still leaves a probabilistic gap and 99.96% is still not deterministic. Option D (text parsing) is fragile and still relies on the model's output format being consistent, which is not guaranteed."
  },
  {
    "id": "cca-d1-019",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "A healthcare agent assists doctors by retrieving patient records and suggesting treatment plans. The system must enforce HIPAA compliance by ensuring the agent never includes patient identifiers in log outputs. A developer proposes handling this with a system prompt instruction. A security engineer disagrees. Who is correct and why?",
    "options": [
      "The developer is correct; HIPAA compliance through prompts is standard practice in healthcare AI",
      "The security engineer is correct; compliance requirements like HIPAA must be enforced programmatically by sanitizing log outputs in the application layer, independent of model behavior",
      "The security engineer should implement a secondary AI model that reviews logs for PHI before storage",
      "Both are partially correct; use prompts for the model and also have manual log reviews quarterly"
    ],
    "correct": 3,
    "explanation": "The security engineer is correct. HIPAA compliance is a regulatory requirement that demands deterministic, programmatic enforcement. Log sanitization must happen in the application layer, stripping patient identifiers before any data reaches logs, regardless of what the model outputs. Option A is dangerously wrong because prompt-based compliance provides no guarantee and would not satisfy a HIPAA audit. Option D (quarterly manual reviews) is reactive, not preventive, and patient data would already be exposed in logs. Option C (secondary AI review) is still probabilistic and would not pass a compliance audit."
  },
  {
    "id": "cca-d1-020",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "Your company's internal IT support agent can reset passwords, modify user permissions, and deactivate accounts. The security team requires that account deactivation always goes through a human approval step. For password resets, prompt-based confirmation is acceptable since the user themselves initiates the request. Which architectural pattern best fits these requirements?",
    "options": [
      "Apply programmatic human-in-the-loop enforcement to all three operations for maximum security",
      "Use prompt-based guidance for all three operations since the agent is for internal use only",
      "Implement a single approval queue for all operations with varying SLAs based on risk level",
      "Apply programmatic enforcement with human-in-the-loop for account deactivation (high-stakes), and use prompt-based confirmation for password resets (low-stakes, user-initiated), applying proportionate controls based on risk level"
    ],
    "correct": 3,
    "explanation": "The correct approach applies proportionate controls: programmatic enforcement for high-stakes operations (account deactivation) and prompt-based guidance for low-stakes operations (user-initiated password resets). Option A (programmatic enforcement for everything) is disproportionate and would create unnecessary friction for low-risk password resets. Option B (prompts for everything) fails to protect the high-stakes account deactivation operation. Option C (single approval queue) adds latency to low-risk operations unnecessarily and conflates different risk levels."
  },
  {
    "id": "cca-d1-021",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "An agent handles customer escalations in a support system. When a customer expresses extreme frustration or mentions legal action, the agent should hand off to a human supervisor. A developer implements this by prompting the model to output '[ESCALATE]' when it detects these conditions, then parsing the output for this tag. What is the architectural concern?",
    "options": [
      "The tag format should be XML-based for better parsing reliability",
      "Escalation in a high-stakes scenario (legal threats, extreme distress) should be enforced programmatically through sentiment analysis or keyword detection in the application layer, not left to model discretion via prompt-based instructions",
      "The model should directly call an escalation tool rather than outputting a text tag, but prompt-based detection is fine for the triggering logic",
      "The developer should use a fine-tuned classifier model for escalation detection instead of the main agent model"
    ],
    "correct": 1,
    "explanation": "Legal threats and extreme customer distress represent high-stakes scenarios where escalation must be guaranteed. Relying on the model to decide when to output an escalation tag is prompt-based enforcement of a high-stakes workflow. The application layer should use programmatic detection (sentiment analysis, keyword detection) to trigger escalation deterministically. Option A improves parsing but does not address the fundamental issue of relying on the model to decide when to escalate. Option C correctly moves to a tool call but still relies on prompt-based triggering logic. Option D (fine-tuned classifier) is still probabilistic, not deterministic."
  },
  {
    "id": "cca-d1-022",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "A developer working with Claude's Agent SDK implements a PostToolUse hook that reformats every file-read tool's output to strip ANSI color codes and normalize line endings. Another developer argues this should be done in the tool implementation itself. What is the correct architectural guidance?",
    "options": [
      "PostToolUse hooks are the correct place for output normalization because they provide a centralized, deterministic processing layer that operates outside the NLP pipeline and applies consistently across all tool outputs",
      "Tool implementations should handle their own output normalization since each tool knows its output format best",
      "The model should be prompted to ignore ANSI codes and line ending differences",
      "A separate middleware service should process all tool outputs before they reach the agent"
    ],
    "correct": 0,
    "explanation": "PostToolUse hooks are specifically designed for output normalization. They provide deterministic guarantees, operate outside the NLP pipeline, and apply consistently as a centralized processing layer. Option B (per-tool normalization) scatters the concern across multiple tools, making it harder to maintain and risking inconsistency. Option C (prompting the model) is unreliable since the model may still be confused by raw ANSI codes in its context. Option D (middleware service) adds unnecessary infrastructure when the SDK provides hooks for exactly this purpose."
  },
  {
    "id": "cca-d1-023",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "Your team needs to ensure that an agent never executes a 'delete_production_database' tool call, even if a prompt injection tricks the model into attempting it. A developer suggests adding a strong system prompt warning. A security engineer proposes using an Agent SDK hook. Which approach provides the required guarantee?",
    "options": [
      "The system prompt approach is sufficient if the warning is placed in the correct position within the prompt",
      "Use both the system prompt warning and the hook together for defense-in-depth",
      "The Agent SDK hook that intercepts tool calls and blocks 'delete_production_database' provides a deterministic guarantee because hooks operate outside the NLP pipeline and cannot be bypassed by prompt injection",
      "Remove the tool from the agent's tool list entirely since hooks add latency"
    ],
    "correct": 2,
    "explanation": "Agent SDK hooks provide DETERMINISTIC guarantees because they operate in the application layer, outside the NLP pipeline. A hook that intercepts and blocks the dangerous tool call cannot be bypassed by prompt injection, model confusion, or any other NLP-layer attack. Option A (prompt only) can be bypassed by prompt injection, which is the exact threat scenario described. Option B (defense-in-depth) sounds reasonable but the question asks for the approach that provides the required guarantee, which is the hook alone. Option D (removing the tool) may be the simplest fix if the tool is never needed, but if the tool is needed in controlled circumstances, a hook provides selective blocking."
  },
  {
    "id": "cca-d1-024",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "An Agent SDK PostToolUse hook is set up to intercept file-write operations and check that the target path is within an allowed directory. During testing, the developer notices the model sometimes passes a path with '../' sequences to escape the allowed directory. The hook currently checks with a simple string prefix match. What should be improved?",
    "options": [
      "Add a prompt instruction telling the model to never use '../' in file paths",
      "The hook should canonicalize the path (resolve symlinks and relative segments) before performing the directory containment check, ensuring deterministic enforcement regardless of how the model constructs the path",
      "Log the violation and alert the security team but allow the write to proceed",
      "Add a second hook that specifically checks for '../' sequences in paths"
    ],
    "correct": 3,
    "explanation": "The hook should canonicalize paths before checking containment, resolving all '../' sequences, symlinks, and relative components to an absolute path. This provides robust, deterministic enforcement regardless of path manipulation attempts. Option A (prompt instruction) is non-deterministic and can be bypassed. Option D (checking for '../') is a blocklist approach that misses other bypass techniques like symlinks. Option C (log and allow) defeats the purpose of enforcement by allowing the violation."
  },
  {
    "id": "cca-d1-025",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "A developer uses Agent SDK hooks for three purposes: (1) blocking dangerous tool calls, (2) normalizing tool outputs, and (3) adjusting the model's temperature parameter based on the current task phase. Which of these is NOT an appropriate use of hooks?",
    "options": [
      "Blocking dangerous tool calls is not appropriate; this should be in the tool implementation",
      "Normalizing tool outputs is not appropriate; the model should handle format differences",
      "Adjusting the model's temperature parameter is not appropriate for hooks; hooks are for deterministic tool-call-level operations, not for modifying model inference parameters which should be set at the API call level",
      "All three are appropriate uses of hooks"
    ],
    "correct": 2,
    "explanation": "Hooks are designed for deterministic, tool-call-level operations: intercepting/blocking tool calls and normalizing tool outputs. Adjusting model temperature is an inference parameter that should be managed at the API call level, not through tool hooks. Option A is wrong because blocking dangerous tool calls is a primary use case for hooks. Option B is wrong because output normalization is another core hook use case. Option D is wrong because temperature adjustment does not belong in the hook layer."
  },
  {
    "id": "cca-d1-026",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "Your team needs to build an agent that processes invoices through a fixed sequence: extract line items, validate against purchase orders, calculate tax, and generate an accounting entry. The steps and their order never change. Which task decomposition pattern is most appropriate?",
    "options": [
      "Dynamic adaptive decomposition so the agent can skip unnecessary steps",
      "A single monolithic prompt that handles all steps in one pass",
      "A multi-agent system with a coordinator that dynamically assigns steps to subagents",
      "A fixed sequential pipeline where each step is a discrete stage with defined inputs and outputs, ensuring predictable execution"
    ],
    "correct": 3,
    "explanation": "Fixed sequential pipelines are the correct pattern for predictable, well-defined work where steps and order are known in advance. Each stage has defined inputs and outputs, making the system testable and debuggable. Option A (dynamic adaptive) is over-engineered for predictable work; dynamic decomposition is for open-ended problems where the steps are unknown. Option B (monolithic prompt) risks attention dilution when handling multiple complex steps and is harder to debug. Option C (multi-agent with coordinator) adds unnecessary orchestration complexity for a simple sequential flow."
  },
  {
    "id": "cca-d1-027",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "An engineering team is building an agent to perform comprehensive code reviews of large pull requests (500+ files changed). They implement a single-pass approach where the entire diff is sent to the model at once with instructions to check for security issues, performance problems, style violations, and logic errors. Reviews are coming back with missed issues. What is the most likely cause and fix?",
    "options": [
      "The model needs a longer context window to handle the large diff",
      "The prompt should more strongly emphasize the importance of thoroughness",
      "Attention dilution is the likely cause; implement a multi-pass review where each pass focuses on a single concern (security, performance, style, logic) to maintain focused attention on each dimension",
      "Switch to a more capable model that can handle complex multi-dimensional analysis"
    ],
    "correct": 2,
    "explanation": "Attention dilution occurs when a model is asked to focus on too many dimensions simultaneously across a large input. Multi-pass review solves this by dedicating each pass to a single concern, maintaining focused attention. Option A (longer context) does not address the attention dilution problem; the model may have the capacity to hold the diff but cannot effectively attend to all quality dimensions at once. Option B (stronger prompt) does not solve the fundamental attention limitation. Option D (more capable model) does not address the architectural issue; even the most capable models benefit from focused attention via multi-pass."
  },
  {
    "id": "cca-d1-028",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "You are building an open-ended research agent that must investigate a user's question by searching multiple sources, following leads, and synthesizing findings. The research path cannot be predetermined because each finding may open new avenues of inquiry. Which task decomposition strategy is correct?",
    "options": [
      "A fixed sequential pipeline with predefined research stages",
      "A single prompt with comprehensive research instructions",
      "Pre-compute all possible research paths and let the user select which to follow",
      "Dynamic adaptive decomposition where the agent determines next steps based on interim findings, with the model driving the research direction through its tool calls"
    ],
    "correct": 3,
    "explanation": "Dynamic adaptive decomposition is the correct strategy for open-ended tasks where the execution path depends on interim results. The agent uses tool calls to explore and adapts its strategy based on findings. Option A (fixed pipeline) cannot accommodate the unpredictable nature of open-ended research. Option B (single prompt) lacks the iterative refinement needed for complex research and risks attention dilution. Option C (pre-computed paths) is impractical for truly open-ended research and removes the agent's ability to adaptively respond to discoveries."
  },
  {
    "id": "cca-d1-029",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "A team building a document analysis agent notices that when they ask the model to simultaneously extract entities, classify sentiment, summarize content, and identify key themes from a long document, the entity extraction quality drops significantly compared to when done in isolation. What architectural change addresses this?",
    "options": [
      "Increase the model's temperature to encourage more diverse attention patterns",
      "Add few-shot examples for entity extraction to boost its priority in the model's attention",
      "Use a larger context window to give the model more space for each task",
      "Decompose into multiple focused passes: one for entity extraction, one for sentiment, one for summarization, and one for theme identification, then merge results"
    ],
    "correct": 3,
    "explanation": "This is a classic attention dilution problem. When the model must attend to multiple analytical dimensions simultaneously, performance degrades on each dimension. Multi-pass decomposition gives each analytical task full attention. Option A (higher temperature) introduces more randomness, not more focused attention. Option B (few-shot examples) may marginally help entity extraction but does not solve the fundamental attention competition between tasks. Option C (larger context) provides more input space but does not address the attention dilution caused by competing analytical objectives."
  },
  {
    "id": "cca-d1-030",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "Your team is deciding between two task decomposition approaches for a content moderation pipeline that checks user posts for hate speech, spam, personal information, and copyright violations. The checks are independent and well-defined. Approach A: a dynamic agent that decides which checks to run. Approach B: a fixed pipeline that runs all four checks every time. Which is correct and why?",
    "options": [
      "Approach A is better because it can skip unnecessary checks for performance",
      "Approach B is correct because the checks are well-defined and mandatory; a fixed sequential pipeline ensures all checks are consistently applied and is easier to audit for compliance",
      "Approach A is better because it can prioritize checks based on content type",
      "Neither; each check should be a separate independent service with no pipeline coordination"
    ],
    "correct": 1,
    "explanation": "For well-defined, mandatory checks, a fixed pipeline ensures consistency and auditability. Every post goes through every check, which is a compliance requirement for content moderation. Option A (dynamic agent skipping checks) is dangerous for compliance since a model might decide to skip a check that was actually needed. Option C (dynamic prioritization) sounds efficient but content moderation requires all checks to run regardless. Option D (independent services with no coordination) makes it hard to enforce that all checks are applied and to aggregate results."
  },
  {
    "id": "cca-d1-031",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "A multi-pass code review agent performs three passes: security analysis, performance analysis, and correctness analysis. A developer notices that findings from Pass 1 (security) sometimes reveal context that would improve Pass 2 (performance). For example, a security finding about unencrypted data transfer implies a performance opportunity for batch encryption. Should Pass 2 receive Pass 1's findings?",
    "options": [
      "No, each pass must be completely independent to prevent cross-contamination of concerns",
      "Yes, but only if the coordinator extracts and passes relevant cross-cutting findings as structured context to subsequent passes, maintaining each pass's primary focus while enriching its context",
      "Yes, pass all raw findings from Pass 1 into Pass 2's prompt",
      "Create a separate cross-cutting concerns pass instead of enriching individual passes"
    ],
    "correct": 1,
    "explanation": "The coordinator can enrich subsequent passes with relevant findings from earlier passes, provided the context is extracted, structured, and focused on what is relevant to the next pass's primary concern. Option A (complete independence) misses valuable cross-cutting insights. Option C (raw findings dump) would dilute Pass 2's attention with all of Pass 1's findings, most of which are irrelevant to performance. Option D (separate cross-cutting pass) adds complexity when the coordinator can simply pass relevant context between existing passes."
  },
  {
    "id": "cca-d1-032",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "You are an architect helping a team decide on task decomposition for a customer email response agent. The agent must: (1) classify the email intent, (2) look up relevant account data, (3) draft a response, and (4) check the response against company tone guidelines. A developer proposes handling this in a single model call. What is your recommendation?",
    "options": [
      "A single call is fine because the model can handle multi-step reasoning",
      "Use a fixed sequential pipeline: classify intent first, then use that classification to scope the data lookup, then draft the response with the data, then validate tone in a separate pass",
      "Use dynamic adaptive decomposition so the agent can decide which steps to skip",
      "Run all four steps in parallel since they are independent"
    ],
    "correct": 1,
    "explanation": "This is a well-defined sequential workflow where each step's output feeds the next. A fixed sequential pipeline ensures each step gets focused attention and the pipeline is debuggable. Option A (single call) risks attention dilution across four distinct tasks and makes debugging difficult. Option C (dynamic adaptive) is unnecessary for a well-defined, predictable workflow. Option D (parallel execution) is incorrect because the steps have dependencies: data lookup depends on classification, drafting depends on data, and tone checking depends on the draft."
  },
  {
    "id": "cca-d1-033",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "An engineer is using Claude Code to develop a complex feature. They have been working in a session for 2 hours, accumulating extensive context about the codebase. The session's context is now stale because a colleague merged a large refactoring PR to main. The engineer wants to continue the feature work. What is the correct session management approach?",
    "options": [
      "Use --resume to continue the existing session since it has valuable context about the feature work",
      "Use fork_session to create a branch from the current session that can incorporate the new changes",
      "Continue the existing session but add a note to the prompt about the refactoring changes",
      "Start a fresh session because the accumulated context contains references to code that no longer exists after the refactoring, making the stale data actively harmful to decision-making"
    ],
    "correct": 3,
    "explanation": "When the codebase has undergone significant changes (like a large refactoring), the accumulated context becomes stale and actively harmful because the model would reference code structures, file paths, and patterns that no longer exist. A fresh start is correct. Option A (--resume) would continue with stale context that references non-existent code. Option B (fork_session) branches from the stale context, which does not solve the staleness problem. Option C (adding a note) does not reliably override the extensive stale context already in the session."
  },
  {
    "id": "cca-d1-034",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "A developer is exploring two different approaches to implementing a search algorithm. They have a working session with substantial context about the codebase and requirements. They want to try Approach A (BFS-based) and Approach B (DFS-based) independently, then compare results. What is the optimal session management strategy?",
    "options": [
      "Implement both approaches sequentially in the same session",
      "Start two completely fresh sessions, one for each approach",
      "Use --resume after completing Approach A to go back and try Approach B",
      "Use fork_session to create two divergent branches from the current session, preserving the shared context about the codebase and requirements while allowing independent exploration of each approach"
    ],
    "correct": 3,
    "explanation": "fork_session is designed exactly for this use case: exploring divergent approaches from a common context. Both forks retain the valuable codebase and requirements context. Option A (sequential in same session) means Approach B is contaminated by Approach A's exploration, and there is no clean comparison. Option B (fresh sessions) wastes the accumulated context and requires re-establishing codebase understanding in each session. Option C (--resume) continues the same session linearly and does not provide parallel divergent exploration."
  },
  {
    "id": "cca-d1-035",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "A developer had a productive debugging session yesterday where they identified the root cause of a complex bug and developed a fix strategy, but did not finish implementing the fix. The codebase has not changed since yesterday. Today they want to continue the work. What should they do?",
    "options": [
      "Start a fresh session and re-explain the bug and fix strategy from scratch",
      "Use fork_session to branch from yesterday's session",
      "Use --resume to continue yesterday's session, which retains the valid context about the bug analysis and fix strategy",
      "Ask a colleague to finish the implementation since context from yesterday is lost"
    ],
    "correct": 2,
    "explanation": "--resume is the correct choice when the session context is still valid (the codebase has not changed) and you want to continue where you left off. The session contains valuable debugging analysis and strategy that would be costly to recreate. Option A (fresh start) wastes the context from yesterday's analysis and requires re-establishing the debugging understanding. Option B (fork_session) is for divergent exploration, not linear continuation. Option D is unnecessary since session resumption preserves the context."
  },
  {
    "id": "cca-d1-036",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "A developer resumes a session from two weeks ago to continue a feature. The session had detailed context about the feature design. However, the team has since changed the database schema, updated three API contracts, and refactored the authentication module. The developer uses --resume and the agent produces code that references the old schema. What went wrong?",
    "options": [
      "The --resume flag has a bug that does not properly reload session state",
      "The developer should have used fork_session instead of --resume",
      "The agent should have automatically detected the schema changes and adapted",
      "The session context was stale due to extensive codebase changes; the developer should have started a fresh session instead of resuming with outdated context from two weeks ago"
    ],
    "correct": 3,
    "explanation": "The accumulated context from two weeks ago references database schemas, API contracts, and authentication patterns that have since changed. Resuming with this stale context caused the model to generate code based on outdated information. A fresh start would have allowed the model to re-examine the current codebase state. Option A incorrectly blames the tooling. Option B (fork_session) would branch from the same stale context, not solving the problem. Option C (automatic detection) is unrealistic; the model works with the context it is given and cannot independently verify whether its historical context matches the current codebase."
  },
  {
    "id": "cca-d1-037",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "A team is implementing a workflow where an agent classifies support tickets, and based on the classification, routes to one of three specialized handling pipelines: billing, technical, or account management. The routing decision must be 100% reliable because misrouted tickets incur SLA penalties. How should this be implemented?",
    "options": [
      "Implement programmatic enforcement: the model outputs a classification, then the application layer validates the classification against a predefined set, defaults to a safe fallback for unrecognized outputs, and routes deterministically based on the validated classification",
      "Use a prompt instructing the model to output the category and trust the model's classification to drive routing",
      "Use two separate models to classify independently and route based on consensus",
      "Pre-classify tickets using keyword matching and bypass the model entirely"
    ],
    "correct": 0,
    "explanation": "The application layer must validate the model's output against a predefined set of valid classifications and route deterministically. If the model outputs an unexpected value, a safe fallback routing ensures no ticket is lost. Option B relies entirely on the model with no validation, risking misrouting from model errors. Option C (dual model consensus) is expensive and still does not guarantee valid classification values. Option D (keyword matching only) loses the nuanced understanding that the model provides for ambiguous tickets."
  },
  {
    "id": "cca-d1-038",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "An architect is reviewing a multi-agent system design. The coordinator spawns a 'data retrieval' subagent and a 'data analysis' subagent. The design shows the data retrieval subagent passing its raw results directly to the analysis subagent via a shared memory store, bypassing the coordinator. What is the architectural concern?",
    "options": [
      "This violates the hub-and-spoke pattern; all inter-subagent communication should flow through the coordinator, which maintains visibility, can transform data between stages, and ensures proper context scoping",
      "Shared memory stores are too slow for inter-agent communication",
      "The data retrieval subagent should also perform the analysis to reduce communication overhead",
      "The shared memory store should be replaced with a message queue for better reliability"
    ],
    "correct": 0,
    "explanation": "Direct subagent-to-subagent communication bypasses the coordinator, violating hub-and-spoke. The coordinator must mediate all communication to maintain visibility into data flow, control context scoping, and transform data between stages as needed. Option B (performance concern) misidentifies the issue as a performance problem rather than an architectural violation. Option C (combining agents) loses the specialization benefit. Option D (message queue) changes the mechanism but still bypasses the coordinator, perpetuating the architectural violation."
  },
  {
    "id": "cca-d1-039",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "A developer implements an Agent SDK hook that intercepts all tool calls and adds rate limiting: no more than 5 tool calls per minute. During testing, they notice the agent sometimes fails to complete tasks because it hits the rate limit during intensive research phases. What is the correct design adjustment?",
    "options": [
      "Increase the rate limit to 100 calls per minute to effectively remove the constraint",
      "Remove the rate limit entirely since hooks should not constrain agent behavior",
      "Replace the blanket rate limit with targeted hooks: use hooks for their intended purpose of blocking dangerous operations and normalizing outputs, and handle rate limiting at the infrastructure/API level where it can be configured with appropriate limits, retries, and backoff",
      "Add a prompt instruction telling the model to space out its tool calls"
    ],
    "correct": 0,
    "explanation": "Hooks are designed for deterministic tool-call-level operations like blocking dangerous calls and normalizing outputs. Blanket rate limiting is an infrastructure concern better handled at the API/infrastructure level with proper retry logic and backoff. Option B (remove entirely) ignores that some tool-level controls are appropriate. Option A (very high limit) is a workaround that does not address the design issue. Option D (prompt-based pacing) is unreliable and non-deterministic."
  },
  {
    "id": "cca-d1-040",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domainNumber": 1,
    "domain": "agentic-architecture",
    "question": "A team is building an agent for a compliance-heavy financial institution. The agent performs risk assessments by analyzing market data, client portfolio data, and regulatory requirements. The assessment involves three distinct phases: data gathering, quantitative analysis, and report generation. A junior architect proposes using dynamic adaptive decomposition. A senior architect disagrees. Who is correct?",
    "options": [
      "The junior architect is correct because financial analysis requires adaptive reasoning",
      "The senior architect is correct; since the phases are well-defined and the sequence is fixed (you must gather data before analyzing, and analyze before reporting), a fixed sequential pipeline provides predictability, auditability, and compliance traceability that dynamic decomposition cannot guarantee",
      "Neither is correct; this should be a single monolithic model call for consistency",
      "Both are partially correct; use dynamic decomposition within each fixed phase"
    ],
    "correct": 1,
    "explanation": "In compliance-heavy environments with well-defined sequential phases, a fixed sequential pipeline is correct. It provides auditability (each phase's inputs and outputs are logged), predictability (the same phases execute every time), and compliance traceability (regulators can verify each step). Option A overlooks that fixed pipelines can still perform sophisticated analysis within each stage. Option C (monolithic call) risks attention dilution across three complex phases and is nearly impossible to audit. Option D (hybrid) adds unnecessary complexity when the phases are well-defined and sequential."
  },
  {
    "id": "cca-d2-001",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "Your team deployed an MCP server with 12 tools for a code-review agent. Users report that the agent frequently calls the 'run_linter' tool when they ask it to 'check formatting,' even though a dedicated 'format_check' tool exists. The 'run_linter' description says 'Analyzes code for issues' and the 'format_check' description says 'Checks code.' What is the most proportionate fix?",
    "options": [
      "Expand the 'format_check' description to explicitly mention formatting, style, whitespace, and indentation checks, and clarify that 'run_linter' is for logical errors and code smells",
      "Build a routing classifier that intercepts user messages and maps keywords like 'formatting' to the correct tool before Claude sees them",
      "Merge 'run_linter' and 'format_check' into a single tool to eliminate ambiguity",
      "Add a system prompt instruction that says 'Always use format_check when the user mentions formatting'"
    ],
    "correct": 0,
    "explanation": "Tool descriptions are the PRIMARY mechanism for tool selection. The proportionate fix is to expand descriptions to be more specific and disambiguating before resorting to heavier solutions. Option B (routing classifier) violates the principle of trying description improvements first—classifiers are disproportionate when descriptions haven't been optimized. Option C (merging tools) loses useful separation of concerns and doesn't address the root cause of vague descriptions. Option D (system prompt override) is fragile and doesn't help the model understand tool purpose—it's a band-aid that won't generalize to similar ambiguities."
  },
  {
    "id": "cca-d2-002",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "An MCP server for a customer support agent returns the following when a database query finds no matching tickets: {\"isError\": true, \"content\": [{\"type\": \"text\", \"text\": \"No tickets found for customer ID 4412\"}]}. Support staff complain that the agent keeps retrying the search with variations of the customer ID. What is wrong?",
    "options": [
      "The server should return a 404 HTTP status code instead of using isError",
      "The isError flag should be false because 'no results found' is a valid empty result, not an error—setting isError to true causes the model to treat it as a failure and retry",
      "The agent needs a retry limit configured in the system prompt to cap attempts at three",
      "The server should return an empty array instead of any text content"
    ],
    "correct": 1,
    "explanation": "A valid empty result (no matching records) is semantically different from an access failure or error. Setting isError: true signals to the model that something went wrong, prompting retry behavior. The correct fix is isError: false with a clear message that no results were found. Option A (404 status) confuses HTTP transport with MCP protocol semantics—MCP uses its own error signaling. Option C (retry limit in system prompt) is a workaround that doesn't fix the root cause—the server is incorrectly categorizing a valid result as an error. Option D (empty array) loses the helpful explanatory message and doesn't fix the core isError misuse."
  },
  {
    "id": "cca-d2-003",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "You are designing an agent that must perform a compliance check on every document before filing it. The compliance check tool is called 'verify_compliance.' Some users have reported that the agent occasionally skips the compliance step and files documents directly. Which tool_choice configuration ensures the compliance check always runs?",
    "options": [
      "Set tool_choice to 'auto' and add a strongly worded system prompt reminding the agent to always check compliance",
      "Remove the filing tool so the agent has no option but to run compliance",
      "Set tool_choice to 'any' so the agent must call at least one tool on every turn",
      "Set tool_choice to the named tool 'verify_compliance' for the compliance-check step of the workflow, then switch to 'auto' for subsequent steps"
    ],
    "correct": 3,
    "explanation": "Named tool_choice forces the model to call a specific tool, making it ideal for mandatory workflow steps like compliance verification. After the forced step completes, switching back to 'auto' restores normal flexible behavior. Option A ('auto' + system prompt) is unreliable—'auto' means the model decides whether to call a tool, and system prompts are not guarantees. Option B (removing the filing tool) breaks the workflow entirely and doesn't solve the ordering problem. Option C ('any') forces a tool call but doesn't specify which tool—the agent could call the filing tool instead."
  },
  {
    "id": "cca-d2-004",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "Your organization has a shared MCP server for Jira integration. A developer wants to add their personal Jira API token so Claude can access their tickets. Where should the credential be stored?",
    "options": [
      "In ~/.claude.json using environment variable expansion (e.g., ${JIRA_TOKEN}) that references a locally set environment variable",
      "In the project's .mcp.json file using the token value directly so all team members can use it",
      "In a .env file committed to the repository alongside .mcp.json",
      "Hardcoded in the MCP server's source code as a default fallback"
    ],
    "correct": 0,
    "explanation": "Personal credentials belong in ~/.claude.json (user-scoped, not version-controlled), and environment variable expansion (${JIRA_TOKEN}) keeps the actual secret out of any config file. Option B (token directly in .mcp.json) would expose a personal credential in version-controlled project config visible to all team members. Option C (.env committed to repo) defeats the purpose of .env files—they should be gitignored, and even then, .mcp.json with env var expansion is the proper MCP pattern. Option D (hardcoded in server source) is a fundamental security anti-pattern that exposes credentials in source code."
  },
  {
    "id": "cca-d2-005",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "A developer asks Claude to find all files in a large monorepo that contain the string 'DEPRECATED_API_V1' so they can plan a migration. Which built-in tool approach is most appropriate?",
    "options": [
      "Use Read on every file in the repository to search for the string manually",
      "Use Glob to find all files matching '**/*' and then Read each one",
      "Use Write to create a shell script that performs the search, then use Bash to execute it",
      "Use Grep to search for 'DEPRECATED_API_V1' across the codebase, then use Read on specific files that need deeper inspection"
    ],
    "correct": 3,
    "explanation": "Grep is the built-in tool designed for content search across codebases. It efficiently finds matching files, and then Read can be used for targeted deeper inspection of specific results—this follows the incremental investigation pattern. Option A (Read every file) is wildly inefficient and doesn't scale to a monorepo. Option B (Glob then Read) uses Glob incorrectly—Glob finds files by name/path patterns, not by content. Option C (Write a script) is an unnecessary indirection when a purpose-built search tool already exists."
  },
  {
    "id": "cca-d2-006",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "Your team has built an MCP server with 22 tools for an enterprise data agent. During testing, the agent frequently selects the wrong tool or calls tools with incorrect parameters. Reliability has dropped to 60%. What is the primary architectural issue?",
    "options": [
      "The tool descriptions need to be longer and more detailed",
      "The system prompt needs to include a decision tree for tool selection",
      "The agent needs a more powerful Claude model to handle 22 tools",
      "22 tools exceeds the optimal range; the tools should be distributed across multiple specialized agents with 4-5 tools each"
    ],
    "correct": 3,
    "explanation": "Research shows that 18+ tools significantly reduces agent reliability. The optimal range is 4-5 tools per agent. The solution is to distribute tools across multiple specialized agents. Option A (longer descriptions) may help marginally but doesn't address the fundamental cognitive overload of 22 tools. Option B (decision tree in system prompt) adds complexity without reducing the tool count that's causing the reliability issue. Option C (more powerful model) doesn't solve the structural problem—even advanced models degrade with excessive tool counts."
  },
  {
    "id": "cca-d2-007",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "An MCP tool named 'getData' is being called by the agent when users ask to 'update data,' 'delete data,' or 'get data' because the model interprets the generic name as a catch-all data operation. What is the best fix?",
    "options": [
      "Add a routing classifier that parses user intent before tool selection",
      "Rename the tool to 'fetch_customer_record' and update its description to specify it performs read-only retrieval of customer records by ID",
      "Keep the name but add 'DO NOT use for updates or deletes' to the description",
      "Split 'getData' into four separate tools: getDataRead, getDataUpdate, getDataDelete, getDataList"
    ],
    "correct": 1,
    "explanation": "Clear, specific naming prevents misrouting. Renaming from the vague 'getData' to 'fetch_customer_record' immediately communicates the tool's read-only purpose and domain scope. Paired with an expanded description, this is the proportionate fix. Option A (routing classifier) is disproportionate—naming and description fixes should be tried first. Option C (negative instructions in description) is less effective than positive, specific naming—models respond better to clear purpose statements than prohibitions. Option D (splitting into four tools with similar prefixes) creates confusing near-duplicate names that increase misrouting risk."
  },
  {
    "id": "cca-d2-008",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "Your MCP server's 'create_invoice' tool receives a request with an amount of -500. The tool should reject this. How should the error response be structured?",
    "options": [
      "Return isError: true with a structured validation error specifying the field ('amount'), the constraint ('must be positive'), and the rejected value (-500)",
      "Return isError: true with content: 'Server error occurred' to hide implementation details",
      "Throw an unhandled exception and let the MCP framework return a generic 500 error",
      "Return isError: false with content: 'Invoice created successfully' but silently convert to absolute value"
    ],
    "correct": 0,
    "explanation": "This is a validation error (one of the four error categories). The structured response should clearly identify the field, the constraint violated, and the rejected value so the model can either fix the input or explain the issue to the user. Option B (generic 'Server error') miscategorizes a validation error as a server error, losing actionable information. Option C (unhandled exception) provides poor developer experience and no structured information for the model to act on. Option D (silent conversion) is dangerous—silently altering financial data violates data integrity and the user's intent."
  },
  {
    "id": "cca-d2-009",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "A team is building a new MCP integration for Slack messaging. A well-maintained community MCP server for Slack already exists and covers 80% of their needs. The remaining 20% involves custom internal workflow triggers. What approach should the team take?",
    "options": [
      "Build a fully custom MCP server from scratch to ensure 100% coverage of requirements",
      "Use the community Slack MCP server for the 80% and build a small supplementary MCP server for the custom 20%",
      "Fork the community server and modify it heavily to add the custom features",
      "Abandon MCP and use direct API calls for all Slack interactions"
    ],
    "correct": 1,
    "explanation": "The principle is to prefer community servers before building custom ones. Using the community server for standard Slack operations and supplementing with a focused custom server for unique needs is the most efficient approach. Option A (fully custom) wastes effort rebuilding proven functionality and ignores the community-first principle. Option C (heavy fork) creates a maintenance burden—the team now owns all upstream updates and conflicts. Option D (abandon MCP) loses the standardized tool interface, error handling, and composability that MCP provides."
  },
  {
    "id": "cca-d2-010",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "A developer needs to fix a specific function signature in a 2,000-line Python file. The exact location and current code are known. Which built-in tool approach is correct?",
    "options": [
      "Use Glob to find the file, then Write the corrected version",
      "Use Read to load the entire file, then Write to output the complete file with the change",
      "Use Bash with sed to perform the replacement",
      "Use Edit to perform a precise targeted replacement of only the function signature"
    ],
    "correct": 3,
    "explanation": "Edit is the built-in tool designed for precise, targeted modifications. It sends only the diff, making it efficient and safe for surgical changes. Option A (Glob+Write) misuses Glob (the file location is already known) and Write (which would require rewriting the entire file). Option B (Read+Write for the whole file) is the fallback approach, not the primary one—it risks introducing errors in a 2,000-line file and is inefficient. Option C (Bash with sed) bypasses the purpose-built Edit tool and is error-prone for complex replacements."
  },
  {
    "id": "cca-d2-011",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "An MCP server tool for querying a third-party API intermittently returns: {\"isError\": true, \"content\": [{\"type\": \"text\", \"text\": \"Connection timed out after 30s\"}]}. The agent currently gives up immediately after one failure. How should the system be designed to handle this?",
    "options": [
      "Increase the timeout to 120 seconds to eliminate timeouts entirely",
      "Classify this as a business logic error and present it to the user as a permanent failure",
      "Classify this as a transient error in the response and include retry guidance (e.g., suggested wait time and max retries) so the agent can make an informed retry decision",
      "Remove the isError flag and return the timeout as a successful result"
    ],
    "correct": 2,
    "explanation": "Connection timeouts are classic transient errors—they may succeed on retry. The structured error response should classify the error type and include retry guidance (wait time, max attempts) so the agent can handle it intelligently. Option A (increase timeout) doesn't eliminate transient failures and may make the user experience worse with longer waits. Option B (business logic error) miscategorizes the error—timeouts are infrastructure issues, not business rule violations, and treating them as permanent loses recoverable interactions. Option D (removing isError) would mislead the model into thinking the timeout is a valid result."
  },
  {
    "id": "cca-d2-012",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "Your project's .mcp.json defines an MCP server for database access with full read-write permissions. A new team member only needs read access for analytics queries. What is the recommended approach?",
    "options": [
      "Give the new member full read-write access and trust them not to write",
      "Add a system prompt telling the agent not to use write operations for analytics users",
      "Create a separate MCP server configuration with read-only scoped access for the analytics use case",
      "Disable the MCP server for the new member and have them use raw SQL instead"
    ],
    "correct": 2,
    "explanation": "The principle is scoped access before full access. Creating a read-only configuration ensures the analytics user cannot accidentally or intentionally modify data, following least-privilege security principles. Option A (full access + trust) violates least-privilege and creates unnecessary risk. Option B (system prompt restriction) is not a security boundary—prompts can be overridden or ignored, making this unreliable for access control. Option D (disabling MCP) loses the benefits of the MCP integration and forces the user onto a less-managed interface."
  },
  {
    "id": "cca-d2-013",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "An agent has 5 tools. During a multi-step workflow, the first step requires the agent to always retrieve context from a knowledge base before answering. The remaining steps should allow the agent to use any available tool as needed. How should tool_choice be configured across the workflow?",
    "options": [
      "Use tool_choice: 'auto' for all steps and rely on the system prompt to enforce the first call",
      "Use tool_choice: 'any' for all steps to ensure tools are always called",
      "Use tool_choice: 'auto' for the first step since it's the most flexible mode",
      "Use the named tool_choice for 'retrieve_context' on the first turn, then switch to tool_choice: 'auto' for all subsequent turns"
    ],
    "correct": 3,
    "explanation": "Named tool_choice on the first turn forces the mandatory context retrieval step, guaranteeing it happens. Switching to 'auto' for subsequent turns gives the agent flexibility to choose the right tool (or no tool) for each step. Option A ('auto' + system prompt) risks the agent skipping the mandatory step since 'auto' allows the model to decide. Option B ('any' for all) forces tool usage on every turn, even when the agent should respond without tools. Option C ('auto' for first step) doesn't guarantee the mandatory retrieval happens."
  },
  {
    "id": "cca-d2-014",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "A developer wants to find all TypeScript files in the 'src/components' directory that were recently added but hasn't looked at any file contents yet. Which built-in tool is most appropriate for this initial discovery step?",
    "options": [
      "Grep with pattern '.*' filtered to TypeScript files in src/components",
      "Glob with pattern 'src/components/**/*.ts' or 'src/components/**/*.tsx'",
      "Read on the src/components directory path",
      "Bash with 'find src/components -name *.ts'"
    ],
    "correct": 1,
    "explanation": "Glob is the built-in tool for finding files by path and name patterns. It returns matching file paths sorted by modification time, which directly serves the need to discover recently added TypeScript files. Option A (Grep) searches file contents, not file names—using it with '.*' is a misuse for file discovery. Option C (Read on a directory) fails because Read is for files, not directories. Option D (Bash with find) should be avoided when the dedicated Glob tool can accomplish the task, as the built-in tool provides a better experience."
  },
  {
    "id": "cca-d2-015",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "Your MCP server has a tool called 'manage_user' that accepts a 'action' parameter with values 'create', 'read', 'update', 'delete'. The agent frequently passes incorrect action values and confuses the operations. What is the best tool design improvement?",
    "options": [
      "Split 'manage_user' into four separate, clearly named tools: 'create_user', 'get_user', 'update_user', 'delete_user', each with focused descriptions",
      "Add extensive validation for the 'action' parameter and return detailed errors for invalid values",
      "Add a longer description listing all valid action values and their effects",
      "Keep the single tool but implement a confirmation step before destructive actions"
    ],
    "correct": 0,
    "explanation": "Splitting into clearly named, single-purpose tools eliminates the compound action parameter that causes confusion. Each tool has a focused description, reducing misrouting. This aligns with the principle that clear naming prevents misrouting. Option B (better validation) catches errors after they happen but doesn't prevent the model from making wrong selections. Option C (longer description) helps but still relies on the model correctly parsing a multi-purpose tool. Option D (confirmation step) adds latency without addressing the root design issue of ambiguous tool boundaries."
  },
  {
    "id": "cca-d2-016",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "An agent calls an MCP tool to access a file on a shared drive. The tool returns: {\"isError\": true, \"content\": [{\"type\": \"text\", \"text\": \"Permission denied: insufficient privileges for /shared/financials/q4_report.xlsx\"}]}. The agent tells the user 'The file does not exist.' What category of error is this, and what is the issue with the agent's interpretation?",
    "options": [
      "This is a transient error, and the agent should retry with elevated credentials",
      "This is a validation error because the file path format is wrong",
      "This is a permission error, and the agent should distinguish between 'access denied' and 'not found'—it should report that the file exists but the user lacks access, and potentially suggest requesting permissions",
      "This is a business logic error that should be presented as a workflow constraint"
    ],
    "correct": 2,
    "explanation": "This is clearly a permission error (one of the four categories: transient, validation, business, permission). The error message explicitly says 'Permission denied.' The agent incorrectly told the user the file doesn't exist, conflating access denial with absence. The correct behavior is to inform the user about the permission issue and suggest remediation. Option A (transient + retry with elevated credentials) is wrong—the agent shouldn't escalate privileges on its own, and this isn't a transient failure. Option B (validation error) is incorrect—the path format is fine; it's an access control issue. Option D (business logic error) miscategorizes an infrastructure access control issue."
  },
  {
    "id": "cca-d2-017",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "A team is setting up Claude for a new project. They have project-specific MCP server configurations that should be shared with all developers, and individual developers have personal API keys for those servers. How should the configuration be structured?",
    "options": [
      "Put everything in .mcp.json and add API keys as plaintext since it's an internal repo",
      "Put everything in each developer's ~/.claude.json to avoid any version control issues",
      "Create a setup script that generates unique .mcp.json files for each developer at clone time",
      "Put server definitions and shared config in .mcp.json (version-controlled), and put personal credentials in ~/.claude.json using environment variable expansion like ${MY_API_KEY}"
    ],
    "correct": 3,
    "explanation": "This correctly separates concerns: .mcp.json is for project-level, version-controlled configuration that all developers share, while ~/.claude.json holds personal/user-scoped settings with environment variable expansion to keep secrets out of config files. Option A (plaintext keys in .mcp.json) exposes credentials in version control—a serious security risk even in internal repos. Option B (everything in ~/.claude.json) means project config isn't shared and each developer must manually configure servers. Option C (generated .mcp.json) adds build complexity and risks generated files being accidentally committed."
  },
  {
    "id": "cca-d2-018",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "An MCP server exposes three primitive types. A team wants to provide the agent with a standard code-review checklist that guides how the agent should approach reviews. Which MCP primitive is most appropriate for this use case?",
    "options": [
      "A custom primitive type defined in the MCP server configuration",
      "A prompt that provides a templated code-review workflow the agent can use",
      "A resource that the agent can read to get the checklist content",
      "A tool that returns the checklist when called"
    ],
    "correct": 1,
    "explanation": "MCP has three primitives: tools, resources, and prompts. Prompts are designed to provide templated workflows and interaction patterns—a code-review checklist that guides agent behavior is exactly this use case. Option A (custom primitive) doesn't exist—MCP defines exactly three primitives. Option C (resource) provides data/content for the agent to reference, but a structured workflow template is better served by the prompts primitive. Option D (tool) is wrong because the checklist isn't an action to be executed—it's guidance for how to work."
  },
  {
    "id": "cca-d2-019",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "You need to update a single CSS property value in a large stylesheet (1,500 lines). You know the exact selector and current value. You first Read the file and confirmed the location. What is the optimal approach?",
    "options": [
      "Use Edit to replace only the specific property declaration, sending just the diff",
      "Use Write to output the entire 1,500-line file with the one changed property",
      "Use Bash to run a sed command to find and replace the property value",
      "Use Read to load the file into context again and then use Write with the modification"
    ],
    "correct": 0,
    "explanation": "Edit is designed for precision modifications—it sends only the diff, making it the most efficient and safest approach for a single property change. Option B (Write entire file) is the fallback pattern, not the primary one—sending all 1,500 lines for a one-line change is inefficient and error-prone. Option C (Bash+sed) bypasses the purpose-built Edit tool. Option D (Read again + Write) is doubly wasteful—reading the file again unnecessarily and then writing the entire file."
  },
  {
    "id": "cca-d2-020",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "An agent managing cloud infrastructure has the following tools: create_vm, delete_vm, list_vms, create_network, delete_network, list_networks, create_storage, delete_storage, list_storage, configure_firewall, create_dns_record, update_dns_record, delete_dns_record, list_dns_records, create_load_balancer, configure_ssl, monitor_health, view_logs, scale_instances, backup_data. Testing shows 55% accuracy in tool selection. What is the recommended solution?",
    "options": [
      "Reduce to 5 tools by combining related operations into multi-action tools with action parameters",
      "Distribute the 20 tools across 4-5 specialized agents: a Compute agent (VM tools), a Networking agent (network/DNS/firewall/load balancer tools), a Storage agent (storage/backup tools), and an Observability agent (monitoring/logs tools)",
      "Add a 'thinking' step where the agent explains its tool choice before executing",
      "Fine-tune the model on infrastructure management tasks"
    ],
    "correct": 1,
    "explanation": "With 20 tools (well above the 18+ reliability threshold), distributing across specialized agents with 4-5 tools each is the recommended architecture. Logical grouping by domain (compute, networking, storage, observability) creates focused agents. Option A (combining into multi-action tools) recreates the compound tool problem—tools with action parameters cause confusion. Option C (thinking step) adds latency but doesn't reduce the tool selection complexity. Option D (fine-tuning) is disproportionate and doesn't address the architectural problem of too many tools."
  },
  {
    "id": "cca-d2-021",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "An MCP tool for sending emails receives a request to send to 'not-an-email'. It also receives requests that reference a valid email but a nonexistent mailing list 'team-unicorn@company.com'. How should these two cases be distinguished in error responses?",
    "options": [
      "Both should return the same generic validation error since both involve invalid inputs",
      "Both should be handled silently by auto-correcting the inputs",
      "The first is a syntax/validation error (malformed email format) and the second is a semantic/business error (valid format but entity doesn't exist)—each should return distinct error categories with appropriate details",
      "The first should throw an exception and the second should return isError: false"
    ],
    "correct": 2,
    "explanation": "These represent two distinct error categories. 'not-an-email' fails basic format validation (syntax error), while 'team-unicorn@company.com' has valid syntax but references a nonexistent entity (semantic/business error). Distinguishing them helps the model take appropriate corrective action. Option A (same generic error) loses valuable diagnostic information that helps the model respond differently to each case. Option B (auto-correct) is dangerous for email operations—silently changing recipients could send sensitive data to wrong parties. Option D (exception vs false) is backwards—neither should be unhandled, and a nonexistent mailing list is still an error."
  },
  {
    "id": "cca-d2-022",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "Your team has two similar tools: 'search_documents' (searches document content by keywords) and 'find_documents' (locates documents by metadata like date, author, type). Users report the agent uses them interchangeably, leading to poor results. Current descriptions are 'Searches documents' and 'Finds documents.' What should be done first?",
    "options": [
      "Rewrite descriptions to be explicit: 'Searches inside document text for keyword matches—use when looking for specific words or phrases within document content' and 'Locates documents by metadata filters such as creation date, author name, or document type—use when filtering by document properties, NOT content'",
      "Build a pre-processing layer that analyzes the query type and routes to the correct tool",
      "Merge them into a single 'query_documents' tool that handles both content and metadata search",
      "Rename them to 'tool_1' and 'tool_2' with detailed descriptions to avoid name confusion"
    ],
    "correct": 0,
    "explanation": "Expanding tool descriptions is the PRIMARY mechanism for fixing tool selection issues and should be tried BEFORE implementing routing classifiers or architectural changes. The rewritten descriptions clearly differentiate the tools by specifying when each should be used. Option B (routing layer) is disproportionate—description improvement should come first. Option C (merge) loses the useful separation between content search and metadata search, creating an overly complex tool. Option D (generic names) makes things worse—clear, descriptive naming is a key principle, and 'tool_1' conveys zero purpose."
  },
  {
    "id": "cca-d2-023",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "A Claude Code user wants to investigate a production bug. They know the error message string but not which files are affected. After finding the files, they need to understand the surrounding code context. What is the correct incremental investigation sequence using built-in tools?",
    "options": [
      "Read the main entry point file and follow imports manually",
      "Grep to search for the error message string across the codebase, then Read the specific files returned by Grep to understand the surrounding context",
      "Glob to find all source files, then Read every file looking for the error message",
      "Bash to run a custom search script, then Read the results file"
    ],
    "correct": 1,
    "explanation": "This follows the incremental investigation pattern: start broad with Grep (content search to find where the error message appears), then narrow down with Read (examine specific files for context). Option A (manual import tracing) is slow and may miss relevant files that aren't in the direct import chain. Option C (Glob then Read all) is extremely inefficient—Glob finds files by name patterns, not content, and reading every file doesn't scale. Option D (Bash script) bypasses purpose-built tools unnecessarily."
  },
  {
    "id": "cca-d2-024",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "An agent workflow has three stages: (1) collect user requirements, (2) generate a report, (3) optionally email the report. The agent sometimes skips collecting requirements and jumps to report generation. For stage 3, the agent should only email if the user explicitly asks. How should tool_choice be configured across these stages?",
    "options": [
      "Stage 1: named tool 'collect_requirements', Stage 2: named tool 'generate_report', Stage 3: 'auto'",
      "All stages: 'any' to ensure the agent always uses tools",
      "All stages: 'auto' with detailed system prompt instructions",
      "Stage 1: 'auto', Stage 2: named tool 'generate_report', Stage 3: named tool 'send_email'"
    ],
    "correct": 0,
    "explanation": "Stage 1 needs named tool_choice to force requirement collection (fixing the skip problem). Stage 2 needs named tool_choice to ensure report generation happens after requirements. Stage 3 should be 'auto' because emailing is optional—the agent should decide based on user intent. Option B ('any' everywhere) forces tool calls but doesn't guarantee the right tools in the right order. Option C ('auto' everywhere) doesn't prevent the requirement-skipping problem. Option D gets Stage 1 wrong ('auto' allows skipping) and Stage 3 wrong (named tool forces email even when not requested)."
  },
  {
    "id": "cca-d2-025",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "An MCP server's 'transfer_funds' tool attempts to move money between accounts, but the source account has insufficient funds. The error returned is: {\"isError\": true, \"content\": [{\"type\": \"text\", \"text\": \"Error\"}]}. What is wrong with this error response?",
    "options": [
      "The isError flag should be false since the operation was processed",
      "The error should be returned as an HTTP 402 Payment Required status",
      "The error response lacks categorization (this is a business logic error), specificity (which account, what balance, what amount was requested), and actionable guidance for the agent",
      "The tool should automatically retry with a smaller amount"
    ],
    "correct": 2,
    "explanation": "Insufficient funds is a business logic error. The response should categorize the error type, specify the details (source account, current balance, requested amount), and provide guidance (e.g., suggest the user check their balance or transfer a smaller amount). The generic 'Error' message is useless. Option A (isError: false) is wrong because this IS an error—the transfer failed. Option B (HTTP status) confuses transport-layer protocols with MCP error semantics. Option D (auto-retry with smaller amount) would be a dangerous autonomous financial decision that the user didn't authorized."
  },
  {
    "id": "cca-d2-026",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "You are reviewing an MCP server configuration. The .mcp.json file contains: {\"servers\": {\"db\": {\"command\": \"node\", \"args\": [\"db-server.js\"], \"env\": {\"DB_PASSWORD\": \"prod-secret-123\"}}}}. This file is committed to the team's Git repository. What is the security concern and correct fix?",
    "options": [
      "The server name 'db' is too generic and should be renamed for security through obscurity",
      "The command should use an absolute path to the node binary for security",
      "The args array should include additional security flags",
      "The DB_PASSWORD credential is exposed in version control; it should be replaced with environment variable expansion like ${DB_PASSWORD} so each developer provides their own credential via local environment variables"
    ],
    "correct": 3,
    "explanation": "Credentials should never be stored in version-controlled configuration files. The .mcp.json supports environment variable expansion (${DB_PASSWORD}), which allows the config to reference a locally-set environment variable without exposing the actual secret. Option A (renaming) is security through obscurity—it doesn't protect the exposed credential at all. Option B (absolute path) is a minor hardening step but doesn't address the critical credential exposure. Option C (security flags) doesn't fix the exposed password."
  },
  {
    "id": "cca-d2-027",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "tool-design-mcp",
    "domainNumber": 2,
    "question": "A data-processing agent needs to handle CSV files. The workflow is: (1) find all CSV files in a directory, (2) search for files containing a specific column header, (3) modify a value in a specific cell of a small CSV file. Which sequence of built-in tools is most appropriate?",
    "options": [
      "Bash for all three steps using command-line CSV tools",
      "Read every file in the directory for all three steps",
      "Glob to find CSV files by pattern, Grep to search file contents for the column header, then Read to verify the target file and Edit to make the precise cell modification",
      "Write a Python script to handle all three steps, then use Bash to execute it"
    ],
    "correct": 2,
    "explanation": "Each step maps to the ideal built-in tool: Glob for file path discovery (step 1), Grep for content search (step 2), and Read+Edit for inspection and precise modification (step 3). This follows the tool selection guide and incremental investigation pattern. Option A (Bash for everything) bypasses purpose-built tools that provide better safety and observability. Option B (Read everything) is extremely inefficient for discovery and search. Option D (Python script) is unnecessary indirection when built-in tools directly serve each step."
  },
  {
    "id": "cca-d3-001",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "A senior engineer on your team has spent weeks crafting detailed CLAUDE.md rules covering code style, architecture patterns, and testing requirements. She placed everything in ~/.claude/CLAUDE.md on her machine. A new developer joins the team, clones the repository, and starts using Claude Code — but Claude produces output that ignores all of those rules. What is the root cause?",
    "options": [
      "The new developer needs to run /memory sync to pull the senior engineer's rules from the cloud",
      "User-level CLAUDE.md files are only activated after Claude Code has been used for at least 24 hours on a machine",
      "The new developer needs to set an environment variable pointing to the senior engineer's home directory",
      "User-level CLAUDE.md files at ~/.claude/CLAUDE.md are personal and never shared with other team members through the repository"
    ],
    "correct": 3,
    "explanation": "This is the classic 'new-team-member trap.' User-level CLAUDE.md at ~/.claude/CLAUDE.md is personal to the individual developer and is NOT version-controlled or shared through the repository. When a new developer clones the repo, they get none of those rules. The fix is to move shared rules to the project-level .claude/CLAUDE.md which IS version-controlled. Option B is wrong because /memory is for adding personal notes, not syncing between users. Option C is wrong because there is no activation delay for CLAUDE.md. Option D is wrong because CLAUDE.md does not support cross-user path references."
  },
  {
    "id": "cca-d3-002",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "Your team maintains a monorepo with a Python backend in /backend and a React frontend in /frontend. You want Claude to follow PEP 8 when editing Python files and use Airbnb style when editing JavaScript files. You currently have a single project-level .claude/CLAUDE.md with both sets of rules. Developers report that Claude sometimes applies Python conventions to JavaScript files. What is the most architecturally sound solution?",
    "options": [
      "Create two separate repositories, one for backend and one for frontend, each with their own CLAUDE.md",
      "Add stronger wording to the single CLAUDE.md telling Claude to 'never mix up' the conventions",
      "Create directory-level CLAUDE.md files but place them in the repository root alongside package.json",
      "Use path-specific rules in .claude/rules/ with glob patterns so Python rules load only when editing .py files and JS rules load only when editing .js/.jsx files"
    ],
    "correct": 3,
    "explanation": "Path-specific rules in .claude/rules/ with glob patterns are designed precisely for this use case. You can create a file like .claude/rules/python.md with a glob pattern matching *.py and another .claude/rules/javascript.md matching *.js/*.jsx. These rules load ONLY when Claude is editing files that match the pattern, preventing cross-contamination. Option A is an extreme overreaction that breaks the monorepo architecture. Option C relies on prompt engineering which is fragile and unreliable. Option D is incorrect because directory-level CLAUDE.md files go in the actual subdirectories, not the root."
  },
  {
    "id": "cca-d3-003",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "You are building a CI/CD pipeline that uses Claude Code to automatically generate release notes from commit history. The pipeline runs in a headless environment with no TTY. Your first attempt fails because Claude waits for interactive input. What combination of flags resolves this?",
    "options": [
      "Use --batch-mode and --no-confirm flags to suppress all prompts",
      "Set the CLAUDE_INTERACTIVE=false environment variable before running Claude",
      "Use the -p flag for non-interactive mode and --output-format json for machine-parseable output",
      "Pipe an empty string to stdin and set --timeout 300 to force completion"
    ],
    "correct": 2,
    "explanation": "The -p flag puts Claude Code into non-interactive (piped) mode, which is the correct approach for CI/CD headless environments. Combining it with --output-format json gives machine-parseable output that your pipeline can process programmatically. Option A is wrong because --batch-mode and --no-confirm are not valid Claude Code flags. Option B is wrong because CLAUDE_INTERACTIVE is not a recognized environment variable for Claude Code. Option D is wrong because piping empty stdin is a hack that doesn't properly activate non-interactive mode, and --timeout alone doesn't solve the interactivity problem."
  },
  {
    "id": "cca-d3-004",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "A developer creates a custom slash command at .claude/commands/refactor.md that performs complex multi-file refactoring. When team members use it, they report that Claude sometimes loses context about earlier files it refactored during the same session. The command involves analyzing up to 20 files. What frontmatter configuration would best address this?",
    "options": [
      "Add 'max-context: unlimited' to the frontmatter to prevent context window eviction",
      "Add 'memory: persistent' to store intermediate results in CLAUDE.md automatically",
      "Add 'context: fork' to the frontmatter so the command runs in verbose isolation with its own context",
      "Add 'parallel: true' to process all 20 files simultaneously without context overlap"
    ],
    "correct": 2,
    "explanation": "The 'context: fork' frontmatter option causes the command to run in a forked context, providing verbose isolation. This means the command gets its own dedicated context space, preventing the main conversation's accumulated context from competing for space with the refactoring operation. Option A is wrong because 'max-context: unlimited' is not a valid frontmatter option — context windows have hard limits. Option B is wrong because 'memory: persistent' is not a valid frontmatter option; /memory works differently. Option D is wrong because 'parallel: true' is not a valid frontmatter option and parallel file processing is not how Claude Code commands work."
  },
  {
    "id": "cca-d3-005",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "Your team is planning a major database migration that will touch 45 files across 8 services. A junior developer suggests just telling Claude to 'migrate everything' in a single direct execution prompt. What is the architecturally correct approach?",
    "options": [
      "Direct execution is fine for any change as long as the prompt is detailed enough",
      "Use Plan mode first to have Claude analyze dependencies and create a migration plan, review it, then execute in phases",
      "Split the work into 45 separate Claude sessions, one per file, to avoid context overflow",
      "Perform the migration manually since Claude cannot handle multi-service changes"
    ],
    "correct": 1,
    "explanation": "Plan mode is specifically designed for complex multi-file changes. It allows Claude to first analyze the full scope of changes, identify dependencies between files and services, and produce a plan for review before any code is modified. This is critical for a 45-file, 8-service migration where order of operations matters. Option A is wrong because direct execution on complex multi-file changes skips the critical planning phase and risks partial or inconsistent changes. Option C is wrong because splitting into 45 independent sessions loses the cross-file context that is essential for a coherent migration. Option D is wrong because Claude can absolutely handle multi-service changes, especially with Plan mode."
  },
  {
    "id": "cca-d3-006",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "You notice that your project-level .claude/CLAUDE.md contains the instruction: 'Always write comprehensive tests.' Despite this, Claude frequently produces tests that only cover the happy path. Following iterative refinement best practices, how should you improve this rule?",
    "options": [
      "Repeat the instruction three times in CLAUDE.md so Claude pays more attention to it",
      "Move the instruction to user-level CLAUDE.md since it takes higher priority",
      "Replace the vague prose with concrete examples showing expected test patterns including edge cases, error handling, and boundary conditions",
      "Remove the instruction entirely since Claude should inherently know to write good tests"
    ],
    "correct": 2,
    "explanation": "A core principle of iterative refinement is that concrete examples beat prose. 'Always write comprehensive tests' is vague — Claude interprets it minimally. Providing concrete examples of what comprehensive tests look like (edge cases, error paths, boundary values, null inputs, etc.) gives Claude a clear pattern to follow. Option A is wrong because repetition does not improve instruction clarity; it just wastes context tokens. Option B is wrong because user-level CLAUDE.md does NOT take higher priority over project-level, and moving it there would create the new-team-member trap. Option D is wrong because removing guidance does not improve behavior — explicit instructions with examples are always better."
  },
  {
    "id": "cca-d3-007",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "Your CI pipeline runs Claude Code as an independent reviewer on pull requests. Currently, the same Claude instance that wrote the code also reviews it. Code quality issues are still slipping through. What architectural change would improve review effectiveness?",
    "options": [
      "Increase the temperature parameter in the review prompt for more creative feedback",
      "Add more rules to CLAUDE.md about being a 'strict reviewer'",
      "Have the authoring Claude instance review twice — once for style and once for logic",
      "Use independent review instances so a separate Claude session reviews code it did not write, catching more issues than self-review"
    ],
    "correct": 3,
    "explanation": "Independent review instances catch more issues than self-review. When the same Claude instance reviews its own code, it carries the same assumptions and blind spots that led to the original implementation. A fresh Claude instance approaches the code without those biases and is more likely to spot issues. Option A is wrong because temperature affects randomness, not review quality, and is not a standard Claude Code CI flag. Option B is wrong because adding review persona instructions to CLAUDE.md doesn't overcome the fundamental self-review blind spot. Option C is wrong because reviewing twice in the same context still carries the same biases — it's still self-review."
  },
  {
    "id": "cca-d3-008",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "A team lead wants to ensure that all developers on the team share a common set of Claude Code rules for API design patterns, but each developer should also be able to add their own personal preferences (like preferred comment style). What is the correct CLAUDE.md hierarchy setup?",
    "options": [
      "Put API design rules in project-level .claude/CLAUDE.md (version-controlled) and personal preferences in user-level ~/.claude/CLAUDE.md",
      "Put everything in a single shared Google Doc and have each developer copy it to their machine",
      "Put API design rules in user-level ~/.claude/CLAUDE.md and personal preferences in project-level .claude/CLAUDE.md",
      "Put all rules in directory-level CLAUDE.md files scattered across subdirectories"
    ],
    "correct": 0,
    "explanation": "The CLAUDE.md hierarchy is designed exactly for this separation. Project-level .claude/CLAUDE.md is version-controlled and shared with all team members through the repository — perfect for API design patterns that everyone must follow. User-level ~/.claude/CLAUDE.md is personal and not version-controlled — ideal for individual preferences. Option A is wrong because Claude Code doesn't read from Google Docs, and manual copying defeats the purpose of version control. Option C reverses the correct hierarchy — shared rules would be invisible to new team members (the new-team-member trap), and personal preferences would be pushed to everyone. Option D fails because directory-level files only apply to their specific subdirectories and don't address the shared-vs-personal distinction."
  },
  {
    "id": "cca-d3-009",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "You maintain a Terraform infrastructure repository with .tf files and also have a /scripts directory with Bash helper scripts. You want Claude to follow HashiCorp naming conventions for Terraform files and Google Shell Style Guide for Bash scripts. You create .claude/rules/terraform.md and .claude/rules/bash.md. A colleague asks what makes these rules activate for the correct files. What is the correct answer?",
    "options": [
      "Claude reads all rules files and uses AI judgment to decide which rules apply to which files",
      "The rules files must be named identically to the file extensions they target",
      "Each rules file uses glob patterns to specify which file paths trigger the rule, so rules load ONLY when editing matching files",
      "You must register each rules file in a .claude/rules.config.json manifest"
    ],
    "correct": 2,
    "explanation": "Path-specific rules in .claude/rules/ use glob patterns to define which files trigger each rule. For example, terraform.md might use a glob like '*.tf' and bash.md might use '*.sh'. The rules load ONLY when Claude is editing files matching those patterns. Option A is wrong because rules activation is deterministic based on glob patterns, not AI judgment. Option B is wrong because the filename of the rules file doesn't control matching — the glob pattern inside the file does. Option D is wrong because there is no rules.config.json manifest file — glob patterns are defined within the rules files themselves."
  },
  {
    "id": "cca-d3-010",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "Your team uses the /memory command to save important decisions during Claude Code sessions. A developer saves 'Always use PostgreSQL for new services' via /memory. Later, a new team member starts Claude Code and begins designing a service with MySQL, unaware of the PostgreSQL decision. What happened?",
    "options": [
      "The /memory command has a 30-day expiration and the note expired",
      "The new team member needs to run /memory pull to fetch shared memories from the project",
      "The /memory command only persists for the current session and was lost when the original developer closed Claude",
      "The /memory command saves to user-level CLAUDE.md which is personal — the new team member never received that memory note"
    ],
    "correct": 3,
    "explanation": "The /memory command writes to the user-level CLAUDE.md file (~/.claude/CLAUDE.md), which is personal and NOT shared through version control. This is another manifestation of the new-team-member trap. Architectural decisions like database choices should be documented in the project-level .claude/CLAUDE.md so all team members (current and future) receive them. Option A is wrong because /memory notes do not expire. Option C is wrong because there is no /memory pull command — memories are not synced between users. Option D is wrong because /memory persists beyond the current session; it writes to the CLAUDE.md file on disk."
  },
  {
    "id": "cca-d3-011",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "You want to create a shared custom slash command for your team that generates boilerplate for new microservices. The command should be available to everyone who clones the repository. Where should you place the command file?",
    "options": [
      "~/.claude/commands/create-service.md on each developer's machine",
      "In the project root as create-service.claude",
      ".claude/commands/create-service.md in the repository",
      ".claude/skills/create-service.md in the repository"
    ],
    "correct": 2,
    "explanation": "Shared custom slash commands go in .claude/commands/ within the repository. This directory is version-controlled, so anyone who clones the repo gets access to the command. Option A is wrong because ~/.claude/commands/ is the personal commands directory — it would need to be manually set up on each machine and wouldn't stay in sync (the new-team-member trap for commands). Option B is wrong because Claude Code doesn't recognize .claude files in the project root with that naming convention. Option D is wrong because .claude/skills/ is not the correct directory path for custom slash commands."
  },
  {
    "id": "cca-d3-012",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "A developer is debugging a single, well-understood null pointer exception in a utility function. They open Claude Code and start by entering Plan mode to create a comprehensive analysis. A senior engineer watching over their shoulder suggests a different approach. What should the senior engineer recommend?",
    "options": [
      "Direct execution is more appropriate for well-understood single fixes — Plan mode adds unnecessary overhead here",
      "Plan mode is always the right first step regardless of task complexity",
      "The developer should write the fix manually without using Claude at all",
      "The developer should create a custom slash command for null pointer fixes before proceeding"
    ],
    "correct": 0,
    "explanation": "Plan mode is designed for complex multi-file changes where understanding dependencies and sequencing matters. For a well-understood single fix like a null pointer exception in one function, direct execution is more efficient. Plan mode would add unnecessary overhead without providing meaningful benefit. Option A is wrong because Plan mode is not always appropriate — it adds overhead for simple, well-scoped changes. Option B is wrong because Claude Code is perfectly suited for quick fixes and there's no reason to avoid it. Option D is wrong because creating a custom slash command for a one-off fix is over-engineering the workflow."
  },
  {
    "id": "cca-d3-013",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "Your CI/CD pipeline needs Claude Code to output a structured JSON object containing {file: string, issues: Issue[], severity: string} for each file it reviews. Simply asking for JSON in the -p prompt sometimes produces markdown-wrapped JSON or extra commentary. What is the correct approach?",
    "options": [
      "Add 'RESPOND ONLY IN JSON' in capital letters to the prompt",
      "Use --output-format json combined with --json-schema to enforce a specific structured output schema",
      "Parse the output with a regex to strip markdown code fences",
      "Set the Content-Type header to application/json in the API call"
    ],
    "correct": 1,
    "explanation": "The --output-format json flag ensures machine-parseable JSON output, and --json-schema allows you to specify the exact structure of the output. Together, they enforce that Claude Code produces strictly structured JSON matching your schema — no markdown wrapping, no extra commentary. Option A is wrong because capitalized instructions in prompts are unreliable and don't guarantee valid JSON output. Option C is wrong because regex-stripping markdown is a brittle hack that doesn't guarantee valid JSON and doesn't enforce schema. Option D is wrong because Claude Code CLI doesn't use HTTP headers — it's not a REST API call."
  },
  {
    "id": "cca-d3-014",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "Your project has the following CLAUDE.md hierarchy: user-level (~/.claude/CLAUDE.md) says 'Use tabs for indentation', project-level (.claude/CLAUDE.md) says 'Use 2 spaces for indentation', and a directory-level CLAUDE.md in /frontend says 'Use 4 spaces for indentation.' A developer edits /frontend/App.tsx. Which indentation rule does Claude follow?",
    "options": [
      "Claude uses tabs because user-level CLAUDE.md always takes highest priority",
      "Claude uses 2 spaces because project-level overrides all other levels",
      "Claude sees all three rules in the hierarchy and applies them from most general to most specific, so the directory-level 4-space rule applies for files in /frontend",
      "Claude randomly picks one of the three conflicting rules"
    ],
    "correct": 2,
    "explanation": "CLAUDE.md follows a hierarchy from most general to most specific: user-level, project-level, then directory-level. All levels are loaded, but more specific rules effectively override more general ones for files in their scope. When editing /frontend/App.tsx, the directory-level CLAUDE.md in /frontend is most specific, so its 4-space rule applies. Option A is wrong because user-level does NOT take highest priority — it's actually the most general and least specific. Option B is wrong because project-level can be overridden by more specific directory-level rules. Option D is wrong because Claude deterministically applies the hierarchy, not random selection."
  },
  {
    "id": "cca-d3-015",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "A team of 12 developers has accumulated 30 rules across various aspects of their codebase. Currently, all 30 rules are in a single .claude/CLAUDE.md file that has grown to over 500 lines. Developers report that Claude sometimes ignores rules near the bottom of the file. How should the team restructure their configuration?",
    "options": [
      "Split the rules into smaller topic-specific files using @import in .claude/CLAUDE.md and .claude/rules/ for path-specific rules",
      "Move the less important rules to the bottom and mark them as 'OPTIONAL'",
      "Create 30 separate CLAUDE.md files, one per rule, in the project root",
      "Reduce to only 5 rules since Claude can only reliably follow 5 instructions"
    ],
    "correct": 0,
    "explanation": "The @import directive in CLAUDE.md allows you to split rules into separate, organized files. Path-specific rules that only apply to certain file types should go in .claude/rules/ with appropriate glob patterns. This keeps each file focused and manageable. Option B is wrong because ordering and marking rules as optional doesn't solve the core problem of an overloaded single file. Option C is wrong because multiple CLAUDE.md files in the root is not how the system works — CLAUDE.md files have specific locations in the hierarchy. Option D is wrong because Claude can follow many more than 5 rules; the issue is organization, not a hard limit."
  },
  {
    "id": "cca-d3-016",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "You create a custom slash command at .claude/commands/deploy-check.md that needs to run security scanning tools. The command should ONLY be allowed to use the bash tool and the read tool — no file writing. How do you enforce this restriction?",
    "options": [
      "Add a comment in the command file saying 'Do not use the write tool'",
      "Use 'allowed-tools' frontmatter in the command file to restrict to only bash and read tools",
      "Create a separate Claude Code profile with restricted permissions",
      "Set file system permissions to read-only before running the command"
    ],
    "correct": 1,
    "explanation": "The 'allowed-tools' frontmatter in custom slash command files lets you explicitly whitelist which tools the command can use. Setting allowed-tools to only bash and read ensures Claude cannot write files during that command's execution. Option A is wrong because a comment is just natural language — it's a suggestion Claude might ignore, not an enforcement mechanism. Option C is wrong because Claude Code doesn't have a separate 'profiles' system for permission management. Option D is wrong because changing OS file permissions is a blunt instrument that affects everything, not just the Claude command, and would break other processes."
  },
  {
    "id": "cca-d3-017",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "Your team practices test-driven development. You want Claude to always write failing tests BEFORE writing implementation code. You've added 'Write tests first' to CLAUDE.md, but Claude often writes implementation and tests together. Following iterative refinement principles, what is the best improvement?",
    "options": [
      "Remove the rule since Claude's default behavior is acceptable",
      "Add an all-caps warning: 'WARNING: ALWAYS WRITE TESTS FIRST OR YOU WILL BE TERMINATED'",
      "Create a separate repository just for tests so Claude has to work on tests in isolation",
      "Provide a concrete example workflow in CLAUDE.md showing: Step 1 — write a failing test, Step 2 — run it to confirm failure, Step 3 — write minimal implementation, Step 4 — run test to confirm pass"
    ],
    "correct": 3,
    "explanation": "Iterative refinement teaches that concrete examples beat prose. A vague 'Write tests first' instruction is easily ignored. Providing a step-by-step concrete example showing the exact TDD workflow gives Claude a clear template to follow. Progressive improvement means refining instructions based on observed behavior. Option A is wrong because the default behavior (writing tests alongside implementation) violates the team's TDD practice. Option B is wrong because aggressive capitalization and threats don't improve Claude's adherence — clear examples do. Option D is wrong because separating tests into another repository breaks the development workflow and makes TDD harder, not easier."
  },
  {
    "id": "cca-d3-018",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "A developer creates a personal slash command at ~/.claude/commands/my-review.md for code review. They then share the file path with a colleague via Slack, who places the identical file at the same path on their machine. A month later, the original developer updates the command with improved prompts. What problem will occur?",
    "options": [
      "Both developers will automatically receive the update since personal commands sync via the cloud",
      "Claude Code will detect a conflict and prompt both users to resolve it",
      "Personal commands are read-only after creation and cannot be updated",
      "The colleague's version will remain outdated because personal commands at ~/.claude/commands/ are not version-controlled or synced — this is the new-team-member trap applied to commands"
    ],
    "correct": 3,
    "explanation": "Personal commands at ~/.claude/commands/ are stored locally on each developer's machine and are NOT version-controlled or synchronized. This is the new-team-member trap applied to custom commands — sharing files manually via Slack creates copies that immediately diverge. The correct solution would be to place shared commands in .claude/commands/ within the repository. Option A is wrong because there is no cloud sync for personal Claude Code commands. Option C is wrong because Claude Code has no cross-machine conflict detection for personal files. Option D is wrong because personal commands can be freely modified."
  },
  {
    "id": "cca-d3-019",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "Your CI pipeline runs Claude Code to validate that all new API endpoints include rate limiting middleware. You need the output to be reliably parseable by a downstream Python script. The current approach uses -p with a text prompt, but the output format is inconsistent. What should you change?",
    "options": [
      "Use --output-format json to get consistent, machine-parseable JSON output from Claude Code",
      "Add 'respond in JSON' to the end of every prompt",
      "Write a more robust regex parser to handle all possible output variations",
      "Switch to a different AI tool that always outputs JSON"
    ],
    "correct": 0,
    "explanation": "The --output-format json flag is specifically designed for CI/CD integration, ensuring Claude Code produces consistent, machine-parseable JSON output. This eliminates the inconsistency of free-text responses that vary between runs. Option A is wrong because adding 'respond in JSON' to prompts is unreliable — Claude may still include commentary, markdown wrapping, or vary the structure. Option C is wrong because building ever-more-complex regex parsers is a fragile anti-pattern; use the structured output flag instead. Option D is wrong because Claude Code natively supports JSON output — switching tools is unnecessary."
  },
  {
    "id": "cca-d3-020",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "You have path-specific rules in .claude/rules/api-security.md with a glob matching 'src/api/**/*.ts'. A developer is editing src/api/middleware/auth.ts and expects the security rules to be active. However, they also edit src/utils/crypto.ts in the same session. What is true about the security rules during this session?",
    "options": [
      "The security rules remain active for all files once they are loaded for any matching file",
      "The security rules apply when editing src/api/middleware/auth.ts but NOT when editing src/utils/crypto.ts — rules load ONLY when editing matching files",
      "The security rules apply to neither file because editing multiple files cancels path-specific rules",
      "The security rules are permanently active once any file in src/api/ has ever been edited in any previous session"
    ],
    "correct": 1,
    "explanation": "Path-specific rules load ONLY when editing files that match the glob pattern. The glob 'src/api/**/*.ts' matches src/api/middleware/auth.ts, so the security rules are active for that file. However, src/utils/crypto.ts does NOT match the pattern, so the security rules are NOT loaded when editing that file. Option A is wrong because rules don't 'stick' once loaded — they are evaluated per file being edited. Option C is wrong because editing multiple files doesn't cancel rules; each file is evaluated independently against the glob. Option D is wrong because path-specific rules are evaluated dynamically per session and file, not permanently."
  },
  {
    "id": "cca-d3-021",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "Your team is refactoring a legacy codebase. A developer uses Plan mode and Claude produces a detailed 15-step refactoring plan. After reviewing it, the developer identifies that steps 8-10 have a dependency ordering issue that could cause compilation errors. What is the correct workflow?",
    "options": [
      "Review and correct the dependency ordering in the plan, then approve the revised plan for execution — this is the purpose of the plan review phase",
      "Execute the plan as-is since Claude will auto-correct dependency issues during execution",
      "Reject the entire plan and start over with a completely new prompt",
      "Skip Plan mode entirely and use direct execution instead to avoid ordering issues"
    ],
    "correct": 0,
    "explanation": "Plan mode's explicit review phase exists precisely so developers can catch and correct issues like dependency ordering before execution begins. The developer should modify steps 8-10 to fix the ordering, then approve the corrected plan. Option A is wrong because Claude does not auto-correct plan ordering issues during execution — it follows the approved plan. Option B is wrong because rejecting the entire plan wastes the valid work in steps 1-7 and 11-15; targeted correction is more efficient. Option D is wrong because direct execution on a complex refactoring would be worse — you'd lose the ability to review the approach before changes are made."
  },
  {
    "id": "cca-d3-022",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "A new developer joins your team and runs Claude Code for the first time on the project. They notice Claude follows project coding standards (from .claude/CLAUDE.md) but doesn't use their preferred vim keybinding references in explanations, which their previous team had configured. Where should they add this personal preference?",
    "options": [
      "In the project-level .claude/CLAUDE.md so it's available everywhere",
      "In their user-level ~/.claude/CLAUDE.md since it's a personal preference that shouldn't affect the team",
      "In a new file at .claude/rules/vim-preferences.md",
      "In a .vimrc file that Claude will automatically detect"
    ],
    "correct": 1,
    "explanation": "Personal preferences that shouldn't be shared with the team belong in user-level ~/.claude/CLAUDE.md. This file is specific to the developer's machine and not version-controlled, making it perfect for individual preferences like vim keybinding references. Option A is wrong because adding personal preferences to project-level CLAUDE.md would push vim references onto all team members who may not use vim. Option B is wrong because .claude/rules/ is for path-specific project rules, not personal preferences. Option D is wrong because Claude Code doesn't read .vimrc files."
  },
  {
    "id": "cca-d3-023",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "Your organization wants to enforce that Claude Code always runs linting before committing code. You want this enforcement to apply to all 50 developers across 12 repositories without requiring each developer to configure it manually. What is the most scalable approach?",
    "options": [
      "Send an email asking all developers to add the rule to their ~/.claude/CLAUDE.md",
      "Create a company-wide Claude Code configuration server that pushes rules to all machines",
      "Add a pre-commit lint rule to each repository's project-level .claude/CLAUDE.md, which is version-controlled and automatically available to anyone who clones",
      "Set up a cron job on each developer's machine to sync CLAUDE.md files"
    ],
    "correct": 2,
    "explanation": "Adding the lint-before-commit rule to each repository's project-level .claude/CLAUDE.md ensures it is version-controlled and automatically available to any developer who clones the repository. This scales to all 50 developers without manual per-machine setup. Option A is wrong because it requires manual action from each developer, won't reach new hires, and creates the new-team-member trap at scale. Option C is wrong because there is no Claude Code configuration server feature. Option D is wrong because cron-based syncing is a fragile, over-engineered hack when version-controlled configuration is the built-in solution."
  },
  {
    "id": "cca-d3-024",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "You are creating a custom slash command that generates database migration files. The command needs to read the current schema, generate migration SQL, and write the migration file. You want to ensure the command runs in isolation so it doesn't pollute the main conversation context with large schema dumps. What frontmatter combination is most appropriate?",
    "options": [
      "context: fork and allowed-tools: Bash, Read, Write",
      "context: shared and allowed-tools: all",
      "context: fork and allowed-tools: Read (read-only to prevent accidental writes)",
      "context: isolated and allowed-tools: Bash, Read, Write, Execute"
    ],
    "correct": 0,
    "explanation": "The command needs 'context: fork' to run in isolation (preventing large schema data from polluting the main context), and 'allowed-tools' should include Bash (to run schema inspection commands), Read (to read current files), and Write (to create the migration file). Option B is wrong because 'context: shared' is the default and doesn't provide isolation — the schema dump would pollute the main conversation. Option C is wrong because with only Read access, the command cannot write the migration file, defeating its purpose. Option D is wrong because 'context: isolated' is not a valid frontmatter value — the correct value is 'fork', and 'Execute' is not a standard tool name."
  },
  {
    "id": "cca-d3-025",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "Your team has been using Claude Code for three months. You review the project-level CLAUDE.md and find it contains 40 rules, including: 'Use TypeScript strict mode', 'Never use any type', and 'Always use any type for flexibility'. No one remembers who added the contradictory rule. What iterative refinement practice should the team adopt?",
    "options": [
      "Delete all rules and start from scratch every quarter",
      "Treat CLAUDE.md as living documentation: regularly review, test rules for effectiveness, remove contradictions, and progressively improve based on observed Claude behavior",
      "Lock the CLAUDE.md file so only the tech lead can edit it",
      "Accept contradictions since Claude will use AI judgment to resolve conflicts"
    ],
    "correct": 1,
    "explanation": "Iterative refinement means treating CLAUDE.md as living documentation that is regularly reviewed and improved. The team should audit rules for contradictions (like 'Never use any' vs 'Always use any'), test whether rules are effective by observing Claude's behavior, and progressively refine instructions. Option A is wrong because deleting everything loses valuable rules that work — targeted review is better than scorched earth. Option B is wrong because restricting editing to one person creates a bottleneck and loses the team's collective knowledge. Option D is wrong because Claude cannot reliably resolve contradictions — it may follow either rule arbitrarily, producing inconsistent results."
  },
  {
    "id": "cca-d3-026",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "Your CI pipeline uses Claude Code to review PRs. You want to ensure that Claude flags any PR that modifies database migration files without also updating the schema documentation. The pipeline must return a structured pass/fail result. Which combination of CLI flags achieves this?",
    "options": [
      "Use -p with the review instructions, --output-format json for structured results, and --json-schema to define the pass/fail schema",
      "Use --review-mode with --strict-schema and --fail-on-violation",
      "Use -p with instructions that say 'output pass or fail' and parse the text with grep",
      "Use --lint-mode with --rules-file pointing to a YAML configuration"
    ],
    "correct": 0,
    "explanation": "The correct combination is -p for non-interactive mode with the review instructions as the prompt, --output-format json for machine-parseable output, and --json-schema to enforce the exact pass/fail result structure. This gives your pipeline reliable, structured output it can act on. Option B is wrong because --review-mode, --strict-schema, and --fail-on-violation are not real Claude Code CLI flags. Option C is wrong because parsing free-text with grep is fragile and will break on output variations. Option D is wrong because --lint-mode and --rules-file are not real Claude Code CLI flags."
  },
  {
    "id": "cca-d3-027",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "A developer has a complex workflow where they first want Claude to analyze code quality, then based on the analysis, decide whether to refactor or just add tests. They create a slash command but find that when the analysis phase produces a lot of output, the subsequent refactoring phase loses context about earlier findings. What is the best architectural solution?",
    "options": [
      "Increase the model's max token limit through environment variables",
      "Split into two separate slash commands — one for analysis (with context: fork) and one for action — so the analysis can produce detailed output in isolation without consuming the action phase's context",
      "Ask Claude to summarize its analysis in exactly 100 words to save context",
      "Run Claude Code with --extend-context flag to double the context window"
    ],
    "correct": 1,
    "explanation": "Splitting into two commands with 'context: fork' on the analysis command provides isolation. The analysis runs in its own forked context where it can be verbose without consuming context needed for the action phase. The developer reviews the analysis output, then runs the action command with a clean context. Option A is wrong because context limits are model-level constraints, not configurable through environment variables. Option C is wrong because artificially constraining analysis to 100 words may lose critical details needed for decision-making. Option D is wrong because --extend-context is not a valid Claude Code flag."
  },
  {
    "id": "cca-d3-028",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "You are setting up Claude Code for a new project that has strict security requirements. The .claude/rules/ directory needs a rule that ensures all files in src/auth/**/*.ts never expose raw passwords, always use bcrypt, and never log sensitive data. After creating the rule, a developer edits src/auth/login.ts but Claude doesn't seem to follow the security rules consistently. Applying iterative refinement, what should you do?",
    "options": [
      "Delete the rule and rely on Claude's built-in knowledge of security best practices",
      "Move the rule to user-level ~/.claude/CLAUDE.md for higher priority",
      "Add concrete examples of correct and incorrect patterns: show a BAD example with raw password logging and a GOOD example using bcrypt with sanitized logs, then test and refine based on Claude's actual output",
      "Duplicate the rule in 5 different files for emphasis"
    ],
    "correct": 2,
    "explanation": "Iterative refinement's core principle is that concrete examples beat prose. Instead of abstract instructions like 'never expose raw passwords,' show Claude a specific BAD pattern (e.g., console.log(password)) and a GOOD pattern (e.g., using bcrypt.hash and logging only user IDs). Then test with real edits and progressively refine based on observed behavior. Option A is wrong because removing guidance reduces safety — Claude's built-in knowledge alone isn't sufficient for project-specific security requirements. Option B is wrong because moving to user-level creates the new-team-member trap and doesn't improve rule quality. Option D is wrong because duplication wastes context and doesn't improve clarity."
  },
  {
    "id": "cca-d3-029",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "Your team has three environments for Claude Code CI integration: development (runs on every push), staging (runs on PR creation), and production (runs on merge to main). The development pipeline should provide verbose feedback to developers, staging should produce structured JSON reports, and production should only output a pass/fail boolean. How should you configure the output for each?",
    "options": [
      "Use the same configuration for all three and parse the output differently in each pipeline",
      "Development: -p without --output-format (natural text), Staging: -p with --output-format json, Production: -p with --output-format json and --json-schema defining a boolean pass/fail structure",
      "Create three separate CLAUDE.md files that instruct Claude to change its output format",
      "Use --verbosity high, --verbosity medium, and --verbosity low for each environment"
    ],
    "correct": 1,
    "explanation": "Each environment has different output needs. Development benefits from natural text (verbose, human-readable) using just -p. Staging needs structured data for automated processing with --output-format json. Production needs a strict schema with --json-schema enforcing exactly a boolean pass/fail. Option A is wrong because using the same config and parsing differently is fragile — structured output flags give guarantees that text parsing cannot. Option C is wrong because CLAUDE.md instructions cannot reliably control output format for CI — CLI flags are the proper mechanism. Option D is wrong because --verbosity is not a valid Claude Code CLI flag."
  },
  {
    "id": "cca-d3-030",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "claude-code-config",
    "domainNumber": 3,
    "question": "A team lead reviews their Claude Code configuration and discovers the following setup: shared API design rules are in ~/.claude/CLAUDE.md on her machine, personal editor preferences are in .claude/CLAUDE.md in the repo, security rules are hardcoded in prompt text rather than in .claude/rules/, and CI integration uses interactive mode. How many configuration anti-patterns are present?",
    "options": [
      "One — only the CI integration is misconfigured",
      "Two — the CI integration and the security rules placement",
      "Three — the CI integration, security rules, and one of the CLAUDE.md placements",
      "Four — every single configuration choice is an anti-pattern"
    ],
    "correct": 3,
    "explanation": "All four are anti-patterns: (1) Shared API design rules in user-level ~/.claude/CLAUDE.md means new team members never see them — the new-team-member trap. They should be in project-level .claude/CLAUDE.md. (2) Personal editor preferences in project-level .claude/CLAUDE.md pushes personal preferences to the whole team. They should be in user-level ~/.claude/CLAUDE.md. (3) Security rules hardcoded in prompts rather than .claude/rules/ with glob patterns means they're not version-controlled, not consistently applied, and not scoped to relevant files. (4) CI integration using interactive mode will hang in headless environments — it should use -p flag for non-interactive mode. Option A undercounts by missing three issues. Option B undercounts by missing the CLAUDE.md hierarchy inversion. Option C undercounts by missing that BOTH CLAUDE.md placements are inverted."
  },
  {
    "id": "cca-d4-001",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "Your team is building a document classification system using Claude. The current prompt says: 'If you are fairly confident the document is a contract, label it CONTRACT.' Testers report that borderline documents like letters of intent are being inconsistently classified — sometimes CONTRACT, sometimes OTHER. What is the most effective prompt engineering fix?",
    "options": [
      "Replace the confidence-based language with explicit categorical criteria, such as: 'Label as CONTRACT if the document contains: (1) named parties with obligations, (2) consideration or payment terms, AND (3) signature blocks or execution clauses. Otherwise label OTHER.'",
      "Increase the temperature to 0 so Claude gives deterministic outputs on borderline cases",
      "Add a confidence score output field and filter results where confidence is below 0.8",
      "Add the instruction: 'Be more confident in your classifications and avoid labeling things as OTHER unless you are very sure they are not contracts'"
    ],
    "correct": 0,
    "explanation": "Explicit categorical criteria supersede vague confidence-based instructions. Option A provides concrete, testable conditions that eliminate subjectivity. Option B (temperature 0) reduces randomness but does not fix the root cause — the criteria are still vague, so Claude may still make inconsistent judgments. Option C (confidence score filtering) still relies on Claude's subjective confidence rather than objective criteria. Option D doubles down on confidence-based language ('very sure'), which is exactly the anti-pattern causing the problem."
  },
  {
    "id": "cca-d4-002",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "You are extracting structured product data from supplier catalogs using Claude with tool_use and a strict JSON schema. The schema defines fields like product_name (string, required), price (number, required), and warranty_years (integer, required). Your pipeline produces 100% valid JSON, but auditors discover that 12% of records have warranty_years values that do not match the source documents. What is the root cause and correct fix?",
    "options": [
      "The JSON schema is too permissive — add stricter regex validation patterns for the warranty_years field",
      "tool_use with JSON schemas eliminates syntax errors but does NOT prevent semantic errors; the fix is to make warranty_years an optional/nullable field so Claude returns null when the information is absent rather than fabricating a value",
      "Increase the number of retries in your validation loop so Claude has more chances to get the correct value",
      "Switch from tool_use to raw text output with a JSON parsing step, which gives Claude more flexibility to express uncertainty"
    ],
    "correct": 1,
    "explanation": "This is the critical syntax vs. semantic error distinction. tool_use guarantees structurally valid JSON (no syntax errors) but cannot prevent Claude from filling required fields with plausible but incorrect values (semantic errors/fabrication). Option B correctly identifies the root cause and the fix: making warranty_years optional/nullable lets Claude return null instead of being forced to fabricate. Option A (stricter regex) cannot catch semantic errors — a fabricated '3' is still a valid integer. Option C (more retries) won't help because Claude will keep fabricating to satisfy the required constraint. Option D (raw text) removes structural guarantees without solving the semantic problem."
  },
  {
    "id": "cca-d4-003",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "Your team processes 50,000 customer feedback emails daily through Claude for sentiment tagging. The results are used in a weekly analytics dashboard — no real-time requirement. Currently, you use synchronous API calls, which cost $4,200/day. A colleague suggests switching to the Message Batches API. What is the expected outcome?",
    "options": [
      "The batch API will reduce costs but adds a strict SLA guaranteeing results within 1 hour",
      "The batch API is only for fine-tuning jobs and cannot be used for inference tasks like sentiment tagging",
      "The batch API will produce lower-quality results because it uses a smaller model variant optimized for throughput",
      "The batch API offers 50% cost savings with a 24-hour processing window and no SLA guarantee, which is ideal for this latency-tolerant weekly analytics use case"
    ],
    "correct": 3,
    "explanation": "The Message Batches API provides 50% cost savings with a 24-hour processing window. Since this is a latency-tolerant workload (weekly dashboard), the lack of an SLA is acceptable. Option A is wrong because there is no strict SLA for batch processing — results come within a 24-hour window with no guaranteed completion time. Option B is wrong because the batch API is used for inference, not fine-tuning. Option C is wrong because the batch API uses the same model — quality is identical, only latency and cost differ."
  },
  {
    "id": "cca-d4-004",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "You are designing a legal clause extraction system. During testing, you notice that when Claude is asked to extract multiple clause types (indemnification, limitation of liability, termination, force majeure, and assignment) in a single pass, it frequently misses the termination clause or conflates it with limitation of liability. What architectural approach best addresses this?",
    "options": [
      "Add a 'think harder' instruction telling Claude to pay special attention to termination clauses",
      "Use a single pass but increase the max_tokens parameter to give Claude more output space",
      "Switch to a multi-pass architecture where each pass focuses on extracting a single clause type, preventing attention dilution across multiple extraction targets",
      "Fine-tune the model specifically on termination clause examples"
    ],
    "correct": 2,
    "explanation": "Multi-pass architectures prevent attention dilution, which occurs when a model must track too many extraction targets simultaneously. Option C correctly breaks the problem into focused single-clause passes. Option A ('think harder') is vague instruction that does not address the structural attention problem. Option B (more max_tokens) addresses output space, not the attention dilution root cause — the issue is missed clauses, not truncated output. Option D (fine-tuning) is disproportionate and does not address the architectural issue of simultaneous multi-target extraction."
  },
  {
    "id": "cca-d4-005",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "You are building a medical records summarization system. Claude sometimes writes 'Patient has a history of hypertension' when the source document actually says 'Patient denies history of hypertension.' You implement few-shot prompting to reduce this. Which few-shot design is most effective?",
    "options": [
      "Provide 2-4 targeted examples that specifically demonstrate correct handling of negation, with explicit reasoning chains showing how the model should distinguish 'history of X' from 'denies history of X'",
      "Provide 10+ examples covering every possible medical condition to ensure broad coverage",
      "Provide 1 perfect example and instruct Claude to follow the same pattern for all cases",
      "Provide examples only of correct outputs without showing the source text, so Claude learns the desired format"
    ],
    "correct": 0,
    "explanation": "Few-shot prompting is most effective with 2-4 targeted examples that include reasoning. Option A directly addresses the failure mode (negation handling) with examples that show the reasoning process. Option B (10+ examples) provides broad but unfocused coverage — more examples is not better if they don't target the specific failure pattern. Option C (1 example) is insufficient for demonstrating the nuanced negation distinction consistently. Option D (outputs without source) fails to teach the critical mapping between source language and output — Claude needs to see how to interpret the source text."
  },
  {
    "id": "cca-d4-006",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "Your pipeline extracts invoice line items using tool_use. The schema requires item_description (string), quantity (integer), and unit_price (number). A validation-retry loop checks that quantity * unit_price equals the line_total from the source. On invoices where the line total is smudged or illegible, the retry loop runs all 5 attempts and then fails. What should you change?",
    "options": [
      "Increase the retry count to 10 to give Claude more attempts to guess the correct total",
      "Recognize that validation-retry loops are ineffective when information is genuinely absent from the source; instead, make line_total optional/nullable and add a detected_pattern field where Claude can note 'line total illegible'",
      "Remove the validation check entirely since it causes too many failures",
      "Switch to a different model that has better OCR capabilities"
    ],
    "correct": 1,
    "explanation": "Validation-retry loops are effective for format mismatches but ineffective when information is genuinely absent. No number of retries will produce a correct total from an illegible source. Option B correctly identifies the root cause and provides the architectural fix: optional fields prevent forced fabrication, and detected_pattern fields allow Claude to communicate data quality issues. Option A (more retries) wastes resources on an impossible task. Option C (remove validation) throws away valuable checking for the cases where validation IS useful. Option D (different model) misidentifies this as a model capability issue rather than an architectural design issue."
  },
  {
    "id": "cca-d4-007",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "Your organization wants to classify support tickets into 15 categories. The current prompt provides category names and descriptions. Accuracy is 78%, with most errors occurring on 3 categories that are semantically similar (e.g., 'billing inquiry', 'payment issue', 'refund request'). What is the best prompt engineering approach to improve accuracy on these ambiguous categories?",
    "options": [
      "Merge the 3 similar categories into one since they are too hard to distinguish",
      "Add a chain-of-thought instruction asking Claude to reason about the category before selecting",
      "Use a higher temperature to increase diversity of classification attempts",
      "Replace prose descriptions with explicit code-like criteria: 'IF message mentions charges AND no request for money back THEN billing_inquiry; IF message requests reversal of a specific charge THEN refund_request; IF message reports failed/declined transaction THEN payment_issue'"
    ],
    "correct": 3,
    "explanation": "Explicit categorical criteria in code-like format supersede vague prose descriptions, especially for semantically similar categories. Option D provides unambiguous decision rules that eliminate subjective interpretation. Option A (merging categories) loses valuable business granularity and is a workaround, not a fix. Option B (chain-of-thought) may help somewhat but without explicit criteria, the reasoning will still be based on subjective similarity judgments. Option C (higher temperature) increases randomness, which is the opposite of what you want for consistent classification."
  },
  {
    "id": "cca-d4-008",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "You run a news article summarization service. You discover that Claude sometimes introduces facts not present in the original article. You deploy two independent Claude instances to review each summary: Instance A checks factual grounding and Instance B checks completeness. Compared to having a single instance do both checks, what is the primary advantage?",
    "options": [
      "Independent instances catch more errors than self-review because they are not primed by the generation context, and separating concerns prevents attention dilution",
      "It is cheaper because each instance processes less text",
      "Two instances always agree, making it easy to automate the accept/reject decision",
      "The second instance can correct errors from the first instance in real-time"
    ],
    "correct": 0,
    "explanation": "Multi-instance review is more effective than self-review because independent instances are not primed by the generation context and are therefore more likely to catch errors. Separating factual grounding from completeness also prevents attention dilution. Option B is wrong — two instances cost more, not less. Option C is wrong — independent instances may disagree, and disagreement is actually a useful signal. Option D mischaracterizes the architecture — these are independent reviewers, not a sequential correction pipeline."
  },
  {
    "id": "cca-d4-009",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "You are processing 200,000 archived research papers through Claude to extract author affiliations. The results feed a quarterly report. You submit the job as a single Message Batches API request. After 18 hours, you check status and find that 195,000 items succeeded but 5,000 failed with rate-limit errors. What is the correct approach?",
    "options": [
      "Resubmit all 200,000 items in a new batch to ensure consistency",
      "Switch to synchronous processing for the remaining items since batch processing is unreliable",
      "Use the custom_id field to identify the 5,000 failed items, then submit only those in a new batch request, combining the results",
      "Wait for the original batch to auto-retry the failed items within the 24-hour window"
    ],
    "correct": 2,
    "explanation": "The custom_id field in the Message Batches API enables tracking individual items across batch submissions, which is essential for handling partial failures. Option C correctly identifies the failed items by custom_id and resubmits only those. Option A (resubmit all) wastes cost and time reprocessing 195,000 already-successful items. Option B (switch to synchronous) abandons the 50% cost savings for a small number of failures. Option D is wrong because the batch API does not auto-retry failed items within the window — failed items remain failed."
  },
  {
    "id": "cca-d4-010",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "Your extraction pipeline uses tool_use with a schema that has a required field: country_of_origin (string). When processing product listings from a marketplace where some sellers do not specify origin, Claude consistently fills in plausible but unverified countries (e.g., 'China' for electronics, 'Italy' for leather goods). The JSON is always valid. A junior engineer suggests adding an enum constraint to country_of_origin to fix this. Is this correct?",
    "options": [
      "Yes, an enum constraint will force Claude to only pick from valid countries, eliminating fabrication",
      "Yes, but only if you also add a retry loop to validate against a country database",
      "No, the fix is to add post-processing that cross-references the country against the product type",
      "No, an enum constraint addresses syntax validity (restricting to valid country names) but not semantic validity (whether that country is actually stated in the source); the fix is to make country_of_origin nullable so Claude can return null when the source does not specify"
    ],
    "correct": 3,
    "explanation": "This is another critical syntax vs. semantic error scenario. An enum ensures the value is a valid country name (syntax), but cannot ensure the country was actually mentioned in the source (semantics). Claude will still pick a plausible country from the enum. Option D correctly identifies that nullable fields let Claude signal absence rather than fabricate. Option A confuses syntax constraints with semantic correctness. Option B adds complexity without addressing the root cause. Option C is a post-hoc workaround that cannot reliably determine the true country of origin."
  },
  {
    "id": "cca-d4-011",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "You are building a resume screening system. The prompt says: 'Rate the candidate's experience level as junior, mid, or senior.' Screeners report inconsistent results — candidates with 4 years of experience are sometimes rated 'mid' and sometimes 'senior.' How should you redesign the prompt?",
    "options": [
      "Add an instruction: 'Be consistent in your ratings and use the same standards for all candidates'",
      "Use few-shot examples showing 20+ candidates across all experience levels",
      "Add a confidence score alongside each rating to help screeners filter uncertain results",
      "Replace the subjective rating with explicit criteria: 'junior: 0-2 years experience AND no leadership roles; mid: 3-5 years experience OR 2+ years with leadership role; senior: 6+ years experience OR 3+ years with leadership role AND architecture responsibilities'"
    ],
    "correct": 3,
    "explanation": "Explicit categorical criteria eliminate subjective interpretation. Option D provides unambiguous, testable rules that produce consistent ratings. Option A is a vague meta-instruction that does not define what 'same standards' means. Option B (20+ examples) is excessive — few-shot is most effective with 2-4 targeted examples, and without underlying criteria, the examples are still open to interpretation. Option C (confidence scores) doesn't fix the inconsistency — it just surfaces it."
  },
  {
    "id": "cca-d4-012",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "Your compliance team uses Claude to extract regulatory deadlines from legal filings. They notice Claude sometimes returns dates from referenced historical filings rather than the current filing's actual deadlines. You decide to use few-shot prompting. Which design is optimal?",
    "options": [
      "Provide 2 examples of filings with correct deadline extraction, without demonstrating the historical-date failure mode",
      "Provide 3 examples: one where the deadline is clearly stated, one where a historical date appears but the actual deadline is different, and one where no deadline exists — each with explicit reasoning showing HOW to distinguish current deadlines from historical references",
      "Provide 8 examples covering different filing types to ensure broad coverage",
      "Provide examples showing only the correct output format without the source documents"
    ],
    "correct": 1,
    "explanation": "Effective few-shot prompting uses 2-4 targeted examples with reasoning chains that directly address the observed failure mode. Option B includes the critical case (historical vs. current dates) and shows the reasoning process. Option A misses the specific failure pattern — examples need to demonstrate handling of the confusing case. Option C (8 examples) exceeds the optimal 2-4 range and dilutes focus. Option D (output-only examples) fails to teach the source-to-output reasoning needed to distinguish dates."
  },
  {
    "id": "cca-d4-013",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "Your company processes insurance claims through Claude using tool_use. The schema includes claim_amount (number, required), incident_date (string, required), and police_report_number (string, required). For minor fender-bender claims, there is often no police report filed. Your validation-retry loop catches that police_report_number is sometimes 'N/A' or a fabricated number. What is the best architectural fix?",
    "options": [
      "Add a validation rule that rejects 'N/A' and retries until Claude provides a real report number",
      "Change police_report_number to an optional/nullable field and add a boolean field police_report_filed; this prevents fabrication when no report exists while still capturing the number when it does",
      "Remove police_report_number from the schema entirely since it causes too many errors",
      "Add an enum constraint limiting police_report_number to known valid formats"
    ],
    "correct": 1,
    "explanation": "When information is genuinely absent, required fields force fabrication. Option B correctly makes the field optional/nullable and adds a semantic signal (police_report_filed) to distinguish 'no report' from 'report exists but number not extracted.' Option A (reject N/A and retry) is a validation-retry loop that is ineffective when information is genuinely absent — Claude will fabricate a plausible number to pass validation. Option C (remove field) loses valuable data when reports DO exist. Option D (enum of formats) constrains syntax but still forces Claude to fill in a value."
  },
  {
    "id": "cca-d4-014",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "You need to process 10,000 customer survey responses for next week's board meeting. Each response requires Claude to generate a 200-word thematic summary. You need results by Friday, and it is currently Monday. The synchronous API would cost $800. What is the optimal processing strategy?",
    "options": [
      "Use the Message Batches API for approximately $400 cost with a 24-hour processing window, submitting Monday to allow ample buffer time before the Friday deadline",
      "Use synchronous processing to guarantee completion before Friday, since batch has no SLA",
      "Split the work: process 5,000 synchronously and 5,000 via batch to hedge risk",
      "Use batch processing but set up a webhook to guarantee delivery within 2 hours"
    ],
    "correct": 0,
    "explanation": "The Message Batches API provides 50% cost savings ($400 vs $800) with a 24-hour window. Since the deadline is Friday and it is Monday, the 24-hour window fits comfortably with days of buffer. Option B wastes $400 in unnecessary cost when the deadline is 4 days away. Option C unnecessarily complicates the architecture and only saves 25% instead of 50%. Option D is wrong because the batch API has no SLA — you cannot guarantee a 2-hour delivery via webhook; the 24-hour window is non-negotiable."
  },
  {
    "id": "cca-d4-015",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "Your financial analysis pipeline generates investment summaries. You implement a multi-instance review where Instance A generates the summary and Instance B reviews it for accuracy. However, you notice that Instance B rarely flags errors. A senior architect reviews the design and identifies a flaw. What is it?",
    "options": [
      "Instance B is likely anchored to Instance A's output because it receives the summary as context; for independent review, Instance B should independently analyze the source data and compare its findings against Instance A's summary, rather than simply reviewing Instance A's work",
      "Instance B should use a lower temperature to be more precise",
      "Instance B should use a larger model for better accuracy",
      "Instance B should be given more time (higher max_tokens) to produce a thorough review"
    ],
    "correct": 0,
    "explanation": "The key advantage of multi-instance review is independence — instances catch more errors when they are not primed by each other's context. If Instance B simply reviews Instance A's summary, it is anchored to that output and less likely to catch errors. Option A correctly prescribes independent analysis followed by comparison. Option C (larger model) does not address the architectural flaw of context priming. Option B (lower temperature) affects randomness, not the independence problem. Option D (more tokens) gives more output space but does not fix the anchoring issue."
  },
  {
    "id": "cca-d4-016",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "You are designing a prompt for Claude to classify customer complaints as 'product_defect', 'shipping_damage', or 'wrong_item'. Testing reveals that when a customer says 'The box was crushed and the item inside was broken,' Claude inconsistently classifies it as either 'product_defect' or 'shipping_damage.' What is the most effective fix?",
    "options": [
      "Add an instruction: 'When in doubt between two categories, always pick the first one alphabetically'",
      "Add a temperature of 0 to make output deterministic",
      "Define explicit decision criteria: 'IF damage is described as occurring during transit or the packaging shows damage THEN shipping_damage; IF the item has a manufacturing flaw unrelated to handling THEN product_defect; IF the item received does not match what was ordered THEN wrong_item'",
      "Add 50 few-shot examples covering every possible complaint variation"
    ],
    "correct": 2,
    "explanation": "Explicit categorical criteria in code-like decision logic eliminate ambiguity for borderline cases. Option C provides a clear decision tree that resolves the 'crushed box with broken item' case (packaging damage = shipping_damage). Option A is an arbitrary tiebreaker that does not reflect business intent. Option B (temperature 0) makes the output deterministic but does not fix the underlying ambiguity — Claude may consistently pick the wrong category. Option D (50 examples) far exceeds the optimal 2-4 range and is impractical to maintain."
  },
  {
    "id": "cca-d4-017",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "Your pipeline uses tool_use to extract meeting notes into structured JSON with fields: attendees (array of strings, required), action_items (array of objects, required), and next_meeting_date (string, required). The JSON is always syntactically valid, but you discover that for informal meetings where no next meeting was scheduled, Claude invents plausible future dates. Your team debates the fix. Which approach is correct?",
    "options": [
      "Add a date format validator in the retry loop to catch invalid dates",
      "Add a post-processing step that checks dates against a calendar API",
      "Add an instruction in the prompt: 'Only include the next meeting date if it was explicitly mentioned'",
      "Make next_meeting_date nullable in the schema; prompt instructions alone cannot override the schema's required constraint, and nullable fields give Claude a valid way to express absence"
    ],
    "correct": 3,
    "explanation": "When a field is required in a tool_use schema, Claude MUST provide a value — even if the prompt says 'only include if mentioned.' The schema constraint overrides the prompt instruction, forcing fabrication. Option D correctly makes the field nullable so Claude can return null. Option A (date format validator) catches syntax issues but the fabricated date '2026-04-15' is syntactically valid. Option B (calendar API) is a workaround that cannot determine if the date was actually discussed. Option C (prompt instruction) is insufficient because the required schema constraint forces Claude to produce a value regardless of the instruction."
  },
  {
    "id": "cca-d4-018",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "You run a nightly batch job processing 30,000 product reviews for a retail analytics platform. The job was submitted at 11 PM and the dashboard refresh is at 8 AM. At 6 AM, you check and find the batch is only 60% complete. What is the correct response?",
    "options": [
      "Cancel the batch and resubmit — a fresh batch may process faster",
      "The batch API has a 24-hour window and no SLA; you should have planned for the worst case. For time-sensitive processing, submit the remaining 12,000 items via synchronous API to meet the 8 AM deadline while the batch continues",
      "Wait until 8 AM — the batch will likely accelerate near the end",
      "Switch entirely to synchronous processing going forward since batch is unreliable"
    ],
    "correct": 1,
    "explanation": "The Message Batches API has a 24-hour window with no SLA, meaning you cannot guarantee when within that window results will arrive. Option B correctly acknowledges the planning failure and provides an immediate fix: synchronous processing for the remaining items to meet the deadline. Option A (cancel and resubmit) wastes the 60% already completed and has no guarantee the new batch will be faster. Option C (wait) is wishful thinking with no basis. Option D (abandon batch entirely) discards the 50% cost savings for all future jobs when the real issue is deadline planning."
  },
  {
    "id": "cca-d4-019",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "You are building a code review assistant. Claude reviews pull requests and flags potential bugs. Testers find that when a PR has both a null pointer risk AND a race condition, Claude consistently identifies the null pointer risk but misses the race condition. What architectural change best addresses this?",
    "options": [
      "Use a multi-pass architecture: one pass focused on null safety issues, another on concurrency issues, another on security issues, etc., then merge findings",
      "Increase max_tokens so Claude has more space to output all findings",
      "Add an instruction: 'Make sure to check for ALL types of bugs, not just null pointer issues'",
      "Use a more capable model that can handle complex multi-bug scenarios"
    ],
    "correct": 0,
    "explanation": "Multi-pass architectures prevent attention dilution — when checking for multiple bug categories simultaneously, Claude's attention is spread thin and less prominent issues are missed. Option A correctly separates concerns into focused passes. Option B (more tokens) addresses output length, not the attention dilution causing missed detections. Option C (instruction to check all types) is a vague prompt addition that does not structurally solve the attention problem. Option D (larger model) may help marginally but does not address the fundamental architectural issue."
  },
  {
    "id": "cca-d4-020",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "Your data pipeline extracts financial figures from earnings reports. A validation-retry loop checks that extracted revenue, COGS, and gross_profit satisfy the equation: revenue - COGS = gross_profit. The loop works well for most reports but consistently fails on reports from one company that presents 'adjusted gross profit' (which includes non-standard adjustments). After 5 retries, the values never satisfy the equation. What should you do?",
    "options": [
      "Increase retries to 10 and lower temperature to 0 for maximum precision",
      "Recognize that validation-retry is ineffective when the source data does not conform to the expected pattern; add a detected_pattern field where Claude can flag 'non-standard gross profit definition' and include an adjustment_notes field for context",
      "Remove the validation equation since it doesn't work for all companies",
      "Pre-process the earnings reports to standardize the accounting format before extraction"
    ],
    "correct": 1,
    "explanation": "Validation-retry loops are ineffective when the underlying data genuinely does not conform to the expected pattern. No amount of retries will make adjusted gross profit equal revenue minus COGS when adjustments are applied. Option B correctly adds detected_pattern and supplementary fields to capture the deviation. Option A (more retries) wastes resources on an impossible validation. Option C (remove validation) sacrifices the check for the majority of reports where it works. Option D (pre-processing) is impractical for unstructured financial documents and does not address the architectural insight."
  },
  {
    "id": "cca-d4-021",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "You manage a content moderation pipeline that classifies user posts as 'safe', 'borderline', or 'unsafe'. The current prompt uses descriptive language: 'If the post could potentially be harmful to some audiences, mark it as borderline.' This results in a 40% false positive rate on 'borderline.' How should you reduce false positives while maintaining safety?",
    "options": [
      "Remove the 'borderline' category to simplify the decision",
      "Add few-shot examples showing the full range of borderline content",
      "Lower the temperature to reduce variability in classification",
      "Replace vague criteria with specific categorical rules using code-style logic: 'borderline IF: (contains mild profanity NOT directed at a person) OR (discusses sensitive topics like health/politics WITHOUT hostile language) OR (contains sarcasm that could be misread as threatening). safe IF: none of the above AND no profanity, threats, or harassment. unsafe IF: direct threats, slurs, explicit content, or harassment.'"
    ],
    "correct": 3,
    "explanation": "Explicit categorical criteria reduce false positives by replacing subjective judgment ('could potentially be harmful') with testable conditions. Option D provides precise, code-like decision rules. Option A (remove borderline) loses a valuable escalation tier. Option B (few-shot examples) helps with consistency but without underlying criteria, borderline cases remain subjective. Option C (lower temperature) reduces randomness but does not fix the vague criteria causing the high false positive rate."
  },
  {
    "id": "cca-d4-022",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "Your extraction system uses tool_use to pull data from scientific papers. The schema has a required field: sample_size (integer, required). When a paper describes qualitative research with no numerical sample size, Claude fills in fabricated numbers (e.g., 12 or 30) that appear reasonable. A colleague suggests adding a validation-retry loop that checks if the sample_size appears in the source text. What is your assessment?",
    "options": [
      "This is a good approach — the validation loop will catch fabricated values and retry until Claude extracts the real number",
      "This approach is partially correct but insufficient — the retry will fail because the information is genuinely absent; make sample_size nullable, and the validation loop should instead check for null and only retry if a number IS present in the source but was not extracted",
      "This approach is unnecessary — just add 'Do not fabricate sample sizes' to the prompt",
      "This approach will work if you increase retries to at least 10"
    ],
    "correct": 1,
    "explanation": "This tests two concepts: (1) validation-retry is ineffective for absent information, and (2) the fix combines nullable fields with smart validation. Option B correctly identifies that the retry will always fail for qualitative papers (no sample size exists) but the validation concept IS useful for cases where the number exists but was missed. Option A ignores that retries cannot produce information that does not exist. Option C relies solely on a prompt instruction, which cannot override a required schema field. Option D (more retries) just wastes more resources on an impossible task."
  },
  {
    "id": "cca-d4-023",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "You are implementing a contract analysis system that must identify whether a non-compete clause exists, and if so, extract its duration and geographic scope. You have observed Claude hallucinating non-compete details in employment agreements that contain non-solicitation clauses but no actual non-compete. What combination of techniques addresses this most completely?",
    "options": [
      "Use few-shot prompting with 3 examples: (1) a contract WITH a non-compete showing correct extraction, (2) a contract with a non-solicitation but NO non-compete showing how to distinguish the two, and (3) a contract with neither — each including explicit reasoning about the distinction. Additionally, make duration and geographic_scope nullable in the tool_use schema.",
      "Add a detailed prompt instruction explaining the difference between non-compete and non-solicitation clauses",
      "Implement a validation-retry loop that checks extracted non-compete text against the source document",
      "Use multi-instance review where one instance extracts and another verifies"
    ],
    "correct": 0,
    "explanation": "This requires combining multiple techniques. Option A addresses the problem comprehensively: few-shot examples with reasoning teach the critical distinction (non-compete vs. non-solicitation), and nullable schema fields prevent fabrication when no non-compete exists. Option B (prompt instruction) helps but lacks the demonstrated reasoning and does not address the schema forcing fabrication. Option C (validation-retry) may catch some errors but is ineffective when Claude genuinely believes a non-solicitation IS a non-compete — it will extract the same wrong text on retry. Option D (multi-instance) adds review but both instances may make the same conceptual error without targeted training on the distinction."
  },
  {
    "id": "cca-d4-024",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "Your company has 500,000 historical support tickets that need one-time enrichment with Claude (adding category tags and sentiment scores). The enrichment feeds a new BI dashboard launching in 2 weeks. The synchronous API cost estimate is $15,000. A PM asks if there are alternatives. What do you recommend?",
    "options": [
      "There is no alternative — synchronous processing is the only reliable option for this volume",
      "Use streaming to reduce perceived latency and improve throughput",
      "Use the Message Batches API, which provides 50% cost savings (~$7,500) with a 24-hour processing window; submit in multiple batch requests with custom_id tracking for each ticket, allowing failed items to be resubmitted selectively",
      "Process a random sample of 50,000 tickets to reduce cost and extrapolate results"
    ],
    "correct": 2,
    "explanation": "The Message Batches API is ideal for this latency-tolerant, high-volume workload with a 2-week deadline. Option C saves ~$7,500 and uses custom_id for failure handling. Option A ignores the batch API's existence. Option B (streaming) reduces perceived latency for individual requests but does not reduce cost or improve batch throughput. Option D (sampling) changes the business requirement — the dashboard needs all tickets enriched, not a statistical estimate."
  },
  {
    "id": "cca-d4-025",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "Your team has built an email triage system that routes customer emails to departments. The few-shot examples in the prompt were written 6 months ago. A new product line launched 3 months ago, and emails about it are being inconsistently routed. The few-shot examples do not include any cases involving the new product. What is the best fix?",
    "options": [
      "Add 2-3 few-shot examples specifically covering the new product line, including edge cases where the new product could be confused with existing products, with explicit reasoning for the correct routing",
      "Remove few-shot examples entirely and rely on updated category descriptions",
      "Retrain the model on the new product line data",
      "Add a catch-all 'other' category for any email Claude cannot classify with high confidence"
    ],
    "correct": 0,
    "explanation": "Few-shot examples should be updated to cover new patterns with 2-4 targeted examples including reasoning. Option A adds focused examples for the new product while preserving existing examples for other categories. Option B (remove examples) sacrifices the consistency benefits of few-shot prompting for all categories. Option C (retrain) is not applicable to prompt engineering — Claude is not fine-tuned this way. Option D (catch-all category) is a workaround that routes emails to a dead end rather than solving the classification."
  },
  {
    "id": "cca-d4-026",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "You are building a real-time fraud detection system that must classify transactions within 200ms. A colleague suggests using the Message Batches API to save costs since you process millions of transactions daily. Is this appropriate?",
    "options": [
      "Yes, the cost savings justify the approach for high-volume processing",
      "Yes, but only if you set a priority flag on the batch to get faster processing",
      "No, the Message Batches API has a 24-hour processing window with no SLA, making it unsuitable for real-time 200ms latency requirements; use synchronous API calls for this blocking, latency-sensitive workload",
      "No, because the batch API cannot handle millions of items"
    ],
    "correct": 2,
    "explanation": "The Message Batches API is designed for latency-tolerant workloads, not real-time processing. With a 24-hour window and no SLA, it cannot meet a 200ms requirement. Option C correctly identifies this as a blocking workload requiring synchronous processing. Option A prioritizes cost over the critical latency requirement. Option B is wrong because there is no priority flag in the batch API. Option D is wrong about the volume limitation — the issue is latency, not capacity."
  },
  {
    "id": "cca-d4-027",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "Your pipeline extracts structured data from medical records using tool_use. A validation-retry loop checks that extracted medication dosages fall within known therapeutic ranges. For a rare medication with an unusual but correct dosage (50mg where typical is 5-10mg), the retry loop keeps rejecting the extraction and Claude eventually changes the value to 10mg to pass validation. What is wrong with this design?",
    "options": [
      "The therapeutic range database needs to be updated with the rare medication's dosage",
      "Claude should be instructed to never change values during retries",
      "The retry loop should include the error feedback pattern: send the specific validation failure back to Claude with instructions like 'The value 50mg was rejected because it exceeds the typical range. If 50mg is accurately reflected in the source document, confirm by re-extracting with a detected_pattern note explaining the anomaly'",
      "The validation ranges need to be wider to accommodate edge cases"
    ],
    "correct": 2,
    "explanation": "Validation-retry loops should provide error feedback that allows Claude to either correct genuine errors OR confirm unusual-but-correct values. Option C uses the detected_pattern approach to let Claude flag anomalies rather than being forced to conform. Option A (update database) is a maintenance approach that cannot anticipate all edge cases. Option B (never change values) would make retries pointless — sometimes values DO need correction. Option D (wider ranges) reduces the validation's ability to catch actual errors."
  },
  {
    "id": "cca-d4-028",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "You have a document processing pipeline where Claude extracts 15 different entity types from lengthy contracts. Quality audits show that extraction accuracy for the first 5 entity types averages 94%, but drops to 76% for the last 5 entity types. All entity types have equally clear definitions. What explains this pattern and what is the fix?",
    "options": [
      "The last 5 entity types are inherently harder to extract — add more training data",
      "The model has a token limit issue — increase max_tokens",
      "This is attention dilution: extracting 15 entity types in one pass causes the model to allocate less attention to later entities. Fix by splitting into 3 passes of 5 entity types each, using a multi-pass architecture",
      "The prompt is too long — shorten the entity type definitions"
    ],
    "correct": 2,
    "explanation": "Attention dilution causes accuracy degradation when too many extraction targets compete for the model's focus in a single pass. The positional accuracy drop (first 5 vs. last 5) is a classic symptom. Option C correctly diagnoses this and prescribes multi-pass extraction. Option A misidentifies the cause — the entity types have equally clear definitions. Option B (max_tokens) addresses output length, not the attention mechanism. Option D (shorter prompt) does not address the fundamental issue of too many concurrent extraction targets."
  },
  {
    "id": "cca-d4-029",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "Your team is debating whether to use self-review (asking Claude to review its own output in the same conversation) or multi-instance review (using a separate Claude instance to review). The task is fact-checking summaries of financial reports. Which analysis is correct?",
    "options": [
      "Self-review is superior because the reviewing instance has full context of the generation process",
      "They are equivalent in accuracy, so choose self-review for simplicity and cost savings",
      "Multi-instance review is always inferior because the reviewing instance lacks generation context",
      "Multi-instance review is superior for fact-checking because an independent instance is not primed by the generation context and is more likely to independently verify facts against the source rather than rationalize the existing output"
    ],
    "correct": 3,
    "explanation": "Independent instances catch more errors than self-review precisely because they are not primed by the generation context. In self-review, Claude has already committed to certain interpretations and is likely to rationalize them. Option D correctly identifies this advantage. Option A mistakes the limitation (context priming leading to rationalization) as an advantage. Option B ignores the well-documented superiority of independent review. Option C inverts the finding — lacking generation context is an ADVANTAGE for catching errors, not a disadvantage."
  },
  {
    "id": "cca-d4-030",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "prompt-engineering",
    "domainNumber": 4,
    "question": "You are architecting an end-to-end document processing system that extracts data from vendor invoices. The system must handle: (1) missing fields gracefully, (2) validate totals match line items, (3) process 100,000 invoices monthly at minimal cost, and (4) catch extraction errors before they enter the database. Which architecture best addresses ALL four requirements?",
    "options": [
      "Use tool_use with all-required fields, a validation-retry loop, synchronous API processing, and a self-review step at the end",
      "Use tool_use with nullable fields for commonly-missing data, a validation-retry loop with detected_pattern fields for format issues, Message Batches API with custom_id tracking for cost-efficient processing, and multi-instance independent review for error detection",
      "Use raw text extraction with JSON parsing, no validation loop, batch processing, and manual QA review",
      "Use tool_use with required fields, skip validation for speed, synchronous processing for reliability, and a single-pass extraction with all checks"
    ],
    "correct": 1,
    "explanation": "Option B addresses all four requirements optimally: (1) nullable fields prevent fabrication for missing data, (2) validation-retry with detected_pattern handles format mismatches while gracefully handling genuinely absent data, (3) Message Batches API provides 50% cost savings with custom_id for failure recovery, and (4) multi-instance review catches errors that self-review would miss. Option A uses all-required fields (forces fabrication), synchronous API (wastes cost), and self-review (less effective). Option C lacks structured output and automated validation. Option D uses required fields (fabrication), skips validation (misses errors), and uses expensive synchronous processing."
  },
  {
    "id": "cca-d5-001",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "context-reliability",
    "domainNumber": 5,
    "question": "Your customer support agent just summarized a 45-message conversation and lost the refund amount of $347.82, the order date of January 14th, and the 15-day return policy window. A new agent picks up the conversation and tells the customer their refund is 'being processed' without confirming the amount. What architectural fix best prevents this class of failure?",
    "options": [
      "Implement progressive summarization that extracts transactional facts (amounts, dates, percentages) into a persistent 'case facts' block before compressing conversational history",
      "Increase the context window size so summarization is never needed for conversations under 100 messages",
      "Store the full conversation in an external database and retrieve it on each turn so no summarization occurs",
      "Train the agent to always ask the customer to re-confirm key details after any summarization event"
    ],
    "correct": 0,
    "explanation": "Correct: The 'progressive summarization trap' occurs when condensing history compresses numerical values, dates, and percentages into vague summaries. The fix is extracting transactional facts into a persistent 'case facts' block that survives summarization. Wrong - Increasing context window: This is a temporary band-aid that delays the problem rather than solving it architecturally; eventually conversations will exceed any window. Wrong - Full conversation retrieval: Retrieving the entire conversation on every turn is wasteful, slow, and still requires the model to find the key facts buried in verbose history (the 'lost in the middle' effect). Wrong - Asking customer to re-confirm: This creates a poor customer experience and shifts the burden of system reliability onto the user, and the agent may not even know what facts were lost."
  },
  {
    "id": "cca-d5-002",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "context-reliability",
    "domainNumber": 5,
    "question": "You are architecting a multi-agent insurance claims system. Agent A investigates the claim and finds: policy limit $500,000, deductible $2,500, incident date March 3rd, and claimant has two prior claims. When Agent A hands off to Agent B (the settlement calculator), the summary reads: 'Policy has a standard limit with a deductible. Incident occurred recently. Claimant has prior history.' What is the root cause and correct mitigation?",
    "options": [
      "Agent B should call Agent A back to retrieve the original findings whenever numerical precision is needed",
      "The system should use a larger context window to avoid summarization entirely between agent handoffs",
      "Agent A should be retrained to produce longer, more detailed summaries that include all raw data",
      "The progressive summarization trap compressed specific numerical and temporal values into vague qualitative descriptions; the fix is a structured 'case facts' block preserving exact figures, dates, and counts"
    ],
    "correct": 3,
    "explanation": "Correct: This is a textbook example of the progressive summarization trap where $500,000 becomes 'standard limit,' $2,500 becomes 'a deductible,' March 3rd becomes 'recently,' and 'two prior claims' becomes 'prior history.' The fix is extracting these transactional facts into a persistent structured block. Wrong - Calling Agent A back: This creates circular dependencies, increases latency, and Agent A's context may have already been discarded. Wrong - Larger context window: This avoids the architectural problem rather than solving it; inter-agent handoffs require summarization regardless of window size. Wrong - Longer summaries: Longer prose summaries still allow the model to paraphrase numerical values into vague language; the issue is structural, not length-based."
  },
  {
    "id": "cca-d5-003",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "context-reliability",
    "domainNumber": 5,
    "question": "Your research agent has gathered findings from 12 different sources across a long session. When asked to produce a final report, it accurately cites the first 2 and last 3 sources but fabricates or omits details from sources 3 through 9. Which context management principle explains this failure, and what is the correct architectural response?",
    "options": [
      "Reduce the number of sources the agent processes to a maximum of 5 per session",
      "Retrain the model with more examples of long-context retrieval tasks",
      "Have the agent re-read all sources immediately before generating the final report",
      "This is the 'lost in the middle' effect; the fix is to place key findings at the BEGINNING of the context and inject structured summaries of intermediate findings between research phases"
    ],
    "correct": 3,
    "explanation": "Correct: The 'lost in the middle' effect causes models to attend more strongly to information at the beginning and end of context, losing details in the middle. The architectural fix is placing key findings at the beginning and injecting structured summaries between phases. Wrong - Reducing sources: Artificially limiting research scope degrades the system's usefulness and doesn't address the underlying attention pattern. Wrong - Retraining: This is a fundamental attention pattern in transformer models, not a training data issue; architectural mitigations are more effective and practical. Wrong - Re-reading all sources: Simply re-reading doesn't solve the middle-attention problem; the same positional bias will apply to the re-read content."
  },
  {
    "id": "cca-d5-004",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "context-reliability",
    "domainNumber": 5,
    "question": "A customer contacts your AI banking assistant saying 'I want to speak to a real person.' The agent's sentiment analysis indicates the customer is calm (sentiment score 0.82 positive), and the agent's self-assessed confidence is 0.95 that it can resolve the issue. What should the system do?",
    "options": [
      "Continue the AI conversation since sentiment is positive and confidence is high, but note the request in the log",
      "Run a secondary sentiment analysis to confirm the customer is truly calm before deciding",
      "Escalate immediately because an explicit customer request is a valid escalation trigger regardless of sentiment or confidence scores",
      "Offer to resolve the issue first, and only escalate if the customer repeats the request a second time"
    ],
    "correct": 2,
    "explanation": "Correct: An explicit customer request to speak to a human is always a valid escalation trigger. Sentiment-based and self-reported confidence scores are INVALID reasons to override an explicit escalation request. Wrong - Continuing because sentiment/confidence are high: This directly violates escalation policy; sentiment and confidence scores must never override an explicit human request. Wrong - Secondary sentiment analysis: Adding more sentiment analysis doesn't change the fact that the customer explicitly asked for a human; this delays the valid escalation. Wrong - Requiring a second request: Making customers repeat themselves to prove they want a human is a poor experience and an invalid gate on a legitimate escalation trigger."
  },
  {
    "id": "cca-d5-005",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "context-reliability",
    "domainNumber": 5,
    "question": "Your AI agent is processing a customer account lookup and finds three records matching the name 'James Wilson': one in New York (account opened 2019), one in Chicago (account opened 2021), and one in Miami (account opened 2023). The agent selects the New York record because it has the longest account history. What is wrong with this approach?",
    "options": [
      "The agent should have selected the most recently created account since it is more likely to be active",
      "The agent should use a weighted scoring model across multiple heuristics like location, recency, and activity level",
      "Nothing is wrong; selecting the longest-tenured account is a reasonable default heuristic",
      "Multiple customer matches require clarification from the customer, not heuristic selection by the agent"
    ],
    "correct": 3,
    "explanation": "Correct: When multiple customer records match, the system must ask the customer to clarify which account is theirs rather than using any heuristic to guess. Any heuristic selection risks acting on the wrong account. Wrong - Selecting most recent: This is just a different heuristic with the same fundamental problem of guessing instead of asking. Wrong - Weighted scoring model: A more sophisticated heuristic is still a heuristic; the problem isn't the quality of the guess but the act of guessing at all when identity is ambiguous. Wrong - Nothing is wrong: Account tenure is an arbitrary criterion with no correlation to which James Wilson is actually on the line; this could lead to unauthorized account access."
  },
  {
    "id": "cca-d5-006",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "context-reliability",
    "domainNumber": 5,
    "question": "Your multi-agent workflow has three stages: data extraction, validation, and report generation. The validation agent encounters a malformed date field in the extracted data. It silently corrects '2025-13-01' to '2025-01-13' (assuming month/day swap) and passes the data forward. The report is generated successfully. What is the architectural problem?",
    "options": [
      "The validation agent committed silent error suppression; it should have reported the failure type, what was attempted, the correction made, and flagged the field for review while allowing the workflow to continue",
      "The validation agent should have terminated the entire workflow upon encountering the malformed data",
      "The correction logic is sound since month/day swaps are the most common date formatting error",
      "The data extraction agent should have been retrained to never produce malformed dates"
    ],
    "correct": 0,
    "explanation": "Correct: Silent error suppression is an anti-pattern in error propagation. The validation agent should include the failure type (malformed date), what was attempted (month/day swap correction), the partial result (corrected date), and flag it as uncertain. Wrong - Terminating the workflow: Workflow termination on recoverable errors is the opposite anti-pattern; the system should propagate error context, not halt entirely. Wrong - Correction logic is sound: Even if month/day swaps are common, '2025-13-01' could also be a completely wrong date, a data entry error, or corruption; silent correction without flagging hides uncertainty. Wrong - Retrain extraction agent: While improving upstream quality is good long-term, it doesn't address the architectural requirement for proper error propagation when errors inevitably occur."
  },
  {
    "id": "cca-d5-007",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "context-reliability",
    "domainNumber": 5,
    "question": "You are building a claims processing pipeline where Agent 1 extracts data from documents, Agent 2 cross-references policies, and Agent 3 calculates payouts. Agent 2 fails to find the policy in the database. What structured error context should Agent 2 pass to Agent 3?",
    "options": [
      "A simple error message: 'Policy not found. Cannot proceed.'",
      "A structured error object including: failure type (policy lookup failure), what was attempted (searched by policy number and customer name), partial results (similar policies found), and suggested alternatives (manual lookup, customer verification)",
      "The full database query logs so Agent 3 can attempt the lookup itself",
      "An instruction to restart the entire pipeline from Agent 1 with stricter extraction parameters"
    ],
    "correct": 1,
    "explanation": "Correct: Proper error propagation in multi-agent systems requires structured error context including failure type, what was attempted, partial results, and alternatives. This allows downstream agents to make informed decisions. Wrong - Simple error message: This provides no actionable information for Agent 3 to work with and forces workflow termination or blind retries. Wrong - Full database query logs: Raw query logs are verbose, unstructured, and not useful to a payout calculator agent; structured error context is what's needed. Wrong - Restarting the pipeline: This is the workflow termination anti-pattern; the error may be resolvable without restarting everything, and re-extraction won't help if the policy genuinely doesn't exist."
  },
  {
    "id": "cca-d5-008",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "context-reliability",
    "domainNumber": 5,
    "question": "Your codebase exploration agent is tasked with understanding a 50,000-line microservices project to plan a refactoring. After exploring 15 files, it starts confusing function signatures from the authentication service with those from the payment service. What architectural pattern best addresses this?",
    "options": [
      "Limit the agent to exploring only one service at a time and require the user to manually switch between services",
      "Increase the model's context window to hold all 50,000 lines simultaneously",
      "Have the agent re-read every previously explored file before each new file exploration",
      "Use scratchpad files for state tracking, recording findings per-service in structured format, and inject summaries between exploration phases to maintain accurate cross-service context"
    ],
    "correct": 3,
    "explanation": "Correct: Scratchpad files for state tracking allow the agent to persist structured findings (e.g., per-service function signatures) externally, and injecting summaries between phases prevents cross-contamination of details from different services. Wrong - Limiting to one service: This prevents the agent from understanding cross-service interactions, which is essential for refactoring planning. Wrong - Increasing context window: 50,000 lines would overwhelm any practical context window, and even if it fit, the 'lost in the middle' effect would still cause confusion. Wrong - Re-reading all files: This is computationally wasteful and still subject to positional attention biases; structured persistence is more reliable than repeated full re-reads."
  },
  {
    "id": "cca-d5-009",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "context-reliability",
    "domainNumber": 5,
    "question": "An AI document processing system extracts financial data from invoices. For a particular invoice, the OCR returns a confidence score of 0.61 for the total amount field ($14,832.00). The system's threshold for auto-processing is 0.70. What is the correct handling?",
    "options": [
      "Route the extraction to human review since the confidence score falls below the auto-processing threshold, preserving the OCR result and confidence score for the reviewer",
      "Auto-process the invoice since $14,832 is a plausible amount and the confidence is close to threshold",
      "Reject the invoice entirely and request a new scan",
      "Auto-process but add a disclaimer that the amount may be inaccurate"
    ],
    "correct": 0,
    "explanation": "Correct: Low-confidence extractions should be routed to human review with the original data and confidence scores preserved. This is the core principle of confidence-calibrated human oversight. Wrong - Auto-processing because plausible: Plausibility of the amount is irrelevant; the confidence score exists precisely to gate automated decisions, and overriding it based on value plausibility defeats its purpose. Wrong - Rejecting entirely: Rejection wastes a potentially valid extraction; human review can confirm or correct it more efficiently than starting over. Wrong - Auto-processing with disclaimer: A disclaimer doesn't prevent an incorrect amount from entering the financial system; it shifts liability without actually ensuring accuracy."
  },
  {
    "id": "cca-d5-010",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "context-reliability",
    "domainNumber": 5,
    "question": "Your AI research assistant synthesizes information from three sources about a company's revenue. Source A (2024 annual report) states $4.2B. Source B (analyst report from Q2 2024) states $3.8B. Source C (news article from 2023) states $3.1B. The assistant's synthesis reads: 'The company's revenue is approximately $4 billion.' What provenance failure occurred and how should it be fixed?",
    "options": [
      "The synthesis should annotate the conflict with all three values AND their sources, including dates, rather than collapsing them into a single approximate figure",
      "The synthesis should use only the most recent source and discard the older ones",
      "The synthesis is acceptable because $4 billion is a reasonable rounding of the most authoritative figure",
      "The assistant should refuse to synthesize conflicting data and present each source separately without any summary"
    ],
    "correct": 0,
    "explanation": "Correct: Information provenance requires preserving claim-source mappings through synthesis. Conflicting values must be annotated with both values AND sources, including dates, so the reader can assess recency and authority. Wrong - Using only the most recent source: Discarding sources destroys provenance; the differences may represent different metrics (fiscal year vs. trailing twelve months) or genuine disagreement that the reader needs to evaluate. Wrong - Synthesis is acceptable: Rounding to '$4 billion' loses the $4.2B vs $3.8B distinction, erases source attribution, and hides the temporal dimension of the data. Wrong - Refusing to synthesize: Refusing to synthesize is overly conservative; the architect's job is to design systems that handle conflicts transparently, not avoid them."
  },
  {
    "id": "cca-d5-011",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "context-reliability",
    "domainNumber": 5,
    "question": "A customer support agent's context window is filling up during a complex billing dispute. The agent needs to summarize to free space. The conversation contains: (1) the disputed amount of $892.47, (2) the customer's emotional story about financial hardship, (3) three previous agent interactions with specific promises made, and (4) the customer's preferred resolution. Which summarization strategy is correct?",
    "options": [
      "Extract the disputed amount, specific promises from prior agents, and preferred resolution into a persistent case facts block; summarize the emotional narrative into a brief sentiment note; trim verbose conversational turns",
      "Keep the emotional story intact since customer empathy is the top priority in support",
      "Summarize everything proportionally, giving equal weight to each category of information",
      "Discard all prior conversation and start fresh, asking the customer to restate their issue"
    ],
    "correct": 0,
    "explanation": "Correct: Transactional facts (amounts, dates, specific commitments) must be extracted into a persistent case facts block. Verbose narrative content (the emotional story) can be condensed to a brief note. This prevents the progressive summarization trap while preserving actionable data. Wrong - Equal proportional summarization: This wastes context on verbose narrative at the expense of precise transactional details; not all information has equal operational value. Wrong - Keeping emotional story intact: While empathy matters, preserving the full emotional narrative at the cost of losing the $892.47 amount or specific agent promises would make the dispute unresolvable. Wrong - Discarding and starting fresh: This forces the customer to repeat everything, creates a terrible experience, and loses the record of prior agent promises."
  },
  {
    "id": "cca-d5-012",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "context-reliability",
    "domainNumber": 5,
    "question": "Your multi-agent system has an orchestrator that delegates tasks to specialist agents. The code analysis subagent discovers a critical security vulnerability but also has 40 other minor findings in its context. When reporting back to the orchestrator, the subagent places the security finding at position 23 of 41 in its report. What context management principle is being violated?",
    "options": [
      "The subagent should only report the single most important finding to minimize context usage",
      "Key findings should be placed at the BEGINNING of the report to avoid the 'lost in the middle' effect, where the orchestrator's attention may not adequately weight a critical finding buried in position 23",
      "The subagent should categorize findings by severity, but the ordering doesn't matter since the orchestrator reads everything",
      "The orchestrator should process all 41 findings in parallel using separate agents"
    ],
    "correct": 1,
    "explanation": "Correct: The 'lost in the middle' effect means models attend less to information in the middle of their context. A critical security vulnerability buried at position 23 of 41 findings is at high risk of being underweighted. Key findings must be placed at the beginning. Wrong - Only reporting the most important finding: Discarding 40 findings loses valuable information; the solution is prioritized ordering, not information loss. Wrong - Parallel processing: This adds unnecessary architectural complexity; the issue is information ordering, not processing capacity. Wrong - Ordering doesn't matter: This directly contradicts the 'lost in the middle' research; ordering significantly impacts how models attend to information, especially in long lists."
  },
  {
    "id": "cca-d5-013",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "context-reliability",
    "domainNumber": 5,
    "question": "Your agent's self-reported confidence score for a medical insurance pre-authorization decision is 0.92. However, historical calibration data shows that when the agent reports 0.90+ confidence on pre-authorization decisions, it is actually correct only 74% of the time. A patient's surgery approval depends on this decision. What should the system do?",
    "options": [
      "Approve the pre-authorization since 0.92 is above any reasonable threshold",
      "Route the decision to human review because self-reported confidence scores are unreliable escalation triggers, and the calibration data shows significant overconfidence in this decision category",
      "Lower the confidence threshold to 0.74 to match actual accuracy and auto-approve",
      "Ask the agent to re-evaluate and report a new confidence score"
    ],
    "correct": 1,
    "explanation": "Correct: Self-reported confidence scores are invalid triggers for automated decision-making, especially when calibration data proves systematic overconfidence. Medical decisions with demonstrated 26% error rates at high reported confidence must go to human review. Wrong - Approving at 0.92: The raw confidence score is meaningless given the calibration data showing only 74% actual accuracy; acting on uncalibrated scores in medical contexts is dangerous. Wrong - Lowering threshold to 0.74: This would auto-approve even more cases; if the model is overconfident at 0.90+, you cannot trust any threshold derived from its own scores. Wrong - Re-evaluating: Having the same model re-evaluate the same case produces the same systematic overconfidence; the bias is structural, not random."
  },
  {
    "id": "cca-d5-014",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "context-reliability",
    "domainNumber": 5,
    "question": "You are designing a legal document review system. The AI extracts a clause stating 'Termination requires 90 days written notice' from Contract A, and 'Either party may terminate with 30 days notice' from Contract B. Both contracts govern the same vendor relationship. The system's synthesis states: 'Termination requires written notice.' How should provenance be maintained?",
    "options": [
      "The synthesis is adequate since it captures the common element (written notice requirement) without taking sides",
      "The system should default to the more restrictive clause (90 days) as a conservative interpretation",
      "The system should present both clauses with exact quotes, source document identifiers, and flag the conflict for legal review rather than synthesizing into a single vague statement",
      "The system should calculate the average (60 days) as a reasonable middle ground"
    ],
    "correct": 2,
    "explanation": "Correct: Information provenance requires structured claim-source mappings that preserve conflicts with both values AND sources. Legal conflicts must be flagged explicitly, not collapsed into vague synthesis. Wrong - Defaulting to restrictive clause: Making legal interpretive decisions is outside the system's scope; both clauses and the conflict must be presented for human legal judgment. Wrong - Synthesis is adequate: The synthesis lost critical details (90 days vs 30 days, written vs unspecified format) and hid a genuine legal conflict, which could have serious contractual consequences. Wrong - Averaging: Averaging contractual terms is legally meaningless and could create obligations that exist in neither contract."
  },
  {
    "id": "cca-d5-015",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "context-reliability",
    "domainNumber": 5,
    "question": "Your codebase exploration agent is tasked with a large refactoring across 8 microservices. After exploring 4 services, you notice the agent is starting to attribute API endpoints from the Order Service to the Inventory Service. What is the best architectural pattern to prevent this cross-contamination?",
    "options": [
      "Restart the entire exploration from scratch with a fresh context",
      "Delegate each service exploration to a separate subagent for context protection, then merge findings via structured summaries in the orchestrator",
      "Have the user manually verify each finding before the agent proceeds to the next service",
      "Add a system prompt reminding the agent to keep service boundaries clear"
    ],
    "correct": 1,
    "explanation": "Correct: Delegating to subagents provides context protection by isolating each service's exploration in a separate context. The orchestrator merges findings via structured summaries, preventing cross-contamination. Wrong - Restarting from scratch: This loses all progress and the same problem will recur when exploring multiple services again. Wrong - Manual user verification: This makes the process extremely slow and defeats the purpose of automated exploration; the architectural fix should be systemic. Wrong - System prompt reminder: A prompt instruction is a weak control that becomes less effective as context fills up; structural isolation via subagents is far more reliable."
  },
  {
    "id": "cca-d5-016",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "context-reliability",
    "domainNumber": 5,
    "question": "An AI agent handling insurance claims has been running for 200 turns. Its context includes tool results from 35 API calls, most returning verbose JSON responses of 2,000+ tokens each. The agent is becoming slow and starting to hallucinate policy details. What is the most effective context management intervention?",
    "options": [
      "Switch to a model with a larger context window",
      "Clear the entire context and provide the agent with only the current claim details",
      "Compress all tool results using a separate summarization model before injecting them back",
      "Trim verbose tool results to essential fields only, extract key findings into a structured facts block, and place the most critical findings at the beginning of the retained context"
    ],
    "correct": 3,
    "explanation": "Correct: This combines three key context management techniques: trimming verbose tool results (70,000+ tokens of raw JSON is excessive), extracting transactional facts into a persistent block (preventing the progressive summarization trap), and placing key findings at the beginning (mitigating the 'lost in the middle' effect). Wrong - Larger context window: More context doesn't solve the quality problem; the 'lost in the middle' effect and attention degradation occur regardless of window size. Wrong - Clearing entire context: This loses all case history and forces the agent to re-derive everything, potentially missing prior findings. Wrong - Separate summarization model: Running verbose JSON through another model adds latency, cost, and its own summarization risks; trimming to essential fields is simpler and more reliable."
  },
  {
    "id": "cca-d5-017",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "context-reliability",
    "domainNumber": 5,
    "question": "Your customer service agent detects that a caller's sentiment score has dropped from 0.78 to 0.31 over the last five messages. The agent considers escalating to a human supervisor based on this sentiment decline. The customer has not requested escalation and the agent can still address their technical issue. Should the system escalate?",
    "options": [
      "Yes, the sharp sentiment decline indicates the customer will likely request escalation soon, so proactive escalation improves experience",
      "Yes, but only if the sentiment drops below 0.20 on the next message",
      "No, sentiment-based triggers are invalid escalation criteria; the agent should continue resolving the technical issue and only escalate on valid triggers such as explicit customer request, policy exceptions, or inability to progress",
      "Yes, the agent should escalate and include the sentiment trend data for the supervisor"
    ],
    "correct": 2,
    "explanation": "Correct: Sentiment-based triggers are explicitly invalid escalation criteria. Valid triggers are: explicit customer request, policy exceptions, and inability to progress. A declining sentiment score, while worth monitoring, does not constitute a valid escalation trigger on its own. Wrong - Proactive escalation: Predicting future requests based on sentiment is speculative and wastes human supervisor time on cases the agent can still resolve. Wrong - Lower sentiment threshold: Any sentiment threshold is an invalid trigger; the issue isn't where to set the threshold but that sentiment-based escalation is categorically invalid. Wrong - Escalate with trend data: Including better data doesn't make an invalid escalation trigger valid; the escalation itself is unwarranted."
  },
  {
    "id": "cca-d5-018",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "context-reliability",
    "domainNumber": 5,
    "question": "Your document processing pipeline uses AI to extract data from tax forms. You need to design a quality assurance strategy. The pipeline processes W-2 forms (simple, structured), 1099 forms (moderate complexity), and K-1 partnership forms (complex, variable layouts). Which QA approach is architecturally sound?",
    "options": [
      "Apply the same random 10% sampling rate across all form types for consistent quality measurement",
      "Only review forms where the AI reports low confidence, trusting high-confidence extractions entirely",
      "Implement stratified sampling with higher review rates for complex form types (K-1) and validation rules calibrated by document type and field, routing low-confidence extractions to human review",
      "Have a second AI model verify every extraction from the first model, eliminating the need for human review"
    ],
    "correct": 2,
    "explanation": "Correct: Stratified sampling accounts for different error rates across document types. Validation by document type and field recognizes that complexity varies. Low-confidence routing ensures human oversight where it's most needed. Wrong - Uniform 10% sampling: This under-samples complex forms (K-1s) where errors are most likely and over-samples simple forms (W-2s) where errors are rare, wasting review budget. Wrong - Only reviewing low-confidence: Self-reported confidence is unreliable; the model may be confidently wrong on complex forms, so stratified sampling is needed regardless of confidence. Wrong - Second AI model: AI-on-AI verification can share systematic biases; human review is essential for ground truth, especially on complex, variable-layout documents."
  },
  {
    "id": "cca-d5-019",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "context-reliability",
    "domainNumber": 5,
    "question": "Your multi-agent data pipeline has four stages. Stage 2 partially fails: it successfully processes 847 of 1,000 records but encounters parsing errors on 153 records. Stage 2 passes only the 847 successful records to Stage 3 with a message saying 'Processing complete.' Stage 3 and Stage 4 run successfully on the 847 records. The final report shows 847 results with no indication that 153 records were lost. What error propagation principle was violated?",
    "options": [
      "Stage 2 violated the prohibition against silent error suppression; it should have included coverage annotations indicating 847/1000 records processed, failure type for the 153, and passed this structured error context forward",
      "Stage 3 should have detected the missing records by comparing against the original count",
      "Stage 2 should have halted the entire pipeline when the 153 records failed",
      "The pipeline should have automatically retried the 153 failed records before proceeding"
    ],
    "correct": 0,
    "explanation": "Correct: Silent error suppression (reporting 'Processing complete' when 15.3% of records failed) hides data loss. Coverage annotations (847/1000) and structured error context (failure types, which records failed) must propagate through the pipeline. Wrong - Halting the pipeline: Workflow termination is the opposite anti-pattern; partial results are valuable, but they must be annotated as partial. Wrong - Stage 3 detecting missing records: While defensive programming is good, the responsibility lies with the stage that encountered the error to report it; relying on downstream detection is fragile. Wrong - Automatic retry: Retry might help, but the core issue is that whatever the outcome (success or failure after retry), the 153 records' status must be explicitly communicated, not silently dropped."
  },
  {
    "id": "cca-d5-020",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "context-reliability",
    "domainNumber": 5,
    "question": "You are designing a financial advisory agent that synthesizes market data from multiple sources. Source A (Bloomberg, updated 9:00 AM today) reports ACME stock at $142.30. Source B (Reuters, updated yesterday close) reports $138.75. Source C (an analyst blog, dated last week) reports $135.00. How should the agent present this information?",
    "options": [
      "Report only the Bloomberg price since it is the most recent and authoritative source",
      "Calculate the average of all three prices ($138.68) as the best estimate",
      "Report the Bloomberg price but add a footnote that other sources exist",
      "Present all three values with their source names and dates in a structured claim-source mapping, noting the temporal differences and letting the user assess which is most relevant to their needs"
    ],
    "correct": 3,
    "explanation": "Correct: Information provenance requires structured claim-source mappings with dates included. All values and their sources must be preserved, especially when temporal differences explain the discrepancies. The user, not the system, should decide which value is most relevant. Wrong - Only Bloomberg: While Bloomberg is most current, discarding sources destroys provenance and may hide relevant context (e.g., the price trend from $135 to $142). Wrong - Averaging prices: Averaging prices from different dates is mathematically meaningless and creates a fabricated number that exists in no source. Wrong - Bloomberg with footnote: A vague footnote fails to provide the structured provenance (specific values, sources, dates) that enables informed decision-making."
  },
  {
    "id": "cca-d5-021",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "context-reliability",
    "domainNumber": 5,
    "question": "Your codebase refactoring agent is working through a three-phase plan: Phase 1 identifies deprecated API calls, Phase 2 maps replacement APIs, Phase 3 generates migration code. After completing Phase 1 (finding 47 deprecated calls across 12 files), the agent begins Phase 2 but can only recall 30 of the 47 deprecated calls. What structural mechanism should be in place?",
    "options": [
      "The agent should re-scan all 12 files at the start of Phase 2 to rediscover the findings",
      "Reduce the project scope to fewer files so all findings fit within a single phase's context",
      "Inject a structured summary of Phase 1 findings between phases, using a scratchpad file that persists the complete list of all 47 deprecated calls with file locations and line numbers",
      "Use a model with larger context to hold all three phases simultaneously"
    ],
    "correct": 2,
    "explanation": "Correct: Structured state persistence via scratchpad files and injecting summaries between phases ensures no findings are lost during phase transitions. The scratchpad serves as an external memory that survives context compression. Wrong - Re-scanning files: This duplicates work, wastes time, and may produce different results if the codebase changed or the agent's attention varies. Wrong - Reducing scope: Artificial scope reduction degrades the refactoring's completeness and doesn't solve the architectural problem. Wrong - Larger context: All three phases' worth of tool calls and results would overwhelm even very large context windows, and the 'lost in the middle' effect would still cause information loss."
  },
  {
    "id": "cca-d5-022",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "context-reliability",
    "domainNumber": 5,
    "question": "A healthcare AI agent is processing patient intake forms. It encounters a form where the patient's listed medication 'Metformin 500mg' has a confidence score of 0.95, but the dosage '500mg' was extracted from a slightly smudged area with a per-field confidence of 0.52. The overall form confidence is high because most other fields were clear. How should the system handle this?",
    "options": [
      "Accept the entire form since the overall confidence is high",
      "Validate by field rather than by form: accept high-confidence fields, route the low-confidence dosage field specifically to human review while preserving the extraction and its confidence score",
      "Reject the entire form and request a new scan",
      "Accept the form but flag it for complete human review of all fields"
    ],
    "correct": 1,
    "explanation": "Correct: Validation should occur by document type AND field, not just at the form level. A high overall confidence can mask low per-field confidence on critical fields. The specific low-confidence field (dosage) should be routed to human review while high-confidence fields are accepted. Wrong - Accepting the entire form: Overall confidence masks the critical dosage uncertainty; in healthcare, an incorrect medication dosage could be life-threatening. Wrong - Rejecting the entire form: This wastes correctly extracted data from all the clear fields and delays patient intake unnecessarily. Wrong - Complete human review: Reviewing all fields when only one is uncertain is inefficient; field-level routing focuses human attention where it is actually needed."
  },
  {
    "id": "cca-d5-023",
    "category": "cca-exam",
    "difficulty": "advanced",
    "domain": "context-reliability",
    "domainNumber": 5,
    "question": "Your AI compliance agent is reviewing a set of regulatory documents. It cites 'Section 4.2.1 of the 2024 Financial Services Act' as requiring a specific disclosure. However, the actual source document in its context is the 2023 draft version, and Section 4.2.1 was renumbered to 5.1.3 in the final 2024 version. The agent's provenance tracking simply recorded 'Financial Services Act' without version or date. What provenance failure pattern does this represent?",
    "options": [
      "The agent should have refused to cite any specific section numbers to avoid this type of error",
      "This is an acceptable error since section renumbering is unpredictable and the substance is correct",
      "The provenance system failed to include dates and version identifiers in its claim-source mappings, making it impossible to detect that the citation references a draft rather than the enacted version",
      "The system should maintain a live connection to the official regulatory database to always have current section numbers"
    ],
    "correct": 2,
    "explanation": "Correct: Information provenance requires date inclusion and version tracking in claim-source mappings. Without recording that the source was the '2023 draft,' the system cannot distinguish it from the '2024 enacted version,' leading to incorrect citations that appear authoritative. Wrong - Refusing to cite sections: This makes the system useless for compliance work; the fix is better provenance tracking, not avoidance. Wrong - Acceptable error: In regulatory compliance, citing the wrong section number of the wrong version of a law is not acceptable; it could lead to non-compliance with actual requirements. Wrong - Live database connection: While helpful, this addresses a different problem (data freshness); the provenance failure is that the system didn't track which version it was actually reading from, a metadata problem, not a connectivity problem."
  }
];
