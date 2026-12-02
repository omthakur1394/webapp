import productsData from '../data/products.json';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  isError?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  image_url: string;
  specs: Record<string, string>;
}

export type SupportLang = 'en-IN' | 'hi-IN' | 'mr-IN';

export const SHOW_CHAT_IMAGES = true;

export const SUPPORT_LANGS: { code: SupportLang; native: string }[] = [
  { code: 'en-IN', native: 'English' },
  { code: 'hi-IN', native: 'हिन्दी' },
  { code: 'mr-IN', native: 'मराठी' },
];

export function detectSupportLang(text: string): SupportLang {
  if (!text) return 'en-IN';
  if (!/[\u0900-\u097F]/.test(text)) return 'en-IN';
  if (
    /\b(आहे|नाही|कसा|झाला|झाली|झाले|करा|माझा|तुमचा|होय|मिळेल|दिले|पाहिजे|केला|कृपया|धन्यवाद|आपण|त्यांना|कोणता|कधी)\b/i.test(
      text
    )
  ) {
    return 'mr-IN';
  }
  return 'hi-IN';
}

export function getMatchedProductsFromText(text: string): Product[] {
  if (!text || !SHOW_CHAT_IMAGES) return [];
  const matches: Product[] = [];
  const lowerText = text.toLowerCase();

  for (const product of productsData as Product[]) {
    const productNameLower = product.name.toLowerCase();
    const coreName = productNameLower.split('(')[0].trim();
    if (
      lowerText.includes(productNameLower) ||
      (coreName.length > 5 && lowerText.includes(coreName))
    ) {
      if (!matches.some((m) => m.id === product.id)) {
        matches.push(product);
      }
    }
  }
  return matches.slice(0, 3);
}
