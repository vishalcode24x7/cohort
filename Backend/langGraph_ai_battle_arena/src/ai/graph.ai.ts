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

const solutionNode: GraphNode<typeof state> = async (state) => {
    const [cohereResponse, openRouterResponse] = await Promise.all([
        cohereModel.invoke(state.problem),
        openRouterModel.invoke(state.problem)
    ])
    return {
        solution_1: cohereResponse.text,
        solution_2: openRouterResponse.text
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
        You will be given a problem and two solutions. Your task is to evaluate the solutions based on their correctness, efficiency, and clarity. You will provide a score for each solution on a scale of 0 to 10, where 0 is the worst and 10 is the best. Additionally, you will provide reasoning for your scores.`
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