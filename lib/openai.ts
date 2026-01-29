"use servers";

import { OrcishOpenAIService } from 'orcish-openai-connector';
if(!process.env.STABILITY_API_KEY){
    throw "No OpenAI API key";
}
// Create an instance of OrcishOpenAIService
const orcishOpenAIService = new OrcishOpenAIService({
  apiKey: process.env.STABILITY_API_KEY,
  // Add other options as needed
});
export async function getDalle3Image  (prompt: string){

    return await orcishOpenAIService.getDalle3Image(prompt);
}