import axios from 'axios';
import * as cheerio from 'cheerio';
import OpenAI from 'openai';
import dotenv from 'dotenv';
import https from 'https';

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'dummy_key',
});

const axiosInstance = axios.create({
  httpsAgent: new https.Agent({  
    rejectUnauthorized: false
  })
});

interface EnrichmentResult {
  summary: string;
  whatTheyDo: string[];
  keywords: string[];
  derivedSignals: string[];
  thesisScore: number;
}

const processWithAI = async (url: string, text: string): Promise<EnrichmentResult> => {
  if (!process.env.OPENAI_API_KEY || process.env.OPENAI_API_KEY === 'your_key_here' || process.env.OPENAI_API_KEY === 'dummy_key') {
    await new Promise(resolve => setTimeout(resolve, 1500));
    return {
      summary: `AI analysis for ${url}: Leading innovative solution in its sector.`,
      whatTheyDo: ['Product innovation', 'Strategic consulting', 'Digital transformation'],
      keywords: ['Innovation', 'Tech', 'Growth'],
      derivedSignals: ['Recent website update', 'Modern tech stack detected', 'High activity level'],
      thesisScore: Math.floor(Math.random() * 40) + 60 // Mock score between 60-100
    };
  }

  const response = await openai.chat.completions.create({
    model: "gpt-3.5-turbo",
          messages: [
            {
              role: "system",
              content: "You are a VC analyst. Extract company information from the provided website text. Return a JSON object with 'summary' (1-2 sentences), 'whatTheyDo' (list of 3-6 bullets), 'keywords' (5-10 words), 'derivedSignals' (2-4 signals), and 'thesisScore' (0-100 based on perceived innovation and market fit)."
            },      {
        role: "user",
        content: `Website content from ${url}:\n\n${text}`
      }
    ],
    response_format: { type: "json_object" }
  });

  const content = response.choices[0].message.content;
  return JSON.parse(content || '{}') as EnrichmentResult;
};

export const enrichCompanyService = async (url: string): Promise<EnrichmentResult> => {
  try {
    // 1. Fetch website content
    const { data: html } = await axiosInstance.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      },
      timeout: 10000,
    });

    const $ = cheerio.load(html);
    $('script, style, nav, footer').remove();
    const text = $('body').text().replace(/\s+/g, ' ').substring(0, 5000);

    return await processWithAI(url, text);

  } catch (error: any) {
    console.warn(`Scraping failed for ${url}, using fallback AI/mock data:`, error.message);
    return await processWithAI(url, "Scraping failed fallback text");
  }
};
