import { google } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { text } = await req.json();

    if (!text || typeof text !== 'string') {
      return NextResponse.json({ error: 'Text is required' }, { status: 400 });
    }

    const result = await generateObject({
      model: google('gemini-3.1-flash-lite-preview'),
      schema: z.object({
        emotion: z.enum(['joy', 'calm', 'anxious', 'sad', 'angry']).describe('The dominant emotion of the text'),
        percentages: z.object({
          joy: z.number().int().min(0).max(100).describe('Percentage of joy (0-100)'),
          calm: z.number().int().min(0).max(100).describe('Percentage of calm (0-100)'),
          anxious: z.number().int().min(0).max(100).describe('Percentage of anxiety (0-100)'),
          sad: z.number().int().min(0).max(100).describe('Percentage of sadness (0-100)'),
          angry: z.number().int().min(0).max(100).describe('Percentage of anger (0-100)'),
        }).describe('The breakdown of all 5 emotions. The total sum must be exactly 100.'),
        feedback: z.string().describe('Empathetic and warm feedback/counseling response in Korean. It must analyze the content deeply and offer comforting reflection. Approximately 2-4 sentences.'),
      }),
      prompt: `
        Analyze the emotional state of the following diary entry written by a user.
        Identify the dominant emotion (joy, calm, anxious, sad, angry) and assign sensible percentage values to all 5 emotions so they sum up to exactly 100.
        Provide a warm, caring, empathetic analysis/feedback in Korean (2-4 sentences) that speaks directly to the user (address them politely as a counselor/psychologist).
        
        Diary Entry:
        """
        ${text}
        """
      `,
    });

    return NextResponse.json(result.object);
  } catch (error) {
    console.error('Gemini analysis error:', error);
    const errorMessage = error instanceof Error ? error.message : 'An error occurred during analysis';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
