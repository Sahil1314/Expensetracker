import axios from 'axios';

interface ExtractedData {
  title?: string;
  description?: string;
  amount?: number;
  category?: string;
}

export const extractBillDataFromImage = async (imageFile: File): Promise<ExtractedData> => {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY;
  
  if (!apiKey || apiKey === 'YOUR_API_KEY') {
    throw new Error('API key not configured');
  }

  try {
    const base64Image = await fileToBase64(imageFile);
    
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Extract the following information from this bill/receipt image and return it as JSON: title (merchant/vendor name), description (items purchased or service description), amount (total amount in numbers only, without currency symbols), category (e.g., Food, Transport, Shopping, Utilities, Healthcare, Entertainment, Other). Return only valid JSON without any markdown formatting.'
              },
              {
                type: 'image_url',
                image_url: {
                  url: base64Image
                }
              }
            ]
          }
        ],
        max_tokens: 500
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    const content = response.data.choices[0]?.message?.content;
    if (!content) {
      throw new Error('No response from AI');
    }

    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Invalid response format');
    }

    const extracted = JSON.parse(jsonMatch[0]);
    return {
      title: extracted.title || '',
      description: extracted.description || '',
      amount: extracted.amount ? parseFloat(extracted.amount) : undefined,
      category: extracted.category || 'Other'
    };
  } catch (error) {
    console.error('AI extraction failed:', error);
    throw error;
  }
};

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};
