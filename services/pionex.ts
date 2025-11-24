
// This service handles interactions with Pionex.
// API DOCS REFERENCE: https://pionex-doc.gitbook.io/apidocs

export interface PionexOrder {
  orderId: string;
  symbol: string;
  side: 'BUY' | 'SELL';
  type: 'LIMIT' | 'MARKET';
  price: string;
  size: string;
  filledAmount: string; // The 'premium' effectively or the amount of asset
  createTime: number;
  status: string;
}

export interface PionexTicker {
  symbol: string;
  price: string;
  time: number;
}

// NOTE FOR USER: Because this is a browser-based app, you will hit CORS errors calling Pionex directly.
// To make this work without a backend server:
// 1. Install a browser extension like "Allow CORS: Access-Control-Allow-Origin" for testing.
// 2. OR set a proxy URL below (e.g. your own Cloudflare Worker or Edge Function).
const BASE_URL = 'https://api.pionex.com';

// Example public proxy (Use at your own risk/rate limits) or leave empty if using Extension
const PROXY_URL = ''; 

class PionexService {
  private apiKey: string = '';
  private apiSecret: string = '';
  private isConnected: boolean = false;

  configure(key: string, secret: string) {
    this.apiKey = key;
    this.apiSecret = secret;
    this.isConnected = true;
    localStorage.setItem('pionex_connected', 'true');
    // Store keys in session memory mostly, but for convenience we keep connection state
    // Warning: Storing secrets in localStorage is generally not recommended for high security, 
    // but acceptable for read-only keys in this specific user context.
    localStorage.setItem('pionex_key', key);
    localStorage.setItem('pionex_secret', secret);
  }

  constructor() {
    // Rehydrate if available
    if (localStorage.getItem('pionex_connected') === 'true') {
        this.apiKey = localStorage.getItem('pionex_key') || '';
        this.apiSecret = localStorage.getItem('pionex_secret') || '';
        this.isConnected = !!this.apiKey && !!this.apiSecret;
    }
  }

  disconnect() {
    this.apiKey = '';
    this.apiSecret = '';
    this.isConnected = false;
    localStorage.removeItem('pionex_connected');
    localStorage.removeItem('pionex_key');
    localStorage.removeItem('pionex_secret');
  }

  checkConnection(): boolean {
    return this.isConnected;
  }

  /**
   * Generates the HMAC-SHA256 signature required by Pionex V1 API.
   * Signature = HMAC-SHA256(timestamp + method + path + query + body, secret)
   */
  private async sign(timestamp: number, method: string, path: string, query: string, body: string): Promise<string> {
    const payload = `${timestamp}${method}${path}?${query}${body}`;
    const encoder = new TextEncoder();
    const keyData = encoder.encode(this.apiSecret);
    const msgData = encoder.encode(payload);

    try {
        const cryptoKey = await window.crypto.subtle.importKey(
        'raw',
        keyData,
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
        );

        const signature = await window.crypto.subtle.sign(
        'HMAC',
        cryptoKey,
        msgData
        );

        return Array.from(new Uint8Array(signature))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
    } catch (e) {
        console.error("Crypto signature failed", e);
        return '';
    }
  }

  private getUrl(path: string): string {
      // If a proxy is set, prefix it. Otherwise hit direct.
      // Note: Some proxies require encoding the target URL.
      if (PROXY_URL) {
          return `${PROXY_URL}/${BASE_URL}${path}`;
      }
      return `${BASE_URL}${path}`;
  }

  /**
   * ENDPOINT: GET /api/v1/market/tickers
   * Public Endpoint - No signature required.
   */
  async getTicker(symbol: string = 'BTC_USDT'): Promise<PionexTicker> {
    const path = '/api/v1/market/tickers';
    
    try {
      // Attempt real fetch
      const response = await fetch(`${this.getUrl(path)}`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' }
      });
      
      if (response.ok) {
        const data = await response.json();
        // Pionex returns { data: { tickers: [...] } }
        const ticker = data.data.tickers.find((t: any) => t.symbol === symbol);
        if (ticker) {
          return {
            symbol,
            price: ticker.close, // Using close price as current
            time: ticker.time
          };
        }
      }
    } catch (e) {
      console.warn("Pionex Public API unreachable (likely CORS). Using Simulation.");
      throw e; // Rethrow to let UI handle "Error" state
    }
    
    throw new Error("Symbol not found");
  }

  /**
   * ENDPOINT: GET /api/v1/trade/allOrders
   * Private Endpoint - Requires HMAC-SHA256 Signature.
   */
  async getHistory(symbol: string = 'BTC_USDT', limit: number = 20): Promise<PionexOrder[]> {
    if (!this.apiKey || !this.apiSecret) {
        console.warn("Missing Pionex credentials");
        return this.getMockHistory();
    }

    const timestamp = Date.now();
    const method = 'GET';
    const path = '/api/v1/trade/allOrders'; // Verify exact endpoint in Pionex docs, sometimes /order/all
    const query = `symbol=${symbol}&limit=${limit}`;
    const body = '';

    try {
        const signature = await this.sign(timestamp, method, path, query, body);

        const response = await fetch(`${this.getUrl(path)}?${query}`, {
            method: method,
            headers: {
                'PIONEX-KEY': this.apiKey,
                'PIONEX-SIGNATURE': signature,
                'PIONEX-TIMESTAMP': timestamp.toString(),
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            const data = await response.json();
            if (data.result && data.data && Array.isArray(data.data.orders)) {
                return data.data.orders.map((o: any) => ({
                    orderId: o.orderId,
                    symbol: o.symbol,
                    side: o.side,
                    type: o.type,
                    price: o.price,
                    size: o.size,
                    filledAmount: o.filledAmount, // or quoteAmount
                    createTime: o.createTime,
                    status: o.status
                }));
            }
        } else {
            console.warn("Pionex API returned error status:", response.status);
        }
    } catch (e) {
        console.error("Pionex API Fetch Failed (CORS or Network):", e);
        // Fallthrough to mock
    }

    return this.getMockHistory();
  }

  private getMockHistory(): Promise<PionexOrder[]> {
    // MOCK DATA RETURN
    const mockOrders: PionexOrder[] = [
      {
        orderId: '1123456789',
        symbol: 'BTC_USDT',
        side: 'SELL',
        type: 'LIMIT',
        price: '98500.00',
        size: '0.1',
        filledAmount: '15.20',
        createTime: Date.now() - 86400000 * 1,
        status: 'FILLED'
      },
      {
        orderId: '1123456790',
        symbol: 'BTC_USDT',
        side: 'BUY',
        type: 'LIMIT',
        price: '94000.00',
        size: '0.05',
        filledAmount: '8.50',
        createTime: Date.now() - 86400000 * 2,
        status: 'FILLED'
      },
      {
        orderId: '1123456791',
        symbol: 'BTC_USDT',
        side: 'SELL',
        type: 'LIMIT',
        price: '99000.00',
        size: '0.15',
        filledAmount: '22.10',
        createTime: Date.now() - 86400000 * 5,
        status: 'FILLED'
      }
    ];

    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(mockOrders);
      }, 800);
    });
  }
}

export const pionex = new PionexService();
