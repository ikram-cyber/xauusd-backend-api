const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
const { SMA } = require('technicalindicators'); // Contoh pustaka pengganti ta.sma

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());

// Konstanta Kalibrasi XAU/USD (Dari Script Anda)
const CONFIG = {
    length: 100,
    devMult: 2.0,
    sideways_limit: 30.0
};

// Endpoint utama untuk melayani data XAU/USD ke frontend
app.get('/api/xauusd', async (req, res) => {
    try {
        // --- TAHAP 1: MENGAMBIL DATA MENTAH ---
        // PENTING: Ganti URL ini dengan API market sungguhan nanti (misal Alpha Vantage)
        // Saat ini kita menggunakan data mock agar server bisa langsung jalan
        const rawData = [
            { time: '2026-07-10', open: 2350, high: 2360, low: 2345, close: 2355 },
            { time: '2026-07-11', open: 2355, high: 2370, low: 2352, close: 2368 },
            { time: '2026-07-12', open: 2368, high: 2380, low: 2365, close: 2375 },
            { time: '2026-07-13', open: 2375, high: 2375, low: 2340, close: 2342 }
        ];

        // --- TAHAP 2: MENJALANKAN LOGIKA INDIKATOR (Contoh Part B) ---
        // Mengekstrak array 'close' untuk perhitungan
        const closePrices = rawData.map(candle => candle.close);
        
        // Contoh: Menghitung mean_y (SMA dari close) 
        // Catatan: length di sini menggunakan panjang data jika kurang dari CONFIG.length
        const period = Math.min(CONFIG.length, closePrices.length); 
        
        let mean_y = [];
        if(period > 1) {
             mean_y = SMA.calculate({period: period, values: closePrices});
        }

        // --- TAHAP 3: MENYUSUN RESPONSE ---
        // Mengirimkan harga mentah beserta data indikator yang sudah dihitung
        res.json({
            symbol: "XAUUSD",
            metadata: {
                message: "Data berhasil diproses",
                indicator_params: CONFIG
            },
            data: rawData,
            indicators: {
                // mean_y akan kosong di contoh ini karena data kurang dari period,
                // tapi ini kerangka kerjanya.
                mean_y: mean_y 
            }
        });

    } catch (error) {
        console.error("Error processing data:", error);
        res.status(500).json({ error: "Gagal memproses data XAU/USD" });
    }
});

app.listen(port, () => {
    console.log(`Server XAU/USD Analyzer berjalan di port ${port}`);
    console.log(`Uji coba: http://localhost:${port}/api/xauusd`);
});
