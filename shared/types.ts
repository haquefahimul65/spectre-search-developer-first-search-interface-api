export interface DemoItem {
  id: string;
  name: string;
  value: number;
}
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  meta?: {
    count: number;
    query: string;
    took: number;
    isMock?: boolean;
    offset?: number;
    hasMore?: boolean;
    cached?: boolean;
  };
}
export interface SearchResult {
  title: string;
  url: string;
  description: string;
  age?: string;
  thumbnail?: string;
  source?: string;
  isAd?: boolean;
  profile?: {
    name: string;
    url: string;
    img?: string;
  };
}
export interface SearchResponse {
  results: SearchResult[];
}
export interface SpectreError {
  message: string;
  code?: string;
  status: number;
}
export interface BraveSearchResponse {
  web?: {
    results: Array<{
      title: string;
      url: string;
      description: string;
      age?: string;
      profile?: {
        name: string;
        url: string;
        img?: string;
      };
      thumbnail?: {
        src: string;
      };
    }>;
  };
}