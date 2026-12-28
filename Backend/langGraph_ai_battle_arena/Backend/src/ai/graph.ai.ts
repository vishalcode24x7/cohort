import { StateGraph, type GraphNode, START, END, StateSchema, type CompiledStateGraph} from "@langchain/langgraph"
import z from 'zod';
import { geminiModel, cohereModel, openRouterModel } from "./models.ai.js";
import { createAgent, HumanMessage, providerStrategy, toolStrategy } from "langchain";

const state = new StateSchema({
    problem: z.string().default(""),
    solution_1: z.string().default(""),
    solution_2: z.string().default(""),
    judge: z.object({
        solution_1_score: z.number().default(0),
        solution_2_score: z.number().default(0),
        solution_1_reasoning: z.string().default(""),
        solution_2_reasoning: z.string().default("")
    })
})

function isCodingQuestion(problem: string) {
    const question = problem.trim().toLowerCase()

    if (/^(what|why|how does|explain|describe|define|compare|difference between)\b/.test(question)) {
        return false
    }

    return /\b(write|implement|create|build|code|program|function|class|component|hook|query|bug|debug|fix|leetcode|example)\b/.test(question)
}

function removeCodeBlocks(content: string) {
    return content
        .replace(/```[\s\S]*?```/g, '')
        .replace(/\n{3,}/g, '\n\n')
        .trim()
}

function buildSolutionPrompt(problem: string) {
    const coding = isCodingQuestion(problem)

    if (coding) {
        return `Answer the user's request. Since this is a coding request, provide a practical implementation with code examples when helpful, concise explanations, and edge-case considerations.

User request:
${problem}`
    }

    return `The user is asking a theory/conceptual question. Answer it clearly and in depth as prose.
- Do NOT include code blocks, pseudocode, or executable/source-code snippets unless the user explicitly asks for code.
- Do not present an implementation instead of an explanation.
- Use headings, bullets, definitions, examples, and trade-offs where useful.
- If a conceptual example needs to refer to code syntax, keep it textual rather than fenced code.

User request:
${problem}`
}

const solutionNode: GraphNode<typeof state> = async (state) => {
    const solutionPrompt = buildSolutionPrompt(state.problem)
    const codingQuestion = isCodingQuestion(state.problem)

    const [cohereResponse, openRouterResponse] = await Promise.all([
        cohereModel.invoke(solutionPrompt),
        openRouterModel.invoke(solutionPrompt)
    ])

    const formatSolution = (responseText: string) =>
        codingQuestion ? responseText : removeCodeBlocks(responseText)

    return {
        solution_1: formatSolution(cohereResponse.text),
        solution_2: formatSolution(openRouterResponse.text)
    }
}

const judgeNode: GraphNode<typeof state> = async (state) => {
    const { problem, solution_1, solution_2 } = state

    const judge = createAgent({
        model: geminiModel,
        responseFormat: providerStrategy(z.object({
            solution_1_score: z.number().min(0).max(10),
            solution_2_score: z.number().min(0).max(10),
            solution_1_reasoning: z.string(),
            solution_2_reasoning: z.string()
        })),
        systemPrompt: `You are a judge that evaluates two solutions to a problem.
        You will be given a problem and two solutions.
        First determine whether the problem is conceptual/theory or a coding request.
        For theory/conceptual questions, a solution that adds unnecessary code blocks or implementation code must receive lower correctness and clarity scores.
        For coding requests, evaluate implementation quality, correctness, efficiency, and clarity.
        You will provide a score for each solution on a scale of 0 to 10, where 0 is the worst and 10 is the best. Additionally, provide reasoning for your scores.`
    })

    const judgeResponse = await judge.invoke({
        messages: [
            new HumanMessage(`Problem: ${problem}
                Solution 1: ${solution_1}
                Solution 2: ${solution_2}
                please evaluate the solutions and provide scores and reasoning for each solution.`)
        ]
    })

    const { solution_1_score, solution_2_score, solution_1_reasoning, solution_2_reasoning } = judgeResponse.structuredResponse

    return {
        judge: {
            solution_1_score,
            solution_2_score,
            solution_1_reasoning,
            solution_2_reasoning
        }
    }
}

const graph = new StateGraph(state)
    .addNode('solution', solutionNode)
    .addNode('judge_node', judgeNode)
    .addEdge(START, 'solution')
    .addEdge('solution', 'judge_node')
    .addEdge('judge_node', END)
    .compile()

export default async function (problem: string) {
    const result = await graph.invoke({ problem })
    return result
}