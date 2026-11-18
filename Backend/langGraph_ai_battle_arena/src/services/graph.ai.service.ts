import { StateSchema, MessagesValue, ReducedValue, StateGraph, START, END } from "@langchain/langgraph";
import type { GraphNode } from "@langchain/langgraph";
import { HumanMessage } from "@langchain/core/messages";
import { cohereModel, openRouterModel, geminiModel } from "./models.service.js";
import { z } from "zod";
import { createAgent, providerStrategy } from "langchain"

const State = new StateSchema({
    messages: MessagesValue,
    solution_1: new ReducedValue(z.string().default(""), {
        reducer: (current, next) => {
            return next
        }
    }),
    solution_2: new ReducedValue(z.string().default(""), {
        reducer: (current, next) => {
            return next
        }
    }),
    judge_recommendation: new ReducedValue(
        z.object({
            solution_1_score: z.number().min(0).max(10),
            solution_2_score: z.number().min(0).max(10),
        }).default({
            solution_1_score: 0,
            solution_2_score: 0,
        }),
        {
            reducer: (current, next) => next
        }
    )
});

const solutionNode: GraphNode<typeof State> = async (state: typeof State) => {

    console.log(state)

    const [cohere_solution, openrouter_solution] = await Promise.all([
        cohereModel.invoke(state.messages[0].text),
        openRouterModel.invoke(state.messages[0].text)
    ])

    return {
        solution_1: cohere_solution.text,
        solution_2: openrouter_solution.text
    }
}

const judgeNode: GraphNode<typeof State> = async (state: typeof State) => {

    console.log('invoking judge node with state:', state)
    const { solution_1, solution_2 } = state;

    const judge = createAgent({
        model: geminiModel,
        tools: [],
        responseFormat: providerStrategy(z.object({
            solution_1_score: z.number().min(0).max(10),
            Solution_2_score: z.number().min(0).max(10),
        }))
    })

    const judgeResponse = await judge.invoke({
        messages: [
            new HumanMessage(`You are a judge tasked with evaluatin the quality of two solutions to a given problem. The problem is: ${state.messages[0].text}. The first solution is: ${solution_1}. The second solution is: ${solution_2}. Please provide a score for each solution on a scale of 0 to 10, where 0 is the worst and 10 is the best. Your response should be in the following JSON format: { "solution_1_score": <score>, "Solution_2_score": <score> }`)
        ]
    })

    const result = judgeResponse.structuredResponse

    return {
        judge_recommendation: result
    }

}

const graph = new StateGraph(State)
    .addNode("solution", solutionNode)
    .addNode("judge", judgeNode)
    .addEdge(START, "solution")
    .addEdge("solution", "judge")
    .addEdge("judge", END)
    .compile();

export default async function (userMessage: string) {
    const result = await graph.invoke({
        messages: [
            new HumanMessage(userMessage)
        ]
    })

    console.log(result)

    return result.messages;
};