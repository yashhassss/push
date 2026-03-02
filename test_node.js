const fs = require('fs');

async function scrape() {
    const q = encodeURIComponent("Bench Press");
    try {
        const res = await fetch(`https://fitnessprogramer.com/?s=${q}`);
        const html = await res.text();
        fs.writeFileSync('fp_search.html', html);
        console.log("Saved fp_search.html, Length:", html.length);
    } catch (e) {
        console.error(e);
    }
}
scrape();
