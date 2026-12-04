(function() {
    'use strict';

    const FALLBACK_PRICES = {
        'BTCUSDT': 96400,
        'ETHUSDT': 3420,
        'SOLUSDT': 218,
        'BNBUSDT': 685
    };

    const MarketEngine = {
        async fetchMarketData(symbol, interval) {
            const baseUrl = 'https://api.binance.com/api/v3';
            try {
                const [kRes, tRes, dRes] = await Promise.all([
                    fetch(`${baseUrl}/klines?symbol=${symbol}&interval=${interval}&limit=90`),
                    fetch(`${baseUrl}/ticker/24hr?symbol=${symbol}`),
                    fetch(`${baseUrl}/depth?symbol=${symbol}&limit=12`)
                ]);

                if (!kRes.ok || !tRes.ok || !dRes.ok) throw new Error('API Response Error');

                const kData = await kRes.json();
                const tData = await tRes.json();
                const dData = await dRes.json();

                const candles = kData.map(c => ({
                    t: c[0], o: parseFloat(c[1]), h: parseFloat(c[2]), l: parseFloat(c[3]), c: parseFloat(c[4]), v: parseFloat(c[5])
                }));

                const asks = dData.asks.map(a => [parseFloat(a[0]), parseFloat(a[1])]);
                const bids = dData.bids.map(b => [parseFloat(b[0]), parseFloat(b[1])]);
                const spread = asks[0][0] - bids[0][0];

                return {
                    live: true,
                    symbol,
                    candles,
                    ticker: {
                        price: parseFloat(tData.lastPrice),
                        changePct: parseFloat(tData.priceChangePercent),
                        high24h: parseFloat(tData.highPrice),
                        low24h: parseFloat(tData.lowPrice),
                        volume24h: parseFloat(tData.volume)
                    },
                    asks,
                    bids,
                    spread
                };
            } catch (e) {
                return this.generateFallbackData(symbol);
            }
        },

        generateFallbackData(symbol) {
            const basePrice = FALLBACK_PRICES[symbol] || 100;
            const candles = [];
            let lastClose = basePrice;
            const now = Date.now();

            for (let i = 0; i < 90; i++) {
                const volatility = 0.002;
                const change = lastClose * volatility * (Math.random() - 0.5);
                const open = lastClose;
                const close = open + change;
                const high = Math.max(open, close) + Math.random() * (basePrice * 0.001);
                const low = Math.min(open, close) - Math.random() * (basePrice * 0.001);
                candles.push({ t: now - (90 - i) * 60000, o: open, h: high, l: low, c: close, v: Math.random() * 100 });
                lastClose = close;
            }

            const asks = [], bids = [];
            for (let i = 0; i < 12; i++) {
                asks.push([lastClose + ((i + 1) * basePrice * 0.00015), Math.random() * 2 + 0.1]);
                bids.push([lastClose - ((i + 1) * basePrice * 0.00015), Math.random() * 2 + 0.1]);
            }
            const highs = candles.map(c => c.h), lows = candles.map(c => c.l);
            return {
                live: false,
                symbol,
                candles,
                ticker: {
                    price: lastClose,
                    changePct: ((lastClose - candles[0].o) / candles[0].o) * 100,
                    high24h: Math.max(...highs),
                    low24h: Math.min(...lows),
                    volume24h: candles.reduce((s, c) => s + c.v, 0) * 12
                },
                asks,
                bids,
                spread: asks[0][0] - bids[0][0]
            };
        },

        computeEMA(candles, period) {
            if (!candles || !candles.length) return [];
            const k = 2 / (period + 1);
            const ema = [candles[0].c];
            for (let i = 1; i < candles.length; i++) {
                ema.push(candles[i].c * k + ema[i - 1] * (1 - k));
            }
            return ema;
        },

        computeRiskReward(accountUsd, riskPct, entry, stopLoss, takeProfit) {
            const riskUsd = Math.max(0, accountUsd * (riskPct / 100));
            const riskPerUnit = Math.abs(entry - stopLoss);
            const rewardPerUnit = Math.abs(takeProfit - entry);
            const rrRatio = riskPerUnit > 0 ? rewardPerUnit / riskPerUnit : 0;
            const positionUnits = riskPerUnit > 0 ? riskUsd / riskPerUnit : 0;
            const positionNotional = positionUnits * entry;
            const rewardUsd = positionUnits * rewardPerUnit;
            const side = takeProfit >= entry ? 'LONG' : 'SHORT';
            return { riskUsd, rewardUsd, rrRatio, positionUnits, positionNotional, side };
        }
    };

    window.KronosMarketEngine = MarketEngine;
})();