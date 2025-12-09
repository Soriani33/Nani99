import { GoogleGenAI, Type } from "@google/genai";
import { Team, Player, MatchResult, FormationEvaluation, Coach } from '../types';
import { FAMOUS_PLAYER_IMAGES } from '../constants';

// Use environment variable exclusively
const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper to clean JSON string if necessary (though gemini usually good with schema)
const parseJSON = (text: string) => {
  try {
    return JSON.parse(text);
  } catch (e) {
    console.error("JSON Parse error:", e);
    return null;
  }
};

export const generateCoachProfile = async (name: string): Promise<Coach | null> => {
  if (!apiKey) return null;
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a realistic football coach profile for "${name}". If the name is famous, use real data. If generic, create a fictional profile.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            nationality: { type: Type.STRING },
            age: { type: Type.INTEGER },
            club: { type: Type.STRING },
            tacticalStyle: { type: Type.STRING },
            photoUrl: { type: Type.STRING, description: "A valid URL for the coach face if famous, or null" }
          }
        }
      }
    });
    const data = parseJSON(response.text || '{}');
    
    // Check local database for image override
    const lowerName = data.name.toLowerCase();
    if (FAMOUS_PLAYER_IMAGES[lowerName]) {
      data.photoUrl = FAMOUS_PLAYER_IMAGES[lowerName];
    }

    return { id: crypto.randomUUID(), ...data };
  } catch (error) {
    console.error("Coach Gen Error:", error);
    return null;
  }
};

export const generatePlayerProfile = async (name: string, positionHint?: string): Promise<Player | null> => {
  if (!apiKey) return null;
  try {
    const prompt = `Generate a realistic football player profile for name: "${name}". 
    ${positionHint ? `The player must be a ${positionHint}.` : ''}
    If famous, use real data including a valid photo URL if possible. 
    If fictional, create realistic stats.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            position: { type: Type.STRING, enum: ['GK', 'DEF', 'MID', 'FWD'] },
            rating: { type: Type.INTEGER },
            nationality: { type: Type.STRING },
            age: { type: Type.INTEGER },
            height: { type: Type.INTEGER },
            weight: { type: Type.INTEGER },
            number: { type: Type.INTEGER },
            club: { type: Type.STRING },
            marketValue: { type: Type.STRING },
            photoUrl: { type: Type.STRING },
            stats: {
              type: Type.OBJECT,
              properties: {
                pace: { type: Type.INTEGER },
                shooting: { type: Type.INTEGER },
                passing: { type: Type.INTEGER },
                dribbling: { type: Type.INTEGER },
                defending: { type: Type.INTEGER },
                physical: { type: Type.INTEGER },
              }
            }
          }
        }
      }
    });

    const data = parseJSON(response.text || '{}');
    
    // Check local database for image override to ensure quality
    const lowerName = data.name.toLowerCase();
    if (FAMOUS_PLAYER_IMAGES[lowerName]) {
      data.photoUrl = FAMOUS_PLAYER_IMAGES[lowerName];
    }

    return { id: crypto.randomUUID(), ...data };
  } catch (error) {
    console.error("Player Gen Error:", error);
    return null;
  }
};

export const evaluateFormation = async (team: Team): Promise<FormationEvaluation | null> => {
  if (!apiKey) return null;

  const rosterSummary = team.players.map((p, i) => 
    p ? `Pos ${i}: ${p.name} (${p.position} - ${p.rating})` : `Pos ${i}: Empty`
  ).join('\n');

  const prompt = `
    Analyze this football team.
    Formation: ${team.formation}
    Coach Style: ${team.coach?.tacticalStyle || 'Unknown'}
    Players:
    ${rosterSummary}
    
    Give a rating /10, strengths, weaknesses, and tactical advice.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rating: { type: Type.INTEGER },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestions: { type: Type.STRING }
          }
        }
      }
    });
    
    return parseJSON(response.text || '{}') as FormationEvaluation;
  } catch (error) {
    console.error("Evaluation Error:", error);
    return null;
  }
};

export const analyzeCoachPotential = async (coach: Coach, players: (Player | null)[]): Promise<string> => {
  if (!apiKey) return "Clé API manquante.";
  
  const playerList = players.filter(p => p).map(p => `${p?.name} (${p?.position})`).join(', ');
  const prompt = `
    Coach: ${coach.name} (${coach.tacticalStyle})
    Players: ${playerList}
    
    Question: What could this coach do with these specific players? Suggest tactical adjustments or playstyles.
    Keep it concise (max 3 sentences).
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "Analyse indisponible.";
  } catch (error) {
    return "Erreur d'analyse.";
  }
};

export const simulateMatch = async (home: Team, away: Team): Promise<MatchResult | null> => {
  if (!apiKey) return null;

  const getTeamString = (t: Team) => `
    ${t.name} (${t.formation})
    Coach: ${t.coach?.name} (${t.coach?.tacticalStyle})
    Key Players: ${t.players.filter(p => p && p.rating > 85).map(p => p?.name).join(', ')}
    Avg Rating: ${Math.round(t.players.reduce((acc, p) => acc + (p?.rating || 0), 0) / 11)}
  `;

  const prompt = `
    Simulate a match between:
    HOME: ${getTeamString(home)}
    AWAY: ${getTeamString(away)}

    Provide a realistic score, prediction, MVP, highlights, and tactical analysis.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            scoreHome: { type: Type.INTEGER },
            scoreAway: { type: Type.INTEGER },
            prediction: { type: Type.STRING },
            highlights: { type: Type.ARRAY, items: { type: Type.STRING } },
            analysis: { type: Type.STRING },
            mvp: { type: Type.STRING }
          }
        }
      }
    });

    return parseJSON(response.text || '{}') as MatchResult;
  } catch (error) {
    console.error("Simulation Error:", error);
    return null;
  }
};