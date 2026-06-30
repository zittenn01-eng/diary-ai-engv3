import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const appsScriptUrl = process.env.NEXT_PUBLIC_APPS_SCRIPT_URL || process.env.APPS_SCRIPT_URL;
    if (!appsScriptUrl) {
      console.error('APPS_SCRIPT_URL environment variable is not defined');
      return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
    }

    const response = await fetch(appsScriptUrl, {
      method: 'GET',
    });

    const responseText = await response.text();

    try {
      const result = JSON.parse(responseText);
      return NextResponse.json(result);
    } catch {
      throw new Error('Google Apps Script did not return valid JSON. Ensure it is deployed with "Who has access: Anyone". Response: ' + responseText.substring(0, 100));
    }
  } catch (error) {
    console.error('List diaries error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Failed to fetch diaries';
    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
