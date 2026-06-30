import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { datetime, diary } = await req.json();

    if (!diary || typeof diary !== 'string') {
      return NextResponse.json({ error: 'Diary content is required' }, { status: 400 });
    }

    const appsScriptUrl = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL || process.env.APPS_SCRIPT_URL;
    if (!appsScriptUrl) {
      console.error('APPS_SCRIPT_URL environment variable is not defined');
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
    }

    const response = await fetch(appsScriptUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ datetime, diary }),
    });

    const responseText = await response.text();

    try {
      const result = JSON.parse(responseText);
      return NextResponse.json(result);
    } catch {
      // If response is not JSON, return it as plain text or handle accordingly
      if (response.ok) {
        return NextResponse.json({ status: 'success', message: responseText });
      }
      throw new Error(responseText || 'Failed to communicate with Google Apps Script');
    }
  } catch (error) {
    console.error('Save to sheet error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to save to Google Sheet';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
